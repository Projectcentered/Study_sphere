import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireAdmin, handleApiError } from "@/lib/session";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin({ isApi: true, headers: req.headers });
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    if (session.user.id === id) {
      return NextResponse.json(
        { error: "You cannot suspend or modify your own administrator account." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const status = body?.status;
    if (status !== "active" && status !== "suspended") {
      return NextResponse.json(
        { error: "Status must be either 'active' or 'suspended'." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const userObjId = ObjectId.isValid(id) ? new ObjectId(id) : null;
    const userQuery = userObjId
      ? { $or: [{ _id: userObjId }, { id }] }
      : { id };

    const updateFields = {
      status,
      statusUpdatedAt: new Date(),
      statusUpdatedBy: session.user.id,
    };

    // Update both user collections if present
    const hasUser = await db.listCollections({ name: "user" }).hasNext();
    if (hasUser) {
      await db.collection("user").updateOne(userQuery, { $set: updateFields });
    }
    const hasUsers = await db.listCollections({ name: "users" }).hasNext();
    if (hasUsers) {
      await db.collection("users").updateOne(userQuery, { $set: updateFields });
    }

    // If suspended, invalidate all active Better Auth sessions for this user immediately
    if (status === "suspended") {
      const sessionQuery = userObjId
        ? { $or: [{ userId: id }, { userId: userObjId as unknown as string }] }
        : { userId: id };
      await db.collection("session").deleteMany(sessionQuery);
    }

    return NextResponse.json({
      success: true,
      message: `User status updated to ${status}.`,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
