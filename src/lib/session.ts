import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getSession(customHeaders?: Headers) {
  try {
    const reqHeaders = customHeaders || (await headers());
    const session = await auth.api.getSession({
      headers: reqHeaders,
    });
    return session;
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Ensure user is not suspended
  const userStatus = (session.user as unknown as { status?: string }).status;
  if (userStatus === "suspended") {
    redirect("/sign-in?error=suspended");
  }

  // Age verification gate for Google OAuth accounts missing DOB
  const userDob = (session.user as unknown as { dateOfBirth?: string | Date })
    .dateOfBirth;
  if (!userDob) {
    redirect("/confirm-dob");
  }

  return session;
}

export async function requireAdmin() {
  const session = await requireUser();
  const userRole = (session.user as unknown as { role?: string }).role;

  if (userRole !== "admin") {
    redirect("/dashboard?error=unauthorized");
  }

  return session;
}
