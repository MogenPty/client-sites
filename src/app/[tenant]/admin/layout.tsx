import Link from "next/link";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}) {
  const { tenant } = await params;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans">
      <header className="bg-white border-b border-zinc-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-black text-white p-1.5 rounded-md">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5"
              aria-label="Admin Dashboard Icon"
            >
              <title>Admin Dashboard Icon</title>
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-lg font-bold text-zinc-900 tracking-tight">
            Admin Panel
          </h1>
          <span className="text-zinc-300">/</span>
          <span className="text-zinc-600 font-medium">{tenant}</span>
        </div>
        <nav className="flex items-center gap-6">
          <Link
            href="/admin"
            className="text-sm font-medium text-zinc-600 hover:text-black transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-zinc-600 hover:text-black transition-colors"
            target="_blank"
          >
            Preview Site
          </Link>
          <div className="h-4 w-px bg-zinc-200" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center text-xs font-bold text-zinc-500">
              AD
            </div>
          </div>
        </nav>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        {children}
      </main>
    </div>
  );
}
