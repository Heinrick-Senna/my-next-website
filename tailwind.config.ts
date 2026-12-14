import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-kaigo)", "serif"],
      },
      colors: {
        background: "rgba(var(--background), <alpha-value>)",
        backgroundOpacity: "rgba(var(--background))",
        foreground: "rgba(var(--foreground), <alpha-value>)",
        foregroundOpacity: "rgba(var(--foreground))",
      },
    },
  },
  plugins: [],
} satisfies Config;
