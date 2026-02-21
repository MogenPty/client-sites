import { and, eq } from "drizzle-orm";
import { db } from "./db";
import { domains, tenants } from "./db/schema";

export async function getFirstTenantDomain(tenantId: string) {
  if (!tenantId) {
    return null;
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenantId),
  });

  if (tenant?.forcedDomain) {
    return tenant.forcedDomain;
  }

  const domain = await db.query.domains.findFirst({
    where: eq(domains.tenantId, tenantId),
  });

  return domain?.domain;
}
