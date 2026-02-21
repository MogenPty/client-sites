import { db } from "@/lib/db";
import { tenants, tenantUsers } from "@/lib/db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import Link from "next/link";

export default async function TenantSelector() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const userTenants = await db
    .select({
      tenant: tenants,
      role: tenantUsers.role,
    })
    .from(tenantUsers)
    .innerJoin(tenants, eq(tenantUsers.tenantId, tenants.id))
    .where(eq(tenantUsers.userId, user.id));

  if (userTenants.length === 0 && user.globalRole === "none") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="text-2xl font-bold">No Access</h1>
          <p className="text-zinc-500">
            You don&apos;t have access to any sites. Please contact the
            administrator.
          </p>
          <Link
            href="/"
            className="inline-block text-sm font-medium text-zinc-900 underline underline-offset-4"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // If they have only 1 tenant, middleware should have handled it, but just in case
  if (userTenants.length === 1 && user.globalRole === "none") {
    redirect(`/${userTenants[0].tenant.tenantCode}/admin`);
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Select a Site</h1>
          <p className="text-zinc-500 mt-2">
            Choose which site you want to manage today
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userTenants.map(({ tenant, role }) => (
            <Link
              key={tenant.id}
              href={`/${tenant.tenantCode}/admin`}
              className="block group"
            >
              <Card className="h-full hover:border-black transition-colors cursor-pointer border-zinc-200">
                <CardHeader>
                  <CardTitle className="text-lg font-bold group-hover:underline underline-offset-4">
                    {tenant.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-500 uppercase">
                      /{tenant.tenantCode}
                    </span>
                    <span className="text-[10px] bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200 uppercase font-bold text-zinc-600">
                      {role}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}

          {(user.globalRole === "system_admin" ||
            user.globalRole === "system_user") && (
            <Link href="/admin" className="block group">
              <Card className="h-full border-dashed border-zinc-300 hover:border-black transition-colors bg-zinc-50/50">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-zinc-400 group-hover:text-black">
                    Go to System Dashboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-zinc-400">
                    Access all tenants and system settings
                  </p>
                </CardContent>
              </Card>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
