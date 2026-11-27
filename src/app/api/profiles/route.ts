import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireUser, handleApiError } from "@/lib/session";
import { profileInputSchema } from "@/lib/schemas";
import type { Profile } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const db = await getDb();

    const userIdStr = session.user.id;
    const userObjId = ObjectId.isValid(userIdStr) ? new ObjectId(userIdStr) : null;

    const profile = await db.collection<Profile>("profiles").findOne({
      $or: [
        { userId: userIdStr },
        ...(userObjId ? [{ userId: userObjId as unknown as string }] : []),
      ],
    });

    return NextResponse.json({ profile: profile || null }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser({ isApi: true, headers: req.headers });
    const body = await req.json();

    const validated = profileInputSchema.parse(body);

    const isComplete = Boolean(
      validated.topics &&
        validated.topics.length >= 1 &&
        validated.availability &&
        validated.availability.length >= 1 &&
        validated.goal &&
        validated.goal.trim().length > 0
    );

    const db = await getDb();
    const userIdStr = session.user.id;
    const userObjId = ObjectId.isValid(userIdStr) ? new ObjectId(userIdStr) : null;

    const now = new Date();

    // Standardize topic dates
    const standardizedTopics = validated.topics.map((t) => ({
      ...t,
      studyingSince:
        typeof t.studyingSince === "number"
          ? t.studyingSince
          : new Date(t.studyingSince),
    }));

    const updateDoc = {
      institution: validated.institution?.trim() || "",
      topics: standardizedTopics,
      availability: validated.availability,
      goal: validated.goal,
      bio: validated.bio?.trim() || "",
      profileComplete: isComplete,
      updatedAt: now,
    };

    const filter = {
      $or: [
        { userId: userIdStr },
        ...(userObjId ? [{ userId: userObjId as unknown as string }] : []),
      ],
    };

    const result = await db.collection<Profile>("profiles").findOneAndUpdate(
      filter,
      {
        $set: {
          ...updateDoc,
          userId: userIdStr,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
      }
    );

    return NextResponse.json(
      {
        profile: result,
        message: "Profile updated successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
