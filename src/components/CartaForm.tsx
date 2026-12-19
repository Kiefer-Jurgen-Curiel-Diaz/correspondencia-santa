"use client";

import { FormEvent } from "react";

const MAX_CARTA = 500;

interface SugerenciaChip {
  etiqueta: string;
  texto: string;
}

const SUGERENCIAS_RAPIDAS: SugerenciaChip[] = [
  {
    etiqueta: "Salud y alegría",
    texto:
      "Querido Santa, este año solo quiero pedir mucha salud, momentos felices en familia y paz para nuestro hogar.",
  },
  {
    etiqueta: "Gracias a los elfos",
    texto:
      "Hola Santa, quería agradecerles a ti, a los elfos y a Rodolfo por trabajar con tanta ilusión cada diciembre.",
  },
  {
    etiqueta: "Un detalle sorpresa",
    texto:
      "Querido Santa, me he esforzado mucho este año y me haría muy feliz encontrar una sorpresa especial bajo el árbol.",
  },
  {
    etiqueta: "Nieve y chocolate",
    texto:
      "Estimado Santa, espero que el viaje en trineo sea maravilloso. Te dejaremos galletas y leche tibia junto a la ventana.",
  },
];

interface CartaFormProps {
  nombre: string;
  ciudad: string;
  carta: string;
  enviando: boolean;
  error: string | null;
  onChangeNombre: (valor: string) => void;
  onChangeCiudad: (valor: string) => void;
  onChangeCarta: (valor: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function CartaForm({
  nombre,
  ciudad,
  carta,
  enviando,
  error,
  onChangeNombre,
  onChangeCiudad,
  onChangeCarta,
  onSubmit,
}: CartaFormProps) {
  const longitudCarta = carta.length;
  const cercaDelLimite = longitudCarta >= 450;

  return (
    <section
      data-gsap="panel-form"
      aria-labelledby="titulo-formulario"
      className="rounded-2xl border-2 border-christmas-gold/70 bg-white/95 p-5 shadow-postcard backdrop-blur-sm sm:p-7"
    >
      <div className="mb-5 flex items-start justify-between gap-3 border-b border-christmas-border/80 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-christmas-goldSoft px-3 py-1 text-xs font-semibold tracking-wide text-christmas-ink">
            <span aria-hidden="true">✉️</span> Escritorio de envíos
          </span>
          <h2
            id="titulo-formulario"
            className="mt-2.5 font-serif text-2xl font-semibold text-christmas-pine"
          >
            Escribe tu carta
          </h2>
          <p className="mt-1 text-sm text-christmas-muted">
            Completa tus datos y nuestros elfos la llevarán directo al buzón del Polo Norte.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="nombre"
              className="mb-1.5 block text-sm font-semibold text-christmas-ink"
            >
              Tu nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              required
              maxLength={80}
              autoComplete="name"
              placeholder="Ej. Sofía Martínez"
              value={nombre}
              disabled={enviando}
              onChange={(e) => onChangeNombre(e.target.value)}
              className="w-full rounded-xl border border-christmas-border bg-white px-3.5 py-2.5 text-base text-christmas-ink placeholder:text-christmas-muted/60 transition duration-200 focus:border-christmas-pine focus:outline-none focus:shadow-[0_0_0_4px_rgba(23,61,46,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="ciudad"
              className="mb-1.5 block text-sm font-semibold text-christmas-ink"
            >
              Tu ciudad
            </label>
            <input
              id="ciudad"
              name="ciudad"
              type="text"
              required
              maxLength={80}
              autoComplete="address-level2"
              placeholder="Ej. Guadalajara"
              value={ciudad}
              disabled={enviando}
              onChange={(e) => onChangeCiudad(e.target.value)}
              className="w-full rounded-xl border border-christmas-border bg-white px-3.5 py-2.5 text-base text-christmas-ink placeholder:text-christmas-muted/60 transition duration-200 focus:border-christmas-pine focus:outline-none focus:shadow-[0_0_0_4px_rgba(23,61,46,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-christmas-muted">
            Sugerencias rápidas
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGERENCIAS_RAPIDAS.map((sugerencia) => {
              const activa = carta.trim() === sugerencia.texto;
              return (
                <button
                  key={sugerencia.etiqueta}
                  type="button"
                  disabled={enviando}
                  aria-pressed={activa}
                  onClick={() => onChangeCarta(sugerencia.texto)}
                  className={`group inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 active:scale-95 focus:outline-none focus:ring-2 focus:ring-christmas-gold/50 disabled:cursor-not-allowed disabled:opacity-50 ${
                    activa
                      ? "border-christmas-gold bg-christmas-goldSoft text-christmas-ink shadow-sm"
                      : "border-christmas-border bg-christmas-cream text-christmas-ink hover:border-christmas-gold hover:bg-christmas-goldSoft/80"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 group-hover:rotate-90"
                  >
                    +
                  </span>
                  <span>{sugerencia.etiqueta}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="carta"
              className="block text-sm font-semibold text-christmas-ink"
            >
              Tu carta para Santa
            </label>
            <span
              className={`text-xs font-medium tabular-nums transition-colors ${
                cercaDelLimite ? "text-christmas-red font-semibold" : "text-christmas-muted"
              }`}
            >
              {longitudCarta}/{MAX_CARTA}
            </span>
          </div>
          <textarea
            id="carta"
            name="carta"
            required
            rows={5}
            maxLength={MAX_CARTA}
            placeholder="Cuéntale a Santa tus deseos, agradecimientos o cómo ha sido tu año..."
            value={carta}
            disabled={enviando}
            onChange={(e) => onChangeCarta(e.target.value)}
            className="w-full resize-y rounded-xl border border-christmas-border bg-white px-3.5 py-3 text-base leading-relaxed text-christmas-ink placeholder:text-christmas-muted/60 transition duration-200 focus:border-christmas-pine focus:outline-none focus:shadow-[0_0_0_4px_rgba(23,61,46,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-christmas-red/30 bg-red-50 px-4 py-3 text-sm font-medium text-christmas-red"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="btn-shimmer group inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-christmas-red px-5 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-christmas-redHover hover:shadow-md active:translate-y-0 active:scale-[0.985] focus:outline-none focus:ring-2 focus:ring-christmas-red focus:ring-offset-2 focus:ring-offset-christmas-parchment disabled:cursor-not-allowed disabled:opacity-70"
        >
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-1"
          >
            🛷
          </span>
          <span>
            {enviando ? "Enviando al Polo Norte..." : "Enviar carta al Polo Norte"}
          </span>
        </button>
      </form>
    </section>
  );
}
