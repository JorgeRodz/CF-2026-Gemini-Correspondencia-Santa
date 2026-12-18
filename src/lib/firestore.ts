import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";
import { CartaInput, CartaReciente } from "./santa";

const COLECCION_CARTAS = "cartas";
const LIMITE_CARTAS_RECIENTES = 20;

const globalForFirestore = globalThis as unknown as {
  __firestoreSanta?: Firestore;
};

function getFirestore(): Firestore {
  if (!globalForFirestore.__firestoreSanta) {
    globalForFirestore.__firestoreSanta = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT ?? "gdp-event-o2u4m4",
    });
  }
  return globalForFirestore.__firestoreSanta;
}

function normalizarTimestamp(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string" && valor.trim()) {
    return valor;
  }
  return new Date().toISOString();
}

/**
 * Guarda una carta y la respuesta de Santa en Firestore usando timestamp del servidor.
 */
export async function guardarCartaEnFirestore({
  nombre,
  ciudad,
  carta,
  respuesta,
}: CartaInput & { respuesta: string }): Promise<string> {
  const db = getFirestore();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre,
    ciudad,
    carta,
    respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Obtiene las cartas más recientes ordenadas por createdAt descendente.
 * Devuelve únicamente id, nombre, ciudad, respuesta y createdAt.
 */
export async function obtenerCartasRecientesFirestore(
  limite: number = LIMITE_CARTAS_RECIENTES
): Promise<CartaReciente[]> {
  const db = getFirestore();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: normalizarTimestamp(data.createdAt),
    };
  });
}
