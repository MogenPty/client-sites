import Link from "next/link";
import React from "react";

interface FullLayoutProps {
  children: React.ReactNode;
  config: any;
  tenant: string;
}

export function FullLayout({ children, config, tenant }: FullLayoutProps) {
  return (
    <div
      className="min-h-screen"
      style={
        {
          "--primary": config.theme.primary,
          "--secondary": config.theme.secondary,
          "--bg": config.theme.bg,
        } as React.CSSProperties
      }
    >
      <header className="bg-[var(--primary)] text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <Link href="/" className="font-bold text-2xl">
            {config.name}
          </Link>
          <nav className="space-x-6">
            {Object.entries(config.pages).map(([key, page]: [string, any]) => (
              <Link
                key={key}
                href={key === "home" ? "/" : `/${key}`}
                className="hover:text-[var(--bg)] transition-colors"
              >
                {page.title}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {/* Main Content Area - Inner layouts will handle their own containers */}
      <main>{children}</main>
    </div>
  );
}
