import { NextResponse } from "next/server";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientesFirestore(20);
    return NextResponse.json({ cartas }, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    console.error("Error al obtener las cartas recientes desde Firestore:", error);
    return NextResponse.json(
      {
        cartas: [],
        error: "No se pudieron cargar las cartas recientes en este momento.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
