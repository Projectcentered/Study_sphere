import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, ObjectId, Db } from "mongodb";
import { NextRequest } from "next/server";
import { auth, resetAuthInstance } from "@/lib/auth";
import { ensureIndexes } from "../mongodb";
import { GET as getMessages, POST as postMessage } from "../../app/api/messages/route";
import { GET as getChats } from "../../app/api/chats/route";

describe("StudySphere Chat & Messaging Integration Tests", () => {
  let mongod: MongoMemoryServer;
  let mongoClient: MongoClient;
  let testDb: Db;

  let userAId: string;
  let userBId: string;
  let userCId: string; // 3rd user

  let userASessionCookie: string;
  let userBSessionCookie: string;
  let userCSessionCookie: string;

  let acceptedRequestId: string;
  let pendingRequestId: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create({
      instance: {
        dbName: "studysphere_chat_test",
      },
    });
    const uri = mongod.getUri();
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB_NAME = "studysphere_chat_test";
    process.env.BETTER_AUTH_SECRET = "super_secret_test_key_minimum_32_characters_long_123456";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";

    resetAuthInstance();

    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    testDb = mongoClient.db("studysphere_chat_test");
    await ensureIndexes(testDb);

    // 1. Create User A
    const userA = await auth.api.signUpEmail({
      body: {
        name: "Aarav Sharma",
        email: "aarav.chat@college.edu",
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
    await testDb.collection("profiles").insertOne({
      userId: userAId,
      institution: "IIT Bombay",
      topics: [{ topic: "JavaScript", level: "beginner", studyingSince: 10 }],
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "Learning JavaScript",
      profileComplete: true,
      createdAt: new Date(),
    });

    const signInA = await auth.api.signInEmail({
      body: { email: "aarav.chat@college.edu", password: "Password123!" },
      asResponse: true,
    });
    userASessionCookie = signInA.headers.get("set-cookie") || "";

    // 2. Create User B
    const userB = await auth.api.signUpEmail({
      body: {
        name: "Diya Patel",
        email: "diya.chat@college.edu",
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
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "Building frontend apps",
      profileComplete: true,
      createdAt: new Date(),
    });

    const signInB = await auth.api.signInEmail({
      body: { email: "diya.chat@college.edu", password: "Password123!" },
      asResponse: true,
    });
    userBSessionCookie = signInB.headers.get("set-cookie") || "";

    // 3. Create User C (Third user, not part of conversation)
    const userC = await auth.api.signUpEmail({
      body: {
        name: "Kabir Mehta",
        email: "kabir.chat@college.edu",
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
      topics: [{ topic: "Python", level: "intermediate", studyingSince: 50 }],
      availability: [{ day: "tue", slot: "evening" }],
      goal: "exam",
      bio: "Python student",
      profileComplete: true,
      createdAt: new Date(),
    });

    const signInC = await auth.api.signInEmail({
      body: { email: "kabir.chat@college.edu", password: "Password123!" },
      asResponse: true,
    });
    userCSessionCookie = signInC.headers.get("set-cookie") || "";

    // 4. Create an Accepted Study Request between A and B
    const acceptedReq = await testDb.collection("requests").insertOne({
      fromUserId: userAId,
      toUserId: userBId,
      topic: "JavaScript",
      message: "Hey Diya, want to pair on JavaScript?",
      status: "accepted",
      matchScore: 88,
      createdAt: new Date(Date.now() - 3600000),
      respondedAt: new Date(Date.now() - 3500000),
    });
    acceptedRequestId = acceptedReq.insertedId.toString();

    // 5. Create a Pending Request between A and C (for testing unaccepted chat access)
    const pendingReq = await testDb.collection("requests").insertOne({
      fromUserId: userAId,
      toUserId: userCId,
      topic: "Other",
      message: "Pending request",
      status: "pending",
      matchScore: 40,
      createdAt: new Date(),
    });
    pendingRequestId = pendingReq.insertedId.toString();
  });

  afterAll(async () => {
    if (mongoClient) await mongoClient.close();
    if (mongod) await mongod.stop();
  });

  it("User A can send a message in the accepted request", async () => {
    const req = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: userASessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: "Hi Diya! Ready to study JavaScript functions today?",
      }),
    });

    const res = await postMessage(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.message).toBeDefined();
    expect(data.message.text).toBe("Hi Diya! Ready to study JavaScript functions today?");
    expect(data.message.senderId).toBe(userAId);
  });

  it("User B sees User A's message in GET /api/messages", async () => {
    const req = new NextRequest(
      `http://localhost:3000/api/messages?requestId=${acceptedRequestId}`,
      {
        method: "GET",
        headers: { cookie: userBSessionCookie },
      }
    );

    const res = await getMessages(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.messages).toHaveLength(1);
    expect(data.messages[0].text).toContain("Ready to study JavaScript functions");
    expect(data.peer.name).toBe("Aarav Sharma");
    expect(data.topic).toBe("JavaScript");
  });

  it("Enforces rate limiting of at most 1 message per second per user", async () => {
    // Attempt to send immediately after another message
    const req = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: userASessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: "Spamming another message immediately",
      }),
    });

    const res = await postMessage(req);
    expect(res.status).toBe(429);
    const data = await res.json();
    expect(data.error).toContain("1 message/second limit");
  });

  it("User B sends a reply message after waiting for the rate limit window", async () => {
    const req = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: userBSessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: "Yes, Aarav! Let's cover closures and arrow functions.",
      }),
    });

    const res = await postMessage(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.message.senderId).toBe(userBId);
  });

  it("Delta polling with 'after' parameter returns only newer messages", async () => {
    // Fetch all messages first
    const allReq = new NextRequest(
      `http://localhost:3000/api/messages?requestId=${acceptedRequestId}`,
      {
        method: "GET",
        headers: { cookie: userASessionCookie },
      }
    );
    const allRes = await getMessages(allReq);
    const allData = await allRes.json();
    expect(allData.messages).toHaveLength(2);

    const firstMsgTime = allData.messages[0].createdAt;

    // Delta poll with after = firstMsgTime
    const deltaReq = new NextRequest(
      `http://localhost:3000/api/messages?requestId=${acceptedRequestId}&after=${encodeURIComponent(
        firstMsgTime
      )}`,
      {
        method: "GET",
        headers: { cookie: userASessionCookie },
      }
    );
    const deltaRes = await getMessages(deltaReq);
    const deltaData = await deltaRes.json();

    expect(deltaData.messages).toHaveLength(1);
    expect(deltaData.messages[0].text).toContain("Let's cover closures");
  });

  it("Rejects access with 403 when a third user (User C) tries to read or post messages", async () => {
    // 1. GET attempt by User C
    const getReq = new NextRequest(
      `http://localhost:3000/api/messages?requestId=${acceptedRequestId}`,
      {
        method: "GET",
        headers: { cookie: userCSessionCookie },
      }
    );
    const getRes = await getMessages(getReq);
    expect(getRes.status).toBe(403);
    const getData = await getRes.json();
    expect(getData.error).toContain("authorized");

    // 2. POST attempt by User C
    const postReq = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: userCSessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: "Intruder message",
      }),
    });
    const postRes = await postMessage(postReq);
    expect(postRes.status).toBe(403);
  });

  it("Rejects chat access if the study request is not accepted (pending)", async () => {
    const req = new NextRequest(
      `http://localhost:3000/api/messages?requestId=${pendingRequestId}`,
      {
        method: "GET",
        headers: { cookie: userASessionCookie },
      }
    );
    const res = await getMessages(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toContain("accepted");
  });

  it("GET /api/chats returns accepted conversation list with last message preview", async () => {
    const req = new NextRequest("http://localhost:3000/api/chats", {
      method: "GET",
      headers: { cookie: userASessionCookie },
    });
    const res = await getChats(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.chats).toHaveLength(1);
    expect(data.chats[0].peer.name).toBe("Diya Patel");
    expect(data.chats[0].topic).toBe("JavaScript");
    expect(data.chats[0].lastMessage).toBeDefined();
    expect(data.chats[0].lastMessage.text).toContain("closures and arrow functions");
  });

  it("Rejects message send and read if either user blocks the other", async () => {
    // Insert block in DB: User B blocks User A
    await testDb.collection("blocks").insertOne({
      blockerId: userBId,
      blockedId: userAId,
      createdAt: new Date(),
    });

    // User A attempts to read messages -> 403
    const getReq = new NextRequest(
      `http://localhost:3000/api/messages?requestId=${acceptedRequestId}`,
      {
        method: "GET",
        headers: { cookie: userASessionCookie },
      }
    );
    const getRes = await getMessages(getReq);
    expect(getRes.status).toBe(403);

    // User A attempts to send message -> 403
    const postReq = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: userASessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: "Are you still there?",
      }),
    });
    const postRes = await postMessage(postReq);
    expect(postRes.status).toBe(403);

    // GET /api/chats excludes the blocked conversation
    const chatReq = new NextRequest("http://localhost:3000/api/chats", {
      method: "GET",
      headers: { cookie: userASessionCookie },
    });
    const chatRes = await getChats(chatReq);
    const chatData = await chatRes.json();
    expect(chatData.chats).toHaveLength(0);
  });

  it("Validates message text length (1 to 1000 characters)", async () => {
    // Remove block for validation check
    await testDb.collection("blocks").deleteMany({});

    // Empty text
    const emptyReq = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: userASessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: "",
      }),
    });
    const emptyRes = await postMessage(emptyReq);
    expect(emptyRes.status).toBe(400);

    // Over 1000 characters
    const longText = "a".repeat(1001);
    const longReq = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: userASessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: longText,
      }),
    });
    const longRes = await postMessage(longReq);
    expect(longRes.status).toBe(400);
  });
});
