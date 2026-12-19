import BuzonSanta from "@/components/BuzonSanta";
import ThemeToggle from "@/components/ThemeToggle";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";
import { CartaReciente } from "@/lib/santa";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let cartasIniciales: CartaReciente[] = [];
  try {
    cartasIniciales = await obtenerCartasRecientesFirestore(20);
  } catch (err) {
    console.error("Error al cargar cartas iniciales de Firestore:", err);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-8 flex flex-col gap-8">
        <div className="flex justify-end -mb-4">
          <ThemeToggle />
        </div>

        {/* Banner ilustrado del Polo Norte */}
        <header className="rounded-3xl overflow-hidden border border-border-warm bg-page shadow-sm">
          <div className="relative">
            <img
              src="/images/image_1.png"
              alt="Ilustración navideña de la oficina postal de Santa en el Polo Norte"
              className="w-full h-64 sm:h-72 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B362C]/95 via-[#1B362C]/80 to-[#1B362C]/30 flex items-end p-6 sm:p-8">
              <div className="max-w-2xl min-w-0 flex flex-col gap-2">
                <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-berry text-white text-xs font-semibold tracking-wide shadow-sm">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-sm"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    auto_stories
                  </span>
                  Servicio Postal del Polo Norte
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
                  La Correspondencia de Santa
                </h1>
                <p className="font-story text-sm sm:text-base text-white/95 text-pretty">
                  Envía tu carta navideña directamente al taller de Santa y
                  recibe una postal de respuesta personalizada.
                </p>
              </div>
            </div>
          </div>
        </header>

        <BuzonSanta cartasIniciales={cartasIniciales} />
      </main>

      <footer className="border-t border-border-warm py-5 px-6 text-center text-xs text-spruce-muted">
        Hecho con espíritu navideño · Taller de Santa Claus
      </footer>
    </div>
  );
}
