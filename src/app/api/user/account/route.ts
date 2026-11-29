import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const currentUserId = session.user.id;
    const currentUserObjId = ObjectId.isValid(currentUserId)
      ? new ObjectId(currentUserId)
      : null;

    const db = await getDb();

    const userMatch = [
      currentUserId,
      ...(currentUserObjId ? [currentUserObjId as unknown as string] : []),
    ];

    // Cascade delete across all collections
    await Promise.all([
      // 1. Study profile
      db.collection("profiles").deleteMany({
        $or: [
          { userId: currentUserId },
          ...(currentUserObjId ? [{ userId: currentUserObjId as unknown as string }] : []),
        ],
      }),
      // 2. Study requests (sent and received)
      db.collection("requests").deleteMany({
        $or: [
          { fromUserId: { $in: userMatch } },
          { toUserId: { $in: userMatch } },
        ],
      }),
      // 3. Messages sent by this user
      db.collection("messages").deleteMany({
        senderId: { $in: userMatch },
      }),
      // 4. Schedules proposed by this user
      db.collection("schedules").deleteMany({
        proposedBy: { $in: userMatch },
      }),
      // 5. Blocks involving this user (either direction)
      db.collection("blocks").deleteMany({
        $or: [
          { blockerId: { $in: userMatch } },
          { blockedId: { $in: userMatch } },
        ],
      }),
      // 6. Reports filed by this user
      db.collection("reports").deleteMany({
        reporterId: { $in: userMatch },
      }),
      // 7. Sessions and OAuth accounts
      db.collection("session").deleteMany({
        $or: [
          { userId: currentUserId },
          ...(currentUserObjId ? [{ userId: currentUserObjId as unknown as string }] : []),
        ],
      }),
      db.collection("account").deleteMany({
        $or: [
          { userId: currentUserId },
          ...(currentUserObjId ? [{ userId: currentUserObjId as unknown as string }] : []),
        ],
      }),
    ]);

    // 8. Delete user record from user/users collection
    const userQuery = currentUserObjId
      ? { $or: [{ _id: currentUserObjId }, { id: currentUserId }] }
      : { id: currentUserId };

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    if (hasUserColl) {
      await db.collection("user").deleteOne(userQuery);
    }
    const hasUsersColl = await db.listCollections({ name: "users" }).hasNext();
    if (hasUsersColl) {
      await db.collection("users").deleteOne(userQuery);
    }

    return NextResponse.json({
      success: true,
      message: "Your account and all associated data have been permanently deleted.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
