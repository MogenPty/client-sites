"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { pages, tenants, tenantUsers } from "@/lib/db/schema";
import type { ComponentConfig } from "@/lib/types";
import { getCurrentUser } from "@/lib/auth";

export async function updatePageComponents(
  tenantCode: string,
  slug: string,
  components: ComponentConfig[],
) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error("Unauthorized");

    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.tenantCode, tenantCode),
    });

    if (!tenant) {
      throw new Error("Tenant not found");
    }

    // Check permissions
    const [userAccess] = await db
      .select()
      .from(tenantUsers)
      .where(
        and(
          eq(tenantUsers.tenantId, tenant.id),
          eq(tenantUsers.userId, user.id),
        ),
      )
      .limit(1);

    const isSystemUser =
      user.globalRole === "system_admin" || user.globalRole === "system_user";

    if (!userAccess && !isSystemUser) {
      throw new Error("Forbidden: You do not have access to this tenant");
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
