import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import domainData from "./tenants/domains.json";
import type { DomainRegistry } from "./lib/types";

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  // e.g. down2earth.lvh.me:3000 -> down2earth.lvh.me
  const [hostWithoutPort] = hostname.split(":");

  const registry = domainData as DomainRegistry;

  // 1. Check explicit domain mapping
  const mapping = registry.domains.find((d) =>
    d.domains.includes(hostWithoutPort),
  );

  if (mapping) {
    const { tenant, forcedDomain } = mapping;

    // Handle Forced Domain redirection
    if (forcedDomain && hostWithoutPort !== forcedDomain) {
      const url = request.nextUrl.clone();
      url.host = forcedDomain;
      return NextResponse.redirect(url, 301);
    }

    const url = request.nextUrl.clone();
    url.pathname = `/${tenant}${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  // 2. Fallback to subdomain logic
  const parts = hostWithoutPort.split(".");

  const subdomain = parts.length > 2 ? parts[0] : null;

  if (subdomain && subdomain !== "www") {
    const url = request.nextUrl.clone();
    // Rewrite to /[tenant] route
    url.pathname = `/${subdomain}${url.pathname}`;

    console.log("URL:", url);
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
