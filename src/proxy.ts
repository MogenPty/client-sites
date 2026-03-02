import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { getAuthWithOrigins } from "./lib/auth";
import { db } from "./lib/db";
import { domains, tenants } from "./lib/db/schema";

/**
 * Next.js 16 Proxy Implementation
 * Handles domain mapping, authentication, and routing logic.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get("host") || "";
  const [hostWithoutPort] = hostname.split(":");

  // 1. Resolve Tenant Mapping from Domain
  // Optimize: Avoid DB call for known system development hosts
  const isSystemHost =
    hostWithoutPort === "localhost" ||
    hostWithoutPort === "client-sites.local" ||
    hostWithoutPort === process.env.NEXT_PUBLIC_MAIN_DOMAIN;

  let tenant = null;
  if (!isSystemHost) {
    try {
      const results = await db
        .select({
          tenant: tenants,
        })
        .from(domains)
        .innerJoin(tenants, eq(domains.tenantId, tenants.id))
        .where(eq(domains.domain, hostWithoutPort))
        .limit(1);

      if (results[0]) {
        tenant = results[0].tenant;
      }
    } catch (err) {
      // Silently fail domain resolution and fall back to subdomain/standard routing
      console.error("[Proxy] Domain resolution error:", err);
    }
  }

  // 2. Handle Custom Domain Logic
  if (tenant) {
    // Handle Forced Domain Redirection
    if (
      tenant.forcedDomain?.trim() &&
      hostWithoutPort !== tenant.forcedDomain.trim()
    ) {
      const url = request.nextUrl.clone();
      url.host = tenant.forcedDomain.trim();
      return NextResponse.redirect(url, 301);
    }
    // Rewrite to Tenant Path Segment (unless it's an auth path)
    const url = request.nextUrl.clone();
    const isAuthPath = url.pathname.startsWith("/auth/");

    if (
      !isAuthPath &&
      !url.pathname.startsWith(`/${tenant.tenantCode}/`) &&
      url.pathname !== `/${tenant.tenantCode}`
    ) {
      url.pathname = `/${tenant.tenantCode}${url.pathname}`;
    }

    // Authentication for Admin Routes on Custom Domains
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      try {
        const authWithOrigins = await getAuthWithOrigins(request);
        const { data: session } = await authWithOrigins.getSession({
          fetchOptions: {
            headers: request.headers,
          },
        });

        console.log("[Proxy] Session Check for /admin:", {
          hasCookie: !!request.headers.get("cookie"),
          cookieNames: request.headers
            .get("cookie")
            ?.split(";")
            .map((c) => c.trim().split("=")[0]),
          hasUser: !!session?.user,
        });
        if (!session?.user) {
          const protocol = request.headers.get("x-forwarded-proto") || "http";
          const host =
            request.headers.get("x-forwarded-host") ||
            request.headers.get("host") ||
            hostname;
          const currentUrl = `${protocol}://${host}${pathname}${request.nextUrl.search}`;

          console.log(
            `[Proxy] No session for ${pathname} on custom domain. Redirecting to login.`,
            { currentUrl },
          );
          const loginUrl = new URL("/auth/sign-in", currentUrl);
          loginUrl.searchParams.set("callbackUrl", currentUrl);
          return NextResponse.redirect(loginUrl);
        }
      } catch (err) {
        console.error("[Proxy] Auth session fetch failed:", err);
        return connectionErrorResponse();
      }
    }

    return NextResponse.rewrite(url);
  }

  // 3. Handle System Admin and Selector (Main Domain / Localhost)
  if (isSystemHost) {
    // Check if this is the root /admin path (not currently rewritten)
    const isRootAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

    // If it looks like a rewritten tenant path (e.g. /vusimuzi/admin), don't catch it here
    const isActuallyTenantPath = pathname.match(/^\/[^/]+\/admin/);

    if (isRootAdmin && !isActuallyTenantPath) {
      try {
        const authWithOrigins = await getAuthWithOrigins(request);
        const cookieHeader = request.headers.get("cookie");
        const { data: sessionData } = await authWithOrigins.getSession({
          fetchOptions: {
            headers: request.headers,
          },
        });
        console.log(`[Proxy] System host session check for ${pathname}:`, {
          hasCookie: !!cookieHeader,
          hasUser: !!sessionData?.user,
        });
        if (!sessionData?.user) {
          const protocol = request.headers.get("x-forwarded-proto") || "http";
          const host =
            request.headers.get("x-forwarded-host") ||
            request.headers.get("host") ||
            hostname;
          const currentUrl = `${protocol}://${host}${pathname}${request.nextUrl.search}`;

          console.log(
            `[Proxy] No session for ${pathname} on system host. Redirecting to login.`,
            { currentUrl },
          );
          const loginUrl = new URL("/auth/sign-in", currentUrl);
          loginUrl.searchParams.set("callbackUrl", currentUrl);
          return NextResponse.redirect(loginUrl);
        }
      } catch (err) {
        console.error("[Proxy] Auth session fetch failed:", err);
        return connectionErrorResponse();
      }
      // Pass through to src/app/admin/page.tsx (smart redirection handles single vs multi tenant)
      return NextResponse.next();
    }
  }

  // 4. Subdomain Fallback
  const parts = hostWithoutPort.split(".");
  const subdomain = parts.length > 2 ? parts[0] : null;

  if (subdomain && subdomain !== "www") {
    const url = request.nextUrl.clone();
    // Only rewrite if we're not already in a tenant-prefixed path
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

/**
 * Premium Error Page for Connection Failures
 */
function connectionErrorResponse() {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Connection Issue | Mogen Client Sites</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap" rel="stylesheet">
      <style>
        :root {
          --bg: #fafafa;
          --text: #1a1a1a;
          --accent: #000;
          --zinc-400: #a1a1aa;
          --zinc-100: #f4f4f5;
        }
        body {
          margin: 0;
          padding: 0;
          font-family: 'Outfit', sans-serif;
          background: var(--bg);
          color: var(--text);
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          -webkit-font-smoothing: antialiased;
        }
        .container {
          text-align: center;
          max-width: 480px;
          padding: 40px;
          background: white;
          border-radius: 24px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.05);
          border: 1px solid var(--zinc-100);
        }
        .icon {
          width: 64px;
          height: 64px;
          background: var(--zinc-100);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
        }
        .icon svg {
          width: 32px;
          height: 32px;
          color: var(--accent);
        }
        h1 {
          font-size: 28px;
          font-weight: 700;
          margin: 0 0 12px;
          letter-spacing: -0.02em;
        }
        p {
          color: var(--zinc-400);
          font-size: 16px;
          line-height: 1.6;
          margin: 0 0 32px;
        }
        .button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: var(--accent);
          color: white;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 14px;
          transition: all 0.2s ease;
        }
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        }
        .button:active {
          transform: translateY(0);
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
        </div>
        <h1>Connection Issue</h1>
        <p>We're having trouble reaching the authentication server. This is often due to an unstable network or server maintenance.</p>
        <a href="javascript:location.reload()" class="button">
          Try Again
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-left: 4px;">
            <path d="M13.5 8C13.5 11.0376 11.0376 13.5 8 13.5C4.96243 13.5 2.5 11.0376 2.5 8C2.5 4.96243 4.96243 2.5 8 2.5C9.46746 2.5 10.7933 3.07635 11.7712 4.01736L13 5.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M13.5 2V5.5H10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </a>
      </div>
    </body>
    </html>
  `;

  return new NextResponse(html, {
    status: 503,
    headers: { "Content-Type": "text/html" },
  });
}

// Export both named and default for maximum compatibility
export default proxy;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
