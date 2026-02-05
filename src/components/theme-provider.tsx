"use client";
import { useEffect } from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const t = JSON.parse(
      document.head.querySelector('meta[name="theme"]')?.getAttribute("content") || "{}"
    );
    Object.entries(t).forEach(([k, v]) =>
      document.documentElement.style.setProperty(`--${k}`, v as string)
    );
  }, []);
  return <>{children}</>;
}
