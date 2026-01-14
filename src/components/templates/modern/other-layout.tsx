import React from "react";
import Link from "next/link";

interface ModernOtherLayoutProps {
  children: React.ReactNode;
  config: any;
  title?: string;
}

export function ModernOtherLayout({
  children,
  config,
  title,
}: ModernOtherLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      {/* Header Section - Clean, minimal, breadcrumbs */}
      <header className="bg-white pt-24 pb-12 px-6 border-b border-gray-100">
        <div className="container mx-auto max-w-6xl">
          <nav className="text-sm text-gray-400 mb-4 uppercase tracking-wider font-medium">
            <Link
              href="/"
              className="hover:text-[var(--primary)] transition-colors"
            >
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-gray-800">{title}</span>
          </nav>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">
            {title || "Untitled Page"}
          </h1>
        </div>
      </header>

      {/* Main Section */}
      <main className="flex-grow container mx-auto max-w-6xl py-16 px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            <div className="bg-white p-10 rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] ring-1 ring-gray-100">
              <div className="prose prose-lg prose-slate max-w-none">
                {children}
              </div>
            </div>
          </div>

          {/* Sidebar (Optional typical modern layout feature) */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-[var(--bg)] p-8 rounded-2xl">
              <h3 className="font-bold text-xl mb-4 text-[var(--primary)]">
                Need Help?
              </h3>
              <p className="text-gray-600 mb-6">
                Our team is available 24/7 to answer your questions.
              </p>
              <button className="w-full py-3 bg-white rounded-lg font-bold text-[var(--primary)] shadow-sm hover:shadow-md transition-all">
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 py-12 text-center text-gray-400 text-sm">
        <p>
          &copy; {new Date().getFullYear()} {config.name}
        </p>
      </footer>
    </div>
  );
}
