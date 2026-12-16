"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import MenuList from "./MenuList";
import SocialLinks from "./SocialLinks";
import ThemeChanger from "./ThemeChanger";

export default function Header() {
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className="sticky top-0 z-20 w-full border-b border-foreground/10 bg-background/70 backdrop-blur-md"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto] items-center gap-y-2 px-4 py-3 md:grid-cols-[1fr_auto_1fr] md:px-6 lg:px-10">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} className="justify-self-start">
          <Link href="/" className="block font-display tracking-[0.04em] text-[1.875rem]/8 select-none">
            Marcelo Senna
          </Link>
        </motion.div>

        <div className="col-span-2 row-start-2 justify-self-center md:col-span-1 md:col-start-2 md:row-start-1">
          <MenuList />
        </div>

        <div className="flex items-center gap-2 justify-self-end md:col-start-3">
          <SocialLinks variant="header" className="hidden md:flex" />
          <ThemeChanger />
        </div>
      </div>
    </motion.header>
  );
}
