import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";
import type { CartaReciente } from "@/lib/types";

const COLLECTION_CARTAS = "cartas";
const DEFAULT_PROJECT_ID =
  process.env.GOOGLE_CLOUD_PROJECT || "project63073-1693493192933";

export interface GuardarCartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

const globalForFirestore = globalThis as typeof globalThis & {
  __santaFirestore?: Firestore;
};

function getFirestoreClient(): Firestore {
  if (!globalForFirestore.__santaFirestore) {
    // Usa Application Default Credentials (ADC) sin API keys ni archivos JSON.
    globalForFirestore.__santaFirestore = new Firestore({
      projectId: DEFAULT_PROJECT_ID,
    });
  }
  return globalForFirestore.__santaFirestore;
}

function normalizarTimestamp(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string" && valor.trim().length > 0) {
    return valor;
  }
  return new Date().toISOString();
}

export async function guardarCartaEnFirestore(
  input: GuardarCartaFirestoreInput
): Promise<CartaReciente> {
  const db = getFirestoreClient();
  const docRef = db.collection(COLLECTION_CARTAS).doc();

  await docRef.set({
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta: input.respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });

  return {
    id: docRef.id,
    nombre: input.nombre,
    ciudad: input.ciudad,
    respuesta: input.respuesta,
    createdAt: new Date().toISOString(),
  };
}

export async function obtenerCartasRecientesFirestore(
  limite = 20
): Promise<CartaReciente[]> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(COLLECTION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .select("nombre", "ciudad", "respuesta", "createdAt")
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
