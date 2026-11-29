import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { reportInputSchema } from "@/lib/schemas";
import { checkRateLimit } from "@/lib/rate-limit";
import type { Report } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const currentUserId = session.user.id;

    // Rate limiting: max 5 reports per 10 minutes per user
    const rl = await checkRateLimit({
      key: `report:${currentUserId}`,
      max: 5,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many reports submitted. Please wait before submitting another report." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const validated = reportInputSchema.parse(body);

    if (currentUserId === validated.reportedUserId) {
      return NextResponse.json(
        { error: "You cannot report your own account." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const targetObjId = ObjectId.isValid(validated.reportedUserId)
      ? new ObjectId(validated.reportedUserId)
      : null;

    const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
    const userColl = hasUserColl ? db.collection("user") : db.collection("users");

    const targetUser = await userColl.findOne({
      $or: [
        { id: validated.reportedUserId },
        ...(targetObjId ? [{ _id: targetObjId }] : []),
      ],
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "Target reported user not found." },
        { status: 404 }
      );
    }

    const now = new Date();
    const newReport: Report = {
      reporterId: currentUserId,
      reportedUserId: validated.reportedUserId,
      reason: validated.reason,
      details: validated.details || "",
      status: "open",
      createdAt: now,
    };

    const result = await db.collection<Report>("reports").insertOne(newReport);

    return NextResponse.json(
      {
        success: true,
        reportId: result.insertedId.toString(),
        message: "Thank you for helping keep StudySphere safe. Our admin team will review this report.",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
