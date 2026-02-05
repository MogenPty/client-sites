"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { TenantConfig } from "@/lib/types";

interface Props {
  config: TenantConfig;
  children: React.ReactNode;
}

export default function MinimalLayout({ config, children }: Props) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-linear-to-br from-(--bg) to-secondary text-gray-800">
      {/* Fixed bottom nav for SPA */}
      <nav className="fixed bottom-0 left-0 right-0 bg-primary text-white p-4 flex justify-around shadow-2xl">
        {Object.keys(config.pages).map((p: string) => (
          <Link
            key={p}
            href={`/${pathname.split("/")[1]}/${p}`}
            className={`p-2 rounded-lg ${
              pathname.replace(/\/$/, "").split("/").pop() === p
                ? "bg-secondary"
                : ""
            }`}
          >
            {config.pages[p].title}
          </Link>
        ))}
      </nav>
      <main className="pt-20 pb-20 p-8">{children}</main>
    </div>
  );
}
