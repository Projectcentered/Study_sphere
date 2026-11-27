import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { isAtLeast18 } from "@/lib/age";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { dateOfBirth } = body;

    if (!dateOfBirth) {
      return NextResponse.json(
        { error: "Date of birth is required." },
        { status: 400 }
      );
    }

    const parsedDob = new Date(dateOfBirth);
    if (isNaN(parsedDob.getTime())) {
      return NextResponse.json(
        { error: "Invalid date format." },
        { status: 400 }
      );
    }

    if (!isAtLeast18(parsedDob)) {
      return NextResponse.json(
        { error: "You must be 18 years of age or older to use StudySphere." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const updateResult = await db.collection("user").updateOne(
      { id: session.user.id },
      {
        $set: {
          dateOfBirth: parsedDob,
          updatedAt: new Date(),
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      // Also check _id fallback if id matches _id
      await db.collection("user").updateOne(
        { email: session.user.email },
        {
          $set: {
            dateOfBirth: parsedDob,
            updatedAt: new Date(),
          },
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Date of birth confirmed successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while confirming date of birth." },
      { status: 500 }
    );
  }
}
