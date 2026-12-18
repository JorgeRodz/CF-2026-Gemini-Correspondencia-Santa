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
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      colors: {
        pergamino: "rgb(var(--color-pergamino) / <alpha-value>)",
        crema: "rgb(var(--color-crema) / <alpha-value>)",
        papel: "rgb(var(--color-papel) / <alpha-value>)",
        superficie: "rgb(var(--color-superficie) / <alpha-value>)",
        nieve: "rgb(var(--color-nieve) / <alpha-value>)",
        tinta: "rgb(var(--color-tinta) / <alpha-value>)",
        rojoSanta: {
          DEFAULT: "rgb(var(--color-rojo-santa) / <alpha-value>)",
          oscuro: "rgb(var(--color-rojo-santa-oscuro) / <alpha-value>)",
          claro: "rgb(var(--color-rojo-santa-claro) / <alpha-value>)",
        },
        pino: {
          DEFAULT: "rgb(var(--color-pino) / <alpha-value>)",
          oscuro: "rgb(var(--color-pino-oscuro) / <alpha-value>)",
          claro: "rgb(var(--color-pino-claro) / <alpha-value>)",
        },
        dorado: {
          DEFAULT: "rgb(var(--color-dorado) / <alpha-value>)",
          brillo: "rgb(var(--color-dorado-brillo) / <alpha-value>)",
          suave: "rgb(var(--color-dorado-suave) / <alpha-value>)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
