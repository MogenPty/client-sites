import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { tenants, tenantUsers } from "@/lib/db/schema";
import { getFirstTenantDomain } from "@/lib/tenants";

import type { Tenant } from "@/lib/types";

export default async function SystemAdminDashboard() {
  const user = await getCurrentUser();

  const head = await headers();
  const host = head.get("host") || "";

  if (
    !user ||
    (user.globalRole !== "system_admin" && user.globalRole !== "system_user")
  ) {
    // If user is just a tenant admin, handle redirection
    const userTenants = await db.query.tenantUsers.findMany({
      where: (tu, { eq }) => eq(tu.userId, user?.id ?? ""),
      with: {
        tenant: true,
      },
    });

    if (userTenants.length === 1) {
      redirect(`/${(userTenants[0].tenant as Tenant).tenantCode}/admin`);
    }

    if (userTenants.length > 1) {
      redirect("/admin/selector");
    }

    // No access or not logged in (middleware usually handles no login, but safety check)
    redirect("/");
  }

  const allTenants = await db.select().from(tenants);
  const allUsers = await db
    .selectDistinct({ userId: tenantUsers.userId })
    .from(tenantUsers);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">System Dashboard</h1>
          <p className="text-zinc-500">Manage all sites and system settings</p>
        </div>
        <div className="bg-zinc-100 px-4 py-2 rounded-lg border border-zinc-200">
          <span className="text-sm font-medium text-zinc-600">
            Role:{" "}
            <span className="text-zinc-900 uppercase">{user.globalRole}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-500">
              Total Tenants
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{allTenants.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-500">
              Total Tenant Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{allUsers.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Component Source</h2>
            {user.globalRole === "system_admin" ? (
              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded border border-green-200 uppercase font-bold">
                Write Access
              </span>
            ) : (
              <span className="text-[10px] bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded border border-zinc-200 uppercase font-bold">
                Read Only
              </span>
            )}
          </div>
          <Card className="border-dashed border-zinc-300 bg-zinc-50/50">
            <CardContent className="pt-6 text-center space-y-2">
              <p className="text-sm text-zinc-500 italic">
                Component source code management coming soon.
              </p>
              {user.globalRole === "system_admin" && (
                <Button variant="outline" size="sm" disabled>
                  Add New Component
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Templates & Layouts</h2>
          <Card className="border-dashed border-zinc-300 bg-zinc-50/50">
            <CardContent className="pt-6 text-center space-y-2">
              <p className="text-sm text-zinc-500 italic">
                Template library and layout configuration coming soon.
              </p>
              <Button variant="outline" size="sm" disabled>
                Manage Templates
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">All Sites</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allTenants.map(async (tenant) => {
            let domain =
              (await getFirstTenantDomain(tenant.id)) ??
              `https://${tenant.tenantCode}.localhost`;

            if (!domain.startsWith("http")) {
              let port: string | null = null;
              try {
                const parsedHost = new URL(`http://${host}`);
                port = parsedHost.port || null;
              } catch {
                // Invalid host format, proceed without port
              }
              domain = port ? `http://${domain}:${port}` : `https://${domain}`;
            }
            return (
              <Card
                key={tenant.id}
                className="hover:shadow-md transition-shadow"
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">
                    {tenant.name}
                  </CardTitle>
                  <div className="text-[10px] bg-zinc-100 px-2 py-1 rounded border border-zinc-200 uppercase font-mono text-zinc-600">
                    {tenant.template}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-zinc-500 mb-4 font-mono">
                    /{tenant.tenantCode}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`${domain}/admin`}
                      className="text-xs font-semibold bg-black text-white px-3 py-1.5 rounded hover:bg-zinc-800 transition-colors"
                    >
                      Manage Site
                    </Link>
                    <a
                      href={domain}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold bg-white border border-zinc-200 px-3 py-1.5 rounded hover:bg-zinc-50 transition-colors"
                    >
                      Live Site
                    </a>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
