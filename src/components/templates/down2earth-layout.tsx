import { getTenantConfig } from "@/tenants/config";

export function Down2EarthLayout({
  tenant,
  children,
}: {
  tenant: string;
  children: React.ReactNode;
}) {
  const { theme } = getTenantConfig(tenant);

  return (
    <div
      data-tenant={tenant}
      data-theme={theme}
      className="min-h-screen bg-emerald-950 text-emerald-50"
    >
      {/* header / logo / tenant-specific nav */}
      {children}
    </div>
  );
}
