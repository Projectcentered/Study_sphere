import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, ObjectId, Db } from "mongodb";
import { NextRequest } from "next/server";
import { auth, resetAuthInstance } from "@/lib/auth";
import { ensureIndexes } from "../mongodb";
import { GET as getPeers } from "../../app/api/peers/route";
import { GET as getPeerDetail } from "../../app/api/peers/[id]/route";

describe("Find Peers & Peer Detail Integration Tests", () => {
  let mongod: MongoMemoryServer;
  let mongoClient: MongoClient;
  let testDb: Db;

  let userAId: string; // Current user
  let userBId: string; // Very similar peer (JS beginner, same slots, same goal -> ~88 score)
  let userCId: string; // Partly similar peer (JS advanced, 1 slot, different goal -> ~35 score)
  let userDId: string; // No shared topic peer (Python only)

  let userASessionCookie: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create({
      instance: {
        dbName: "studysphere_find_peers_test",
      },
    });
    const uri = mongod.getUri();
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB_NAME = "studysphere_find_peers_test";
    process.env.BETTER_AUTH_SECRET = "super_secret_test_key_minimum_32_characters_long_123456";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";

    resetAuthInstance();

    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    testDb = mongoClient.db("studysphere_find_peers_test");
    await ensureIndexes(testDb);

    // 1. Create User A (Current user)
    const userA = await auth.api.signUpEmail({
      body: {
        name: "Aarav Sharma",
        email: "aarav@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2002-05-15"),
      } as unknown as { name: string; email: string; password: string },
    });
    userAId = userA.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(userAId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-05-15") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(userAId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-05-15") } }
    );

    // User A Profile: JavaScript beginner, 10 days, mon morning + wed evening, goal: skill
    await testDb.collection("profiles").insertOne({
      userId: userAId,
      institution: "IIT Bombay",
      topics: [{ topic: "JavaScript", level: "beginner", studyingSince: 10 }],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "wed", slot: "evening" },
      ],
      goal: "skill",
      bio: "Learning JS fundamentals.",
      profileComplete: true,
      createdAt: new Date(),
    });

    const signInA = await auth.api.signInEmail({
      body: { email: "aarav@college.edu", password: "Password123!" },
      asResponse: true,
    });
    userASessionCookie = signInA.headers.get("set-cookie") || "";

    // 2. Create User B (Very similar: JS beginner, 20 days, same 2 slots, same goal)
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
    await testDb.collection("profiles").insertOne({
      userId: userBId,
      institution: "BITS Pilani",
      topics: [{ topic: "JavaScript", level: "beginner", studyingSince: 20 }],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "wed", slot: "evening" },
      ],
      goal: "skill",
      bio: "Building frontend React projects.",
      profileComplete: true,
      createdAt: new Date(),
    });

    // 3. Create User C (Partly similar: JS advanced, 200 days, 1 slot, goal: exam)
    const userC = await auth.api.signUpEmail({
      body: {
        name: "Kabir Mehta",
        email: "kabir@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2001-11-05"),
      } as unknown as { name: string; email: string; password: string },
    });
    userCId = userC.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(userCId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2001-11-05") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(userCId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2001-11-05") } }
    );
    await testDb.collection("profiles").insertOne({
      userId: userCId,
      institution: "Delhi University",
      topics: [{ topic: "JavaScript", level: "advanced", studyingSince: 200 }],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "sat", slot: "night" },
      ],
      goal: "exam",
      bio: "Preparing for full-stack engineering interviews.",
      profileComplete: true,
      createdAt: new Date(),
    });

    // 4. Create User D (No shared topic: Python only)
    const userD = await auth.api.signUpEmail({
      body: {
        name: "Rohan Verma",
        email: "rohan@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2002-01-10"),
      } as unknown as { name: string; email: string; password: string },
    });
    userDId = userD.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(userDId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-01-10") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(userDId) },
      { $set: { emailVerified: true, status: "active", dateOfBirth: new Date("2002-01-10") } }
    );
    await testDb.collection("profiles").insertOne({
      userId: userDId,
      institution: "IIT Delhi",
      topics: [{ topic: "Python", level: "intermediate", studyingSince: 30 }],
      availability: [{ day: "fri", slot: "night" }],
      goal: "other",
      bio: "Only interested in Python data science.",
      profileComplete: true,
      createdAt: new Date(),
    });
  }, 60000);

  afterAll(async () => {
    if (mongoClient) await mongoClient.close();
    if (mongod) await mongod.stop();
  });

  it("returns peers ranked by score (highest first)", async () => {
    const req = new NextRequest("http://localhost:3000/api/peers", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const res = await getPeers(req);
    expect(res.status).toBe(200);
    const data = await res.json();

    // User B (88) must be first, User C (35) must be second
    expect(data.peers.length).toBe(2);
    expect(data.peers[0].user.id).toBe(userBId);
    expect(data.peers[0].match.score).toBe(88);
    expect(data.peers[0].match.bucket).toBe("Great Match");

    expect(data.peers[1].user.id).toBe(userCId);
    expect(data.peers[1].match.score).toBe(35);
    expect(data.peers[1].match.bucket).toBe("Low Match");
  });

  it("does not include the no-shared-topic user (User D)", async () => {
    const req = new NextRequest("http://localhost:3000/api/peers", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const res = await getPeers(req);
    const data = await res.json();

    const hasUserD = data.peers.some((p: { user: { id: string } }) => p.user.id === userDId);
    expect(hasUserD).toBe(false);
  });

  it("does not include current user (User A) in their own results", async () => {
    const req = new NextRequest("http://localhost:3000/api/peers", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const res = await getPeers(req);
    const data = await res.json();

    const hasUserA = data.peers.some((p: { user: { id: string } }) => p.user.id === userAId);
    expect(hasUserA).toBe(false);
  });

  it("filters peers correctly by skill level", async () => {
    // Filter level=beginner -> only User B
    const reqBeginner = new NextRequest("http://localhost:3000/api/peers?level=beginner", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });
    const resBeginner = await getPeers(reqBeginner);
    const dataBeginner = await resBeginner.json();
    expect(dataBeginner.peers.length).toBe(1);
    expect(dataBeginner.peers[0].user.id).toBe(userBId);

    // Filter level=advanced -> only User C
    const reqAdvanced = new NextRequest("http://localhost:3000/api/peers?level=advanced", {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });
    const resAdvanced = await getPeers(reqAdvanced);
    const dataAdvanced = await resAdvanced.json();
    expect(dataAdvanced.peers.length).toBe(1);
    expect(dataAdvanced.peers[0].user.id).toBe(userCId);
  });

  it("detail route /api/peers/[id] never returns dateOfBirth, email or private fields", async () => {
    const req = new NextRequest(`http://localhost:3000/api/peers/${userBId}`, {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const res = await getPeerDetail(req, { params: Promise.resolve({ id: userBId }) });
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data.peer).toBeDefined();
    expect(data.peer.name).toBe("Diya Patel");
    expect(data.peer.institution).toBe("BITS Pilani");
    expect(data.peer.topics.length).toBe(1);
    expect(data.match.score).toBe(88);

    // Strict privacy checks
    expect(data.peer.email).toBeUndefined();
    expect(data.peer.dateOfBirth).toBeUndefined();
    expect(data.peer.password).toBeUndefined();
    expect(data.peer.role).toBeUndefined();
  });

  it("detail route returns 404 for no-shared-topic user", async () => {
    const req = new NextRequest(`http://localhost:3000/api/peers/${userDId}`, {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const res = await getPeerDetail(req, { params: Promise.resolve({ id: userDId }) });
    expect(res.status).toBe(404);
  });

  it("detail route returns 400 when attempting to view oneself", async () => {
    const req = new NextRequest(`http://localhost:3000/api/peers/${userAId}`, {
      headers: {
        cookie: userASessionCookie,
        accept: "application/json",
      },
    });

    const res = await getPeerDetail(req, { params: Promise.resolve({ id: userAId }) });
    expect(res.status).toBe(400);
  });
});
