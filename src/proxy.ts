import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  // e.g. down2earth.lvh.me:3000 -> down2earth.lvh.me
  const [hostWithoutPort] = hostname.split(":");
  const parts = hostWithoutPort.split("."); // ['down2earth', 'lvh', 'me']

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
