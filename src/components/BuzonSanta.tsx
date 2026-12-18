"use client";

import { FormEvent, useState } from "react";
import { CartaReciente, MAX_CARTA_LENGTH } from "@/lib/santa";

interface BuzonSantaProps {
  cartasIniciales: CartaReciente[];
}

type PestanaActiva = "postal" | "recientes";

const SUGERENCIAS_CARTA = [
  "Este año me porté muy bien y ayudé en casa.",
  "Me gustaría pedir un libro de aventuras y mucha salud para mi familia.",
  "¡Mándale un abrazo a Rodolfo y a todos los elfos del taller!",
  "Espero que tengas buen clima para volar con el trineo esta Navidad.",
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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Panel izquierdo: Formulario de carta */}
      <section
        aria-label="Escribir carta para Santa"
        className="tarjeta lg:col-span-5"
      >
        <div className="mb-5 border-b border-dorado-brillo/30 pb-4">
          <h2 className="font-serif text-xl font-bold text-rojoSanta sm:text-2xl">
            Escribe tu carta
          </h2>
          <p className="mt-1 text-sm text-tinta/80">
            Cuéntale a Santa tus deseos y saludos navideños.
          </p>
        </div>

        <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="nombre"
              className="block text-sm font-semibold text-tinta"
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
              className="campo"
            />
          </div>

          <div>
            <label
              htmlFor="ciudad"
              className="block text-sm font-semibold text-tinta"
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
              className="campo"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="carta"
                className="block text-sm font-semibold text-tinta"
              >
                Tu carta para Santa
              </label>
              <span
                className={`text-xs font-semibold ${
                  carta.length >= MAX_CARTA_LENGTH
                    ? "text-rojoSanta"
                    : "text-tinta/70"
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
              className="campo resize-y leading-relaxed"
            />
          </div>

          {/* Chips de sugerencias rápidas */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-dorado">
              Sugerencias rápidas
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS_CARTA.map((sugerencia) => (
                <button
                  key={sugerencia}
                  type="button"
                  onClick={() => aplicarSugerencia(sugerencia)}
                  className="chip"
                >
                  + {sugerencia}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="alerta-error"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="btn-primario"
          >
            {enviando ? "Enviando al Polo Norte..." : "Enviar carta al Polo Norte"}
          </button>
        </form>
      </section>

      {/* Panel derecho: Buzón postal navideño */}
      <section
        aria-label="Buzón postal navideño"
        className="tarjeta flex flex-col lg:col-span-7"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-dorado-brillo/30 pb-4">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-2xl">
              📮
            </span>
            <h2 className="font-serif text-xl font-bold text-pino sm:text-2xl">
              Buzón del Polo Norte
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Vistas del buzón"
            className="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "postal"}
              onClick={() => manejarCambioPestana("postal")}
              className={`tab ${pestana === "postal" ? "tab-activa-rojo" : ""}`}
            >
              Postal de Santa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "recientes"}
              onClick={() => manejarCambioPestana("recientes")}
              className={`tab ${pestana === "recientes" ? "tab-activa-pino" : ""}`}
            >
              Cartas recientes ({cartasRecientes.length})
            </button>
          </div>
        </div>

        {/* Contenido de pestaña: Postal de Santa */}
        {pestana === "postal" && (
          <div className="flex flex-1 flex-col justify-center">
            {enviando ? (
              <div
                role="status"
                aria-live="polite"
                className="estado-vacio py-16"
              >
                <div
                  aria-hidden="true"
                  className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-dorado-suave border-t-rojoSanta"
                />
                <p className="font-serif text-lg font-bold text-rojoSanta">
                  Los elfos están entregando tu carta...
                </p>
                <p className="mt-1 text-sm text-tinta/80">
                  Preparando el sello oficial del taller navideño.
                </p>
              </div>
            ) : postalActual ? (
              <article className="borde-postal rounded-2xl p-2">
                <div className="postal-interior">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dorado-brillo/35 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-pino">
                        Correo Aéreo · Polo Norte
                      </p>
                      <h3 className="mt-1 font-serif text-lg font-bold text-tinta sm:text-xl">
                        Para: {postalActual.nombre}
                      </h3>
                      <p className="text-sm text-tinta/80">
                        Destino: {postalActual.ciudad}
                      </p>
                    </div>

                    {/* Estampilla navideña */}
                    <div className="superficie-suave flex rotate-3 flex-col items-center rounded-lg border-2 border-dashed border-dorado-brillo px-3 py-2 text-center shadow-sm">
                      <span aria-hidden="true" className="text-xl">
                        🎄
                      </span>
                      <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-rojoSanta">
                        Sello Oficial
                      </span>
                      <span className="text-[10px] font-semibold text-pino">
                        Polo Norte
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    <p className="font-serif text-base leading-relaxed text-tinta sm:text-lg">
                      {postalActual.respuesta}
                    </p>

                    {postalActual.carta && (
                      <div className="superficie-suave p-3.5 text-sm text-tinta/85">
                        <span className="font-semibold text-tinta">
                          Tu carta:
                        </span>{" "}
                        “{postalActual.carta}”
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-dorado-brillo/35 pt-4 text-sm">
                    <span className="font-serif font-bold text-rojoSanta">
                      Con cariño, Santa Claus 🎅
                    </span>
                    <time
                      dateTime={postalActual.createdAt}
                      suppressHydrationWarning
                      className="text-xs font-medium text-tinta/70"
                    >
                      {formatearFecha(postalActual.createdAt)}
                    </time>
                  </div>
                </div>
              </article>
            ) : (
              <div className="estado-vacio py-16">
                <span aria-hidden="true" className="text-4xl">
                  ✉️
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold text-tinta">
                  Tu buzón está esperando
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-tinta/80">
                  Completa el formulario de la izquierda y envíalo al Polo Norte
                  para recibir aquí tu postal personalizada de Santa.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Contenido de pestaña: Cartas recientes */}
        {pestana === "recientes" && (
          <div className="flex-1">
            {cargandoRecientes && cartasRecientes.length === 0 ? (
              <p className="py-10 text-center text-sm text-tinta/80">
                Revisando el archivo del taller...
              </p>
            ) : cartasRecientes.length === 0 ? (
              <div className="estado-vacio py-14">
                <p className="font-serif text-base font-bold text-tinta">
                  Aún no han llegado cartas hoy
                </p>
                <p className="mt-1 text-sm text-tinta/80">
                  Sé la primera persona en escribirle al Polo Norte.
                </p>
              </div>
            ) : (
              <ul className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {cartasRecientes.map((item) => (
                  <li
                    key={item.id}
                    className="item-carta"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-tinta">
                        {item.nombre}{" "}
                        <span className="font-normal text-tinta/75">
                          desde {item.ciudad}
                        </span>
                      </p>
                      <time
                        dateTime={item.createdAt}
                        suppressHydrationWarning
                        className="text-xs font-medium text-tinta/70"
                      >
                        {formatearFecha(item.createdAt)}
                      </time>
                    </div>
                    <p className="mt-2 text-sm text-tinta/90 line-clamp-3">
                      {item.respuesta}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPostalActual(item);
                        setPestana("postal");
                      }}
                      className="mt-2.5 text-xs font-bold text-rojoSanta hover:text-rojoSanta-oscuro hover:underline"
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
