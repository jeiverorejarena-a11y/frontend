/**
 * Router mínimo basado en la URL (history API), sin dependencias.
 *   /               inicio + búsqueda (criterios en ?q=&escuela=&programa=&anio=&nivel=&page=)
 *   /?trabajo=123   abre la ficha del trabajo 123 (enlace compartible)
 *   /estadisticas   panel de estadísticas
 * CloudFront devuelve index.html para cualquier ruta (SPA routing).
 */
import { useEffect, useState } from "react";

import { BUSQUEDA_VACIA, type Busqueda } from "./types";

export type Vista = "inicio" | "estadisticas";

export interface Ruta {
  vista: Vista;
  busqueda: Busqueda;
  trabajoId: number | null;
}

function leer(): Ruta {
  const url = new URL(window.location.href);
  const p = url.searchParams;
  const page = Number.parseInt(p.get("page") ?? "1", 10);
  const id = Number.parseInt(p.get("trabajo") ?? "", 10);
  return {
    vista: url.pathname.replace(/\/$/, "") === "/estadisticas" ? "estadisticas" : "inicio",
    busqueda: {
      q: p.get("q") ?? "",
      escuela: p.get("escuela") ?? "",
      programa: p.get("programa") ?? "",
      anio: p.get("anio") ?? "",
      nivel: p.get("nivel") ?? "",
      page: Number.isFinite(page) && page > 0 ? page : 1,
    },
    trabajoId: Number.isFinite(id) && id > 0 ? id : null,
  };
}

function escribir(ruta: Ruta, replace = false): void {
  const params = new URLSearchParams();
  if (ruta.vista === "inicio") {
    const b = ruta.busqueda;
    (["q", "escuela", "programa", "anio", "nivel"] as const).forEach((k) => {
      if (b[k]) params.set(k, b[k]);
    });
    if (b.page > 1) params.set("page", String(b.page));
  }
  if (ruta.trabajoId) params.set("trabajo", String(ruta.trabajoId));
  const qs = params.toString();
  const url = `${ruta.vista === "estadisticas" ? "/estadisticas" : "/"}${qs ? `?${qs}` : ""}`;
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function useRuta() {
  const [ruta, setRuta] = useState<Ruta>(leer);

  useEffect(() => {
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
    buscar: (busqueda: Busqueda) => escribir({ ...ruta, vista: "inicio", busqueda, trabajoId: null }),
    abrirTrabajo: (id: number) => escribir({ ...ruta, trabajoId: id }),
    cerrarTrabajo: () => escribir({ ...ruta, trabajoId: null }, true),
  };
}
