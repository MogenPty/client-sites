import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { pages, tenants } from "../lib/db/schema";

async function debug() {
  const allTenants = await db.select().from(tenants);
  console.log(
    "Tenants:",
    allTenants.map((t) => ({ id: t.id, code: t.tenantCode })),
  );

  for (const tenant of allTenants) {
    const tenantPages = await db
      .select()
      .from(pages)
      .where(eq(pages.tenantId, tenant.id));
    console.log(
      `Pages for ${tenant.tenantCode}:`,
      tenantPages.map((p) => ({ slug: p.slug, title: p.title })),
    );
  }
}

debug();
