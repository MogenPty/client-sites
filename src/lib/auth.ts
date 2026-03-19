import { createAuthServer, neonAuth } from "@neondatabase/auth/next/server";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { tenantUsers, userInNeonAuth } from "./db/schema";

export const auth = createAuthServer();

export const { getSession, signIn, signOut, verifyEmail, emailOtp } = auth;

export function getIsSystemHost(hostname: string) {
  const [hostWithoutPort] = hostname.split(":");
  return (
    hostWithoutPort === "localhost" ||
    hostWithoutPort === "client-sites.local" ||
    hostWithoutPort === process.env.NEXT_PUBLIC_MAIN_DOMAIN
  );
}

export type SessionUser = {
  id: string;
  email: string;
  globalRole: "system_admin" | "system_user" | "none";
};

/**
 * Retrieves the current user session and matches it with the database record.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const { user: sessionUser } = await neonAuth();

  if (!sessionUser?.id) {
    return null;
  }

  // Fetch the user from the neon_auth.user table to get their global role
  const dbUser = await db.query.userInNeonAuth.findFirst({
    where: eq(userInNeonAuth.id, sessionUser.id),
  });

  if (!dbUser) {
    return null;
  }

  return {
    id: dbUser.id,
    email: dbUser.email,
    globalRole: (dbUser.role as SessionUser["globalRole"]) || "none",
  };
}

export async function getUserTenants(userId: string) {
  return db
    .select({
      id: tenantUsers.tenantId,
      role: tenantUsers.role,
    })
    .from(tenantUsers)
    .where(eq(tenantUsers.userId, userId));
}
