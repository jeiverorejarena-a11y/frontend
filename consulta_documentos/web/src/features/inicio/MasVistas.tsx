/**
 * "Publicaciones más vistas": carrusel 3D con los 5 trabajos más vistos
 * (histórico). La portada del centro va al frente y las demás rotan detrás.
 *
 * - Giro automático cada 4,5 s; se pausa con el mouse encima o con el foco del
 *   teclado dentro, y el botón "Pausar" lo detiene (WCAG 2.2.2).
 * - Si el sistema pide "reducir movimiento" (p. ej. animaciones de Windows
 *   apagadas), las portadas se deslizan igual pero más rápido y sin giro 3D.
 * - Navegación: clic en una portada lateral, flechas, puntos, teclado (← →)
 *   y deslizar con el dedo en celular.
 * - Clic en la portada central o en "Ver documento" abre la ficha.
 */
import { useEffect, useRef, useState } from "react";

import { ChevronLeft, ChevronRight, EyeIcon, PauseIcon, PlayIcon } from "@/components/Icons";
import { capitalizar, numero } from "@/lib/format";
import type { TrabajoPopular } from "@/lib/types";
import { PortadaUnipaz } from "@/features/trabajos/PortadaUnipaz";

const CANTIDAD = 5;
const INTERVALO_MS = 4500;

/** Posición visual según la distancia al centro (0 = al frente). */
const POSICIONES: Record<number, { x: number; escala: number; giro: number; opacidad: number; z: number }> = {
  0: { x: 0, escala: 1, giro: 0, opacidad: 1, z: 50 },
  1: { x: 64, escala: 0.8, giro: -24, opacidad: 0.92, z: 40 },
  2: { x: 114, escala: 0.64, giro: -34, opacidad: 0.55, z: 30 },
};

