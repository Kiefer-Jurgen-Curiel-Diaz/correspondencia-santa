"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { BuzonNavideno, BuzonTab } from "@/components/BuzonNavideno";
import { CartaForm } from "@/components/CartaForm";
import type { CartaReciente } from "@/lib/types";

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tabActiva, setTabActiva] = useState<BuzonTab>("postal");
  const [postalActual, setPostalActual] = useState<CartaReciente | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaReciente[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorRecientes, setErrorRecientes] = useState<string | null>(null);

  const cargarCartasRecientes = useCallback(async () => {
    setCargandoRecientes(true);
    setErrorRecientes(null);

    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      const data = (await res.json()) as {
        cartas?: CartaReciente[];
        error?: string;
      };

      if (!res.ok) {
        setErrorRecientes(
          data.error ?? "No se pudieron cargar las cartas recientes."
        );
        return;
      }

      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      setErrorRecientes("No se pudieron cargar las cartas recientes.");
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  function handleChangeTab(tab: BuzonTab) {
    setTabActiva(tab);
    if (tab === "recientes") {
      void cargarCartasRecientes();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError("Por favor completa tu nombre, tu ciudad y tu carta para Santa.");
      return;
    }

    if (cartaLimpia.length > 500) {
      setError("Tu carta no puede superar los 500 caracteres.");
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        carta?: CartaReciente;
        respuesta?: string;
        error?: string;
      };

      if (!res.ok || (!data.carta && !data.respuesta)) {
        setError(data.error ?? "No se pudo entregar tu carta. Inténtalo de nuevo.");
        return;
      }

      const postalRecibida: CartaReciente = data.carta ?? {
        id: crypto.randomUUID(),
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        respuesta: data.respuesta ?? "",
        createdAt: new Date().toISOString(),
      };

      setPostalActual(postalRecibida);
      setCarta("");
      void cargarCartasRecientes();
    } catch {
      setError("Ocurrió un problema de conexión con el Polo Norte. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="mb-8 text-center sm:mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-christmas-border bg-christmas-parchment px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-christmas-red shadow-sm">
          <span aria-hidden="true">❄️</span> Correos del Polo Norte{" "}
          <span aria-hidden="true">✨</span>
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-christmas-pine sm:text-5xl">
          La Correspondencia de Santa
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-christmas-muted sm:text-lg">
          Envía tus buenos deseos, cuéntale a Santa tu año y recibe una postal navideña
          directamente desde el taller de los elfos.
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
        <CartaForm
          nombre={nombre}
          ciudad={ciudad}
          carta={carta}
          enviando={enviando}
          error={error}
          onChangeNombre={setNombre}
          onChangeCiudad={setCiudad}
          onChangeCarta={setCarta}
          onSubmit={handleSubmit}
        />

        <BuzonNavideno
          tabActiva={tabActiva}
          onChangeTab={handleChangeTab}
          onSelectPostal={(registro) => {
            setPostalActual(registro);
            setTabActiva("postal");
          }}
          enviando={enviando}
          cargandoRecientes={cargandoRecientes}
          errorRecientes={errorRecientes}
          postalActual={postalActual}
          cartasRecientes={cartasRecientes}
        />
      </div>
    </main>
  );
}
