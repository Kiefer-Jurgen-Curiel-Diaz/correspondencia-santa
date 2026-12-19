"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BuzonNavideno, BuzonTab } from "@/components/BuzonNavideno";
import { CartaForm } from "@/components/CartaForm";
import type { CartaReciente } from "@/lib/types";

interface PasoViaje {
  paso: string;
  icono: string;
  titulo: string;
  descripcion: string;
}

const PASOS_POLO_NORTE: PasoViaje[] = [
  {
    paso: "01",
    icono: "✉️",
    titulo: "Sello mágico de los elfos",
    descripcion:
      "Cada carta recibe el matasellos oficial del Polo Norte y viaja protegida por polvo de estrellas.",
  },
  {
    paso: "02",
    icono: "🔥",
    titulo: "Lectura junto a la chimenea",
    descripcion:
      "Santa lee personalmente tu nombre, tu ciudad y tus deseos para redactar una postal única.",
  },
  {
    paso: "03",
    icono: "🦌",
    titulo: "Lista para el trineo de Rodolfo",
    descripcion:
      "Tu correspondencia queda guardada en el archivo polar y lista para iluminar la Nochebuena.",
  },
];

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

  const mainRef = useRef<HTMLElement | null>(null);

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

  // Animaciones de entrada y scroll con GSAP + ScrollTrigger (respetando prefers-reduced-motion)
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const heroItems = mainRef.current?.querySelectorAll("[data-gsap='hero']");
      if (heroItems && heroItems.length > 0) {
        gsap.from(heroItems, {
          opacity: 0,
          y: 22,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
        });
      }

      const panelForm = mainRef.current?.querySelector("[data-gsap='panel-form']");
      if (panelForm) {
        gsap.from(panelForm, {
          opacity: 0,
          y: 26,
          duration: 0.75,
          delay: 0.15,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: panelForm,
            start: "top 92%",
            once: true,
          },
        });
      }

      const panelBuzon = mainRef.current?.querySelector("[data-gsap='panel-buzon']");
      if (panelBuzon) {
        gsap.from(panelBuzon, {
          opacity: 0,
          y: 26,
          duration: 0.75,
          delay: 0.22,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: panelBuzon,
            start: "top 90%",
            once: true,
          },
        });
      }

      const journeySection = mainRef.current?.querySelector(
        "[data-gsap='journey-section']"
      );
      const journeyCards = mainRef.current?.querySelectorAll(
        "[data-gsap='journey-card']"
      );
      if (journeySection && journeyCards && journeyCards.length > 0) {
        gsap.from(journeyCards, {
          opacity: 0,
          y: 30,
          scale: 0.97,
          duration: 0.65,
          stagger: 0.14,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: journeySection,
            start: "top 86%",
            once: true,
          },
        });
      }

      const footerEl = mainRef.current?.querySelector("[data-gsap='footer']");
      if (footerEl) {
        gsap.from(footerEl, {
          opacity: 0,
          y: 16,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: footerEl,
            start: "top 95%",
            once: true,
          },
        });
      }
    });

    return () => mm.revert();
  }, []);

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
    <main
      ref={mainRef}
      className="mx-auto max-w-6xl overflow-x-hidden px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
    >
      <header className="mb-8 text-center sm:mb-10">
        <div
          data-gsap="hero"
          className="inline-flex items-center gap-2 rounded-full border-2 border-christmas-goldSoft bg-christmas-gold px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-christmas-ink shadow-md"
        >
          <span aria-hidden="true">🎄</span> Correos del Polo Norte{" "}
          <span aria-hidden="true">✨</span>
        </div>
        <h1
          data-gsap="hero"
          className="mt-4 font-serif text-3xl font-bold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.45)] sm:text-5xl"
        >
          La Correspondencia de Santa
        </h1>
        <p
          data-gsap="hero"
          className="mx-auto mt-3 max-w-2xl text-base font-medium text-emerald-50 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] sm:text-lg"
        >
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

      {/* Sección animada al hacer scroll con ScrollTrigger */}
      <section
        data-gsap="journey-section"
        aria-labelledby="titulo-viaje"
        className="mt-12 rounded-2xl border-2 border-christmas-gold/70 bg-white/95 p-6 shadow-postcard backdrop-blur-sm sm:mt-16 sm:p-8"
      >
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-christmas-goldSoft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-christmas-ink">
            <span aria-hidden="true">🧭</span> Ruta Polar
          </span>
          <h2
            id="titulo-viaje"
            className="mt-2.5 font-serif text-2xl font-bold text-christmas-pine sm:text-3xl"
          >
            El viaje de tu carta al Polo Norte
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {PASOS_POLO_NORTE.map((paso) => (
            <div
              key={paso.paso}
              data-gsap="journey-card"
              className="group rounded-xl border-2 border-christmas-border bg-christmas-cream/70 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-christmas-gold hover:bg-white hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-christmas-pine text-xl text-white shadow-sm transition-transform duration-200 group-hover:scale-110">
                  {paso.icono}
                </span>
                <span className="rounded-full bg-christmas-goldSoft px-2.5 py-0.5 font-serif text-sm font-bold text-christmas-ink">
                  {paso.paso}
                </span>
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-christmas-pine">
                {paso.titulo}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-christmas-muted">
                {paso.descripcion}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer
        data-gsap="footer"
        className="mt-8 pb-4 text-center text-xs font-medium text-emerald-100/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)] sm:mt-10"
      >
        Oficina Postal del Polo Norte · Servicio activo para escritorio y móvil
      </footer>
    </main>
  );
}
