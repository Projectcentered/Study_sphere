import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireAdmin, handleApiError } from "@/lib/session";
import type { Report } from "@/types";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin({ isApi: true, headers: req.headers });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "all";

    const db = await getDb();
    const query: Record<string, unknown> = {};
    if (status === "open" || status === "reviewed") {
      query.status = status;
    }

    const reports = await db
      .collection<Report>("reports")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    if (reports.length === 0) {
      return NextResponse.json({ reports: [] });
    }

    const userIds = Array.from(
      new Set([
        ...reports.map((r) => String(r.reporterId)),
        ...reports.map((r) => String(r.reportedUserId)),
      ])
    );

    const userObjIds = userIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const users = await userColl
      .find(
        {
          $or: [
            { id: { $in: userIds } },
            ...(userObjIds.length > 0 ? [{ _id: { $in: userObjIds } }] : []),
          ],
        },
        { projection: { _id: 1, id: 1, name: 1, email: 1, status: 1 } }
      )
      .toArray();

    const userMap = new Map<string, { id: string; name: string; email: string; status: string }>();
    users.forEach((u) => {
      const id = u._id ? u._id.toString() : String(u.id);
      const data = {
        id,
        name: u.name || "Student",
        email: u.email || "",
        status: u.status || "active",
      };
      userMap.set(id, data);
      if (u.id) userMap.set(String(u.id), data);
    });

    const enriched = reports.map((r) => {
      const reporterIdStr = String(r.reporterId);
      const reportedIdStr = String(r.reportedUserId);
      return {
        _id: r._id ? r._id.toString() : "",
        reason: r.reason,
        details: r.details || "",
        status: r.status,
        createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : new Date(r.createdAt).toISOString(),
        reviewedAt: r.reviewedAt instanceof Date ? r.reviewedAt.toISOString() : r.reviewedAt ? new Date(r.reviewedAt).toISOString() : null,
        reporter: userMap.get(reporterIdStr) || { id: reporterIdStr, name: "Unknown", email: "" },
        reportedUser: userMap.get(reportedIdStr) || { id: reportedIdStr, name: "Unknown", email: "", status: "active" },
      };
    });

    return NextResponse.json({ reports: enriched });
  } catch (error) {
    return handleApiError(error);
  }
}
