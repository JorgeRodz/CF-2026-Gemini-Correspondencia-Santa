export const MAX_CARTA_LENGTH = 500;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
  carta?: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  creadaEn: string;
}

type PlantillaSanta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre}, muchas gracias por tu hermosa carta desde ${ciudad}. ` +
    `Los elfos del taller la leyeron junto a la chimenea mientras envolvían regalos con lazos dorados. ` +
    `Rodolfo ya está practicando su vuelo nocturno y el trineo brilla como nunca para nuestra gran noche. ` +
    `Sigue compartiendo alegría en ${ciudad}. ¡Feliz Navidad!`,

  ({ nombre, ciudad }) =>
    `¡Saludos nevados desde el Polo Norte, ${nombre}! Agradezco de corazón que nos hayas escrito desde ${ciudad}. ` +
    `Esta mañana los elfos detuvieron un momento las máquinas de juguetes para celebrar tus palabras con chocolate caliente. ` +
    `Nuestro trineo ya tiene la ruta marcada hacia ${ciudad} y Rodolfo guía el camino con su nariz luminosa. ` +
    `¡Nos vemos muy pronto bajo las estrellas navideñas!`,

  ({ nombre, ciudad }) =>
    `Mi estimado/a ${nombre}, ¡qué alegría recibir noticias tuyas desde ${ciudad}! ` +
    `Te agradezco mucho por tomarte el tiempo de enviarnos esta carta tan especial. ` +
    `Los elfos la guardaron en el archivo dorado del taller y hasta Rodolfo asomó la cabeza por la ventana para escucharla. ` +
    `Ya estamos preparando el trineo para surcar los cielos rumbo a ${ciudad}. ¡Que la magia de la Navidad te acompañe!`,

  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! ¡Hola, ${nombre}! Tu carta viajó directo desde ${ciudad} hasta mi escritorio en el Polo Norte, y te la agradezco muchísimo. ` +
    `Mientras los elfos revisan la lista de deseos y ajustan los cascabeles del trineo, Rodolfo descansa con una buena ración de zanahorias mágicas. ` +
    `Ten por seguro que ${ciudad} está en un lugar muy especial de nuestro mapa navideño. ¡Felices fiestas!`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus.
 * Esta función está aislada para poder reemplazarse fácilmente en el futuro
 * por una llamada a un modelo de IA generativa.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<string> {
  const semilla = (nombre.length + ciudad.length + carta.length) % PLANTILLAS_SANTA.length;
  const plantilla = PLANTILLAS_SANTA[semilla];
  return plantilla({ nombre, ciudad, carta });
}
