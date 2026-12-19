import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        story: ["var(--font-story)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
      },
      colors: {
        parchment: "rgb(var(--color-parchment) / <alpha-value>)",
        page: "rgb(var(--color-page) / <alpha-value>)",
        linen: "rgb(var(--color-linen) / <alpha-value>)",
        spruce: {
          DEFAULT: "rgb(var(--color-spruce) / <alpha-value>)",
          muted: "rgb(var(--color-spruce-muted) / <alpha-value>)",
        },
        berry: {
          DEFAULT: "rgb(var(--color-berry) / <alpha-value>)",
          dark: "rgb(var(--color-berry-dark) / <alpha-value>)",
        },
        gold: "rgb(var(--color-gold) / <alpha-value>)",
        "border-warm": "rgb(var(--color-border-warm) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};

export default config;
