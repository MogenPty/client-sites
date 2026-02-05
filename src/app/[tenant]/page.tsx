import { notFound } from "next/navigation";
import { ContentRenderer } from "@/components/content-renderer";
import { loadTenantConfig } from "@/lib/loadTenant";

export default async function HomePage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const _params = await params;
  const config = await loadTenantConfig(_params.tenant).catch(() => {
    notFound();
  });

  const { pages } = config;
  const home = pages.home;

  return (
    <main className="min-h-screen bg-(--bg)">
      <ContentRenderer components={home.components} />
    </main>
  );
}
