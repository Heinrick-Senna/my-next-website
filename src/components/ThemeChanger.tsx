"use client"

import { ThemeContext, ThemeState } from "@/contexts/ThemeContext";
import { useContext } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
        <motion.button
            whileHover={{ scale: 1.15, rotate: 15 }}
            whileTap={{ scale: 0.85 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            type="button"
            onClick={() => setThemeState(next)}
            aria-label={description}
            title={description}
            className="flex items-center justify-center rounded-full p-2 transition hover:bg-foreground/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current"
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={themeState}
                    initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                    transition={{ duration: 0.18 }}
                    className="flex"
                >
                    <Icon size={20} aria-hidden />
                </motion.span>
            </AnimatePresence>
        </motion.button>
    );
}
