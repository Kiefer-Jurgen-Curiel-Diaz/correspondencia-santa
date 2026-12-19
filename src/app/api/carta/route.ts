import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { guardarCartaEnFirestore } from "@/lib/firestore";
import {
  CartaReciente,
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
} from "@/lib/types";

export const dynamic = "force-dynamic";

// Configuración del modelo y del SDK de Vertex AI
const MODEL_NAME = "gemini-3.8-flash";

const ai = new GoogleGenAI({
  vertexai: true,
  project: "project63073-1693493192933",
  location: "global",
});

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

function leerCampoTexto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

// POST: Valida los datos, genera la respuesta de Santa con Gemini y guarda en Firestore
export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Debes enviar nombre, ciudad y carta." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const payload = body as Record<string, unknown>;
  const nombre = leerCampoTexto(payload.nombre);
  const ciudad = leerCampoTexto(payload.ciudad);
  const carta = leerCampoTexto(payload.carta);

  // 1. Validaciones de presencia
  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 2. Validaciones de longitud máxima
  if (nombre.length > MAX_NOMBRE_LENGTH) {
    return NextResponse.json(
      { error: `El nombre no puede superar los ${MAX_NOMBRE_LENGTH} caracteres.` },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (ciudad.length > MAX_CIUDAD_LENGTH) {
    return NextResponse.json(
      { error: `La ciudad no puede superar los ${MAX_CIUDAD_LENGTH} caracteres.` },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      { error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.` },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    // 3. Generación de respuesta con el SDK de Google Gen AI en Vertex AI
    const prompt = `Actúa como Santa Claus. Inicia saludando con el nombre de la persona en caracteres japones. Escribe una respuesta muy cálida, mágica, alegre y personalizada para un niño/a llamado/a ${nombre} que vive en la ciudad de ${ciudad}. En su carta te ha escrito lo siguiente: "${carta}".`;

    const aiResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    const respuesta = aiResponse.text || "¡Jo, jo, jo! Muchas gracias por tu hermosa carta. ¡Feliz Navidad!";

    // 4. Guardar la información en Firestore (si falla, se registra en logs y se responde igual)
    let registro: CartaReciente = {
      id: crypto.randomUUID(),
      nombre,
      ciudad,
      respuesta,
      createdAt: new Date().toISOString(),
    };

    try {
      registro = await guardarCartaEnFirestore({
        nombre,
        ciudad,
        carta,
        respuesta,
      });
    } catch (firestoreError) {
      console.error(
        "Error al guardar la carta en Firestore (la respuesta de Santa se entrega igualmente):",
        firestoreError
      );
    }

    // Devolvemos el registro junto con la respuesta de forma directa para compatibilidad
    return NextResponse.json(
      {
        respuesta,
        carta: registro,
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("Error al procesar la solicitud de Santa Claus:", error);
    const mensaje =
      error instanceof Error
        ? error.message
        : "Ocurrió un error al generar la respuesta de Santa Claus.";
    return NextResponse.json(
      { error: mensaje },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
