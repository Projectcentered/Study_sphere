import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { blockInputSchema } from "@/lib/schemas";
import { checkRateLimit } from "@/lib/rate-limit";
import type { Block } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const currentUserId = session.user.id;
    const currentUserObjId = ObjectId.isValid(currentUserId)
      ? new ObjectId(currentUserId)
      : null;

    const db = await getDb();
    const blocks = await db
      .collection<Block>("blocks")
      .find({
        $or: [
          { blockerId: currentUserId },
          ...(currentUserObjId ? [{ blockerId: currentUserObjId as unknown as string }] : []),
        ],
      })
      .sort({ createdAt: -1 })
      .toArray();

    if (blocks.length === 0) {
      return NextResponse.json({ blocks: [] });
    }

    const blockedIds = Array.from(new Set(blocks.map((b) => String(b.blockedId))));
    const blockedObjIds = blockedIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const users = await userColl
      .find(
        {
          $or: [
            { id: { $in: blockedIds } },
            ...(blockedObjIds.length > 0 ? [{ _id: { $in: blockedObjIds } }] : []),
          ],
        },
        { projection: { _id: 1, id: 1, name: 1, email: 1 } }
      )
      .toArray();

    const userMap = new Map<string, { id: string; name: string; email?: string }>();
    users.forEach((u) => {
      const id = u._id ? u._id.toString() : String(u.id);
      const data = { id, name: u.name || "User", email: u.email || "" };
      userMap.set(id, data);
      if (u.id) userMap.set(String(u.id), data);
    });

    const enrichedBlocks = blocks.map((b) => {
      const bId = String(b.blockedId);
      const user = userMap.get(bId) || { id: bId, name: "User", email: "" };
      return {
        _id: b._id ? b._id.toString() : "",
        blockedId: bId,
        blockedUser: user,
        createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : new Date(b.createdAt).toISOString(),
      };
    });

    return NextResponse.json({ blocks: enrichedBlocks });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const currentUserId = session.user.id;

    // Rate limiting: max 20 block requests per 5 minutes per user
    const rl = await checkRateLimit({
      key: `block:${currentUserId}`,
      max: 20,
      windowMs: 5 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many block requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const validated = blockInputSchema.parse(body);
    const targetUserId = validated.blockedId;

    if (currentUserId === targetUserId) {
      return NextResponse.json(
        { error: "You cannot block yourself." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const targetObjId = ObjectId.isValid(targetUserId)
      ? new ObjectId(targetUserId)
      : null;

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const targetUser = await userColl.findOne({
      $or: [
        { id: targetUserId },
        ...(targetObjId ? [{ _id: targetObjId }] : []),
      ],
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "Target user not found." },
        { status: 404 }
      );
    }

    const now = new Date();
    await db.collection<Block>("blocks").updateOne(
      {
        blockerId: currentUserId,
        blockedId: targetUserId,
      },
      {
        $setOnInsert: {
          blockerId: currentUserId,
          blockedId: targetUserId,
          createdAt: now,
        },
      },
      { upsert: true }
    );

    return NextResponse.json(
      { success: true, message: "User blocked successfully." },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const currentUserId = session.user.id;
    const currentUserObjId = ObjectId.isValid(currentUserId)
      ? new ObjectId(currentUserId)
      : null;

    let targetUserId = req.nextUrl.searchParams.get("blockedId");
    if (!targetUserId) {
      try {
        const body = await req.json();
        targetUserId = body?.blockedId;
      } catch {
        // query param was checked
      }
    }

    if (!targetUserId) {
      return NextResponse.json(
        { error: "Missing blockedId in query parameter or request body." },
        { status: 400 }
      );
    }

    const targetObjId = ObjectId.isValid(targetUserId)
      ? new ObjectId(targetUserId)
      : null;

    const db = await getDb();

    const deleteConditions: Array<Record<string, unknown>> = [
      { blockerId: currentUserId, blockedId: targetUserId },
      ...(currentUserObjId
        ? [{ blockerId: currentUserObjId as unknown as string, blockedId: targetUserId }]
        : []),
      ...(targetObjId
        ? [{ blockerId: currentUserId, blockedId: targetObjId as unknown as string }]
        : []),
    ];

    const result = await db
      .collection<Block>("blocks")
      .deleteMany({ $or: deleteConditions });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Block record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User unblocked successfully.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
