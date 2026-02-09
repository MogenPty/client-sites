import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "./lib/db";
import { domains, tenants } from "./lib/db/schema";

type Tenant = typeof tenants.$inferSelect;
type DomainMapping = {
  domain: string;
  tenantId: string | null;
  tenant: Tenant | null;
} | null;

// Simple in-memory cache for domain lookups in middleware/edge
const domainCache = new Map<
  string,
  { mapping: DomainMapping; expiry: number }
>();
const CACHE_TTL = 60 * 1000; // 1 minute
const MAX_CACHE_SIZE = 1000;

function evictExpired() {
  const now = Date.now();
  for (const [key, value] of domainCache) {
    if (value.expiry <= now) domainCache.delete(key);
  }
}

export async function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  // e.g. down2earth.lvh.me:3000 -> down2earth.lvh.me
  const [hostWithoutPort] = hostname.split(":");

  // Check in-memory cache first
  const cached = domainCache.get(hostWithoutPort);
  const now = Date.now();

  let mapping: DomainMapping;
  if (cached && cached.expiry > now) {
    mapping = cached.mapping;
  } else {
    // 1. Check explicit domain mapping in DB with a direct JOIN
    // This is more robust than the relational query API in some environments
    try {
      const results = await db
        .select({
          domain: domains.domain,
          tenantId: domains.tenantId,
          tenant: tenants,
        })
        .from(domains)
        .leftJoin(tenants, eq(domains.tenantId, tenants.id))
        .where(eq(domains.domain, hostWithoutPort))
        .limit(1);

      mapping = results[0] || null;

      if (domainCache.size > MAX_CACHE_SIZE) evictExpired();
      // Update cache
      domainCache.set(hostWithoutPort, { mapping, expiry: now + CACHE_TTL });
    } catch (error) {
      console.error("Domain lookup failed:", error);
      mapping = null;
    }
  }

  if (mapping?.tenant) {
    const { tenant } = mapping;

    const forcedDomain = tenant.forcedDomain;

    // Handle Forced Domain redirection
    if (forcedDomain && hostWithoutPort !== forcedDomain) {
      const url = request.nextUrl.clone();
      url.host = forcedDomain;
      return NextResponse.redirect(url, 302);
    }

    const url = request.nextUrl.clone();
    url.pathname = `/${tenant.tenantCode}${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  // 2. Fallback to subdomain logic
  const parts = hostWithoutPort.split(".");
  const subdomain = parts.length > 2 ? parts[0] : null;

  if (subdomain && subdomain !== "www") {
    const url = request.nextUrl.clone();
    // Rewrite to /[tenant] route
    url.pathname = `/${subdomain}${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
