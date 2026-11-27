import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, ObjectId, Db } from "mongodb";
import { NextRequest } from "next/server";
import { auth, resetAuthInstance } from "@/lib/auth";
import { ensureIndexes } from "../mongodb";
import { GET as getProfiles, POST as postProfiles } from "../../app/api/profiles/route";
import { GET as getPeers } from "../../app/api/peers/route";

describe("API Routes Real DB Integration Tests", () => {
  let mongod: MongoMemoryServer;
  let mongoClient: MongoClient;
  let testDb: Db;

  let userAId: string;
  let userBId: string;
  let userCId: string;
  let userASessionCookie: string;
  let userBSessionCookie: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create({
      instance: {
        dbName: "studysphere_api_test",
      },
    });
    const uri = mongod.getUri();
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB_NAME = "studysphere_api_test";
    process.env.BETTER_AUTH_SECRET = "super_secret_test_key_minimum_32_characters_long_123456";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";

    resetAuthInstance();

    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    testDb = mongoClient.db("studysphere_api_test");

    // Initialize indexes
    await ensureIndexes(testDb);

    // Seed User A (Active student)
    const userA = await auth.api.signUpEmail({
      body: {
        name: "Aarav Sharma",
        email: "aarav@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2002-05-15"),
      } as unknown as { name: string; email: string; password: string },
    });
    userAId = userA.user.id;
    // Mark email verified and active in DB
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(userAId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-05-15") } }
    );
    // Also update users collection if different
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(userAId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-05-15") } }
    );

    // Sign in to get session cookie
    const signInA = await auth.api.signInEmail({
      body: { email: "aarav@college.edu", password: "Password123!" },
      asResponse: true,
    });
    userASessionCookie = signInA.headers.get("set-cookie") || "";

    // Seed User B (Active peer)
    const userB = await auth.api.signUpEmail({
      body: {
        name: "Diya Patel",
        email: "diya@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2003-08-20"),
      } as unknown as { name: string; email: string; password: string },
    });
    userBId = userB.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(userBId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2003-08-20") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(userBId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2003-08-20") } }
    );

    const signInB = await auth.api.signInEmail({
      body: { email: "diya@college.edu", password: "Password123!" },
      asResponse: true,
    });
    userBSessionCookie = signInB.headers.get("set-cookie") || "";

    // Seed User C (Blocked peer)
    const userC = await auth.api.signUpEmail({
      body: {
        name: "Rohan Verma",
        email: "rohan@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2001-01-10"),
      } as unknown as { name: string; email: string; password: string },
    });
    userCId = userC.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(userCId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2001-01-10") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(userCId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2001-01-10") } }
    );
  }, 60000);

  afterAll(async () => {
    if (mongoClient) await mongoClient.close();
    if (mongod) await mongod.stop();
  });

  it("GET /api/profiles returns 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/profiles", {
      headers: { accept: "application/json" },
    });
    const res = await getProfiles(req);
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toContain("Unauthorized");
  });

  it("POST /api/profiles returns 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/profiles", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        topics: [{ topic: "JavaScript", level: "beginner", studyingSince: 10 }],
        availability: [{ day: "mon", slot: "morning" }],
        goal: "skill",
      }),
    });
    const res = await postProfiles(req);
    expect(res.status).toBe(401);
  });

  it("GET /api/peers returns 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/peers", {
      headers: { accept: "application/json" },
    });
    const res = await getPeers(req);
    expect(res.status).toBe(401);
  });

  it("GET /api/profiles returns null profile for new user", async () => {
    const req = new NextRequest("http://localhost:3000/api/profiles", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });
    const res = await getProfiles(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.profile).toBeNull();
  });

  it("POST /api/profiles creates profile and computes profileComplete", async () => {
    const payload = {
      institution: "IIT Bombay",
      topics: [
        { topic: "JavaScript", level: "beginner", studyingSince: 10 },
        { topic: "DSA", level: "intermediate", studyingSince: 40 },
      ],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "wed", slot: "evening" },
      ],
      goal: "skill",
      bio: "Aspiring full-stack engineer looking for a study buddy.",
    };

    const req = new NextRequest("http://localhost:3000/api/profiles", {
      method: "POST",
      headers: {
        cookie: userASessionCookie,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const res = await postProfiles(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.profile).toBeDefined();
    expect(data.profile.userId).toBe(userAId);
    expect(data.profile.profileComplete).toBe(true);
    expect(data.profile.topics.length).toBe(2);
    expect(data.profile.institution).toBe("IIT Bombay");
  });

  it("GET /api/profiles returns the created profile", async () => {
    const req = new NextRequest("http://localhost:3000/api/profiles", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });
    const res = await getProfiles(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.profile).not.toBeNull();
    expect(data.profile.userId).toBe(userAId);
    expect(data.profile.profileComplete).toBe(true);
    expect(data.profile.goal).toBe("skill");
  });

  it("GET /api/peers ranks matching peers by score and filters blocked users", async () => {
    // 1. Create complete profile for User B (Matches on JavaScript beginner, 20 days, same slots, same goal)
    const payloadB = {
      institution: "BITS Pilani",
      topics: [
        { topic: "JavaScript", level: "beginner", studyingSince: 20 },
      ],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "wed", slot: "evening" },
      ],
      goal: "skill",
      bio: "Learning JavaScript fundamentals.",
    };

    const reqPostB = new NextRequest("http://localhost:3000/api/profiles", {
      method: "POST",
      headers: {
        cookie: userBSessionCookie,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(payloadB),
    });
    const resPostB = await postProfiles(reqPostB);
    expect(resPostB.status).toBe(200);

    // 2. Create complete profile for User C (Blocked)
    await testDb.collection("profiles").insertOne({
      userId: userCId,
      topics: [{ topic: "JavaScript", level: "beginner", studyingSince: 15 }],
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "Blocked user profile",
      profileComplete: true,
      createdAt: new Date(),
    });

    // Insert block between User A and User C
    await testDb.collection("blocks").insertOne({
      blockerId: userAId,
      blockedId: userCId,
      createdAt: new Date(),
    });

    // 3. User A queries /api/peers
    const reqPeers = new NextRequest("http://localhost:3000/api/peers", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const resPeers = await getPeers(reqPeers);
    expect(resPeers.status).toBe(200);
    const data = await resPeers.json();

    expect(data.total).toBe(1);
    expect(data.peers.length).toBe(1);

    const peer = data.peers[0];
    expect(peer.user.id).toBe(userBId);
    expect(peer.user.name).toBe("Diya Patel");
    // Matches Test Case 1: Score 88 ("Great Match")!
    expect(peer.match.score).toBe(88);
    expect(peer.match.bucket).toBe("Great Match");

    // Confirm User C was excluded because of block
    const hasBlockedUser = data.peers.some((p: { user: { id: string } }) => p.user.id === userCId);
    expect(hasBlockedUser).toBe(false);
  });

  it("GET /api/peers supports query filters (topic, level)", async () => {
    // Filter with topic=JavaScript
    const reqFiltered = new NextRequest("http://localhost:3000/api/peers?topic=JavaScript&level=beginner", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const resFiltered = await getPeers(reqFiltered);
    expect(resFiltered.status).toBe(200);
    const data = await resFiltered.json();
    expect(data.peers.length).toBe(1);

    // Filter with non-matching topic=Machine Learning
    const reqNoMatch = new NextRequest("http://localhost:3000/api/peers?topic=Machine+Learning", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const resNoMatch = await getPeers(reqNoMatch);
    expect(resNoMatch.status).toBe(200);
    const noMatchData = await resNoMatch.json();
    expect(noMatchData.peers.length).toBe(0);
  });
});
