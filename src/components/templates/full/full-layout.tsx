import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { PageConfig, TenantConfig } from "@/lib/types";

interface FullLayoutProps {
  children: ReactNode;
  config: TenantConfig;
}

export function FullLayout({ children, config }: FullLayoutProps) {
  return (
    <div
      className="min-h-screen"
      style={
        {
          "--primary": config.theme.primary,
          "--secondary": config.theme.secondary,
          "--bg": config.theme.bg,
        } as CSSProperties
      }
    >
      <header className="bg-primary text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <Link href="/" className="font-bold text-2xl">
            {config.name}
          </Link>
          <nav className="space-x-6">
            {Object.entries(config.pages).map(
              ([key, page]: [string, PageConfig]) => (
                <Link
                  key={key}
                  href={key === "home" ? "/" : `/${key}`}
                  className="hover:text-bg transition-colors"
                >
                  {page.title}
                </Link>
              ),
            )}
          </nav>
        </div>
      </header>
      {/* Main Content Area - Inner layouts will handle their own containers */}
      <main>{children}</main>
    </div>
  );
}
