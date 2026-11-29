import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { computeStudyMatch } from "@/lib/match";
import type { Profile } from "@/types";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const { id: peerId } = await context.params;

    if (!peerId) {
      return NextResponse.json({ error: "Peer ID is required" }, { status: 400 });
    }

    const currentUserIdStr = session.user.id;
    if (peerId === currentUserIdStr) {
      return NextResponse.json(
        { error: "Cannot view your own profile as a peer match." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const currentUserObjId = ObjectId.isValid(currentUserIdStr)
      ? new ObjectId(currentUserIdStr)
      : null;
    const peerObjId = ObjectId.isValid(peerId) ? new ObjectId(peerId) : null;

    // 1. Fetch current user's profile
    const currentProfile = await db.collection<Profile>("profiles").findOne({
      $or: [
        { userId: currentUserIdStr },
        ...(currentUserObjId ? [{ userId: currentUserObjId as unknown as string }] : []),
      ],
    });

    if (!currentProfile || !currentProfile.profileComplete) {
      return NextResponse.json(
        { error: "Please complete your study profile first to view peers." },
        { status: 400 }
      );
    }

    // 2. Check blocks in either direction
    const blockConditions: Array<Record<string, unknown>> = [
      { blockerId: currentUserIdStr, blockedId: peerId },
      { blockerId: peerId, blockedId: currentUserIdStr },
    ];
    if (currentUserObjId) {
      blockConditions.push(
        { blockerId: currentUserObjId as unknown as string, blockedId: peerId },
        { blockerId: peerId, blockedId: currentUserObjId as unknown as string }
      );
    }
    if (peerObjId) {
      blockConditions.push(
        { blockerId: currentUserIdStr, blockedId: peerObjId as unknown as string },
        { blockerId: peerObjId as unknown as string, blockedId: currentUserIdStr }
      );
    }

    const isBlocked = await db.collection("blocks").findOne({ $or: blockConditions });
    if (isBlocked) {
      return NextResponse.json({ error: "Peer not found or unavailable." }, { status: 404 });
    }

    // 3. Find peer user (ensuring status: active and emailVerified: true)
    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const primaryColl = hasUserColl ? db.collection("user") : db.collection("users");

    const peerUserConditions: Array<Record<string, unknown>> = [
      { id: peerId },
      ...(peerObjId ? [{ _id: peerObjId }] : []),
    ];

    let peerUser = await primaryColl.findOne(
      {
        $or: peerUserConditions,
        status: "active",
        emailVerified: true,
      },
      {
        projection: {
          _id: 1,
          id: 1,
          name: 1,
          // STRICT PRIVACY: dateOfBirth, email, password etc. are NOT included
        },
      }
    );

    if (!peerUser && hasUserColl) {
      peerUser = await db.collection("users").findOne(
        {
          $or: peerUserConditions,
          status: "active",
          emailVerified: true,
        },
        {
          projection: {
            _id: 1,
            id: 1,
            name: 1,
          },
        }
      );
    }

    if (!peerUser) {
      return NextResponse.json({ error: "Peer not found or account is inactive." }, { status: 404 });
    }

    // 4. Fetch peer's complete profile
    const peerProfileConditions: Array<Record<string, unknown>> = [
      { userId: peerId },
      ...(peerObjId ? [{ userId: peerObjId as unknown as string }] : []),
    ];

    const peerProfile = await db.collection<Profile>("profiles").findOne({
      $or: peerProfileConditions,
      profileComplete: true,
    });

    if (!peerProfile) {
      return NextResponse.json(
        { error: "Peer profile is incomplete or unavailable." },
        { status: 404 }
      );
    }

    // 5. Compute match score
    const match = computeStudyMatch(currentProfile, peerProfile);
    if (!match) {
      return NextResponse.json(
        { error: "No shared study topics found with this peer." },
        { status: 404 }
      );
    }

    // Return sanitized public fields only
    return NextResponse.json(
      {
        peer: {
          userId: peerId,
          name: peerUser.name || "Student",
          institution: peerProfile.institution || "",
          topics: peerProfile.topics || [],
          availability: peerProfile.availability || [],
          goal: peerProfile.goal,
          bio: peerProfile.bio || "",
          createdAt: peerProfile.createdAt,
        },
        match,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
