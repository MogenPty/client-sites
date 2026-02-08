import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { pages, tenants } from "@/lib/db/schema";
import type { ComponentConfig, PageConfig, TenantConfig } from "@/lib/types";

export const loadTenantConfig = cache(async (tenantCode: string) => {
  return unstable_cache(
    async (code: string): Promise<TenantConfig> => {
      //console.log("Loading tenant config for:", code);
      // Validate tenant identifier
      if (!/^[a-zA-Z0-9_-]+$/.test(code)) {
        notFound();
      }

      //console.log("Searching for tenant:", code);
      const tenant = await db.query.tenants.findFirst({
        where: eq(tenants.tenantCode, code),
      });

      if (!tenant) {
        notFound();
      }

      //console.log("Loading pages for tenant:", tenant.id);
      const tenantPages = await db
        .select()
        .from(pages)
        .where(eq(pages.tenantId, tenant.id));

      //console.log("Pages found:", tenantPages.length);
      const pagesMap: Record<string, PageConfig> = {};
      tenantPages.forEach((p) => {
        pagesMap[p.slug] = {
          title: p.title,
          components: p.components as ComponentConfig[],
        };
      });

      return {
        name: tenant.name,
        template: tenant.template,
        theme: tenant.theme as TenantConfig["theme"],
        logo: tenant.logo || undefined,
        domains: [], // domains are handled by proxy.ts
        forcedDomain: tenant.forcedDomain,
        pages: pagesMap,
      };
    },
    ["tenant-config", tenantCode],
    {
      revalidate: 3600, // Cache for 1 hour
      tags: ["tenant-config", `tenant-${tenantCode}`],
    },
  )(tenantCode);
});
