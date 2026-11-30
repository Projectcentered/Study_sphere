import { betterAuth, APIError } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getDbSync, getDb } from "@/lib/mongodb";
import { isAtLeast18 } from "@/lib/age";
import { sendEmail, generateVerificationEmail } from "@/lib/email";

declare global {
  var _authInstance: ReturnType<typeof createAuthInstance> | undefined;
}

function createAuthInstance() {
  const db = getDbSync();

  return betterAuth({
    database: mongodbAdapter(db, {
      transaction: false, // ensures compatibility across standalone and replica-set MongoDB Atlas instances
    }),
    secret:
      process.env.BETTER_AUTH_SECRET ||
      "studysphere-development-secret-key-32-chars-long",
    baseURL:
      process.env.BETTER_AUTH_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000"),
    trustedOrigins: [
      "http://localhost:3000",
      "https://*.vercel.app",
      ...(process.env.NEXT_PUBLIC_APP_URL ? [process.env.NEXT_PUBLIC_APP_URL] : []),
      ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
      ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
        : []),
    ],
    session: {
      expiresIn: 60 * 60 * 24 * 30, // ~30 days session lifetime
      updateAge: 60 * 60 * 24, // 1 day
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        const { html, text } = generateVerificationEmail({
          name: user.name,
          url,
        });

        try {
          await sendEmail({
            to: user.email,
            subject: "Verify your StudySphere Email Address",
            html,
            text,
          });
        } catch (err) {
          // Never log secrets or tokens
          console.error(
            "Failed to dispatch verification email to recipient:",
            user.email,
            err instanceof Error ? err.message : String(err)
          );
        }
      },
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        enabled: Boolean(
          process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ),
      },
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "student",
          input: false, // user cannot set or overwrite their role directly
        },
        dateOfBirth: {
          type: "date",
          required: false, // optional at DB level so Google users can sign in before confirming DOB
          input: true,
        },
        status: {
          type: "string",
          defaultValue: "active",
          input: false, // user cannot alter status
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            // 1. Strict Server-Side Age Check
            if (user.dateOfBirth) {
              const dob = new Date(user.dateOfBirth as unknown as string | Date);
              if (isNaN(dob.getTime()) || !isAtLeast18(dob)) {
                throw new APIError("BAD_REQUEST", {
                  message:
                    "You must be 18 years of age or older to join StudySphere.",
                });
              }
            }

            // 2. Admin Email Check from ADMIN_EMAILS env variable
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
            // Prevent suspended users from creating sessions
            try {
              const database = await getDb();
              let user = null;
              try {
                const { ObjectId } = await import("mongodb");
                if (ObjectId.isValid(session.userId)) {
                  user = await database.collection("user").findOne({
                    _id: new ObjectId(session.userId),
                  });
                }
              } catch {
                // fallback
              }

              if (!user) {
                user =
                  (await database.collection("user").findOne({
                    id: session.userId,
                  })) ||
                  (await database.collection("user").findOne({
                    email: session.userId,
                  }));
              }

              if (user && user.status === "suspended") {
                throw new APIError("FORBIDDEN", {
                  message:
                    "Your account has been suspended. Please contact administration.",
                });
              }
            } catch (e) {
              if (e instanceof APIError) throw e;
            }
          },
        },
      },
    },
  });
}

export function getAuth(): ReturnType<typeof createAuthInstance> {
  if (!global._authInstance) {
    global._authInstance = createAuthInstance();
  }
  return global._authInstance;
}

export function resetAuthInstance(): void {
  global._authInstance = undefined;
}

export const auth = new Proxy({} as ReturnType<typeof createAuthInstance>, {
  get(_target, prop) {
    const instance = getAuth();
    const val = (instance as unknown as Record<string | symbol, unknown>)[prop];
    if (typeof val === "function") {
      return (val as (...args: unknown[]) => unknown).bind(instance);
    }
    return val;
  },
  has(_target, prop) {
    const instance = getAuth();
    return prop in instance;
  },
  ownKeys(_target) {
    const instance = getAuth();
    return Reflect.ownKeys(instance);
  },
  getOwnPropertyDescriptor(_target, prop) {
    const instance = getAuth();
    return Reflect.getOwnPropertyDescriptor(instance, prop);
  },
});

export type Auth = typeof auth;
