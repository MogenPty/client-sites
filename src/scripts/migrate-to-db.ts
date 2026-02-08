import "dotenv/config";
import { promises as fs } from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { db } from "../lib/db";
import { domains, pages, tenants } from "../lib/db/schema";
import domainData from "../tenants/domains.json";
import { TenantConfigSchema } from "../lib/schemas";
import type { TenantConfig } from "../lib/types";

async function migrate() {
  console.log("Starting fresh migration...");

  // 0. Drop/Truncate existing data to start fresh
  console.log("Cleaning up existing data...");
  await db.execute(
    sql`TRUNCATE TABLE tenants, domains, pages, tenant_users CASCADE`,
  );

  // 1. Migrate Tenants and Domains from domains.json
  for (const registryEntry of domainData.domains) {
    const tenantCode = registryEntry.tenant;

    // Load full tenant config to get theme, name, etc.
    const configPath = path.join(
      process.cwd(),
      "public/tenants",
      `${tenantCode}.json`,
    );
    let tenantConfig: Omit<TenantConfig, "domains" | "forcedDomain">;
    try {
      const file = await fs.readFile(configPath, "utf-8");
      tenantConfig = TenantConfigSchema.parse(JSON.parse(file));
    } catch (e) {
      console.warn(
        `Could not find config for tenant ${tenantCode}, using defaults.`,
        e,
      );
      tenantConfig = {
        name: tenantCode,
        template: "default",
        theme: { primary: "#000", secondary: "#fff", bg: "#fff" },
        pages: {},
      };
    }

    console.log(`Migrating tenant: ${tenantCode}`);

    // Insert Tenant and get generated UUID
    const [insertedTenant] = await db
      .insert(tenants)
      .values({
        tenantCode: tenantCode,
        name: tenantConfig.name,
        template: tenantConfig.template,
        logo: tenantConfig.logo,
        theme: tenantConfig.theme,
        forcedDomain: registryEntry.forcedDomain,
      })
      .returning({ id: tenants.id });

    const tenantId = insertedTenant.id;

    // Insert Domains
    console.log(`  Migrating ${registryEntry.domains.length} domains...`);
    for (const domainName of registryEntry.domains) {
      await db.insert(domains).values({
        domain: domainName,
        tenantId: tenantId,
      });
    }

    // Insert Pages
    const pageEntries = Object.entries(tenantConfig.pages);
    console.log(`  Migrating ${pageEntries.length} pages...`);
    for (const [slug, pageConfig] of pageEntries) {
      try {
        await db.insert(pages).values({
          tenantId: tenantId,
          slug: slug,
          title: pageConfig.title || slug,
          components: pageConfig.components || [],
        });
      } catch (err) {
        console.error(
          `  Failed to migrate page ${slug} for tenant ${tenantCode}:`,
          err,
        );
        throw err;
      }
    }
  }

  console.log("Migration complete!");
}

migrate().catch(console.error);
