"use client"

import { ThemeContext, ThemeState } from "@/contexts/ThemeContext";
import { useContext, useState } from "react";
import { CiDark } from "react-icons/ci";
import { TfiShine } from "react-icons/tfi";
import './ThemeChanger.css';
import { MonitorIcon } from "lucide-react";

export default function ThemeChanger() {
    const { themeState, setThemeState } = useContext(ThemeContext);
    const [hover, setHover] = useState<ThemeState | null>(null);
    const gap = '.75rem';

    const mouseLeaveHandler = () => setHover(null);
    const mouseEnterHandler = (e: any) => setHover(e.currentTarget.className as ThemeState);
    const mouseClickHandler = (e: any) => setThemeState(e.currentTarget.className as ThemeState);

    return (
        <div className={`relative flex h-fit w-fit cursor-pointer ThemeList ${themeState} ${hover ? hover + '-hover' : ''}`} >
            <button
                className="light"
                style={{ paddingRight: gap }}
                onMouseEnter={mouseEnterHandler}
                onClick={mouseClickHandler}
                onFocus={mouseEnterHandler}
                onBlur={mouseLeaveHandler}
            >
                <TfiShine size={26} />
            </button>
            <button
                className="dark"
                style={{ paddingLeft: gap, paddingRight: gap }}
                onMouseLeave={mouseLeaveHandler}
                onMouseEnter={mouseEnterHandler}
                onClick={mouseClickHandler}
                onFocus={mouseEnterHandler}
                onBlur={mouseLeaveHandler}
            >
                <CiDark size={26} />
            </button>
            <button
                className="system"
                style={{ paddingLeft: gap }}
                onMouseLeave={mouseLeaveHandler}
                onMouseEnter={mouseEnterHandler}
                onClick={mouseClickHandler}
                onFocus={mouseEnterHandler}
                onBlur={mouseLeaveHandler}
            >
                <MonitorIcon size={26} />
            </button>
        </div>
    );
}
