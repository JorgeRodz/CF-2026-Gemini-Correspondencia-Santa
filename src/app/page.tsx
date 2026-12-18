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
    <main className="min-h-screen bg-papel-antiguo px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex justify-end">
          <ThemeToggle />
        </div>

        <header className="mb-8 text-center sm:mb-10">
          <div className="insignia">
            <span aria-hidden="true">✨</span>
            Servicio Postal del Polo Norte
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-rojoSanta drop-shadow-sm sm:text-4xl lg:text-5xl">
            La Correspondencia de Santa
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-tinta/80 sm:text-lg">
            Envía tu carta navideña directamente al taller de Santa y recibe una
            postal de respuesta personalizada.
          </p>
        </header>

        <BuzonSanta cartasIniciales={cartasIniciales} />

        <footer className="mt-10 text-center text-xs font-medium text-tinta/60">
          Hecho con espíritu navideño · Taller de Santa Claus
        </footer>
      </div>
    </main>
  );
}
