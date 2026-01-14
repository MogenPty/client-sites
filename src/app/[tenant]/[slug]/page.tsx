import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FullOtherLayout } from "@/components/templates/full/other-layout";
import { loadTenant } from "@/lib/loadTenant";
import { ModernOtherLayout } from "@/components/templates/modern/other-layout";

export default async function Page({
  params,
}: {
  params: { tenant: string; slug: string };
}) {
  const _params = await params;

  const config = await loadTenant(_params.tenant).catch((err) => {
    return null;
  });

  if (!config) {
    notFound();
  }

  const { pages, template } = config;
  const pageData = pages[_params.slug];

  if (!pageData) {
    notFound();
  }

  const content = (
    <>
      {template === "minimal" && (
        <main className="min-h-screen bg-[var(--bg)] flex justify-center px-4 py-10">
          <article className="max-w-xl space-y-4">
            <h1 className="text-2xl font-bold text-[var(--primary)]">
              {pageData.title}
            </h1>
            <p className="text-base text-gray-800">{pageData.content}</p>
          </article>
        </main>
      )}

      {template === "modern" && (
        <main className="min-h-screen bg-gradient-to-b from-[var(--bg)] to-white px-4 py-12">
          <section className="max-w-5xl mx-auto grid gap-8 md:grid-cols-[2fr,1fr] items-start">
            <article className="space-y-4">
              <h1 className="text-3xl font-semibold text-gray-900">
                {pageData.title}
              </h1>
              <p className="text-base text-gray-700 leading-relaxed">
                {pageData.content}
              </p>
            </article>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Quick facts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-700">
                <p>• Based in Gauteng, South Africa.</p>
                <p>• Focused on impactful work with real communities.</p>
                <p>• Built to grow as your needs expand.</p>
              </CardContent>
            </Card>
          </section>
        </main>
      )}

      {template === "full" && (
        <main className="min-h-screen bg-[var(--bg)] px-4 py-12">
          <section className="max-w-3xl mx-auto space-y-4">
            <h1 className="text-3xl font-bold text-[var(--primary)]">
              {pageData.title}
            </h1>
            <p className="text-base text-gray-800 leading-relaxed">
              {pageData.content}
            </p>
          </section>
        </main>
      )}
    </>
  );

  switch (template) {
    case "modern":
      return (
        <ModernOtherLayout config={config} title={pageData.title}>
          {content}
        </ModernOtherLayout>
      );
    case "minimal":
      // Minimal inner pages - reuse structure or just content
      return (
        <div className="container mx-auto py-12 px-6">
          <h1 className="text-4xl font-black mb-12 text-[var(--primary)] text-center">
            {pageData.title}
          </h1>
          <div className="bg-white/50 backdrop-blur-sm p-8 rounded-2xl shadow-sm">
            {content}
          </div>
        </div>
      );
    default:
      return (
        <FullOtherLayout config={config} title={pageData.title}>
          {content}
        </FullOtherLayout>
      );
  }
}
