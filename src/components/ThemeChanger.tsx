"use client"

import { ThemeContext, ThemeState } from "@/contexts/ThemeContext";
import { useContext } from "react";
import { CiDark } from "react-icons/ci";
import { TfiShine } from "react-icons/tfi";
import { MonitorIcon } from "lucide-react";

const THEMES: Record<ThemeState, { label: string; next: ThemeState; Icon: React.ElementType }> = {
    light: { label: "claro", next: "dark", Icon: TfiShine },
    dark: { label: "escuro", next: "system", Icon: CiDark },
    system: { label: "do sistema", next: "light", Icon: MonitorIcon },
};

export default function ThemeChanger() {
    const { themeState, setThemeState } = useContext(ThemeContext);
    const { label, next, Icon } = THEMES[themeState];
    const description = `Tema ${label}. Clique para usar o tema ${THEMES[next].label}`;

    return (
        <button
            type="button"
            onClick={() => setThemeState(next)}
            aria-label={description}
            title={description}
            className="flex items-center justify-center rounded-full p-2 transition hover:bg-foreground/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current"
        >
            <Icon size={20} aria-hidden />
        </button>
    );
}
