import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { db } from "@/lib/db";
import { pages, tenants } from "@/lib/db/schema";
import type { ComponentConfig } from "@/lib/types";

export default async function AdminDashboard({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: tenantCode } = await params;

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.tenantCode, tenantCode),
  });

  if (!tenant) notFound();

  const tenantPages = await db
    .select()
    .from(pages)
    .where(eq(pages.tenantId, tenant.id))
    .orderBy(pages.slug);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
          Pages
        </h2>
        <p className="text-zinc-500 text-lg">
          Manage your website pages and their components.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tenantPages.map((page) => {
          const components = page.components as ComponentConfig[];
          return (
            <Card
              key={page.id}
              className="group hover:ring-2 hover:ring-black/5 transition-all duration-300 border-zinc-200"
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-xl group-hover:text-black transition-colors">
                  {page.title}
                </CardTitle>
                <CardDescription className="font-mono text-xs bg-zinc-100 px-2 py-0.5 rounded w-fit">
                  /{page.slug === "home" ? "" : page.slug}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center pt-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
                      {components.length} Blocks
                    </span>
                  </div>
                  <Button asChild variant="black" size="sm">
                    <Link href={`/admin/pages/${page.slug}`}>Edit Content</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="rounded-xl border border-dashed border-zinc-300 p-8 flex flex-col items-center justify-center text-center bg-zinc-50/50">
        <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center mb-4">
          <svg
            className="w-6 h-6 text-zinc-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <title>Add New Page</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-zinc-900">Add New Page</h3>
        <p className="text-zinc-500 max-w-60 mt-1 mb-4">
          Need another page? Create one here to expand your site.
        </p>
        <Button variant="outline" disabled>
          Coming Soon
        </Button>
      </div>
    </div>
  );
}
