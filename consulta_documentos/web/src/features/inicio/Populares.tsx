/** "Lo más consultado" y "Lo más descargado" (top 10, del mes o histórico). */
import { useState, type ReactNode } from "react";

import { DownloadIcon, EyeIcon, TrendIcon } from "@/components/Icons";
import { capitalizar, colorEscuela, nombreMes, numero } from "@/lib/format";
import type { Metricas, TrabajoPopular } from "@/lib/types";

type Periodo = "mes" | "total";

export function Populares({ metricas, onAbrir }: { metricas?: Metricas; onAbrir: (id: number) => void }) {
  if (!metricas) return null;

  return (
    <section aria-labelledby="populares-title" className="mx-auto max-w-6xl px-4 pt-12">
      <h2 id="populares-title" className="section-title flex items-center gap-2">
        <TrendIcon className="h-6 w-6 text-unipaz-accent" /> Lo más visto del repositorio
      </h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <Ranking
          titulo="Lo más consultado"
          icono={<EyeIcon className="h-5 w-5" />}
          unidad={["consulta", "consultas"]}
          datos={metricas.mas_consultados}
          mes={metricas.mes}
          onAbrir={onAbrir}
        />
        <Ranking
          titulo="Lo más descargado"
          icono={<DownloadIcon className="h-5 w-5" />}
          unidad={["descarga", "descargas"]}
          datos={metricas.mas_descargados}
          mes={metricas.mes}
          onAbrir={onAbrir}
        />
      </div>
    </section>
  );
}

function Ranking({
  titulo,
  icono,
  unidad,
  datos,
  mes,
  onAbrir,
}: {
  titulo: string;
  icono: ReactNode;
  unidad: [string, string];
  datos: Record<Periodo, TrabajoPopular[]>;
  mes: string;
  onAbrir: (id: number) => void;
}) {
  // Si aún no hay datos del mes pero sí históricos, arranca en "Histórico".
  const [periodo, setPeriodo] = useState<Periodo>(
    datos.mes.length === 0 && datos.total.length > 0 ? "total" : "mes",
  );
  const lista = datos[periodo];
  const max = Math.max(1, ...lista.map((t) => t.total));

  return (
    <div className="rounded-xl border border-unipaz-line bg-white p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-bold text-unipaz-primary">
          <span className="text-unipaz-accent">{icono}</span> {titulo}
        </h3>
        <div role="tablist" aria-label={`Periodo de ${titulo.toLowerCase()}`} className="flex rounded-lg bg-unipaz-light p-1 text-sm">
          {(
            [
              ["mes", nombreMes(mes)],
              ["total", "Histórico"],
            ] as [Periodo, string][]
          ).map(([p, label]) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={periodo === p}
              onClick={() => setPeriodo(p)}
              className={`rounded-md px-3 py-1 font-semibold capitalize transition-colors ${
                periodo === p ? "bg-white text-unipaz-primary shadow-sm" : "text-unipaz-muted hover:text-unipaz-primary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {lista.length === 0 ? (
        <p className="py-10 text-center text-sm text-unipaz-muted">
          {periodo === "mes"
            ? "Aún no hay datos este mes. ¡Explora el repositorio!"
            : "Aún no hay datos registrados."}
        </p>
      ) : (
        <ol className="space-y-1">
          {lista.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onAbrir(t.id)}
                className="group flex w-full items-start gap-3 rounded-lg p-2 text-left transition-colors hover:bg-unipaz-light focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary"
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                    i < 3 ? "bg-unipaz-accent text-white" : "bg-unipaz-light text-unipaz-muted"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-semibold leading-snug text-unipaz-ink group-hover:text-unipaz-primary group-hover:underline">
                    {t.titulo ?? "(Sin título)"}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-unipaz-muted">
                    {t.anio && `${t.anio} · `}
                    {capitalizar(t.programa)}
                  </span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-unipaz-light">
                    <span
                      className={`block h-full rounded-full ${colorEscuela(t.escuela).bg}`}
                      style={{ width: `${(t.total / max) * 100}%` }}
                    />
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-sm font-extrabold text-unipaz-primary">{numero(t.total)}</span>
                  <span className="block text-[11px] text-unipaz-muted">{t.total === 1 ? unidad[0] : unidad[1]}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
