import { promises as fs } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import type { TenantConfig } from "./types";

export async function loadTenantConfig(tenant: string) {
  // Validate tenant identifier to prevent path traversal
  if (!/^[a-zA-Z0-9_-]+$/.test(tenant)) {
    notFound();
  }

  const configPath = path.join(
    process.cwd(),
    "public/tenants",
    `${tenant}.json`,
  );
  let config: TenantConfig;
  try {
    const file = await fs.readFile(configPath, "utf-8");
    config = JSON.parse(file);
    return config;
  } catch {
    notFound();
  }
}
