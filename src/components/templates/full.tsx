export default function FullLayout({
  config,
  children,
}: {
  config: any;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="bg-[var(--primary)] text-white p-6 text-center shadow-lg">
        <h1 className="text-3xl font-bold">{config.name}</h1>
        <nav className="mt-4 space-x-6">
          {Object.keys(config.pages).map((p) => (
            <a key={p} href={p === "home" ? "/" : `/${p}`}>
              {config.pages[p].title}
            </a>
          ))}
        </nav>
      </header>
      <main className="p-8 max-w-4xl mx-auto">{children}</main>
      <footer className="bg-gray-800 text-white p-6 text-center mt-12">
        © {config.name} 2026
      </footer>
    </div>
  );
}
