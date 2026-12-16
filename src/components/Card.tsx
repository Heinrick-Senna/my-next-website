"use client";

import { ReactElement } from "react";
import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import WetGlass from "./WetGlass";

export interface IProjectCard {
  name: string;
  projectType: "Frontend" | "Backend" | "Fullstack";
  description: ReactElement;
  thumbnail_black: string;
  thumbnail_white: string;
  projectTags: string[];
}

const THUMB_SIZES = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";

const tagsContainer: Variants = {
  rest: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
  hover: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const tagItem: Variants = {
  rest: { opacity: 0, y: 10, scale: 0.9 },
  hover: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 400, damping: 25 } },
};

export default function Card({ data, onClick }: { data: IProjectCard; onClick?: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap={{ scale: 0.97 }}
      animate="rest"
      variants={{ rest: { scale: 1, zIndex: 0 }, hover: { scale: 1.15, zIndex: 20 } }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group relative flex flex-col gap-1 w-full text-left cursor-pointer focus-visible:outline-none"
    >
      <span className="font-extrabold text-xl tracking-[0.1em] title-span">{data.name}</span>

      {/* Moldura com a proporção original das thumbnails (1400x352) */}
      <div className="relative w-full aspect-[1400/352] overflow-hidden rounded-md bg-background card-shadow">
        <Image
          src={data.thumbnail_white}
          fill
          sizes={THUMB_SIZES}
          className="thumb-white object-cover"
          alt={`Project thumbnail for ${data.name}`}
        />
        <Image
          src={data.thumbnail_black}
          fill
          sizes={THUMB_SIZES}
          className="thumb-black object-cover transition-opacity duration-[400ms]"
          alt={`Project thumbnail for ${data.name}`}
        />

        <WetGlass />

        {/* Tags: aparecem apenas no hover/foco */}
        <motion.div
          variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }}
          className="absolute inset-0 flex flex-wrap content-end gap-2 p-2 text-xs font-bold bg-gradient-to-t from-black/70 to-transparent"
        >
          <motion.div variants={tagsContainer} className="contents">
          {data.projectTags.slice(0, 4).map((tag, i) => (
            <motion.span key={i} variants={tagItem} className="bg-foreground text-background px-2 py-1 rounded-md">
              {tag}
            </motion.span>
          ))}
          </motion.div>
        </motion.div>
      </div>
    </motion.button>
  );
}
