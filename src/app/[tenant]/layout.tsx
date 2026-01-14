import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";

import { FullLayout } from "@/components/templates/full/full-layout";
import { ModernLayout } from "@/components/templates/modern/modern-layout";
import { MinimalLayout } from "@/components/templates/minimal/minimal-layout";
import { DefaultLayout } from "@/components/templates/default-layout";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { tenant: string };
}) {
  const _params = await params;

  const configPath = path.join(
    process.cwd(),
    "public/tenants",
    `${_params.tenant}.json`
  );
  let config: any;
  try {
    const file = await fs.readFile(configPath, "utf-8");
    config = JSON.parse(file);
  } catch {
    notFound();
  }

  // Use the template from JSON, or fallback to 'full' or 'default'
  const template = config.template || "unknown";

  // Allow for a 'custom' fallback if we want to keep old specific layouts,
  // but for now let's route to the new system.

  switch (template) {
    case "modern":
      return (
        <ModernLayout config={config} tenant={_params.tenant}>
          {children}
        </ModernLayout>
      );
    case "minimal":
      return (
        <MinimalLayout config={config} tenant={_params.tenant}>
          {children}
        </MinimalLayout>
      );
    case "full":
      return (
        <FullLayout config={config} tenant={_params.tenant}>
          {children}
        </FullLayout>
      );
    default:
      // Fallback for existing tenants that might not have updated JSON yet,
      // or if we want to support specific legacy layouts.
      // For now, let's default to Minimal as it matches the standard webapp structure.
      return <DefaultLayout tenant={_params.tenant}>{children}</DefaultLayout>;
  }
}
