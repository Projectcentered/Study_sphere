import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { peerQuerySchema } from "@/lib/schemas";
import { computeStudyMatch } from "@/lib/match";
import type { Profile } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const { searchParams } = new URL(req.url);

    const queryParams = {
      topic: searchParams.get("topic") || undefined,
      level: searchParams.get("level") || undefined,
      minDays: searchParams.get("minDays") ? Number(searchParams.get("minDays")) : undefined,
      day: searchParams.get("day") || undefined,
      slot: searchParams.get("slot") || undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 20,
    };

    const filters = peerQuerySchema.parse(queryParams);
    const db = await getDb();

    const currentUserIdStr = session.user.id;
    const currentUserObjId = ObjectId.isValid(currentUserIdStr)
      ? new ObjectId(currentUserIdStr)
      : null;

    // 1. Fetch current user's profile
    const currentProfile = await db.collection<Profile>("profiles").findOne({
      $or: [
        { userId: currentUserIdStr },
        ...(currentUserObjId ? [{ userId: currentUserObjId as unknown as string }] : []),
      ],
    });

    if (!currentProfile || !currentProfile.profileComplete) {
      return NextResponse.json(
        {
          peers: [],
          total: 0,
          page: filters.page,
          totalPages: 0,
          limit: filters.limit,
          message: "Please complete your study profile first to discover peers.",
        },
        { status: 200 }
      );
    }

    // 2. Fetch blocks in either direction (blockerId or blockedId)
    const blockConditions: Array<Record<string, unknown>> = [
      { blockerId: currentUserIdStr },
      { blockedId: currentUserIdStr },
    ];
    if (currentUserObjId) {
      blockConditions.push(
        { blockerId: currentUserObjId as unknown as string },
        { blockedId: currentUserObjId as unknown as string }
      );
    }

    const blocks = await db
      .collection("blocks")
      .find({ $or: blockConditions })
      .toArray();

    const excludedUserIds = new Set<string>();
    excludedUserIds.add(currentUserIdStr);
    if (currentUserObjId) excludedUserIds.add(currentUserObjId.toString());

    for (const b of blocks) {
      if (b.blockerId) excludedUserIds.add(b.blockerId.toString());
      if (b.blockedId) excludedUserIds.add(b.blockedId.toString());
    }

    // 3. Find eligible users: active status, emailVerified true, not in excluded set
    const hasUserCollection = await db.listCollections({ name: "user" }).hasNext();
    const primaryColl = hasUserCollection ? db.collection("user") : db.collection("users");

    let eligibleUsers = await primaryColl
      .find(
        {
          status: "active",
          emailVerified: true,
        },
        {
          projection: {
            _id: 1,
            id: 1,
            name: 1,
            email: 1,
            isDemo: 1,
          },
        }
      )
      .toArray();

    if (eligibleUsers.length === 0 && hasUserCollection) {
      eligibleUsers = await db
        .collection("users")
        .find(
          {
            status: "active",
            emailVerified: true,
          },
          {
            projection: {
              _id: 1,
              id: 1,
              name: 1,
              email: 1,
              isDemo: 1,
            },
          }
        )
        .toArray();
    }

    const validUserMap = new Map<string, { id: string; name: string; isDemo?: boolean }>();
    for (const u of eligibleUsers) {
      const idStr = u._id ? u._id.toString() : (u.id as string);
      if (idStr && !excludedUserIds.has(idStr)) {
        validUserMap.set(idStr, {
          id: idStr,
          name: u.name || "Student",
          isDemo: Boolean(u.isDemo),
        });
      }
      if (u.id && typeof u.id === "string" && !excludedUserIds.has(u.id)) {
        validUserMap.set(u.id, {
          id: u.id,
          name: u.name || "Student",
          isDemo: Boolean(u.isDemo),
        });
      }
    }

    if (validUserMap.size === 0) {
      return NextResponse.json(
        {
          peers: [],
          total: 0,
          page: filters.page,
          totalPages: 0,
          limit: filters.limit,
        },
        { status: 200 }
      );
    }

    // 4. Fetch complete candidate profiles
    const candidateProfiles = await db
      .collection<Profile>("profiles")
      .find({
        profileComplete: true,
      })
      .toArray();

    // 5. Match and filter candidates
    interface PeerMatchItem {
      profile: Profile;
      user: { id: string; name: string; isDemo?: boolean };
      match: NonNullable<ReturnType<typeof computeStudyMatch>>;
    }

    const matchedPeers: PeerMatchItem[] = [];

    const now = new Date();

    for (const peerProfile of candidateProfiles) {
      const peerUserId = peerProfile.userId?.toString();
      if (!peerUserId || !validUserMap.has(peerUserId)) {
        continue;
      }

      // Query filter: topic
      if (filters.topic) {
        const hasTopic = peerProfile.topics?.some(
          (t) => t.topic.toLowerCase().trim() === filters.topic!.toLowerCase().trim()
        );
        if (!hasTopic) continue;
      }

      // Query filter: level
      if (filters.level) {
        const hasLevel = peerProfile.topics?.some(
          (t) =>
            t.level.toLowerCase().trim() === filters.level!.toLowerCase().trim() &&
            (!filters.topic || t.topic.toLowerCase().trim() === filters.topic.toLowerCase().trim())
        );
        if (!hasLevel) continue;
      }

      // Query filter: minDays
      if (filters.minDays !== undefined) {
        const meetsMinDays = peerProfile.topics?.some((t) => {
          if (filters.topic && t.topic.toLowerCase().trim() !== filters.topic.toLowerCase().trim()) {
            return false;
          }
          let days = 0;
          if (typeof t.studyingSince === "number") {
            days = t.studyingSince;
          } else {
            const date = new Date(t.studyingSince);
            if (!isNaN(date.getTime())) {
              days = Math.max(0, Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)));
            }
          }
          return days >= filters.minDays!;
        });
        if (!meetsMinDays) continue;
      }

      // Query filter: day
      if (filters.day) {
        const hasDay = peerProfile.availability?.some(
          (a) => a.day.toLowerCase().trim() === filters.day!.toLowerCase().trim()
        );
        if (!hasDay) continue;
      }

      // Query filter: slot
      if (filters.slot) {
        const hasSlot = peerProfile.availability?.some(
          (a) =>
            a.slot.toLowerCase().trim() === filters.slot!.toLowerCase().trim() &&
            (!filters.day || a.day.toLowerCase().trim() === filters.day.toLowerCase().trim())
        );
        if (!hasSlot) continue;
      }

      // Compute Study Match score
      const matchResult = computeStudyMatch(currentProfile, peerProfile);
      // Require at least one shared topic (computeStudyMatch returns null if none)
      if (!matchResult) {
        continue;
      }

      matchedPeers.push({
        profile: peerProfile,
        user: validUserMap.get(peerUserId)!,
        match: matchResult,
      });
    }

    // 6. Sort highest score first
    matchedPeers.sort((a, b) => b.match.score - a.match.score);

    // 7. Paginate
    const total = matchedPeers.length;
    const startIndex = (filters.page - 1) * filters.limit;
    const paginatedPeers = matchedPeers.slice(startIndex, startIndex + filters.limit);
    const totalPages = Math.ceil(total / filters.limit);

    return NextResponse.json(
      {
        peers: paginatedPeers,
        total,
        page: filters.page,
        totalPages,
        limit: filters.limit,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
