/**
 * Router mínimo basado en la URL (history API), sin dependencias.
 *   /               inicio + búsqueda (criterios en ?q=&escuela=&programa=&anio=&nivel=&page=)
 *   /trabajo/123    página del trabajo 123 (enlace permanente y compartible)
 *   /estadisticas   panel de estadísticas
 * Compatibilidad: /?trabajo=123 (enlaces anteriores) se redirige a /trabajo/123.
 * CloudFront devuelve index.html para cualquier ruta (SPA routing).
 */
import { useEffect, useState } from "react";

import { BUSQUEDA_VACIA, type Busqueda } from "./types";

export type Vista = "inicio" | "estadisticas" | "trabajo";

export interface Ruta {
  vista: Vista;
  busqueda: Busqueda;
  trabajoId: number | null;
}

/** Marca de las entradas del historial creadas dentro del sitio (para "Volver"). */
interface EstadoHistorial {
  interno?: boolean;
}

const RUTA_TRABAJO = /^\/trabajo\/(\d+)\/?$/;

export function urlTrabajo(id: number): string {
  return `${window.location.origin}/trabajo/${id}`;
}

function leer(): Ruta {
  const url = new URL(window.location.href);
  const p = url.searchParams;
  const page = Number.parseInt(p.get("page") ?? "1", 10);
  const busqueda: Busqueda = {
    q: p.get("q") ?? "",
    escuela: p.get("escuela") ?? "",
    programa: p.get("programa") ?? "",
    anio: p.get("anio") ?? "",
    nivel: p.get("nivel") ?? "",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };

  const m = url.pathname.match(RUTA_TRABAJO);
  const legado = Number.parseInt(p.get("trabajo") ?? "", 10);
  const id = m ? Number.parseInt(m[1], 10) : Number.isFinite(legado) && legado > 0 ? legado : null;
  if (id) return { vista: "trabajo", busqueda: BUSQUEDA_VACIA, trabajoId: id };

  return {
    vista: url.pathname.replace(/\/$/, "") === "/estadisticas" ? "estadisticas" : "inicio",
    busqueda,
    trabajoId: null,
  };
}

function construir(ruta: Ruta): string {
  if (ruta.vista === "trabajo" && ruta.trabajoId) return `/trabajo/${ruta.trabajoId}`;
  if (ruta.vista === "estadisticas") return "/estadisticas";
  const params = new URLSearchParams();
  const b = ruta.busqueda;
  (["q", "escuela", "programa", "anio", "nivel"] as const).forEach((k) => {
    if (b[k]) params.set(k, b[k]);
  });
  if (b.page > 1) params.set("page", String(b.page));
  const qs = params.toString();
  return `/${qs ? `?${qs}` : ""}`;
}

function escribir(ruta: Ruta, replace = false): void {
  const url = construir(ruta);
  const estado: EstadoHistorial = { interno: true };
  if (replace) window.history.replaceState(estado, "", url);
  else window.history.pushState(estado, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

/** true si la página actual se abrió desde otra página del sitio (se puede volver atrás). */
export function vieneDelSitio(): boolean {
  return Boolean((window.history.state as EstadoHistorial | null)?.interno);
}

export function useRuta() {
  const [ruta, setRuta] = useState<Ruta>(leer);

  useEffect(() => {
    // Enlaces anteriores (/?trabajo=123): se reemplazan por /trabajo/123 sin
    // crear una entrada nueva en el historial.
    const actual = leer();
    if (actual.vista === "trabajo" && !RUTA_TRABAJO.test(window.location.pathname)) {
      window.history.replaceState(window.history.state, "", construir(actual));
    }
    const onPop = () => setRuta(leer());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return {
    ruta,
    irInicio: (busqueda: Partial<Busqueda> = {}) =>
      escribir({ vista: "inicio", busqueda: { ...BUSQUEDA_VACIA, ...busqueda }, trabajoId: null }),
    irEstadisticas: () =>
      escribir({ vista: "estadisticas", busqueda: BUSQUEDA_VACIA, trabajoId: null }),
    buscar: (busqueda: Busqueda) => escribir({ vista: "inicio", busqueda, trabajoId: null }),
    abrirTrabajo: (id: number) => escribir({ vista: "trabajo", busqueda: BUSQUEDA_VACIA, trabajoId: id }),
  };
}