function useMovimientoReducido(): boolean {
  const [reducido, setReducido] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducido(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reducido;
}

export function MasVistas({
  trabajos: lista,
  onAbrir,
}: {
  trabajos?: TrabajoPopular[];
  onAbrir: (id: number) => void;
}) {
  const trabajos = (lista ?? []).slice(0, CANTIDAD);
  const n = trabajos.length;
  const [activo, setActivo] = useState(0);
  /** Pausa temporal: mouse encima o foco dentro del carrusel. */
  const [pausa, setPausa] = useState(false);
  /** Detenido por el usuario con el botón "Pausar". */
  const [detenido, setDetenido] = useState(false);
  const reducido = useMovimientoReducido();
  const toqueX = useRef<number | null>(null);

  // Si cambia la lista (p. ej. al recargar métricas), vuelve a un índice válido.
  useEffect(() => {
    if (activo >= n) setActivo(0);
  }, [n, activo]);

  // Giro automático: se reprograma tras cada cambio (también los manuales).
  useEffect(() => {
    if (n < 2 || pausa || detenido) return;
    const t = window.setTimeout(() => setActivo((a) => (a + 1) % n), INTERVALO_MS);
    return () => window.clearTimeout(t);
  }, [activo, pausa, detenido, n]);

  if (n === 0) return null;

  const ir = (i: number) => setActivo(((i % n) + n) % n);
  const actual = trabajos[Math.min(activo, n - 1)];

  return (
    <section
      aria-roledescription="carrusel"
      aria-labelledby="mas-vistas-title"
      className="bg-gradient-to-b from-unipaz-light to-[#EEF0F8] px-4 pb-6 pt-7"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPausa(false);
      }}
    >
      <div className="mx-auto max-w-3xl">
        <h2 id="mas-vistas-title" className="text-center text-xl font-extrabold text-unipaz-primary md:text-2xl">
          Publicaciones más vistas
        </h2>
        <p className="mt-1 text-center text-xs text-unipaz-muted">
          Los {n} trabajos de grado más consultados del repositorio
        </p>

        <div
          className="relative mt-3 flex items-center"
          tabIndex={0}
          aria-label="Usa las flechas izquierda y derecha para cambiar de publicación"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") ir(activo - 1);
            if (e.key === "ArrowRight") ir(activo + 1);
          }}
          onTouchStart={(e) => (toqueX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (toqueX.current === null) return;
            const dx = e.changedTouches[0].clientX - toqueX.current;
            if (Math.abs(dx) > 40) ir(activo + (dx < 0 ? 1 : -1));
            toqueX.current = null;
          }}
        >
          {n > 1 && (
            <Flecha lado="izq" onClick={() => ir(activo - 1)} />
          )}

          {/* Escenario 3D */}
          <div className="relative h-[150px] flex-1 overflow-hidden [perspective:900px] sm:h-[165px] md:h-[175px]">
            {trabajos.map((t, i) => {
              // Distancia al centro en el rango [-2, 2] (circular).
              let d = (i - activo + n) % n;
              if (d > n / 2) d -= n;
              const p = POSICIONES[Math.abs(d)] ?? POSICIONES[2];
              const signo = d < 0 ? -1 : 1;
              const esCentro = d === 0;
              // Con "reducir movimiento" se desliza igual, pero sin el giro 3D.
              const giro = reducido ? 0 : signo * p.giro;
              return (
                <button
                  key={t.id}
                  type="button"
                  tabIndex={esCentro ? 0 : -1}
                  aria-hidden={!esCentro}
                  aria-label={esCentro ? `Ver la ficha de ${t.titulo ?? "este trabajo"}` : undefined}
                  onClick={() => (esCentro ? onAbrir(t.id) : ir(i))}
                  className={`absolute left-1/2 top-1/2 aspect-[3/4.15] w-20 transition-[transform,opacity,box-shadow] duration-700 ease-[cubic-bezier(.22,.8,.28,1)] focus:outline-none focus-visible:ring-4 focus-visible:ring-unipaz-primary/40 motion-reduce:duration-300 sm:w-24 md:w-28 ${
                    esCentro ? "shadow-[0_8px_20px_rgba(25,33,74,0.3)]" : "shadow-[0_5px_14px_rgba(25,33,74,0.18)]"
                  }`}
                  style={{
                    transform: `translate(-50%, -50%) translateX(${signo * p.x}%) scale(${p.escala}) rotateY(${giro}deg)`,
                    opacity: p.opacidad,
                    zIndex: p.z,
                  }}
                >
                  <PortadaUnipaz posicion={i + 1} />
                </button>
              );
            })}
          </div>

          {n > 1 && (
            <Flecha lado="der" onClick={() => ir(activo + 1)} />
          )}
        </div>

        {/* Datos del trabajo al frente */}
        <div key={actual.id} className="animate-aparecer mx-auto mt-3 max-w-xl text-center" aria-live={pausa ? "polite" : "off"}>
          <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-unipaz-dark">
            {capitalizar(actual.titulo) || "Sin título"}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-unipaz-muted">
            {[capitalizar(actual.autor), capitalizar(actual.programa), actual.anio].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-xs font-bold text-unipaz-primary">
            <EyeIcon className="h-4 w-4" />
            {numero(actual.total)} {actual.total === 1 ? "vista" : "vistas"}
          </p>
          <button type="button" onClick={() => onAbrir(actual.id)} className="btn-primary mt-3 bg-unipaz-primary px-4 py-1.5 text-xs hover:bg-unipaz-dark">
            Ver documento
          </button>
        </div>

        {/* Indicadores + pausa del giro automático */}
        {n > 1 && (
          <div className="mt-3 flex items-center justify-center gap-3">
            <div className="flex gap-2" role="tablist" aria-label="Elegir publicación">
              {trabajos.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={i === activo}
                  aria-label={`Publicación ${i + 1} de ${n}`}
                  onClick={() => ir(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    i === activo ? "w-7 bg-unipaz-primary" : "w-2.5 bg-[#C7C8D3] hover:bg-unipaz-muted"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDetenido((d) => !d)}
              aria-pressed={detenido}
              aria-label={detenido ? "Reanudar el giro automático" : "Pausar el giro automático"}
              title={detenido ? "Reanudar" : "Pausar"}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-unipaz-line bg-white text-unipaz-primary transition-colors hover:bg-unipaz-primary hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary"
            >
              {detenido ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function Flecha({ lado, onClick }: { lado: "izq" | "der"; onClick: () => void }) {
  const Icono = lado === "izq" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={lado === "izq" ? "Publicación anterior" : "Publicación siguiente"}
      className="z-[60] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-unipaz-line bg-white text-unipaz-primary shadow-card transition-colors hover:bg-unipaz-primary hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary"
    >
      <Icono className="h-5 w-5" />
    </button>
  );
}
