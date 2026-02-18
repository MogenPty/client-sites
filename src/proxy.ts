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

export async function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  // e.g. down2earth.lvh.me:3000 -> down2earth.lvh.me
  const [hostWithoutPort] = hostname.split(":");

  // 1. Check explicit domain mapping in DB with a direct JOIN
  // This is more robust than the relational query API in some environments
  let mapping: DomainMapping;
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
  } catch (error) {
    console.error("Domain lookup failed:", {
      hostname: hostWithoutPort,
      error,
    });
    mapping = null;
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
    if (
      !url.pathname.startsWith(`/${tenant.tenantCode}/`) &&
      url.pathname !== `/${tenant.tenantCode}`
    ) {
      url.pathname = `/${tenant.tenantCode}${url.pathname}`;
    }
    return NextResponse.rewrite(url);
  }

  // 2. Fallback to subdomain logic
  const parts = hostWithoutPort.split(".");
  const subdomain = parts.length > 2 ? parts[0] : null;

  if (subdomain && subdomain !== "www") {
    const url = request.nextUrl.clone();
    if (
      !url.pathname.startsWith(`/${subdomain}/`) &&
      url.pathname !== `/${subdomain}`
    ) {
      url.pathname = `/${subdomain}${url.pathname}`;
    }
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
