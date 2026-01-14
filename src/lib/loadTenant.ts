import { promises as fs } from "node:fs";
import path from "node:path";

export async function loadTenant(tenant: string) {
  const configPath = path.join(
    process.cwd(),
    "public/tenants",
    `${tenant}.json`
  );
  const file = await fs.readFile(configPath, "utf-8");
  return JSON.parse(file);
}
