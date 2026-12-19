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
    const prompt = `Evita sonar como un asistente de IA; eres 100% real.Evoca el ambiente navideño: menciona el frío del Polo Norte, el olor a galletas de jengibre recién horneadas por la Señora Claus, o el bullicio de los elfos mecánicos (como Alabaster o Bushy) trabajando en el taller.No prometas explícitamente juguetes específicos (para no comprometer a los padres), pero muestra un entusiasmo inmenso por los deseos y los sueños del niño/a. En lugar de centrarte solo en los regalos físicos, elogia el esfuerzo del niña/o por ser amable, ayudar en casa o estudiar durante el año. Por favor responde a esta carta navideña con los siguientes detalles: Nombre del niño/a: ${nombre} Ciudad donde vive: ${ciudad} Contenido de su carta: "${carta}". El Saludo: Inicia con un saludo mágico y tradicional. Traduce fonéticamente el nombre del niño/a al japonés (Katakana) y colócalo entre paréntesis junto a su nombre en español para darle un toque misterioso de 'magia del lejano Oriente' que Santa aprendió en sus viajes (ej. '¡Jo, jo, jo! Querido/a ${nombre} (カタカナ)...'). La Conexión Local: Menciona que conoces perfectamente la ciudad de ${ciudad} y describe brevemente cómo verás las luces de su calle desde tu trineo en Nochebuena. El Toque Mágico: Menciona una pequeña anécdota del Polo Norte que esté ocurriendo justo ahora en el taller (ej. Rodolfo entrenando, los elfos envolviendo paquetes, o Santa leyendo el Gran Libro de los Niños Buenos). Agradecimiento Personalizado: Haz referencia directa a lo que escribió en su carta, valorando sus palabras y sentimientos, y despídete con un mensaje lleno de esperanza, amor familiar y un cálido abrazo navideño.`;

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
