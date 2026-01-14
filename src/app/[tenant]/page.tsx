// src/app/[tenant]/page.tsx
import Image from "next/image";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { loadTenant } from "@/lib/loadTenant";

export default async function HomePage({
  params,
}: {
  params: { tenant: string };
}) {
  const _params = await params;
  const config = await loadTenant(_params.tenant).catch(() => null);
  if (!config) notFound();

  const { hero, pages, layout } = config;
  const home = pages.home;

  if (layout === "minimal") {
    // Minimal: centered, single-column SPA-style
    return (
      <main className="min-h-screen bg-[var(--bg)] flex flex-col items-center px-4 py-10">
        <div className="max-w-xl text-center space-y-6">
          <h1 className="text-3xl font-bold text-[var(--primary)]">
            {hero.title}
          </h1>
          <p className="text-lg text-gray-700">{hero.subtitle}</p>
          <Image
            src={hero.image}
            alt={config.name}
            width={800}
            height={400}
            className="w-full rounded-xl shadow-md object-cover"
          />
          <p className="text-base mt-4">{home.content}</p>
        </div>
      </main>
    );
  }

  if (layout === "modern") {
    // Modern: hero + CTA using Shadcn
    return (
      <main className="min-h-screen bg-gradient-to-b from-[var(--bg)] via-white to-gray-50 px-4 py-12">
        <section className="max-w-6xl mx-auto grid gap-10 md:grid-cols-2 items-center">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--secondary)]">
              {config.name}
            </p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
              {hero.title}
            </h1>
            <p className="text-lg text-gray-700">{hero.subtitle}</p>
            <p className="text-base text-gray-600">{home.content}</p>
            <div className="flex flex-wrap gap-4 mt-4">
              <Button className="bg-[var(--primary)] hover:bg-[var(--secondary)]">
                Book a session
              </Button>
              <Button variant="outline">Learn more</Button>
            </div>
          </div>
          <Card className="overflow-hidden shadow-2xl border-none">
            <Image
              src={hero.image}
              alt={config.name}
              width={900}
              height={600}
              className="w-full h-72 md:h-96 object-cover"
            />
            <CardHeader>
              <CardTitle className="text-lg">{config.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Designed with a modern experience in mind for web, tablet, and
                mobile.
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    );
  }

  // Full: classic hero + body
  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-12">
      <section className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-4 text-center">
          <h1 className="text-4xl font-bold text-[var(--primary)]">
            {hero.title}
          </h1>
          <p className="text-lg text-gray-700">{hero.subtitle}</p>
        </div>
        <Image
          src={hero.image}
          alt={config.name}
          width={900}
          height={500}
          className="w-full h-72 md:h-96 object-cover rounded-lg shadow-md"
        />
        <p className="mt-6 text-base text-gray-800 text-center">
          {home.content}
        </p>
      </section>
    </main>
  );
}
