"use client";
import { useEffect, useState } from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState({});
  useEffect(() => {
    const t = JSON.parse(
      document.head.querySelector('meta[name="theme"]')?.content || "{}"
    );
    Object.entries(t).forEach(([k, v]) =>
      document.documentElement.style.setProperty(`--${k}`, v as string)
    );
  }, []);
  return <>{children}</>;
}
