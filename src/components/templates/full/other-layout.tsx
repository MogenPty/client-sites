import React from "react";
import Link from "next/link";

interface FullOtherLayoutProps {
  children: React.ReactNode;
  config: any;
  title?: string;
}

export function FullOtherLayout({
  children,
  config,
  title,
}: FullOtherLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header Section */}
      <header className="bg-[var(--bg)] py-12 px-4 border-b border-gray-200">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold text-[var(--primary)]">
            {title || "Page Title"}
          </h1>
          <div className="mt-2 text-gray-600 flex items-center text-sm">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium">{title}</span>
          </div>
        </div>
      </header>

      {/* Main Section */}
      <main className="flex-grow container mx-auto py-12 px-4 w-full max-w-5xl">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          {children}
        </div>
      </main>

      {/* Footer - Including it here as per standard web patterns, though user didn't explicitly request it for 'other' layout, it's safer. */}
      <footer className="bg-gray-100 py-8 px-4 text-center text-sm text-gray-500 border-t border-gray-200">
        &copy; {new Date().getFullYear()} {config.name}. All rights reserved.
      </footer>
    </div>
  );
}
