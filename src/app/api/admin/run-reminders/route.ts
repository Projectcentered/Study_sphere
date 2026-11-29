import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireAdmin, handleApiError } from "@/lib/session";
import type { Schedule } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    const isCronAuthorized =
      cronSecret && authHeader === `Bearer ${cronSecret}`;

    if (!isCronAuthorized) {
      await requireAdmin({ isApi: true, headers: req.headers });
    }

    const db = await getDb();
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find confirmed schedules starting within next 24 hours that haven't had reminders sent
    const upcomingSchedules = await db
      .collection<Schedule>("schedules")
      .find({
        status: "confirmed",
        reminderSentAt: { $exists: false },
        startsAt: { $gte: now, $lte: in24Hours },
      })
      .toArray();

    let sentCount = 0;
    for (const sched of upcomingSchedules) {
      if (sched._id) {
        const idQuery = ObjectId.isValid(sched._id)
          ? new ObjectId(sched._id)
          : (sched._id as unknown as ObjectId);
        await db.collection("schedules").updateOne(
          { _id: idQuery },
          { $set: { reminderSentAt: new Date() } }
        );
        sentCount++;
      }
    }

    return NextResponse.json({
      success: true,
      processed: upcomingSchedules.length,
      sent: sentCount,
      message: `Checked session reminders. Sent ${sentCount} upcoming session alerts.`,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
