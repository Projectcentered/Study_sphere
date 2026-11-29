import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, ObjectId, Db } from "mongodb";
import { NextRequest } from "next/server";
import { auth, resetAuthInstance } from "@/lib/auth";
import { ensureIndexes } from "../mongodb";
import { GET as getProfiles, POST as postProfiles } from "../../app/api/profiles/route";

describe("Profile Onboarding & Edit Flow Integration Tests", () => {
  let mongod: MongoMemoryServer;
  let mongoClient: MongoClient;
  let testDb: Db;

  let testUserId: string;
  let sessionCookie: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create({
      instance: {
        dbName: "studysphere_profile_flow_test",
      },
    });
    const uri = mongod.getUri();
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB_NAME = "studysphere_profile_flow_test";
    process.env.BETTER_AUTH_SECRET = "super_secret_test_key_minimum_32_characters_long_123456";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";

    resetAuthInstance();

    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    testDb = mongoClient.db("studysphere_profile_flow_test");

    await ensureIndexes(testDb);

    // Sign up a new student user (18+)
    const newUser = await auth.api.signUpEmail({
      body: {
        name: "Pooja Hegde",
        email: "pooja@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2002-09-10"),
      } as unknown as { name: string; email: string; password: string },
    });
    testUserId = newUser.user.id;

    // Verify email and activate
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(testUserId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-09-10") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(testUserId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-09-10") } }
    );

    // Sign in to obtain session cookie
    const signInRes = await auth.api.signInEmail({
      body: { email: "pooja@college.edu", password: "Password123!" },
      asResponse: true,
    });
    sessionCookie = signInRes.headers.get("set-cookie") || "";
  }, 60000);

  afterAll(async () => {
    if (mongoClient) await mongoClient.close();
    if (mongod) await mongod.stop();
  });

  it("new user initially has no profile (profile is null)", async () => {
    const req = new NextRequest("http://localhost:3000/api/profiles", {
      headers: {
        cookie: sessionCookie,
        accept: "application/json",
      },
    });

    const res = await getProfiles(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.profile).toBeNull();
  });

  it("completing onboarding wizard saves profile and marks profileComplete true in MongoDB", async () => {
    const wizardPayload = {
      institution: "Delhi Technological University",
      topics: [
        {
          topic: "Python",
          level: "beginner",
          studyingSince: "2026-10-01",
        },
        {
          topic: "DSA",
          level: "intermediate",
          studyingSince: "2026-08-15",
        },
      ],
      availability: [
        { day: "mon", slot: "evening" },
        { day: "wed", slot: "evening" },
        { day: "sat", slot: "morning" },
      ],
      goal: "skill",
      bio: "Learning Python backend and practicing DSA questions on weekends.",
    };

    const req = new NextRequest("http://localhost:3000/api/profiles", {
      method: "POST",
      headers: {
        cookie: sessionCookie,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(wizardPayload),
    });

    const res = await postProfiles(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.profile).toBeDefined();
    expect(data.profile.profileComplete).toBe(true);

    // Verify directly in MongoDB
    const dbDoc = await testDb.collection("profiles").findOne({
      userId: testUserId,
    });
    expect(dbDoc).not.toBeNull();
    expect(dbDoc?.profileComplete).toBe(true);
    expect(dbDoc?.institution).toBe("Delhi Technological University");
    expect(dbDoc?.topics.length).toBe(2);
    expect(dbDoc?.availability.length).toBe(3);
    expect(dbDoc?.goal).toBe("skill");
    expect(dbDoc?.bio).toBe("Learning Python backend and practicing DSA questions on weekends.");
  });

  it("reload /dashboard/profile (GET /api/profiles) returns the pre-filled values", async () => {
    const req = new NextRequest("http://localhost:3000/api/profiles", {
      headers: {
        cookie: sessionCookie,
        accept: "application/json",
      },
    });

    const res = await getProfiles(req);
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data.profile).not.toBeNull();
    expect(data.profile.institution).toBe("Delhi Technological University");
    expect(data.profile.topics[0].topic).toBe("Python");
    expect(data.profile.topics[1].topic).toBe("DSA");
    expect(data.profile.availability.length).toBe(3);
    expect(data.profile.bio).toContain("Learning Python backend");
  });

  it("editing a field (e.g. updated bio and new topic) persists to database", async () => {
    const updatedPayload = {
      institution: "Delhi Technological University",
      topics: [
        {
          topic: "Python",
          level: "intermediate", // level increased
          studyingSince: "2026-10-01",
        },
        {
          topic: "DSA",
          level: "intermediate",
          studyingSince: "2026-08-15",
        },
        {
          topic: "Machine Learning",
          level: "beginner",
          studyingSince: "2026-11-20",
        },
      ],
      availability: [
        { day: "mon", slot: "evening" },
        { day: "wed", slot: "evening" },
        { day: "fri", slot: "night" },
        { day: "sat", slot: "morning" },
      ],
      goal: "exam",
      bio: "Updated: Focusing on Python ML and competitive DSA for upcoming placements.",
    };

    const req = new NextRequest("http://localhost:3000/api/profiles", {
      method: "POST",
      headers: {
        cookie: sessionCookie,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(updatedPayload),
    });

    const res = await postProfiles(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.profile.topics.length).toBe(3);
    expect(data.profile.goal).toBe("exam");
    expect(data.profile.bio).toBe("Updated: Focusing on Python ML and competitive DSA for upcoming placements.");

    // Confirm in MongoDB
    const updatedDoc = await testDb.collection("profiles").findOne({ userId: testUserId });
    expect(updatedDoc?.topics.length).toBe(3);
    expect(updatedDoc?.topics[0].level).toBe("intermediate");
    expect(updatedDoc?.goal).toBe("exam");
    expect(updatedDoc?.bio).toContain("Updated: Focusing on Python ML");
  });
});
