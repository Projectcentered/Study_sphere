import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export async function getSession(customHeaders?: Headers) {
  const rawHeaders = customHeaders || (await headers());
  try {
    // Convert Next.js ReadonlyHeaders to a standard Headers instance for Better Auth
    const reqHeaders = new Headers(rawHeaders);
    const session = await auth.api.getSession({
      headers: reqHeaders,
    });
    return session;
  } catch (error) {
    // Never swallow Next.js internal prerender/redirect/dynamic bailout signals
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
    console.error("getSession error:", error);
    return null;
  }
}

export async function requireUser(options?: { isApi?: boolean; headers?: Headers }) {
  const reqHeaders = options?.headers || (await headers());
  const session = await getSession(reqHeaders);

  const isApi =
    options?.isApi ||
    reqHeaders.get("accept")?.includes("application/json") ||
    reqHeaders.get("content-type")?.includes("application/json") ||
    reqHeaders.get("x-requested-with") === "XMLHttpRequest";

  if (!session?.user) {
    if (isApi) {
      throw new AuthError("Unauthorized: You must be signed in to perform this action.", 401);
    }
    redirect("/sign-in");
  }

  // Ensure user is not suspended
  const userStatus = (session.user as unknown as { status?: string }).status;
  if (userStatus === "suspended") {
    if (isApi) {
      throw new AuthError("Forbidden: Your account has been suspended.", 403);
    }
    redirect("/sign-in?error=suspended");
  }

  // Age verification gate for Google OAuth accounts missing DOB
  const userDob = (session.user as unknown as { dateOfBirth?: string | Date })
    .dateOfBirth;
  if (!userDob) {
    if (isApi) {
      throw new AuthError("Forbidden: Please confirm your date of birth first.", 403);
    }
    redirect("/confirm-dob");
  }

  return session;
}

export async function requireAdmin(options?: { isApi?: boolean; headers?: Headers }) {
  const session = await requireUser(options);
  const userRole = (session.user as unknown as { role?: string }).role;

  if (userRole !== "admin") {
    if (options?.isApi) {
      throw new AuthError("Forbidden: Administrator privileges required.", 403);
    }
    redirect("/dashboard?error=unauthorized");
  }

  return session;
}

/**
 * Standard error handler for API routes. Translates AuthError and ZodError to proper HTTP responses.
 */
export function handleApiError(error: unknown) {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: error.issues.map((e) => ({
          path: e.path.join("."),
          message: e.message,
        })),
      },
      { status: 400 }
    );
  }

  // Re-throw Next.js prerender bailout exceptions so Next.js handles them cleanly
  if (
    error &&
    typeof error === "object" &&
    "digest" in error &&
    (error as Record<string, unknown>).digest === "NEXT_PRERENDER_INTERRUPTED"
  ) {
    throw error;
  }

  // Handle NEXT_REDIRECT if thrown inside an API route
  if (
    error &&
    typeof error === "object" &&
    "digest" in error &&
    typeof (error as Record<string, unknown>).digest === "string" &&
    ((error as Record<string, unknown>).digest as string).startsWith("NEXT_REDIRECT")
  ) {
    return NextResponse.json(
      { error: "Unauthorized: Session required." },
      { status: 401 }
    );
  }

  console.error("API Route Error:", error);
  const message = error instanceof Error ? error.message : "Internal Server Error";
  return NextResponse.json({ error: message }, { status: 500 });
}
