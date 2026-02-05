"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TenantConfig } from "@/lib/types";

export default function ModernLayout({
  config,
  children,
}: {
  config: TenantConfig;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-linear-to-b from-bg via-white to-gray-50">
      {/* Modern glass nav */}
      <nav className="backdrop-blur-md bg-white/80 border-b sticky top-0 z-50 p-6 flex justify-between items-center shadow-sm">
        <div className="text-2xl font-black bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
          {config.name}
        </div>
        <div className="flex space-x-4">
          {Object.keys(config.pages).map((p: string) => (
            <Button key={p} variant="ghost" asChild>
              <a href={p === "home" ? "/" : `/${p}`}>{config.pages[p].title}</a>
            </Button>
          ))}
        </div>
      </nav>
      <main className="pt-4 pb-12 px-6 md:px-12 max-w-7xl mx-auto">
        {children}
      </main>
      <footer className="bg-linear-to-r from-primary to-secondary text-white p-8 text-center">
        <Card className="max-w-md mx-auto bg-transparent border-none shadow-2xl">
          <CardContent className="p-8 pt-6">
            <p>Empowering communities in South Africa</p>
          </CardContent>
        </Card>
      </footer>
    </div>
  );
}
