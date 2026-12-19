export const MAX_CARTA_LENGTH = 500;
export const MAX_NOMBRE_LENGTH = 80;
export const MAX_CIUDAD_LENGTH = 80;
const MAX_STORED_CARTAS = 50;

export interface CartaRecord {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}

type NewCartaInput = Omit<CartaRecord, "id" | "creadaEn">;

const globalForStore = globalThis as typeof globalThis & {
  __santaCartasStore?: CartaRecord[];
};

function getStore(): CartaRecord[] {
  if (!globalForStore.__santaCartasStore) {
    globalForStore.__santaCartasStore = [];
  }
  return globalForStore.__santaCartasStore;
}

export function obtenerCartasRecientes(): CartaRecord[] {
  return [...getStore()];
}

export function guardarCarta(input: NewCartaInput): CartaRecord {
  const registro: CartaRecord = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta: input.respuesta,
    creadaEn: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);

  if (store.length > MAX_STORED_CARTAS) {
    store.length = MAX_STORED_CARTAS;
  }

  return registro;
}
