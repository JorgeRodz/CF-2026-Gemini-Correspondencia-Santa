import { CartaRegistro } from "./santa";

const MAX_CARTAS_EN_MEMORIA = 50;

const globalForStore = globalThis as unknown as {
  __cartasSanta?: CartaRegistro[];
};

function getLista(): CartaRegistro[] {
  if (!globalForStore.__cartasSanta) {
    globalForStore.__cartasSanta = [];
  }
  return globalForStore.__cartasSanta;
}

export function guardarCarta(registro: CartaRegistro): CartaRegistro {
  const lista = getLista();
  lista.unshift(registro);
  if (lista.length > MAX_CARTAS_EN_MEMORIA) {
    lista.length = MAX_CARTAS_EN_MEMORIA;
  }
  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getLista()];
}
