/** Portada: hero + escuelas + filtros + "Últimas publicaciones" / resultados. */
import { useEffect, useRef } from "react";

import { Estado } from "@/components/Estado";
import { capitalizar, numero } from "@/lib/format";
import type { Busqueda, Estadisticas, Filtros, Metricas, Pagina, TrabajoResumen } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { FiltrosBar } from "@/features/trabajos/FiltrosBar";
import { Paginacion } from "@/features/trabajos/Paginacion";
import { TrabajoItem } from "@/features/trabajos/TrabajoItem";

import { EscuelaCards } from "./EscuelaCards";
import { Hero } from "./Hero";
import { Populares } from "./Populares";

const PAGE_SIZE = 10;

interface Props {
  busqueda: Busqueda;
  filtros?: Filtros;
  stats?: Estadisticas;
  metricas?: Metricas;
  onBuscar: (b: Busqueda) => void;
  onAbrir: (id: number) => void;
}

export function InicioPage({ busqueda, filtros, stats, metricas, onBuscar, onAbrir }: Props) {
  const resultados = useApi<Pagina<TrabajoResumen>>("trabajos", {
    q: busqueda.q,
    escuela: busqueda.escuela,
    programa: busqueda.programa,
    anio: busqueda.anio,
    nivel: busqueda.nivel,
    page: busqueda.page,
    page_size: PAGE_SIZE,
  });
  const listaRef = useRef<HTMLElement>(null);
  const filtrando = Boolean(
    busqueda.q || busqueda.escuela || busqueda.programa || busqueda.anio || busqueda.nivel,
  );

  // Al buscar/filtrar/paginar, lleva la vista a los resultados.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    listaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [busqueda]);

  const pagina = resultados.data;
  const chips = [
    busqueda.q && `“${busqueda.q}”`,
    busqueda.escuela && capitalizar(busqueda.escuela),
    busqueda.programa && capitalizar(busqueda.programa),
    busqueda.anio,
    busqueda.nivel && capitalizar(busqueda.nivel),
  ].filter(Boolean) as string[];

  return (
    <>
      <Hero q={busqueda.q} stats={stats} onBuscar={(q) => onBuscar({ ...busqueda, q, page: 1 })} />

      <EscuelaCards
        escuelas={filtros?.escuelas}
        escuela={busqueda.escuela}
        programa={busqueda.programa}
        onSeleccionar={(escuela, programa = "") => onBuscar({ ...busqueda, escuela, programa, page: 1 })}
      />

      {!filtrando && <Populares metricas={metricas} onAbrir={onAbrir} />}

      <section ref={listaRef} aria-labelledby="lista-title" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b-2 border-unipaz-line pb-3">
          <h2 id="lista-title" className="text-2xl font-bold text-unipaz-primary">
            {filtrando ? "Resultados de la búsqueda" : "Últimas publicaciones"}
          </h2>
          {pagina && (
            <p className="text-sm text-unipaz-muted" aria-live="polite">
              <span className="font-bold text-unipaz-ink">{numero(pagina.total)}</span>{" "}
              {pagina.total === 1 ? "trabajo" : "trabajos"}
              {pagina.total_pages > 1 && ` · página ${pagina.page} de ${pagina.total_pages}`}
            </p>
          )}
        </div>

        <FiltrosBar filtros={filtros} busqueda={busqueda} onCambiar={onBuscar} />

        {chips.length > 0 && (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-unipaz-muted">
            Filtrando por:
            {chips.map((c) => (
              <span key={c} className="rounded-full bg-unipaz-primary/10 px-3 py-0.5 font-semibold text-unipaz-primary">
                {c}
              </span>
            ))}
          </p>
        )}

        <div className="mt-2 rounded-xl bg-white px-5 shadow-card">
          {resultados.status !== "ok" && !pagina && (
            <Estado state={resultados} mensaje="Buscando trabajos..." onReintentar={resultados.reload} />
          )}
          {resultados.status === "error" && pagina && (
            <div className="pt-4">
              <Estado state={resultados} onReintentar={resultados.reload} />
            </div>
          )}

          {pagina && pagina.items.length === 0 && (
            <div className="py-14 text-center text-unipaz-muted">
              <p className="text-lg font-semibold text-unipaz-ink">No se encontraron trabajos</p>
              <p className="mt-1 text-sm">Prueba con otras palabras o quita algún filtro.</p>
            </div>
          )}

          {pagina && pagina.items.length > 0 && (
            <div className={resultados.status === "loading" ? "opacity-50 transition-opacity" : ""}>
              {pagina.items.map((t) => (
                <TrabajoItem key={t.id} trabajo={t} onAbrir={() => onAbrir(t.id)} />
              ))}
            </div>
          )}
        </div>

        {pagina && (
          <Paginacion
            page={pagina.page}
            totalPages={pagina.total_pages}
            onPage={(page) => onBuscar({ ...busqueda, page })}
          />
        )}
      </section>
    </>
  );
}
