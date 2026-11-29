import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireAdmin, handleApiError } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin({ isApi: true, headers: req.headers });

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const status = searchParams.get("status") || "all";

    const db = await getDb();
    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const filter: Record<string, unknown> = {};

    if (status === "active" || status === "suspended") {
      filter.status = status;
    }

    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }

    const rawUsers = await userColl
      .find(filter, {
        projection: {
          _id: 1,
          id: 1,
          name: 1,
          email: 1,
          role: 1,
          status: 1,
          createdAt: 1,
          statusUpdatedAt: 1,
          statusUpdatedBy: 1,
        },
      })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    const users = rawUsers.map((u) => ({
      id: u._id ? u._id.toString() : String(u.id),
      name: u.name || "Student",
      email: u.email || "",
      role: u.role || "student",
      status: u.status || "active",
      createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : new Date(u.createdAt).toISOString(),
      statusUpdatedAt: u.statusUpdatedAt
        ? u.statusUpdatedAt instanceof Date
          ? u.statusUpdatedAt.toISOString()
          : new Date(u.statusUpdatedAt).toISOString()
        : null,
      statusUpdatedBy: u.statusUpdatedBy || null,
    }));

    return NextResponse.json({ users });
  } catch (error) {
    return handleApiError(error);
  }
}
