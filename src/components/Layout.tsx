"use client";

import { useEffect } from "react";
import { OverlayScrollbars } from "overlayscrollbars";
import "overlayscrollbars/overlayscrollbars.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Footer from "./Footer";
import Header from "./Header";
import RainEffect from "./RainEffect";

export function Layout({ children }: { children: React.ReactNode }) {
  // Scrollbar overlay só no body (não ocupa espaço). Nos sistemas cujas barras
  // nativas já são overlay (macOS, mobile) a biblioteca não faz nada.
  useEffect(() => {
    const instance = OverlayScrollbars(document.body, {
      scrollbars: { theme: "os-theme-dark", autoHide: "never" },
    });
    return () => instance.destroy();
  }, []);

  return (
    <ThemeProvider>
      <body className="flex min-h-dvh w-full flex-col items-center" data-overlayscrollbars-initialize="">
        <RainEffect />
        <Header />
        <main className="relative flex flex-1 flex-col gap-8 items-start md:items-center z-10 w-full px-4 md:px-6 lg:px-10 pt-8 pb-16">
          {children}
        </main>
        <Footer />
      </body>
    </ThemeProvider>
  );
}
