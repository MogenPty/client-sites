// src/app/[tenant]/[slug]/page.tsx
import { notFound } from "next/navigation";
import { ContentRenderer } from "@/components/content-renderer";
import { loadTenantConfig } from "@/lib/loadTenant";

export default async function Page({
  params,
}: {
  params: Promise<{ tenant: string; slug: string }>;
}) {
  const _params = await params;

  const config = await loadTenantConfig(_params.tenant).catch(() => {
    return null;
  });

  if (!config) {
    notFound();
  }

  const { pages } = config;
  const pageData = pages[_params.slug];

  if (!pageData) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-(--bg) px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{pageData.title}</h1>
        <ContentRenderer components={pageData.components} />
      </div>
    </main>
  );
}
