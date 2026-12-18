import { NextResponse } from "next/server";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientesFirestore(20);
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (err) {
    console.error("Error al obtener cartas recientes de Firestore:", err);
    return NextResponse.json(
      { error: "No se pudieron obtener las cartas recientes." },
      { status: 500 }
    );
  }
}
