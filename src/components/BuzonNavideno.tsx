"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { CartaReciente } from "@/lib/types";

export type BuzonTab = "postal" | "recientes";

interface BuzonNavidenoProps {
  tabActiva: BuzonTab;
  onChangeTab: (tab: BuzonTab) => void;
  onSelectPostal: (carta: CartaReciente) => void;
  enviando: boolean;
  cargandoRecientes: boolean;
  errorRecientes?: string | null;
  postalActual: CartaReciente | null;
  cartasRecientes: CartaReciente[];
}

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function BuzonNavideno({
  tabActiva,
  onChangeTab,
  onSelectPostal,
  enviando,
  cargandoRecientes,
  errorRecientes,
  postalActual,
  cartasRecientes,
}: BuzonNavidenoProps) {
  const postalRef = useRef<HTMLElement | null>(null);
  const matasellosRef = useRef<HTMLDivElement | null>(null);
  const listaRef = useRef<HTMLUListElement | null>(null);

  // Animación de llegada de la postal y sellado del matasellos con GSAP
  useEffect(() => {
    if (enviando || tabActiva !== "postal" || !postalActual || !postalRef.current) {
      return;
    }

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline();
      tl.fromTo(
        postalRef.current,
        { opacity: 0, y: 20, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "transform",
        }
      );

      if (matasellosRef.current) {
        tl.fromTo(
          matasellosRef.current,
          { opacity: 0, scale: 1.45, rotation: -18 },
          {
            opacity: 1,
            scale: 1,
            rotation: -6,
            duration: 0.42,
            ease: "back.out(1.7)",
          },
          "-=0.25"
        );
      }
    });

    return () => mm.revert();
  }, [enviando, tabActiva, postalActual]);

  // Animación escalonada al mostrar la lista de cartas recientes
  useEffect(() => {
    if (
      enviando ||
      tabActiva !== "recientes" ||
      cargandoRecientes ||
      !listaRef.current ||
      cartasRecientes.length === 0
    ) {
      return;
    }

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = listaRef.current?.querySelectorAll("[data-gsap='recent-card']");
      if (!items || items.length === 0) return;

      gsap.fromTo(
        items,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.055,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    });

    return () => mm.revert();
  }, [enviando, tabActiva, cargandoRecientes, cartasRecientes.length]);

  return (
    <section
      data-gsap="panel-buzon"
      aria-labelledby="titulo-buzon"
      className="flex flex-col rounded-2xl border-2 border-christmas-gold/70 bg-white/95 p-5 shadow-postcard backdrop-blur-sm sm:p-7"
    >
      <div className="mb-5 flex flex-col gap-3 border-b border-christmas-border/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-christmas-pine/10 px-3 py-1 text-xs font-semibold tracking-wide text-christmas-pine">
            <span aria-hidden="true">📮</span> Servicio Postal Polar
          </span>
          <h2
            id="titulo-buzon"
            className="mt-2 font-serif text-2xl font-semibold text-christmas-pine"
          >
            Buzón navideño
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Vistas del buzón navideño"
          className="grid grid-cols-2 gap-1 rounded-xl border border-christmas-border bg-christmas-cream p-1"
        >
          <button
            type="button"
            role="tab"
            id="tab-postal"
            aria-selected={tabActiva === "postal"}
            aria-controls="panel-postal"
            onClick={() => onChangeTab("postal")}
            className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-christmas-pine/40 ${
              tabActiva === "postal"
                ? "bg-christmas-pine text-white shadow-sm"
                : "text-christmas-ink hover:bg-white/80"
            }`}
          >
            Postal de Santa
          </button>
          <button
            type="button"
            role="tab"
            id="tab-recientes"
            aria-selected={tabActiva === "recientes"}
            aria-controls="panel-recientes"
            onClick={() => onChangeTab("recientes")}
            className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-christmas-pine/40 ${
              tabActiva === "recientes"
                ? "bg-christmas-pine text-white shadow-sm"
                : "text-christmas-ink hover:bg-white/80"
            }`}
          >
            Cartas recientes ({cartasRecientes.length})
          </button>
        </div>
      </div>

      {enviando ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-christmas-gold bg-christmas-cream/70 px-6 py-14 text-center"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-christmas-goldSoft text-2xl animate-bounce">
            🧝
          </div>
          <p className="font-serif text-xl font-semibold text-christmas-pine">
            Los elfos están entregando tu carta...
          </p>
          <p className="mt-2 max-w-sm text-sm text-christmas-muted">
            Sellando el sobre con polvo de estrellas y esperando la respuesta de Santa desde el taller.
          </p>
        </div>
      ) : tabActiva === "postal" ? (
        <div
          role="tabpanel"
          id="panel-postal"
          aria-labelledby="tab-postal"
          className="flex-1"
        >
          {postalActual ? (
            <article ref={postalRef} className="postcard-stamp-edge">
              <div className="overflow-hidden border-2 border-dashed border-christmas-border bg-[#FFFDF8]">
                <div className="airmail-border h-2 w-full" aria-hidden="true" />
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-christmas-border/80 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-christmas-red">
                        Oficina Postal del Polo Norte
                      </p>
                      <p className="mt-1.5 text-sm text-christmas-muted">
                        Para:{" "}
                        <span className="font-handwriting text-2xl font-bold text-christmas-ink">
                          {postalActual.nombre}
                        </span>{" "}
                        ·{" "}
                        <span className="font-semibold text-christmas-ink">
                          {postalActual.ciudad}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        ref={matasellosRef}
                        aria-hidden="true"
                        className="hidden sm:flex h-14 w-14 -rotate-6 flex-col items-center justify-center rounded-full border-2 border-christmas-pine/50 text-center text-[9px] font-bold uppercase tracking-wider text-christmas-pine/80"
                      >
                        <span>Correo</span>
                        <span>Aéreo</span>
                        <span>Polar</span>
                      </div>

                      <div className="mini-stamp-edge transition-transform duration-300 hover:rotate-2">
                        <div className="flex h-14 w-14 flex-col items-center justify-center bg-christmas-cream text-center">
                          <span className="text-lg leading-none" aria-hidden="true">
                            🎄
                          </span>
                          <span className="mt-1 text-[9px] font-extrabold uppercase tracking-tight text-christmas-red">
                            Polo Norte
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Cuerpo en tipografía serif de alto contraste y espaciado cómodo para lectura rápida */}
                  <div className="mt-5 space-y-4 font-serif text-[16px] leading-[1.8] tracking-[0.005em] text-christmas-ink sm:text-[17px]">
                    {postalActual.respuesta
                      .split(/\n{2,}/)
                      .filter((p) => p.trim().length > 0)
                      .map((parrafo, idx) => (
                        <p key={idx} className="whitespace-pre-line">
                          {parrafo}
                        </p>
                      ))}
                  </div>

                  <div className="mt-7 flex flex-wrap items-end justify-between gap-3 border-t border-christmas-border/80 pt-4">
                    <div>
                      <p className="font-handwriting text-3xl font-bold text-christmas-red sm:text-[32px]">
                        Santa Claus, Polo Norte
                      </p>
                      <p className="text-xs text-christmas-muted">
                        Taller de Navidad · Matasellos oficial
                      </p>
                    </div>
                    <span className="text-xs font-medium text-christmas-muted">
                      {formatearFecha(postalActual.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="airmail-border h-2 w-full" aria-hidden="true" />
              </div>
            </article>
          ) : (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-christmas-border bg-christmas-cream/60 px-6 py-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-christmas-goldSoft text-2xl">
                🦌
              </div>
              <h3 className="font-serif text-xl font-semibold text-christmas-pine">
                Tu postal de Santa aparecerá aquí
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-christmas-muted">
                Envía tu carta desde el formulario de la izquierda y recibe al instante una respuesta festiva desde el Polo Norte.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div
          role="tabpanel"
          id="panel-recientes"
          aria-labelledby="tab-recientes"
          className="flex-1"
        >
          {cargandoRecientes ? (
            <p className="py-10 text-center text-sm text-christmas-muted">
              Revisando la saca de correos del Polo Norte...
            </p>
          ) : errorRecientes && cartasRecientes.length === 0 ? (
            <div
              role="alert"
              className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-christmas-red/40 bg-red-50/60 px-6 py-12 text-center"
            >
              <p className="font-serif text-lg font-semibold text-christmas-red">
                {errorRecientes}
              </p>
              <p className="mt-2 max-w-sm text-sm text-christmas-muted">
                Aún puedes enviar tu carta en el formulario de la izquierda para recibir la postal de Santa.
              </p>
            </div>
          ) : cartasRecientes.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-christmas-border bg-christmas-cream/60 px-6 py-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-christmas-goldSoft text-2xl">
                ❄️
              </div>
              <h3 className="font-serif text-xl font-semibold text-christmas-pine">
                El buzón está esperando la primera carta
              </h3>
              <p className="mt-2 max-w-sm text-sm text-christmas-muted">
                Sé la primera persona en enviar sus deseos al Polo Norte hoy.
              </p>
            </div>
          ) : (
            <ul ref={listaRef} className="max-h-[470px] space-y-3 overflow-y-auto pr-1">
              {cartasRecientes.map((item) => (
                <li
                  key={item.id}
                  data-gsap="recent-card"
                  className="rounded-xl border border-christmas-border bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-christmas-gold hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-christmas-red/10 text-sm">
                        🎅
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-christmas-ink">
                          {item.nombre}
                        </p>
                        <p className="text-xs text-christmas-muted">{item.ciudad}</p>
                      </div>
                    </div>
                    <span className="text-xs text-christmas-muted">
                      {formatearFecha(item.createdAt)}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-3 rounded-lg bg-christmas-cream/85 px-3.5 py-2.5 font-serif text-sm leading-relaxed text-[#221612]">
                    {item.respuesta}
                  </p>

                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectPostal(item)}
                      className="group inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-christmas-red transition-colors duration-200 hover:bg-christmas-red/10 active:scale-95 focus:outline-none focus:ring-2 focus:ring-christmas-red/40"
                    >
                      <span>Ver postal</span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
