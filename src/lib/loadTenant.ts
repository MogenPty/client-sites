import { promises as fs } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { z } from "zod";
import type { TenantConfig } from "@/lib/types";

export async function loadTenantConfig(tenant: string): Promise<TenantConfig> {
  // Validate tenant identifier to prevent path traversal
  if (!/^[a-zA-Z0-9_-]+$/.test(tenant)) {
    notFound();
  }

  const configPath = path.join(
    process.cwd(),
    "public/tenants",
    `${tenant}.json`,
  );

  try {
    const TenantConfigSchema = z.object({
      name: z.string(),
      template: z.string(),
      theme: z.object({
        primary: z.string(),
        secondary: z.string(),
        bg: z.string(),
      }),
      logo: z.string(),
      domains: z.array(z.string()).default([]),
      forcedDomain: z.string().optional(),
      pages: z.record(z.string(), z.any()),
    });

    const file = await fs.readFile(configPath, "utf-8");
    return TenantConfigSchema.parse(JSON.parse(file));
  } catch {
    notFound();
  }
}
