import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/i18n/**/*.{ts,tsx}",
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Larger type than Tailwind's defaults (IDEAS I-10, Danilo 2026-12-14):
      // every step is about 1px bigger, so all existing classes grow together.
      fontSize: {
        xs: ["0.8125rem", { lineHeight: "1.125rem" }], // 13px (default 12px)
        sm: ["0.9375rem", { lineHeight: "1.375rem" }], // 15px (default 14px)
        base: ["1.0625rem", { lineHeight: "1.625rem" }], // 17px (default 16px)
      },
      colors: {
        // Custom accent for selected tracks / active states
        accent: {
          DEFAULT: "#f97316",
          light: "#fb923c",
          dark: "#ea580c",
        },
      },
    },
  },
  plugins: [],
};

export default config;
