"use client";

import { motion } from "framer-motion";
import SocialLinks from "./SocialLinks";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative z-10 mt-auto w-full border-t border-foreground/10"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-4 px-4 py-8 md:px-6 lg:px-10">
        <SocialLinks variant="footer" />
        <p className="text-xs opacity-50">© {new Date().getFullYear()} Marcelo Senna</p>
      </div>
    </motion.footer>
  );
}
