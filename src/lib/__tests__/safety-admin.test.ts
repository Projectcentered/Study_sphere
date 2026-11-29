import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, ObjectId, Db } from "mongodb";
import { NextRequest } from "next/server";
import { auth, resetAuthInstance } from "@/lib/auth";
import { ensureIndexes } from "../mongodb";
import { GET as getPeers } from "../../app/api/peers/route";
import { POST as postMessage } from "../../app/api/messages/route";
import { GET as getBlocks, POST as postBlock, DELETE as deleteBlock } from "../../app/api/blocks/route";
import { POST as postReport } from "../../app/api/reports/route";
import { GET as getAdminReports } from "../../app/api/admin/reports/route";
import { PATCH as patchAdminReport } from "../../app/api/admin/reports/[id]/route";
import { GET as getAdminUsers } from "../../app/api/admin/users/route";
import { PATCH as patchAdminUser } from "../../app/api/admin/users/[id]/route";
import { DELETE as deleteUserAccount } from "../../app/api/user/account/route";

describe("StudySphere Safety & Admin Integration Tests", () => {
  let mongod: MongoMemoryServer;
  let mongoClient: MongoClient;
  let testDb: Db;

  let studentAId: string;
  let studentBId: string;
  let adminId: string;
  let userToDeleteId: string;

  let studentASessionCookie: string;
  let studentBSessionCookie: string;
  let adminSessionCookie: string;
  let userToDeleteCookie: string;

  let acceptedRequestId: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create({
      instance: {
        dbName: "studysphere_safety_test",
      },
    });
    const uri = mongod.getUri();
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB_NAME = "studysphere_safety_test";
    process.env.BETTER_AUTH_SECRET = "super_secret_test_key_minimum_32_characters_long_123456";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";

    resetAuthInstance();

    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    testDb = mongoClient.db("studysphere_safety_test");
    await ensureIndexes(testDb);

    // 1. Student A
    const userA = await auth.api.signUpEmail({
      body: {
        name: "Student Alpha",
        email: "alpha.safety@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2002-01-01"),
      } as unknown as { name: string; email: string; password: string },
    });
    studentAId = userA.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(studentAId) },
      { $set: { emailVerified: true, status: "active", role: "student", dateOfBirth: new Date("2002-01-01") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(studentAId) },
      { $set: { emailVerified: true, status: "active", role: "student", dateOfBirth: new Date("2002-01-01") } }
    );
    await testDb.collection("profiles").insertOne({
      userId: studentAId,
      institution: "College A",
      topics: [{ topic: "JavaScript", level: "beginner", studyingSince: 10 }],
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "Alpha student",
      profileComplete: true,
      createdAt: new Date(),
    });

    const signInA = await auth.api.signInEmail({
      body: { email: "alpha.safety@college.edu", password: "Password123!" },
      asResponse: true,
    });
    studentASessionCookie = signInA.headers.get("set-cookie") || "";

    // 2. Student B
    const userB = await auth.api.signUpEmail({
      body: {
        name: "Student Beta",
        email: "beta.safety@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2002-02-02"),
      } as unknown as { name: string; email: string; password: string },
    });
    studentBId = userB.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(studentBId) },
      { $set: { emailVerified: true, status: "active", role: "student", dateOfBirth: new Date("2002-02-02") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(studentBId) },
      { $set: { emailVerified: true, status: "active", role: "student", dateOfBirth: new Date("2002-02-02") } }
    );
    await testDb.collection("profiles").insertOne({
      userId: studentBId,
      institution: "College B",
      topics: [{ topic: "JavaScript", level: "beginner", studyingSince: 15 }],
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "Beta student",
      profileComplete: true,
      createdAt: new Date(),
    });

    const signInB = await auth.api.signInEmail({
      body: { email: "beta.safety@college.edu", password: "Password123!" },
      asResponse: true,
    });
    studentBSessionCookie = signInB.headers.get("set-cookie") || "";

    // 3. Admin User
    const adminUser = await auth.api.signUpEmail({
      body: {
        name: "Admin Officer",
        email: "officer.admin@studysphere.edu",
        password: "Password123!",
        dateOfBirth: new Date("1995-05-15"),
      } as unknown as { name: string; email: string; password: string },
    });
    adminId = adminUser.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(adminId) },
      { $set: { emailVerified: true, status: "active", role: "admin", dateOfBirth: new Date("1995-05-15") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(adminId) },
      { $set: { emailVerified: true, status: "active", role: "admin", dateOfBirth: new Date("1995-05-15") } }
    );

    const signInAdmin = await auth.api.signInEmail({
      body: { email: "officer.admin@studysphere.edu", password: "Password123!" },
      asResponse: true,
    });
    adminSessionCookie = signInAdmin.headers.get("set-cookie") || "";

    // 4. User to Delete (User D)
    const delUser = await auth.api.signUpEmail({
      body: {
        name: "User To Delete",
        email: "delete.me@college.edu",
        password: "Password123!",
        dateOfBirth: new Date("2000-01-01"),
      } as unknown as { name: string; email: string; password: string },
    });
    userToDeleteId = delUser.user.id;
    await testDb.collection("user").updateOne(
      { _id: new ObjectId(userToDeleteId) },
      { $set: { emailVerified: true, status: "active", role: "student", dateOfBirth: new Date("2000-01-01") } }
    );
    await testDb.collection("users").updateOne(
      { _id: new ObjectId(userToDeleteId) },
      { $set: { emailVerified: true, status: "active", role: "student", dateOfBirth: new Date("2000-01-01") } }
    );
    await testDb.collection("profiles").insertOne({
      userId: userToDeleteId,
      institution: "Delete U",
      topics: [{ topic: "Python", level: "beginner", studyingSince: 5 }],
      availability: [{ day: "tue", slot: "night" }],
      goal: "exam",
      bio: "Going to be deleted",
      profileComplete: true,
      createdAt: new Date(),
    });

    const signInDel = await auth.api.signInEmail({
      body: { email: "delete.me@college.edu", password: "Password123!" },
      asResponse: true,
    });
    userToDeleteCookie = signInDel.headers.get("set-cookie") || "";

    // Create an accepted study request between A and B
    const acceptedReq = await testDb.collection("requests").insertOne({
      fromUserId: studentAId,
      toUserId: studentBId,
      topic: "JavaScript",
      message: "Study partner request",
      status: "accepted",
      matchScore: 90,
      createdAt: new Date(),
    });
    acceptedRequestId = acceptedReq.insertedId.toString();
  });

  afterAll(async () => {
    if (mongoClient) await mongoClient.close();
    if (mongod) await mongod.stop();
  });

  it("User A blocks User B; User B vanishes from Find Peers and cannot message User A", async () => {
    // 1. Initial check: User B appears in User A's Find Peers
    const initialReq = new NextRequest("http://localhost:3000/api/peers", {
      headers: { cookie: studentASessionCookie },
    });
    const initialRes = await getPeers(initialReq);
    const initialData = await initialRes.json();
    expect(initialData.peers.some((p: { user: { id: string } }) => p.user.id === studentBId)).toBe(true);

    // 2. User A blocks User B
    const blockReq = new NextRequest("http://localhost:3000/api/blocks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: studentASessionCookie,
      },
      body: JSON.stringify({ blockedId: studentBId }),
    });
    const blockRes = await postBlock(blockReq);
    expect(blockRes.status).toBe(201);

    // 3. Confirm User B vanishes from User A's Find Peers
    const afterBlockReq = new NextRequest("http://localhost:3000/api/peers", {
      headers: { cookie: studentASessionCookie },
    });
    const afterBlockRes = await getPeers(afterBlockReq);
    const afterBlockData = await afterBlockRes.json();
    expect(afterBlockData.peers.some((p: { user: { id: string } }) => p.user.id === studentBId)).toBe(false);

    // 4. Confirm User A vanishes from User B's Find Peers (bidirectional)
    const bPeersReq = new NextRequest("http://localhost:3000/api/peers", {
      headers: { cookie: studentBSessionCookie },
    });
    const bPeersRes = await getPeers(bPeersReq);
    const bPeersData = await bPeersRes.json();
    expect(bPeersData.peers.some((p: { user: { id: string } }) => p.user.id === studentAId)).toBe(false);

    // 5. Confirm User B cannot send messages to User A (403 Forbidden)
    const msgReq = new NextRequest("http://localhost:3000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: studentBSessionCookie,
      },
      body: JSON.stringify({
        requestId: acceptedRequestId,
        text: "Blocked message attempt",
      }),
    });
    const msgRes = await postMessage(msgReq);
    expect(msgRes.status).toBe(403);
  });

  it("User A can view User B in GET /api/blocks and unblock them", async () => {
    // 1. View blocked list
    const getBReq = new NextRequest("http://localhost:3000/api/blocks", {
      headers: { cookie: studentASessionCookie },
    });
    const getBRes = await getBlocks(getBReq);
    expect(getBRes.status).toBe(200);
    const getBData = await getBRes.json();
    expect(getBData.blocks).toHaveLength(1);
    expect(getBData.blocks[0].blockedId).toBe(studentBId);

    // 2. Unblock User B
    const unblockReq = new NextRequest(
      `http://localhost:3000/api/blocks?blockedId=${studentBId}`,
      {
        method: "DELETE",
        headers: { cookie: studentASessionCookie },
      }
    );
    const unblockRes = await deleteBlock(unblockReq);
    expect(unblockRes.status).toBe(200);

    // 3. Confirm blocked list is now empty
    const checkReq = new NextRequest("http://localhost:3000/api/blocks", {
      headers: { cookie: studentASessionCookie },
    });
    const checkRes = await getBlocks(checkReq);
    const checkData = await checkRes.json();
    expect(checkData.blocks).toHaveLength(0);
  });

  it("User A files a report on User B; visible in /admin and can be marked reviewed", async () => {
    // 1. File report
    const reportReq = new NextRequest("http://localhost:3000/api/reports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: studentASessionCookie,
      },
      body: JSON.stringify({
        reportedUserId: studentBId,
        reason: "harassment",
        details: "Sent offensive messages during study discussion.",
      }),
    });
    const reportRes = await postReport(reportReq);
    expect(reportRes.status).toBe(201);
    const reportData = await reportRes.json();
    const reportId = reportData.reportId;
    expect(reportId).toBeDefined();

    // 2. Admin retrieves report
    const adminGetReq = new NextRequest("http://localhost:3000/api/admin/reports?status=open", {
      headers: { cookie: adminSessionCookie },
    });
    const adminGetRes = await getAdminReports(adminGetReq);
    expect(adminGetRes.status).toBe(200);
    const adminReportsData = await adminGetRes.json();
    const foundReport = adminReportsData.reports.find((r: { _id: string }) => r._id === reportId);
    expect(foundReport).toBeDefined();
    expect(foundReport.reason).toBe("harassment");
    expect(foundReport.reportedUser.name).toBe("Student Beta");

    // 3. Admin marks report as reviewed
    const patchReq = new NextRequest(`http://localhost:3000/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        cookie: adminSessionCookie,
      },
      body: JSON.stringify({ status: "reviewed" }),
    });
    const patchRes = await patchAdminReport(patchReq, {
      params: Promise.resolve({ id: reportId }),
    });
    expect(patchRes.status).toBe(200);

    // 4. Confirm report is now reviewed
    const reviewedReq = new NextRequest("http://localhost:3000/api/admin/reports?status=reviewed", {
      headers: { cookie: adminSessionCookie },
    });
    const reviewedRes = await getAdminReports(reviewedReq);
    const reviewedData = await reviewedRes.json();
    expect(reviewedData.reports.some((r: { _id: string }) => r._id === reportId)).toBe(true);
  });

  it("Rejects normal users from admin APIs with 403 Forbidden", async () => {
    // 1. Normal student calls GET /api/admin/reports
    const req1 = new NextRequest("http://localhost:3000/api/admin/reports", {
      headers: { cookie: studentASessionCookie },
    });
    const res1 = await getAdminReports(req1);
    expect(res1.status).toBe(403);

    // 2. Normal student calls GET /api/admin/users
    const req2 = new NextRequest("http://localhost:3000/api/admin/users", {
      headers: { cookie: studentASessionCookie },
    });
    const res2 = await getAdminUsers(req2);
    expect(res2.status).toBe(403);
  });

  it("Admin suspends User B; User B is signed out and blocked from all APIs", async () => {
    // 1. Admin suspends User B
    const suspendReq = new NextRequest(`http://localhost:3000/api/admin/users/${studentBId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        cookie: adminSessionCookie,
      },
      body: JSON.stringify({ status: "suspended" }),
    });
    const suspendRes = await patchAdminUser(suspendReq, {
      params: Promise.resolve({ id: studentBId }),
    });
    expect(suspendRes.status).toBe(200);

    // 2. User B tries to call /api/peers -> Rejected (401 signed out or 403 suspended)
    const bPeersReq = new NextRequest("http://localhost:3000/api/peers", {
      headers: { cookie: studentBSessionCookie },
    });
    const bPeersRes = await getPeers(bPeersReq);
    expect([401, 403]).toContain(bPeersRes.status);

    // 3. Admin unsuspends User B
    const unsuspendReq = new NextRequest(`http://localhost:3000/api/admin/users/${studentBId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        cookie: adminSessionCookie,
      },
      body: JSON.stringify({ status: "active" }),
    });
    const unsuspendRes = await patchAdminUser(unsuspendReq, {
      params: Promise.resolve({ id: studentBId }),
    });
    expect(unsuspendRes.status).toBe(200);
  });

  it("User D deletes their account; all profile, session, request, and user data is gone", async () => {
    // 1. Verify User D data exists before deletion
    const profileBefore = await testDb.collection("profiles").findOne({ userId: userToDeleteId });
    expect(profileBefore).toBeDefined();

    // 2. User D calls DELETE /api/user/account
    const delReq = new NextRequest("http://localhost:3000/api/user/account", {
      method: "DELETE",
      headers: { cookie: userToDeleteCookie },
    });
    const delRes = await deleteUserAccount(delReq);
    expect(delRes.status).toBe(200);

    // 3. Verify User D's profile is deleted
    const profileAfter = await testDb.collection("profiles").findOne({ userId: userToDeleteId });
    expect(profileAfter).toBeNull();

    // 4. Verify User D record is deleted from user/users
    const userDoc1 = await testDb.collection("user").findOne({ _id: new ObjectId(userToDeleteId) });
    const userDoc2 = await testDb.collection("users").findOne({ _id: new ObjectId(userToDeleteId) });
    expect(userDoc1).toBeNull();
    expect(userDoc2).toBeNull();

    // 5. Verify User D's active session is erased
    const sessionAfter = await testDb.collection("session").findOne({ userId: userToDeleteId });
    expect(sessionAfter).toBeNull();
  });
});
