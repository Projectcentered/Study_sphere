import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { requestResponseSchema } from "@/lib/schemas";
import type { StudyRequest } from "@/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: "Request ID is required" }, { status: 400 });
    }

    const body = await req.json();
    const validated = requestResponseSchema.parse(body);

    const db = await getDb();
    const query = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { id }] }
      : { id };

    const studyRequest = await db.collection<StudyRequest>("requests").findOne(query);

    if (!studyRequest) {
      return NextResponse.json({ error: "Study request not found" }, { status: 404 });
    }

    const currentUserId = session.user.id;
    const reqToUserId = String(studyRequest.toUserId);

    // Rule: Only the receiver may accept or decline
    if (reqToUserId !== currentUserId) {
      return NextResponse.json(
        { error: "Only the recipient can respond to this study request." },
        { status: 403 }
      );
    }

    // Rule: Only while status is pending
    if (studyRequest.status !== "pending") {
      return NextResponse.json(
        { error: `This request is already ${studyRequest.status}.` },
        { status: 409 }
      );
    }

    const now = new Date();
    const updateResult = await db.collection<StudyRequest>("requests").findOneAndUpdate(
      query,
      {
        $set: {
          status: validated.status,
          respondedAt: now,
        },
      },
      { returnDocument: "after" }
    );

    return NextResponse.json({
      success: true,
      request: updateResult,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
