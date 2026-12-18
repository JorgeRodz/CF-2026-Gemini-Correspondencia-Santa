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
      className="group inline-flex items-center gap-2.5 rounded-full border border-dorado-brillo/40 bg-papel/80 py-1 pl-1 pr-3.5 text-xs font-semibold text-tinta/85 shadow-sm backdrop-blur-sm transition hover:border-dorado-brillo/70 hover:text-tinta focus:outline-none focus-visible:ring-4 focus-visible:ring-dorado/30"
    >
      {/* Pista del interruptor */}
      <span
        aria-hidden="true"
        className={`relative flex h-7 w-[52px] items-center rounded-full border transition-colors duration-300 ${
          oscuro
            ? "border-dorado-brillo/30 bg-[#0B1220]"
            : "border-dorado-brillo/40 bg-dorado-suave"
        }`}
      >
        {/* Iconos de fondo */}
        <span className="absolute left-1.5 text-[11px] opacity-70">☀️</span>
        <span className="absolute right-1.5 text-[11px] opacity-70">🌙</span>

        {/* Perilla deslizante */}
        <span
          className={`absolute top-1/2 flex h-[22px] w-[22px] -translate-y-1/2 items-center justify-center rounded-full text-[12px] shadow-md transition-all duration-300 ease-out ${
            oscuro
              ? "left-[26px] bg-[#1C2840] ring-1 ring-dorado-brillo/40"
              : "left-[2px] bg-white ring-1 ring-dorado-brillo/30"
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
