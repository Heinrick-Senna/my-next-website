import { ReactElement } from "react";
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

export default function Card({ data, onClick }: { data: IProjectCard; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex flex-col gap-1 w-full text-left cursor-pointer transition-transform duration-300 hover:z-20 hover:scale-[1.15] focus-visible:z-20 focus-visible:scale-[1.15]"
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
        <div className="absolute inset-0 flex flex-wrap content-end gap-2 p-2 text-xs font-bold bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          {data.projectTags.slice(0, 4).map((tag, i) => (
            <span key={i} className="bg-foreground text-background px-2 py-1 rounded-md">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}
