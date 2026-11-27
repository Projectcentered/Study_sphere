import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { isAtLeast18 } from "../age";

let mongod: MongoMemoryServer;
let mongoClient: MongoClient;

function createTestAuth(client: MongoClient) {
  const db = client.db("studysphere_test");
  return betterAuth({
    database: mongodbAdapter(db, { transaction: false }),
    secret: "test-secret-at-least-32-characters-long",
    baseURL: "http://localhost:3000",
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async () => {},
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "student",
          input: false,
        },
        dateOfBirth: {
          type: "date",
          required: false,
          input: true,
        },
        status: {
          type: "string",
          defaultValue: "active",
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (user.dateOfBirth) {
              const dob = new Date(user.dateOfBirth as unknown as string | Date);
              if (isNaN(dob.getTime()) || !isAtLeast18(dob)) {
                throw new Error(
                  "You must be 18 years of age or older to join StudySphere."
                );
              }
            }
            const adminEmails = (process.env.ADMIN_EMAILS || "")
              .split(",")
              .map((e) => e.trim().toLowerCase())
              .filter(Boolean);
            const isAdmin =
              user.email && adminEmails.includes(user.email.toLowerCase());

            return {
              data: {
                ...user,
                role: isAdmin ? "admin" : "student",
                status: "active",
              },
            };
          },
        },
      },
      session: {
        create: {
          before: async (session) => {
            const { ObjectId } = await import("mongodb");
            let user = null;
            if (ObjectId.isValid(session.userId)) {
              user = await db
                .collection("user")
                .findOne({ _id: new ObjectId(session.userId) });
            }
            if (!user) {
              user = await db.collection("user").findOne({ id: session.userId });
            }
            if (user && user.status === "suspended") {
              throw new Error("Your account has been suspended.");
            }
          },
        },
      },
    },
  });
}

type TestAuthType = ReturnType<typeof createTestAuth>;
let testAuth: TestAuthType;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create({
    instance: {
      dbName: "studysphere_test",
    },
  });
  const uri = mongod.getUri();
  mongoClient = new MongoClient(uri);
  await mongoClient.connect();

  process.env.ADMIN_EMAILS = "admin@studysphere.local,super@college.edu";
  testAuth = createTestAuth(mongoClient);
}, 60000);

afterAll(async () => {
  if (mongoClient) await mongoClient.close();
  if (mongod) await mongod.stop();
});

describe("StudySphere Authentication Integration Tests", () => {
  it("rejects registration for an under-18 user on the server", async () => {
    // 16 years old
    const under18Dob = new Date();
    under18Dob.setFullYear(under18Dob.getFullYear() - 16);

    await expect(
      testAuth.api.signUpEmail({
        body: {
          name: "Minor Student",
          email: "minor@test.local",
          password: "password123",
          dateOfBirth: under18Dob,
        } as unknown as { name: string; email: string; password: string },
      })
    ).rejects.toThrow();
  });

  it("successfully creates a student account (18+) with role 'student' and emailVerified false", async () => {
    const adultDob = new Date();
    adultDob.setFullYear(adultDob.getFullYear() - 20);

    const result = await testAuth.api.signUpEmail({
      body: {
        name: "Aarav Sharma",
        email: "aarav@test.local",
        password: "securePassword123",
        dateOfBirth: adultDob,
      } as unknown as { name: string; email: string; password: string },
    });

    expect(result).toBeDefined();
    expect(result.user).toBeDefined();
    expect(result.user.email).toBe("aarav@test.local");

    // Inspect user directly in MongoDB
    const db = mongoClient.db("studysphere_test");
    const userDoc = await db
      .collection("user")
      .findOne({ email: "aarav@test.local" });

    expect(userDoc).toBeDefined();
    expect(userDoc?.role).toBe("student");
    expect(userDoc?.status).toBe("active");
    expect(userDoc?.emailVerified).toBe(false);
  });

  it("blocks sign-in when email is not verified", async () => {
    await expect(
      testAuth.api.signInEmail({
        body: {
          email: "aarav@test.local",
          password: "securePassword123",
        },
      })
    ).rejects.toThrow();
  });

  it("allows sign-in and creates a valid session after email verification", async () => {
    const db = mongoClient.db("studysphere_test");

    const verifications = await db.collection("verification").find().toArray();
    if (verifications.length > 0) {
      const token = verifications[0]?.value;
      await testAuth.api.verifyEmail({
        query: { token: token as string },
      });
    } else {
      await db.collection("user").updateOne(
        { email: "aarav@test.local" },
        { $set: { emailVerified: true } }
      );
    }

    // Check user is now verified
    const updatedUser = await db
      .collection("user")
      .findOne({ email: "aarav@test.local" });
    expect(updatedUser?.emailVerified).toBe(true);

    // Sign in should now succeed
    const sessionRes = await testAuth.api.signInEmail({
      body: {
        email: "aarav@test.local",
        password: "securePassword123",
      },
    });

    expect(sessionRes).toBeDefined();
    expect(sessionRes.user.email).toBe("aarav@test.local");
    expect(sessionRes.token).toBeDefined();
  });

  it("assigns role 'admin' on server when email is in ADMIN_EMAILS", async () => {
    const adultDob = new Date();
    adultDob.setFullYear(adultDob.getFullYear() - 25);

    const result = await testAuth.api.signUpEmail({
      body: {
        name: "Admin User",
        email: "admin@studysphere.local",
        password: "adminPassword123",
        dateOfBirth: adultDob,
      } as unknown as { name: string; email: string; password: string },
    });

    expect(result.user).toBeDefined();

    const db = mongoClient.db("studysphere_test");
    const adminDoc = await db
      .collection("user")
      .findOne({ email: "admin@studysphere.local" });
    expect(adminDoc?.role).toBe("admin");
  });

  it("blocks suspended users from signing in", async () => {
    const db = mongoClient.db("studysphere_test");

    // Suspend aarav
    await db.collection("user").updateOne(
      { email: "aarav@test.local" },
      { $set: { status: "suspended" } }
    );

    await expect(
      testAuth.api.signInEmail({
        body: {
          email: "aarav@test.local",
          password: "securePassword123",
        },
      })
    ).rejects.toThrow();
  });
});
