import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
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
    const currentUserId = session.user.id;
    const currentUserObjId = ObjectId.isValid(currentUserId)
      ? new ObjectId(currentUserId)
      : null;

    const db = await getDb();

    // Find all accepted requests involving current user
    const userMatchConditions: Array<Record<string, unknown>> = [
      { fromUserId: currentUserId },
      { toUserId: currentUserId },
    ];
    if (currentUserObjId) {
      userMatchConditions.push(
        { fromUserId: currentUserObjId },
        { toUserId: currentUserObjId }
      );
    }

    const acceptedRequests = await db
      .collection<StudyRequest>("requests")
      .find({
        status: "accepted",
        $or: userMatchConditions,
      })
      .toArray();

    if (acceptedRequests.length === 0) {
      return NextResponse.json({ chats: [] });
    }

    // Get all blocks involving the current user to filter blocked chats
    const blocks = await db
      .collection("blocks")
      .find({
        $or: [
          { blockerId: currentUserId },
          { blockedId: currentUserId },
          ...(currentUserObjId
            ? [
                { blockerId: currentUserObjId },
                { blockedId: currentUserObjId },
              ]
            : []),
        ],
      })
      .toArray();

    const blockedUserIds = new Set<string>();
    for (const b of blocks) {
      const bBlocker = String(b.blockerId);
      const bBlocked = String(b.blockedId);
      if (bBlocker === currentUserId) blockedUserIds.add(bBlocked);
      if (bBlocked === currentUserId) blockedUserIds.add(bBlocker);
    }

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const chats = await Promise.all(
      acceptedRequests.map(async (request) => {
        const reqFromId = String(request.fromUserId);
        const reqToId = String(request.toUserId);
        const peerUserId = reqFromId === currentUserId ? reqToId : reqFromId;

        // Skip if blocked
        if (blockedUserIds.has(peerUserId)) {
          return null;
        }

        const peerUserObjId = ObjectId.isValid(peerUserId)
          ? new ObjectId(peerUserId)
          : null;

        // Fetch peer user and profile
        const [peerUser, peerProfile] = await Promise.all([
          userColl.findOne({
            $or: [
              { id: peerUserId },
              ...(peerUserObjId ? [{ _id: peerUserObjId }] : []),
            ],
          }),
          db.collection<Profile>("profiles").findOne({
            $or: [
              { userId: peerUserId },
              ...(peerUserObjId ? [{ userId: peerUserObjId as unknown as string }] : []),
            ],
          }),
        ]);

        const requestIdStr = request._id ? request._id.toString() : "";
        const reqObjId = ObjectId.isValid(requestIdStr)
          ? new ObjectId(requestIdStr)
          : null;

        // Fetch last message for this request
        const lastMessage = await db
          .collection<Message>("messages")
          .find({
            $or: [
              { requestId: requestIdStr },
              ...(reqObjId ? [{ requestId: reqObjId }] : []),
            ],
          })
          .sort({ createdAt: -1 })
          .limit(1)
          .toArray();

        const latestMsg = lastMessage[0] || null;

        const updatedAtDate = latestMsg?.createdAt
          ? new Date(latestMsg.createdAt)
          : request.respondedAt
          ? new Date(request.respondedAt)
          : new Date(request.createdAt);

        return {
          requestId: requestIdStr,
          topic: request.topic,
          peer: {
            id: peerUserId,
            name: peerUser?.name || "Study Peer",
            institution: peerProfile?.institution || "",
            initials: getInitials(peerUser?.name || "Peer"),
            image: peerUser?.image || null,
          },
          lastMessage: latestMsg
            ? {
                text: latestMsg.text,
                createdAt:
                  latestMsg.createdAt instanceof Date
                    ? latestMsg.createdAt.toISOString()
                    : new Date(latestMsg.createdAt).toISOString(),
                senderId: String(latestMsg.senderId),
              }
            : null,
          updatedAt: updatedAtDate.toISOString(),
        };
      })
    );

    const validChats = chats.filter(Boolean) as Array<NonNullable<(typeof chats)[number]>>;

    // Sort newest first
    validChats.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    return NextResponse.json({ chats: validChats });
  } catch (error) {
    return handleApiError(error);
  }
}
