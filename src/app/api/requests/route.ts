import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { studyRequestInputSchema } from "@/lib/schemas";
import { computeStudyMatch } from "@/lib/match";
import { MAX_REQUESTS_PER_DAY } from "@/lib/constants";
import type { Profile, StudyRequest, MatchBucket } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const body = await req.json();
    const validated = studyRequestInputSchema.parse(body);

    const currentUserIdStr = session.user.id;
    const targetUserIdStr = validated.toUserId;

    // Rule 1: Cannot send a request to yourself
    if (currentUserIdStr === targetUserIdStr) {
      return NextResponse.json(
        { error: "You cannot send a study request to yourself." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const currentUserObjId = ObjectId.isValid(currentUserIdStr)
      ? new ObjectId(currentUserIdStr)
      : null;
    const targetUserObjId = ObjectId.isValid(targetUserIdStr)
      ? new ObjectId(targetUserIdStr)
      : null;

    // Rule 2: Cannot send request if either user blocked the other
    const blockConditions: Array<Record<string, unknown>> = [
      { blockerId: currentUserIdStr, blockedId: targetUserIdStr },
      { blockerId: targetUserIdStr, blockedId: currentUserIdStr },
    ];
    if (currentUserObjId) {
      blockConditions.push(
        { blockerId: currentUserObjId as unknown as string, blockedId: targetUserIdStr },
        { blockerId: targetUserIdStr, blockedId: currentUserObjId as unknown as string }
      );
    }
    if (targetUserObjId) {
      blockConditions.push(
        { blockerId: currentUserIdStr, blockedId: targetUserObjId as unknown as string },
        { blockerId: targetUserObjId as unknown as string, blockedId: currentUserIdStr }
      );
    }

    const isBlocked = await db.collection("blocks").findOne({ $or: blockConditions });
    if (isBlocked) {
      return NextResponse.json(
        { error: "Cannot send a study request to this user." },
        { status: 403 }
      );
    }

    // Rule 3: Sender must have a complete profile
    const senderProfile = await db.collection<Profile>("profiles").findOne({
      $or: [
        { userId: currentUserIdStr },
        ...(currentUserObjId ? [{ userId: currentUserObjId as unknown as string }] : []),
      ],
      profileComplete: true,
    });

    if (!senderProfile) {
      return NextResponse.json(
        { error: "Your study profile must be complete before sending requests." },
        { status: 400 }
      );
    }

    // Rule 4: Receiver must be active, email-verified, and have a complete profile
    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const targetUser = await userColl.findOne({
      $or: [
        { id: targetUserIdStr },
        ...(targetUserObjId ? [{ _id: targetUserObjId }] : []),
      ],
      status: "active",
      emailVerified: true,
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "Target recipient not found or account is not active." },
        { status: 404 }
      );
    }

    const receiverProfile = await db.collection<Profile>("profiles").findOne({
      $or: [
        { userId: targetUserIdStr },
        ...(targetUserObjId ? [{ userId: targetUserObjId as unknown as string }] : []),
      ],
      profileComplete: true,
    });

    if (!receiverProfile) {
      return NextResponse.json(
        { error: "Target peer's study profile is incomplete." },
        { status: 400 }
      );
    }

    // Rule 5: The topic must be one both users share
    const reqTopicNorm = validated.topic.trim().toLowerCase();
    const senderHasTopic = senderProfile.topics?.some(
      (t) => t.topic.trim().toLowerCase() === reqTopicNorm
    );
    const receiverHasTopic = receiverProfile.topics?.some(
      (t) => t.topic.trim().toLowerCase() === reqTopicNorm
    );

    if (!senderHasTopic || !receiverHasTopic) {
      return NextResponse.json(
        { error: "The request topic must be a study topic shared by both you and your peer." },
        { status: 400 }
      );
    }

    // Rule 6: Only ONE pending request allowed between the same two users in either direction
    const existingPending = await db.collection("requests").findOne({
      $or: [
        { fromUserId: currentUserIdStr, toUserId: targetUserIdStr },
        { fromUserId: targetUserIdStr, toUserId: currentUserIdStr },
        ...(currentUserObjId && targetUserObjId
          ? [
              { fromUserId: currentUserObjId, toUserId: targetUserObjId },
              { fromUserId: targetUserObjId, toUserId: currentUserObjId },
            ]
          : []),
      ],
      status: "pending",
    });

    if (existingPending) {
      return NextResponse.json(
        { error: "You already have a pending study request with this person." },
        { status: 409 }
      );
    }

    // Rule 7: Daily send limit (at most MAX_REQUESTS_PER_DAY per calendar day)
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const sentTodayCount = await db.collection("requests").countDocuments({
      $or: [
        { fromUserId: currentUserIdStr },
        ...(currentUserObjId ? [{ fromUserId: currentUserObjId }] : []),
      ],
      createdAt: { $gte: startOfDay },
    });

    if (sentTodayCount >= MAX_REQUESTS_PER_DAY) {
      return NextResponse.json(
        {
          error: `You have reached your daily limit of ${MAX_REQUESTS_PER_DAY} study requests. Please try again tomorrow.`,
        },
        { status: 429 }
      );
    }

    // Compute match score at send time
    const matchResult = computeStudyMatch(senderProfile, receiverProfile);
    const matchScore = matchResult ? matchResult.score : 0;

    const newRequestDoc: Omit<StudyRequest, "_id"> = {
      fromUserId: currentUserIdStr,
      toUserId: targetUserIdStr,
      topic: validated.topic,
      message: validated.message.trim(),
      status: "pending",
      matchScore,
      createdAt: new Date(),
    };

    const insertResult = await db.collection("requests").insertOne(newRequestDoc);

    return NextResponse.json(
      {
        request: {
          _id: insertResult.insertedId,
          ...newRequestDoc,
        },
        message: "Study request sent successfully!",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "received"; // "received" | "sent" | "accepted"

    const db = await getDb();
    const currentUserIdStr = session.user.id;
    const currentUserObjId = ObjectId.isValid(currentUserIdStr)
      ? new ObjectId(currentUserIdStr)
      : null;

    let filter: Record<string, unknown> = {};

    if (type === "received") {
      filter = {
        $or: [
          { toUserId: currentUserIdStr },
          ...(currentUserObjId ? [{ toUserId: currentUserObjId }] : []),
        ],
        status: "pending",
      };
    } else if (type === "sent") {
      filter = {
        $or: [
          { fromUserId: currentUserIdStr },
          ...(currentUserObjId ? [{ fromUserId: currentUserObjId }] : []),
        ],
        status: "pending",
      };
    } else if (type === "accepted") {
      filter = {
        $or: [
          { toUserId: currentUserIdStr },
          { fromUserId: currentUserIdStr },
          ...(currentUserObjId
            ? [{ toUserId: currentUserObjId }, { fromUserId: currentUserObjId }]
            : []),
        ],
        status: "accepted",
      };
    } else {
      filter = {
        $or: [
          { toUserId: currentUserIdStr },
          { fromUserId: currentUserIdStr },
        ],
      };
    }

    const rawRequests = await db
      .collection<StudyRequest>("requests")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    // Enrich with other user's public info
    const otherUserIds = Array.from(
      new Set(
        rawRequests.map((r) => {
          const from = r.fromUserId.toString();
          const to = r.toUserId.toString();
          return from === currentUserIdStr ? to : from;
        })
      )
    );

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const otherUserObjIds = otherUserIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    const usersData = await userColl
      .find(
        {
          $or: [
            { id: { $in: otherUserIds } },
            ...(otherUserObjIds.length > 0 ? [{ _id: { $in: otherUserObjIds } }] : []),
          ],
        },
        { projection: { _id: 1, id: 1, name: 1 } }
      )
      .toArray();

    const profilesData = await db
      .collection<Profile>("profiles")
      .find({
        $or: [
          { userId: { $in: otherUserIds } },
          ...(otherUserObjIds.length > 0 ? [{ userId: { $in: otherUserObjIds as unknown as string[] } }] : []),
        ],
      })
      .toArray();

    const userMap = new Map<string, { id: string; name: string }>();
    usersData.forEach((u) => {
      const id = u._id ? u._id.toString() : (u.id as string);
      userMap.set(id, { id, name: u.name || "Student" });
      if (u.id) userMap.set(u.id.toString(), { id: u.id.toString(), name: u.name || "Student" });
    });

    const profileMap = new Map<string, { institution: string }>();
    profilesData.forEach((p) => {
      const uid = p.userId?.toString();
      if (uid) profileMap.set(uid, { institution: p.institution || "" });
    });

    const enrichedRequests = rawRequests.map((r) => {
      const fromStr = r.fromUserId.toString();
      const toStr = r.toUserId.toString();
      const otherId = fromStr === currentUserIdStr ? toStr : fromStr;
      const otherUser = userMap.get(otherId) || { id: otherId, name: "Student" };
      const otherProfile = profileMap.get(otherId) || { institution: "" };

      // Helper to classify match bucket from stored matchScore
      let bucket: MatchBucket = "Low Match";
      if (r.matchScore >= 80) bucket = "Great Match";
      else if (r.matchScore >= 60) bucket = "Good Match";
      else if (r.matchScore >= 40) bucket = "Fair Match";

      return {
        _id: r._id?.toString(),
        fromUserId: fromStr,
        toUserId: toStr,
        topic: r.topic,
        message: r.message,
        status: r.status,
        matchScore: r.matchScore,
        matchBucket: bucket,
        createdAt: r.createdAt,
        respondedAt: r.respondedAt,
        isSender: fromStr === currentUserIdStr,
        otherUser: {
          id: otherUser.id,
          name: otherUser.name,
          institution: otherProfile.institution,
        },
      };
    });

    return NextResponse.json({ requests: enrichedRequests, type }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
