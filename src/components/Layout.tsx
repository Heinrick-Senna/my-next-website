"use client";

import { ThemeProvider } from "@/contexts/ThemeContext";
import MenuList from "./MenuList";
import RainEffect from "./RainEffect";
import SocialLinks from "./SocialLinks";
import ThemeChanger from "./ThemeChanger";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <body className="flex flex-col items-center w-full justify-center ">
        <RainEffect />
        <div className="relative z-10 grid justify-between items-center gap-8 py-8 px-12 md:grid-cols-[auto_auto_auto] md:grid-rows-1">
          <ThemeChanger />
          <MenuList />
          <SocialLinks />
        </div>
        <main className="relative flex flex-col gap-8 items-start md:items-center z-10 w-full px-4 md:px-6 lg:px-10 pb-16">
          {children}
        </main>
      </body>
    </ThemeProvider>
  );
}
