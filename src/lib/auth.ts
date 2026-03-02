import { createNeonAuth } from "@neondatabase/auth/next/server";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { domains, tenantUsers } from "./db/schema";
import { headers } from "next/headers";

export const getAuthOptions = (
  baseUrl: string,
  dynamicBaseUrl?: string, // Local URL for Auth proxy (/api/auth)
  cookieDomain?: string,
) => ({
  baseUrl,
  baseURL: dynamicBaseUrl,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET || "",
    domain: cookieDomain,
  },
});

export const auth = createNeonAuth(
  getAuthOptions(process.env.NEON_AUTH_BASE_URL || ""),
);

export const handlers = auth.handler();
export const { getSession, signIn, signOut, verifyEmail, emailOtp } = auth;

// Cache for dynamic auth instances to avoid re-creation and memory leaks
const authCache = new Map<string, ReturnType<typeof createNeonAuth>>();

/**
 * Resolves a Neon Auth instance with trusted origins for the current host.
 * This ensures multi-tenant SaaS domains are recognized as valid origins.
 */
export async function getAuthWithOrigins(req: Request) {
  const url = new URL(req.url);
  const host =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host;
  const proto =
    req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const protocol = proto.includes(":") ? proto.split(":")[0] : proto;

  const [hostWithoutPort] = host.split(":");
  const currentOrigin = `${protocol}://${host}`;
  const dynamicBaseUrl = `${currentOrigin}/api/auth`;

  // System hosts
  const isSystemHost =
    hostWithoutPort === "localhost" ||
    hostWithoutPort === "client-sites.local" ||
    hostWithoutPort === process.env.NEXT_PUBLIC_MAIN_DOMAIN;

  // Resolve the tenant if not a system host
  if (!isSystemHost) {
    const result = await db.query.domains.findFirst({
      where: eq(domains.domain, hostWithoutPort),
    });
    if (!result) {
      console.warn(
        `[Auth] No tenant domain found for host: ${hostWithoutPort}`,
      );
    }
  }

  // Determine the origins to trust. Always trust current host, localhost, and main domain.
  const origins = [currentOrigin, `http://localhost:3000`];
  if (process.env.NEXT_PUBLIC_MAIN_DOMAIN) {
    origins.push(`https://${process.env.NEXT_PUBLIC_MAIN_DOMAIN}`);
  }

  // Cache key based on dynamic base URL and host
  const cacheKey = `${hostWithoutPort}|${protocol}`;

  const cached = authCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const serviceUrl = process.env.NEON_AUTH_BASE_URL || "";
  const cookieDomain = isSystemHost ? undefined : hostWithoutPort;

  console.log(
    `[Auth] Initializing for ${host} (${protocol}) - Service: ${serviceUrl} - Local: ${dynamicBaseUrl} - Domain: ${cookieDomain}`,
  );

  const authInstance = createNeonAuth(
    getAuthOptions(serviceUrl, dynamicBaseUrl, cookieDomain),
  );
  authCache.set(cacheKey, authInstance);

  return authInstance;
}

export type SessionUser = {
  id: string;
  email: string;
  globalRole: "system_admin" | "system_user" | "none";
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const reqHeaders = await headers();
  const host = reqHeaders.get("host") || "";
  const proto = reqHeaders.get("x-forwarded-proto") || "http";
  const auth = await getAuthWithOrigins(
    new Request(`${proto}://${host}`, { headers: reqHeaders }),
  );

  // Directly pass headers to getSession for dynamic detection
  const { data: session } = await auth.getSession({
    fetchOptions: {
      headers: reqHeaders,
    },
  });
  const sessionUser = session?.user;

  if (!sessionUser?.id) {
    return null;
  }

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
