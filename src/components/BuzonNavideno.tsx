"use client";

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
  return (
    <section
      aria-labelledby="titulo-buzon"
      className="flex flex-col rounded-2xl border border-christmas-border bg-christmas-parchment p-5 shadow-postcard sm:p-7"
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
          className="grid grid-cols-2 rounded-xl border border-christmas-border bg-christmas-cream p-1"
        >
          <button
            type="button"
            role="tab"
            id="tab-postal"
            aria-selected={tabActiva === "postal"}
            aria-controls="panel-postal"
            onClick={() => onChangeTab("postal")}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${tabActiva === "postal"
                ? "bg-christmas-pine text-white shadow-sm"
                : "text-christmas-ink hover:bg-white/70"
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
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${tabActiva === "recientes"
                ? "bg-christmas-pine text-white shadow-sm"
                : "text-christmas-ink hover:bg-white/70"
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
            <article className="postcard-stamp-edge">
              <div className="overflow-hidden border-2 border-dashed border-christmas-border bg-[#FFFDF8]">
                <div className="airmail-border h-2 w-full" aria-hidden="true" />
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-christmas-border/80 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-christmas-red">
                        Oficina Postal del Polo Norte
                      </p>
                      <p className="mt-1 text-sm text-christmas-muted">
                        Para:{" "}
                        <span className="font-handwriting text-xl font-bold text-christmas-ink">
                          {postalActual.nombre}
                        </span>{" "}
                        · <span className="font-medium text-christmas-ink">{postalActual.ciudad}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="hidden sm:flex h-14 w-14 -rotate-6 flex-col items-center justify-center rounded-full border-2 border-christmas-pine/45 text-center text-[9px] font-bold uppercase tracking-wider text-christmas-pine/75"
                      >
                        <span>Correo</span>
                        <span>Aéreo</span>
                        <span>Polar</span>
                      </div>

                      <div className="mini-stamp-edge">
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

                  <div className="mt-5 space-y-3.5 font-handwriting text-[22px] leading-snug text-christmas-ink sm:text-2xl">
                    {postalActual.respuesta.split("\n\n").map((parrafo, idx) => (
                      <p key={idx}>{parrafo}</p>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-christmas-border/80 pt-4">
                    <div>
                      <p className="font-handwriting text-2xl font-bold text-christmas-red sm:text-3xl">
                        Santa Claus, Polo Norte
                      </p>
                      <p className="text-xs text-christmas-muted">
                        Taller de Navidad · Matasellos oficial
                      </p>
                    </div>
                    <span className="text-xs text-christmas-muted">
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
            <ul className="max-h-[470px] space-y-3 overflow-y-auto pr-1">
              {cartasRecientes.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-christmas-border bg-white p-4 shadow-sm transition hover:border-christmas-gold"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-christmas-red/10 text-sm">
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

                  <p className="mt-3 line-clamp-3 rounded-lg bg-christmas-cream/80 px-3 py-2 font-serif text-sm text-christmas-ink">
                    {item.respuesta}
                  </p>

                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectPostal(item)}
                      className="text-xs font-semibold text-christmas-red hover:underline focus:outline-none focus:underline"
                    >
                      Ver postal →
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
