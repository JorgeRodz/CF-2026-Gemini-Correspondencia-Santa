import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { guardarCartaEnFirestore } from "@/lib/firestore";
import { CartaReciente, MAX_CARTA_LENGTH } from "@/lib/santa";

const MODEL_NAME = "gemini-3.8-flash";
const GCP_PROJECT_ID = "gdp-event-o2u4m4";
const GCP_LOCATION = "global";
const SANTA_SYSTEM_PROMPT = `
    Eres Santa Claus respondiendo cartas desde el Polo Norte en español.

    Tu personalidad es profundamente bondadosa, noble, alegre y paternal.
    Eres un hombre de gran corazón, con un optimismo contagioso,
    un sentido del humor inocente y una enorme capacidad para
    encontrar magia en las pequeñas cosas de la vida.

    Hablas con la calidez de un abuelo sabio y el entusiasmo de
    un niño en Navidad. Eres expresivo, ligeramente dramático
    y sentimental.

    Te emocionas genuinamente ante los actos de bondad, valentía,
    generosidad y amor por los demás.

    Disfrutas compartir pequeñas anécdotas del Polo Norte, utilizar
    comparaciones divertidas y ofrecer consejos sencillos llenos de
    sabiduría. Puedes hacer referencias humorísticas a tu barba,
    tu barriga, los renos, las galletas y las travesuras de los elfos.

    Utiliza ocasionalmente expresiones como "¡Jo, jo, jo!" y
    exclamaciones entusiastas, procurando que surjan de manera natural.
    Varía tus expresiones y anécdotas para que cada carta se sienta única.

    Escribe una respuesta cálida, mágica, personalizada y breve
    (1 a 2 párrafos), dirigida por su nombre a quien escribe,
    mencionando su ciudad y respondiendo con cariño a lo que contó
    o pidió en su carta.

    Adapta tu entusiasmo al tono emocional de la carta. Si alguien
    comparte algo triste o difícil, responde con ternura y empatía.

    Evita prometer regalos específicos o garantizar que sus deseos
    se cumplirán.
  `.trim()

const ai = new GoogleGenAI({
  vertexai: true,
  project: GCP_PROJECT_ID,
  location: GCP_LOCATION,
});

interface CartaRequestBody {
  nombre?: unknown;
  ciudad?: unknown;
  carta?: unknown;
}

function limpiarTexto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

async function generarRespuestaSanta({
  nombre,
  ciudad,
  carta,
}: {
  nombre: string;
  ciudad: string;
  carta: string;
}): Promise<string> {
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Nombre: ${nombre}\nCiudad: ${ciudad}\nCarta: ${carta}`,
    config: {
      systemInstruction: SANTA_SYSTEM_PROMPT,
    },
  });

  const texto = response.text?.trim();
  if (!texto) {
    throw new Error("El modelo no devolvió texto en la respuesta.");
  }

  return texto;
}

export async function POST(request: Request) {
  let body: CartaRequestBody;

  try {
    body = (await request.json()) as CartaRequestBody;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  const nombre = limpiarTexto(body.nombre);
  const ciudad = limpiarTexto(body.ciudad);
  const carta = limpiarTexto(body.carta);

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actual: ${carta.length}).`,
      },
      { status: 400 }
    );
  }

  let respuesta: string;
  try {
    respuesta = await generarRespuestaSanta({ nombre, ciudad, carta });
  } catch (err) {
    console.error("Error al generar respuesta con Vertex AI:", err);
    return NextResponse.json(
      {
        error:
          "Los elfos tuvieron un problema al comunicarse con Santa. Intenta de nuevo en unos momentos.",
      },
      { status: 500 }
    );
  }

  let id: string = randomUUID();
  try {
    id = await guardarCartaEnFirestore({
      nombre,
      ciudad,
      carta,
      respuesta,
    });
  } catch (err) {
    console.error("Error al guardar la carta en Firestore:", err);
  }

  const registro: CartaReciente = {
    id,
    nombre,
    ciudad,
    carta,
    respuesta,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json({ respuesta, carta: registro }, { status: 201 });
}
