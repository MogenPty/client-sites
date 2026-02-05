"use client";
import { useEffect } from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let t = {};
    try {
      const content = document.head
        .querySelector('meta[name="theme"]')
        ?.getAttribute("content");
      if (content) {
        t = JSON.parse(content);
      }
    } catch {
      // Ignore malformed theme meta tag
    }
    Object.entries(t).forEach(([k, v]) =>
      document.documentElement.style.setProperty(`--${k}`, v as string),
    );
  }, []);
  return <>{children}</>;
}
