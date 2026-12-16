"use client";

import { ThemeProvider } from "@/contexts/ThemeContext";
import Footer from "./Footer";
import Header from "./Header";
import OverlayScrollbar from "./OverlayScrollbar";
import RainEffect from "./RainEffect";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <body className="flex min-h-screen w-full flex-col items-center">
        <RainEffect />
        <OverlayScrollbar />
        <Header />
        <main className="relative flex flex-1 flex-col gap-8 items-start md:items-center z-10 w-full px-4 md:px-6 lg:px-10 pt-8 pb-16">
          {children}
        </main>
        <Footer />
      </body>
    </ThemeProvider>
  );
}
