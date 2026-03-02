import Link from "next/link";
import { getCurrentUser, getUserTenants, signOut } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tenants } from "@/lib/db/schema";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: tenantCode } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  // Find current tenant
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.tenantCode, tenantCode),
  });

  if (!tenant) notFound();

  // Check access
  const userTenants = await getUserTenants(user.id);
  const userRoleInTenant = userTenants.find((ut) => ut.id === tenant.id)?.role;

  // System users have access to all tenants as "admin"
  const isAdmin =
    userRoleInTenant === "admin" ||
    user.globalRole === "system_admin" ||
    user.globalRole === "system_user";
  const hasAccess =
    userRoleInTenant !== undefined ||
    (user.globalRole && user.globalRole !== "none");
  if (!hasAccess) {
    redirect("/admin/selector");
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans">
      <header className="bg-white border-b border-zinc-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/selector"
            className="bg-black text-white p-1.5 rounded-md hover:bg-zinc-800 transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5"
              aria-label="Admin Dashboard Icon"
            >
              <title>Admin Dashboard Icon</title>
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold text-zinc-900 tracking-tight">
            Admin Panel
          </h1>
          <span className="text-zinc-300">/</span>
          <span className="text-zinc-600 font-medium">{tenantCode}</span>
        </div>
        <nav className="flex items-center gap-6">
          <Link
            href={`/${tenantCode}/admin`}
            className="text-sm font-medium text-zinc-600 hover:text-black transition-colors"
          >
            Pages
          </Link>
          {isAdmin && (
            <>
              <Link
                href={`/${tenantCode}/admin/settings`}
                className="text-sm font-medium text-zinc-600 hover:text-black transition-colors"
              >
                Settings
              </Link>
              <Link
                href={`/${tenantCode}/admin/users`}
                className="text-sm font-medium text-zinc-600 hover:text-black transition-colors"
              >
                Users
              </Link>
            </>
          )}
          <div className="h-4 w-px bg-zinc-200" />
          <form
            action={async () => {
              "use server";
              await signOut();
            }}
          >
            <button
              type="submit"
              className="text-xs font-semibold text-zinc-500 hover:text-red-600 transition-colors"
            >
              Logout
            </button>
          </form>
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center text-[10px] font-bold text-white uppercase"
              title={user.email}
            >
              {user.email.substring(0, 2)}
            </div>
          </div>
        </nav>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        {children}
      </main>
    </div>
  );
}
