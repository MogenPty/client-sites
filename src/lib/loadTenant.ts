import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { pages, tenants } from "@/lib/db/schema";
import type { ComponentConfig, PageConfig, TenantConfig } from "@/lib/types";

export async function loadTenantConfig(
  tenantCode: string,
): Promise<TenantConfig> {
  // Validate tenant identifier
  if (!/^[a-zA-Z0-9_-]+$/.test(tenantCode)) {
    notFound();
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.tenantCode, tenantCode),
  });

  if (!tenant) {
    notFound();
  }

  const tenantPages = await db
    .select()
    .from(pages)
    .where(eq(pages.tenantId, tenant.id));

  const pagesMap: Record<string, PageConfig> = tenantPages.reduce(
    (acc, p) => {
      acc[p.slug] = {
        title: p.title,
        components: p.components as ComponentConfig[],
      };
      return acc;
    },
    {} as Record<string, PageConfig>,
  );

  return {
    name: tenant.name,
    template: tenant.template,
    theme: tenant.theme as TenantConfig["theme"],
    logo: tenant.logo || undefined,
    domains: [], // domains are handled by proxy.ts
    forcedDomain: tenant.forcedDomain,
    pages: pagesMap,
  };
}
