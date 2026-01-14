import Link from "next/link";
import React from "react";

interface ModernLayoutProps {
  children: React.ReactNode;
  config: any;
  tenant: string;
}

export function ModernLayout({ children, config, tenant }: ModernLayoutProps) {
  return (
    <div
      className="min-h-screen bg-[var(--bg)] text-slate-900 font-sans"
      style={
        {
          "--primary": config.theme.primary,
          "--secondary": config.theme.secondary,
          "--bg": config.theme.bg,
        } as React.CSSProperties
      }
    >
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link
              href="/"
              className="font-extrabold text-xl tracking-tight text-[var(--primary)]"
            >
              {config.name}
            </Link>
            <div className="hidden md:flex space-x-8">
              {Object.entries(config.pages).map(
                ([key, page]: [string, any]) => (
                  <Link
                    key={key}
                    href={key === "home" ? "/" : `/${key}`}
                    className="text-gray-700 hover:text-[var(--primary)] font-medium transition-colors"
                  >
                    {page.title}
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="">{children}</main>
    </div>
  );
}
