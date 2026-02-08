import type { Metadata } from "next";
import { headers } from "next/headers";
import { DefaultLayout } from "@/components/templates/default-layout";
import { FullLayout } from "@/components/templates/full/full-layout";
import { MinimalLayout } from "@/components/templates/minimal/minimal-layout";
import { ModernLayout } from "@/components/templates/modern/modern-layout";
import { loadTenantConfig } from "@/lib/loadTenant";
import type { DomainRegistry } from "@/lib/types";
import domainData from "@/tenants/domains.json";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tenant: string }>;
}): Promise<Metadata> {
  const { tenant } = await params;
  const config = await loadTenantConfig(tenant);
  const head = await headers();
  const host = head.get("host") || "";
  const [hostWithoutPort] = host.split(":");

  const registry = domainData as DomainRegistry;
  const mapping = registry.domains.find((d) => d.tenant === tenant);

  // Determine canonical domain
  let canonicalHost = hostWithoutPort;
  if (mapping) {
    if (mapping.forcedDomain) {
      canonicalHost = mapping.forcedDomain;
    } else if (
      !mapping.domains.includes(hostWithoutPort) &&
      mapping.domains.length > 0
    ) {
      // If the current host isn't in the list (e.g. dev localhost),
      // use the first configured domain as canonical
      canonicalHost = mapping.domains[0];
    }
  }

  return {
    title: {
      template: `%s | ${config.name}`,
      default: config.name,
    },
    ...(canonicalHost && {
      alternates: {
        canonical: `https://${canonicalHost}`,
      },
    }),
  };
}

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}) {
  const _params = await params;
  const tenant = _params.tenant;

  const config = await loadTenantConfig(tenant);

  // Use the template from JSON, or fallback to 'full' or 'default'
  const template = config.template || "unknown";

  // Allow for a 'custom' fallback if we want to keep old specific layouts,
  // but for now let's route to the new system.

  switch (template) {
    case "modern":
      return (
        <ModernLayout config={config} tenant={tenant}>
          {children}
        </ModernLayout>
      );
    case "minimal":
      return (
        <MinimalLayout config={config} tenant={tenant}>
          {children}
        </MinimalLayout>
      );
    case "full":
      return <FullLayout config={config}>{children}</FullLayout>;
    default:
      // Fallback for existing tenants that might not have updated JSON yet,
      // or if we want to support specific legacy layouts.
      // For now, let's default to Minimal as it matches the standard webapp structure.
      return <DefaultLayout tenant={tenant}>{children}</DefaultLayout>;
  }
}
