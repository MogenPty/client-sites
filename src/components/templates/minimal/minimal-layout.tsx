import Link from "next/link";
import React from "react";

interface MinimalLayoutProps {
  children: React.ReactNode;
  config: any;
  tenant: string;
}

export function MinimalLayout({
  children,
  config,
  tenant,
}: MinimalLayoutProps) {
  return (
    <div
      className="min-h-screen flex flex-col justify-center items-center bg-[var(--bg)] p-8"
      style={
        {
          "--primary": config.theme.primary,
          "--secondary": config.theme.secondary,
          "--bg": config.theme.bg,
        } as React.CSSProperties
      }
    >
      <header className="mb-12 text-center">
        <Link
          href={`/${tenant}`}
          className="font-black text-4xl text-[var(--primary)] mb-2 block"
        >
          {config.name}
        </Link>
        <div className="h-1 w-20 bg-[var(--secondary)] mx-auto rounded-full"></div>
      </header>
      <main className="w-full max-w-2xl bg-white/50 backdrop-blur-sm p-8 rounded-2xl shadow-xl ring-1 ring-gray-900/5">
        {children}
      </main>
      <footer className="mt-12 text-gray-400 text-sm">Just simple.</footer>
    </div>
  );
}
