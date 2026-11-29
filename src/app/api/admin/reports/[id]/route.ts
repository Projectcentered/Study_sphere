import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireAdmin, handleApiError } from "@/lib/session";
import type { Report } from "@/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin({ isApi: true, headers: req.headers });
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: "Report ID is required" }, { status: 400 });
    }

    const body = await req.json();
    const status = body?.status;
    if (status !== "open" && status !== "reviewed") {
      return NextResponse.json(
        { error: "Status must be either 'open' or 'reviewed'." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const query = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { id }] }
      : { id };

    const updateDoc: Record<string, unknown> = {
      status,
    };
    if (status === "reviewed") {
      updateDoc.reviewedBy = session.user.id;
      updateDoc.reviewedAt = new Date();
    } else {
      updateDoc.reviewedBy = null;
      updateDoc.reviewedAt = null;
    }

    const result = await db.collection<Report>("reports").findOneAndUpdate(
      query,
      { $set: updateDoc },
      { returnDocument: "after" }
    );

    if (!result) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, report: result });
  } catch (error) {
    return handleApiError(error);
  }
}
