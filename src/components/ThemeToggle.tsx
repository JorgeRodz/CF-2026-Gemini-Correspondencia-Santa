"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "tema-santa";

/**
 * Interruptor para alternar entre modo claro y modo oscuro,
 * persistiendo la preferencia en localStorage.
 */
export default function ThemeToggle() {
  const [esOscuro, setEsOscuro] = useState(false);
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    setEsOscuro(document.documentElement.classList.contains("dark"));
    setMontado(true);
  }, []);

  const alternarTema = () => {
    const siguiente = !esOscuro;
    setEsOscuro(siguiente);
    document.documentElement.classList.toggle("dark", siguiente);
    try {
      localStorage.setItem(STORAGE_KEY, siguiente ? "dark" : "light");
    } catch {
      // Ignorar si localStorage no está disponible
    }
  };

  const oscuro = montado && esOscuro;

  return (
    <button
      type="button"
      role="switch"
      onClick={alternarTema}
      aria-checked={oscuro}
      aria-label={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      title={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className="group inline-flex items-center gap-2.5 rounded-full border border-border-warm bg-page/90 py-1 pl-1 pr-3.5 text-xs font-semibold text-spruce shadow-sm backdrop-blur-sm transition hover:border-gold/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-gold/30"
    >
      <span
        aria-hidden="true"
        className={`relative flex h-7 w-[52px] items-center rounded-full border transition-colors duration-300 ${
          oscuro
            ? "border-border-warm bg-[#0C141E]"
            : "border-border-warm bg-linen"
        }`}
      >
        <span className="absolute left-1.5 text-[11px] opacity-70">☀️</span>
        <span className="absolute right-1.5 text-[11px] opacity-70">🌙</span>

        <span
          className={`absolute top-1/2 flex h-[22px] w-[22px] -translate-y-1/2 items-center justify-center rounded-full text-[12px] shadow-md transition-all duration-300 ease-out ${
            oscuro
              ? "left-[26px] bg-[#1C2A3A] ring-1 ring-gold/40"
              : "left-[2px] bg-white ring-1 ring-border-warm"
          }`}
        >
          {oscuro ? "🌙" : "☀️"}
        </span>
      </span>

      <span className="min-w-[4.5rem] text-left">
        {oscuro ? "Modo oscuro" : "Modo claro"}
      </span>
    </button>
  );
}
