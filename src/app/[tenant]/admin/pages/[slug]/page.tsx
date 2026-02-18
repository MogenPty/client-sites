import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { pages, tenants } from "@/lib/db/schema";
import type { ComponentConfig } from "@/lib/types";
import { PageEditorClient } from "./PageEditorClient";

export default async function PageEditor({
  params,
}: {
  params: Promise<{ tenant: string; slug: string }>;
}) {
  const { tenant: tenantCode, slug } = await params;

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.tenantCode, tenantCode),
  });

  if (!tenant) notFound();

  const page = await db.query.pages.findFirst({
    where: and(eq(pages.tenantId, tenant.id), eq(pages.slug, slug)),
  });

  if (!page) notFound();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
            Edit Page: {page.title}
          </h2>
          <p className="text-zinc-500 text-lg">
            Modify the content and arrangement of blocks on this page.
          </p>
        </div>
      </div>

      <PageEditorClient
        tenantCode={tenantCode}
        slug={slug}
        initialComponents={page.components as ComponentConfig[]}
      />
    </div>
  );
}
