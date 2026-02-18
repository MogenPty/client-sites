"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { pages, tenants } from "@/lib/db/schema";
import type { ComponentConfig } from "@/lib/types";

export async function updatePageComponents(
  tenantCode: string,
  slug: string,
  components: ComponentConfig[],
) {
  try {
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.tenantCode, tenantCode),
    });

    if (!tenant) {
      throw new Error("Tenant not found");
    }

    await db
      .update(pages)
      .set({
        components,
        updatedAt: new Date(),
      })
      .where(and(eq(pages.tenantId, tenant.id), eq(pages.slug, slug)));

    revalidatePath("/");
    revalidatePath(`/${slug}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to update page components:", error);
    return { success: false, error: (error as Error).message };
  }
}
