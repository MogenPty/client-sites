import { authApiHandler } from "@neondatabase/auth/next/server";
import { and, eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { getIsSystemHost } from "@/lib/auth";
import { db } from "@/lib/db";
import { domains, tenantUsers, userInNeonAuth } from "@/lib/db/schema";

const { GET: authGET, POST: authPOST } = authApiHandler();

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return authGET(req, { params });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const pathStr = path.join("/");

  console.info("[Path Str]", pathStr);

  // Restrict Tenant Sign-in
  if (pathStr === "sign-in/email" || pathStr === "sign-in/email-otp") {
    const hostname = req.headers.get("host") || "";
    const isSystemHost = getIsSystemHost(hostname);

    console.info("Restrict Tenant Sign-In", hostname, isSystemHost);

    if (!isSystemHost) {
      console.info(">> This is not a SystemHost");
      const clone = req.clone();
      try {
        const body = await clone.json();
        const email = body.email;

        console.info(">> Email", email);

        if (email) {
          const [hostWithoutPort] = hostname.split(":");
          // 1. Find tenant for this domain
          const domainResult = await db.query.domains.findFirst({
            where: eq(domains.domain, hostWithoutPort),
          });

          console.info(">> Domain Result", domainResult);

          if (domainResult) {
            // 2. Find user in the new neon_auth.user table
            const neonUserRecord = await db.query.userInNeonAuth.findFirst({
              where: eq(userInNeonAuth.email, email),
            });

            console.info(">> Neon User Record", neonUserRecord);

            if (neonUserRecord) {
              // 3. Check if explicitly linked to this tenant
              const link = await db.query.tenantUsers.findFirst({
                where: and(
                  eq(tenantUsers.userId, neonUserRecord.id),
                  eq(tenantUsers.tenantId, domainResult.tenantId),
                ),
              });

              console.info(">> Link", link);

              // Allow if linked OR if the user has a system role in userInNeonAuth
              const isSystemUser =
                neonUserRecord.role === "system_admin" ||
                neonUserRecord.role === "system_user";

              if (!link && !isSystemUser) {
                console.warn(
                  `[Auth] Access denied for ${email} on tenant domain ${hostname}`,
                );
                return NextResponse.json(
                  {
                    error:
                      "Either the User doesn't exist or Password is incorrect",
                  },
                  { status: 401 }, // Using 401 Unauthorized for a common "Auth failed" experience
                );
              }
            }
          }
        }
      } catch (e) {
        console.error("[Auth] Error parsing sign-in body:", e);
      }
    }
  }

  return authPOST(req, { params });
}
