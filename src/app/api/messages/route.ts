import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { messageInputSchema } from "@/lib/schemas";
import type { Message, StudyRequest, Profile } from "@/types";

function getInitials(name?: string): string {
  if (!name) return "P";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const { searchParams } = new URL(req.url);
    const requestId = searchParams.get("requestId");
    const after = searchParams.get("after");

    if (!requestId) {
      return NextResponse.json(
        { error: "Query parameter 'requestId' is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const reqObjId = ObjectId.isValid(requestId) ? new ObjectId(requestId) : null;
    const requestQuery = reqObjId
      ? { $or: [{ _id: reqObjId }, { id: requestId }] }
      : { id: requestId };

    const studyRequest = await db
      .collection<StudyRequest>("requests")
      .findOne(requestQuery);

    if (!studyRequest) {
      return NextResponse.json(
        { error: "Study request not found." },
        { status: 404 }
      );
    }

    // Rule: The request must have status "accepted"
    if (studyRequest.status !== "accepted") {
      return NextResponse.json(
        { error: "Chat is only available for accepted study requests." },
        { status: 403 }
      );
    }

    const currentUserId = session.user.id;
    const reqFromUserId = String(studyRequest.fromUserId);
    const reqToUserId = String(studyRequest.toUserId);

    // Rule: Current user must be one of the two participants
    if (currentUserId !== reqFromUserId && currentUserId !== reqToUserId) {
      return NextResponse.json(
        { error: "You are not authorized to view messages for this conversation." },
        { status: 403 }
      );
    }

    // Rule: Neither user has blocked the other
    const blockConditions: Array<Record<string, unknown>> = [
      { blockerId: reqFromUserId, blockedId: reqToUserId },
      { blockerId: reqToUserId, blockedId: reqFromUserId },
    ];
    if (ObjectId.isValid(reqFromUserId)) {
      blockConditions.push(
        { blockerId: new ObjectId(reqFromUserId) as unknown as string, blockedId: reqToUserId },
        { blockerId: reqToUserId, blockedId: new ObjectId(reqFromUserId) as unknown as string }
      );
    }
    if (ObjectId.isValid(reqToUserId)) {
      blockConditions.push(
        { blockerId: reqFromUserId, blockedId: new ObjectId(reqToUserId) as unknown as string },
        { blockerId: new ObjectId(reqToUserId) as unknown as string, blockedId: reqFromUserId }
      );
    }

    const isBlocked = await db.collection("blocks").findOne({ $or: blockConditions });
    if (isBlocked) {
      return NextResponse.json(
        { error: "This conversation is unavailable because of a block." },
        { status: 403 }
      );
    }

    // Query messages: oldest first
    const msgReqQuery: Record<string, unknown> = {
      $or: [
        { requestId: requestId },
        ...(reqObjId ? [{ requestId: reqObjId }, { requestId: reqObjId.toString() }] : []),
      ],
    };

    if (after) {
      const afterDate = new Date(after);
      if (!isNaN(afterDate.getTime())) {
        msgReqQuery.createdAt = { $gt: afterDate };
      }
    }

    const messages = await db
      .collection<Message>("messages")
      .find(msgReqQuery)
      .sort({ createdAt: 1 })
      .toArray();

    const serializedMessages = messages.map((m) => ({
      _id: m._id ? m._id.toString() : "",
      requestId: m.requestId ? m.requestId.toString() : requestId,
      senderId: m.senderId ? m.senderId.toString() : "",
      text: m.text,
      createdAt:
        m.createdAt instanceof Date ? m.createdAt.toISOString() : new Date(m.createdAt).toISOString(),
    }));

    // Identify peer
    const peerUserId = currentUserId === reqFromUserId ? reqToUserId : reqFromUserId;
    const peerUserObjId = ObjectId.isValid(peerUserId) ? new ObjectId(peerUserId) : null;

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const peerUser = await userColl.findOne({
      $or: [
        { id: peerUserId },
        ...(peerUserObjId ? [{ _id: peerUserObjId }] : []),
      ],
    });

    const peerProfile = await db.collection<Profile>("profiles").findOne({
      $or: [
        { userId: peerUserId },
        ...(peerUserObjId ? [{ userId: peerUserObjId as unknown as string }] : []),
      ],
    });

    return NextResponse.json({
      messages: serializedMessages,
      peer: {
        id: peerUserId,
        name: peerUser?.name || "Study Peer",
        institution: peerProfile?.institution || "",
        initials: getInitials(peerUser?.name || "Peer"),
        image: peerUser?.image || null,
      },
      topic: studyRequest.topic,
      requestId: studyRequest._id ? studyRequest._id.toString() : requestId,
      status: studyRequest.status,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const body = await req.json();
    const validated = messageInputSchema.parse(body);

    const db = await getDb();
    const requestId = validated.requestId;
    const reqObjId = ObjectId.isValid(requestId) ? new ObjectId(requestId) : null;
    const requestQuery = reqObjId
      ? { $or: [{ _id: reqObjId }, { id: requestId }] }
      : { id: requestId };

    const studyRequest = await db
      .collection<StudyRequest>("requests")
      .findOne(requestQuery);

    if (!studyRequest) {
      return NextResponse.json(
        { error: "Study request not found." },
        { status: 404 }
      );
    }

    // Rule: Request must have status "accepted"
    if (studyRequest.status !== "accepted") {
      return NextResponse.json(
        { error: "You can only send messages in an accepted study request." },
        { status: 403 }
      );
    }

    const currentUserId = session.user.id;
    const reqFromUserId = String(studyRequest.fromUserId);
    const reqToUserId = String(studyRequest.toUserId);

    // Rule: Current user must be one of the two users in that request
    if (currentUserId !== reqFromUserId && currentUserId !== reqToUserId) {
      return NextResponse.json(
        { error: "You are not a participant in this conversation." },
        { status: 403 }
      );
    }

    // Rule: Neither user has blocked the other
    const blockConditions: Array<Record<string, unknown>> = [
      { blockerId: reqFromUserId, blockedId: reqToUserId },
      { blockerId: reqToUserId, blockedId: reqFromUserId },
    ];
    if (ObjectId.isValid(reqFromUserId)) {
      blockConditions.push(
        { blockerId: new ObjectId(reqFromUserId) as unknown as string, blockedId: reqToUserId },
        { blockerId: reqToUserId, blockedId: new ObjectId(reqFromUserId) as unknown as string }
      );
    }
    if (ObjectId.isValid(reqToUserId)) {
      blockConditions.push(
        { blockerId: reqFromUserId, blockedId: new ObjectId(reqToUserId) as unknown as string },
        { blockerId: new ObjectId(reqToUserId) as unknown as string, blockedId: reqFromUserId }
      );
    }

    const isBlocked = await db.collection("blocks").findOne({ $or: blockConditions });
    if (isBlocked) {
      return NextResponse.json(
        { error: "Cannot send message because one of the users has blocked the other." },
        { status: 403 }
      );
    }

    // Rule: At most 1 message per second per user (Rate limiting)
    const oneSecondAgo = new Date(Date.now() - 1000);
    const recentMessage = await db.collection<Message>("messages").findOne({
      senderId: currentUserId,
      createdAt: { $gte: oneSecondAgo },
    });

    if (recentMessage) {
      return NextResponse.json(
        { error: "Please wait a moment before sending another message (1 message/second limit)." },
        { status: 429 }
      );
    }

    const now = new Date();
    const finalRequestIdStr = studyRequest._id ? studyRequest._id.toString() : requestId;

    const messageDoc: Message = {
      requestId: finalRequestIdStr,
      senderId: currentUserId,
      text: validated.text.trim(),
      createdAt: now,
    };

    const insertResult = await db.collection<Message>("messages").insertOne(messageDoc);

    return NextResponse.json(
      {
        message: {
          _id: insertResult.insertedId.toString(),
          requestId: finalRequestIdStr,
          senderId: currentUserId,
          text: messageDoc.text,
          createdAt: now.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
