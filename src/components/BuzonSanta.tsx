"use client";

import { FormEvent, useState } from "react";
import { CartaReciente, MAX_CARTA_LENGTH } from "@/lib/santa";

interface BuzonSantaProps {
  cartasIniciales: CartaReciente[];
}

type PestanaActiva = "postal" | "recientes";

const SUGERENCIAS_CARTA = [
  {
    etiqueta: "+ Me porté muy bien en casa",
    texto: "Este año me porté muy bien y ayudé en casa.",
  },
  {
    etiqueta: "+ Libro de aventuras y salud",
    texto:
      "Me gustaría pedir un libro de aventuras y mucha salud para mi familia.",
  },
  {
    etiqueta: "+ Abrazo a Rodolfo y los elfos",
    texto: "¡Mándale un abrazo a Rodolfo y a todos los elfos del taller!",
  },
  {
    etiqueta: "+ Buen clima para el trineo",
    texto:
      "Espero que tengas buen clima para volar con el trineo esta Navidad.",
  },
];

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function BuzonSanta({ cartasIniciales }: BuzonSantaProps) {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestana, setPestana] = useState<PestanaActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaReciente | null>(
    cartasIniciales[0] ?? null
  );
  const [cartasRecientes, setCartasRecientes] =
    useState<CartaReciente[]>(cartasIniciales);

  const aplicarSugerencia = (texto: string) => {
    setError(null);
    setCarta((prev) => {
      const base = prev.trim();
      if (!base) return texto;
      const combinada = `${base} ${texto}`;
      return combinada.slice(0, MAX_CARTA_LENGTH);
    });
  };

  const cargarRecientes = async () => {
    setCargandoRecientes(true);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaReciente[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso si falla una actualización secundaria
    } finally {
      setCargandoRecientes(false);
    }
  };

  const manejarCambioPestana = (nueva: PestanaActiva) => {
    setPestana(nueva);
    if (nueva === "recientes") {
      void cargarRecientes();
    }
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(`Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`);
      return;
    }

    setEnviando(true);
    setPestana("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaReciente;
        error?: string;
      };

      if (!res.ok || !data.respuesta) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Inténtalo de nuevo."
        );
        return;
      }

      const nuevaPostal: CartaReciente = data.carta
        ? { ...data.carta, respuesta: data.respuesta }
        : {
            id: crypto.randomUUID(),
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
            respuesta: data.respuesta,
            createdAt: new Date().toISOString(),
          };

      setPostalActual(nuevaPostal);
      setCartasRecientes((prev) => [nuevaPostal, ...prev].slice(0, 20));
      setCarta("");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Página izquierda: Escribe tu carta */}
      <section
        aria-label="Escribir carta para Santa"
        className="lg:col-span-5 bg-page rounded-2xl border border-border-warm p-6 sm:p-8 shadow-sm flex flex-col gap-6"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-warm pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-gold">
              Capítulo 1
            </span>
            <h2 className="font-display text-2xl font-bold text-spruce mt-0.5">
              Escribe tu carta
            </h2>
            <p className="text-sm text-spruce-muted mt-1">
              Cuéntale a Santa tus deseos y saludos navideños.
            </p>
          </div>
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-2xl text-berry"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            edit
          </span>
        </div>

        <form onSubmit={manejarEnvio} className="flex flex-col gap-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="nombre"
                className="text-xs font-semibold uppercase tracking-wider text-spruce-muted"
              >
                Tu nombre
              </label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Sofía Martínez"
                maxLength={80}
                required
                className="w-full rounded-xl border border-border-warm bg-parchment/70 px-3.5 py-2.5 text-sm text-spruce placeholder:text-spruce-muted/60 focus:border-berry focus:outline-none focus:ring-2 focus:ring-berry/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="ciudad"
                className="text-xs font-semibold uppercase tracking-wider text-spruce-muted"
              >
                Tu ciudad
              </label>
              <input
                id="ciudad"
                name="ciudad"
                type="text"
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                placeholder="Ej. Guadalajara"
                maxLength={80}
                required
                className="w-full rounded-xl border border-border-warm bg-parchment/70 px-3.5 py-2.5 text-sm text-spruce placeholder:text-spruce-muted/60 focus:border-berry focus:outline-none focus:ring-2 focus:ring-berry/20"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="carta"
                className="text-xs font-semibold uppercase tracking-wider text-spruce-muted"
              >
                Tu carta para Santa
              </label>
              <span
                className={`text-xs font-medium tabular-nums ${
                  carta.length >= MAX_CARTA_LENGTH
                    ? "text-berry font-semibold"
                    : "text-spruce-muted"
                }`}
              >
                {carta.length}/{MAX_CARTA_LENGTH}
              </span>
            </div>
            <textarea
              id="carta"
              name="carta"
              rows={5}
              value={carta}
              onChange={(e) => setCarta(e.target.value)}
              placeholder="Querido Santa, este año..."
              maxLength={MAX_CARTA_LENGTH}
              required
              className="w-full rounded-xl border border-border-warm bg-parchment/60 ruled-paper px-3.5 py-2 text-sm font-story text-spruce placeholder:text-spruce-muted/60 focus:border-berry focus:outline-none focus:ring-2 focus:ring-berry/20 resize-none"
            />
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold">
              Sugerencias rápidas
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS_CARTA.map((sugerencia) => (
                <button
                  key={sugerencia.etiqueta}
                  type="button"
                  onClick={() => aplicarSugerencia(sugerencia.texto)}
                  className="text-left text-xs font-medium px-3 py-1.5 rounded-full bg-linen/70 hover:bg-berry/10 hover:text-berry border border-border-warm text-spruce transition-colors"
                >
                  {sugerencia.etiqueta}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-berry/30 bg-berry/10 px-4 py-3 text-sm font-semibold text-berry"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-berry hover:bg-berry-dark text-white font-semibold text-sm px-5 py-3.5 shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-lg"
            >
              send
            </span>
            {enviando
              ? "Enviando al Polo Norte..."
              : "Enviar carta al Polo Norte"}
          </button>
        </form>
      </section>

      {/* Página derecha: Buzón del Polo Norte */}
      <section
        aria-label="Buzón postal navideño"
        className="lg:col-span-7 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-berry text-2xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              mail
            </span>
            <h2 className="font-display text-2xl font-bold text-spruce">
              Buzón del Polo Norte
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Vistas del buzón"
            className="inline-flex rounded-full bg-linen p-1 border border-border-warm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "postal"}
              onClick={() => manejarCambioPestana("postal")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                pestana === "postal"
                  ? "bg-berry text-white shadow-sm"
                  : "text-spruce-muted hover:text-spruce"
              }`}
            >
              Postal de Santa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "recientes"}
              onClick={() => manejarCambioPestana("recientes")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                pestana === "recientes"
                  ? "bg-berry text-white shadow-sm"
                  : "text-spruce-muted hover:text-spruce"
              }`}
            >
              Cartas recientes ({cartasRecientes.length})
            </button>
          </div>
        </div>

        {/* Pestaña: Postal de Santa */}
        {pestana === "postal" && (
          <div className="bg-page rounded-2xl border-2 border-border-warm p-6 sm:p-9 shadow-sm flex flex-col gap-6">
            {enviando ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border-warm bg-parchment/60 px-6 py-16 text-center"
              >
                <div
                  aria-hidden="true"
                  className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-linen border-t-berry"
                />
                <p className="font-display text-xl font-bold text-berry">
                  Los elfos están entregando tu carta...
                </p>
                <p className="mt-1 text-sm text-spruce-muted">
                  Preparando el sello oficial del taller navideño.
                </p>
              </div>
            ) : postalActual ? (
              <article className="flex flex-col gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-warm pb-5">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-berry">
                      Correo Aéreo · Polo Norte
                    </span>
                    <h3 className="font-display text-3xl sm:text-4xl font-bold text-spruce">
                      Para: {postalActual.nombre}
                    </h3>
                    <p className="text-sm font-medium text-spruce-muted">
                      Destino: {postalActual.ciudad}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden border border-border-warm bg-parchment shadow-sm">
                      <img
                        src="/images/image_2.png"
                        alt="Sello oficial de lacre del Polo Norte"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
                      Sello Oficial
                    </span>
                  </div>
                </div>

                {postalActual.carta && (
                  <div className="rounded-xl border border-border-warm bg-parchment/70 p-4 sm:p-5 flex flex-col gap-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gold">
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined text-sm"
                      >
                        history_edu
                      </span>
                      Carta de {postalActual.nombre}
                    </span>
                    <p className="font-story italic text-sm sm:text-[15px] leading-relaxed text-spruce/90 text-pretty">
                      “{postalActual.carta}”
                    </p>
                  </div>
                )}

                <div className="font-story text-base sm:text-[17px] leading-relaxed text-spruce max-w-prose flex flex-col gap-4 text-pretty">
                  {postalActual.respuesta
                    .split(/\n+/)
                    .filter((parrafo) => parrafo.trim().length > 0)
                    .map((parrafo, idx) => (
                      <p key={idx}>{parrafo}</p>
                    ))}
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-border-warm">
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-wider text-spruce-muted">
                      Con todo mi cariño,
                    </span>
                    <span className="font-script text-3xl text-berry leading-tight">
                      Santa Claus
                    </span>
                  </div>
                  <time
                    dateTime={postalActual.createdAt}
                    suppressHydrationWarning
                    className="text-xs font-medium text-spruce-muted tabular-nums"
                  >
                    {formatearFecha(postalActual.createdAt)}
                  </time>
                </div>
              </article>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border-warm bg-parchment/60 px-6 py-16 text-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-4xl text-berry"
                >
                  mark_email_unread
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-spruce">
                  Tu buzón está esperando
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-spruce-muted">
                  Completa el formulario de la izquierda y envíalo al Polo Norte
                  para recibir aquí tu postal personalizada de Santa.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Pestaña: Cartas recientes */}
        {pestana === "recientes" && (
          <div className="bg-page rounded-2xl border border-border-warm p-6 sm:p-8 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-border-warm pb-3">
              <h3 className="font-display text-xl font-bold text-spruce">
                Cartas enviadas
              </h3>
              <span className="text-xs text-spruce-muted">Navidad 2026</span>
            </div>

            {cargandoRecientes && cartasRecientes.length === 0 ? (
              <p className="py-10 text-center text-sm text-spruce-muted">
                Revisando el archivo del taller...
              </p>
            ) : cartasRecientes.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border-warm bg-parchment/60 px-6 py-14 text-center">
                <p className="font-display text-base font-bold text-spruce">
                  Aún no han llegado cartas hoy
                </p>
                <p className="mt-1 text-sm text-spruce-muted">
                  Sé la primera persona en escribirle al Polo Norte.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3 max-h-[520px] overflow-y-auto pr-1">
                {cartasRecientes.map((item) => (
                  <li
                    key={item.id}
                    className="p-4 rounded-xl bg-parchment border border-border-warm flex flex-col gap-2 transition hover:border-gold/50"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-semibold text-sm text-spruce">
                        {item.nombre} · {item.ciudad}
                      </span>
                      <time
                        dateTime={item.createdAt}
                        suppressHydrationWarning
                        className="text-xs font-medium text-spruce-muted tabular-nums shrink-0"
                      >
                        {formatearFecha(item.createdAt)}
                      </time>
                    </div>
                    <p className="text-xs text-spruce-muted line-clamp-2 font-story">
                      {item.carta ? `“${item.carta}”` : item.respuesta}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPostalActual(item);
                        setPestana("postal");
                      }}
                      className="self-start text-xs font-semibold text-berry hover:text-berry-dark hover:underline"
                    >
                      Ver postal de Santa →
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
