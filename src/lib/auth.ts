import { createNeonAuth } from "@neondatabase/auth/next/server";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { tenantUsers } from "./db/schema";

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL ?? "",
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET ?? "",
  },
});

export const handlers = auth.handler();
export const { getSession, signIn, signOut, verifyEmail, emailOtp } = auth;

export type SessionUser = {
  id: string;
  email: string;
  globalRole: "system_admin" | "system_user" | "none";
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const { data: sessionData } = await auth.getSession();
  console.log("Current USer", sessionData);
  const sessionUser = sessionData?.user;
  if (!sessionUser?.id) return null;

  const [dbUser] = await db
    .select()
    .from(tenantUsers)
    .where(eq(tenantUsers.userId, sessionUser.id))
    .limit(1);

  if (!dbUser) return null;

  return {
    id: dbUser.userId,
    email: sessionUser.email,
    globalRole: dbUser.role as SessionUser["globalRole"],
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
