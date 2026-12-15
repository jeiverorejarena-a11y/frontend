/**
 * Panel de estadísticas del repositorio (PRIVADO: solo grupo administradores).
 * Gráficas en SVG/CSS (sin librerías). Cada barra abre en la web pública la
 * búsqueda filtrada correspondiente.
 */
import { useMemo, useState, type ReactNode } from "react";

import {
  CalendarIcon,
  CapIcon,
  ChartIcon,
  DownloadIcon,
  EscuelaIcon,
  EyeIcon,
  UploadIcon,
  UsersIcon,
} from "@/components/Icons";
import { capitalizar, colorEscuela, nombreMes, numero } from "@/lib/format";
import type { Busqueda, Estadisticas, Metricas } from "@/lib/types";

interface Props {
  datos?: Estadisticas;
  metricas?: Metricas;
  /** Mensaje mientras carga o si falló (con botón Reintentar). */
  estado?: { cargando: boolean; iniciando: boolean; error: string | null; onReintentar: () => void };
  onFiltrar: (b: Partial<Busqueda>) => void;
}

export function EstadisticasPage({ datos, metricas, estado, onFiltrar }: Props) {
  const s = datos;

  return (
    <div>
      <section className="bg-gradient-to-br from-unipaz-dark via-unipaz-primary to-unipaz-intense px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white/70">
            <ChartIcon className="h-4 w-4" /> Estadísticas
          </p>
          <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Producción académica de UNIPAZ</h1>
          <p className="mt-2 max-w-2xl text-white/85">
            Cifras de los trabajos de grado depositados en el repositorio, por año, escuela, programa y nivel.
            Haz clic en cualquier barra para ver los trabajos.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {!s && estado && (
          <div className="pt-10">
            {estado.error ? (
              <div role="alert" className="rounded-lg border border-status-error/30 bg-status-error/5 p-4 text-center text-sm text-status-error">
                <p>{estado.error}</p>
                <button type="button" onClick={estado.onReintentar} className="btn-outline mt-3 py-1.5 text-sm">
                  Reintentar
                </button>
              </div>
            ) : (
              <p role="status" className="flex items-center justify-center gap-3 py-10 text-unipaz-muted">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-unipaz-primary border-t-transparent" />
                {estado.iniciando
                  ? "Iniciando el repositorio, esto toma unos segundos la primera vez..."
                  : "Calculando estadísticas..."}
              </p>
            )}
          </div>
        )}
        {s && <Contenido s={s} onFiltrar={onFiltrar} />}
        {metricas && <Uso m={metricas} />}
      </div>
    </div>
  );
}

/** Uso del repositorio: usuarios mensuales, visitas, consultas y descargas. */
function Uso({ m }: { m: Metricas }) {
  const a = m.actual;
  const kpis = [
    { icono: <UsersIcon className="h-6 w-6" />, valor: a.usuarios, label: "Usuarios este mes" },
    { icono: <ChartIcon className="h-6 w-6" />, valor: a.visitas, label: "Visitas este mes" },
    { icono: <EyeIcon className="h-6 w-6" />, valor: a.vistas, label: "Consultas de trabajos" },
    { icono: <DownloadIcon className="h-6 w-6" />, valor: a.descargas, label: "Descargas de documentos" },
  ];
  const max = Math.max(1, ...m.serie.map((x) => x.usuarios));

  return (
    <Tarjeta titulo={`Uso del repositorio · ${nombreMes(m.mes, true)}`} className="mt-8">
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {kpis.map((k) => (
          <li key={k.label} className="rounded-lg bg-unipaz-light p-4">
            <span className="text-unipaz-accent">{k.icono}</span>
            <p className="mt-1 text-3xl font-extrabold text-unipaz-primary">{numero(k.valor)}</p>
            <p className="text-xs font-semibold text-unipaz-muted">{k.label}</p>
          </li>
        ))}
      </ul>

      <h3 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-unipaz-muted">
        Usuarios por mes (últimos 12 meses)
      </h3>
      <div className="flex h-48 items-end gap-1.5 border-b border-l border-unipaz-line pl-1" role="list">
        {m.serie.map((x) => (
          <div
            key={x.mes}
            role="listitem"
            title={`${nombreMes(x.mes, true)}: ${numero(x.usuarios)} usuarios · ${numero(x.visitas)} visitas`}
            aria-label={`${nombreMes(x.mes, true)}: ${x.usuarios} usuarios`}
            className="group relative flex h-full flex-1 flex-col justify-end"
          >
            <span className="pointer-events-none absolute -top-1 left-1/2 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-unipaz-dark px-2 py-1 text-xs font-bold text-white group-hover:block">
              {numero(x.usuarios)} usuarios
            </span>
            <span
              className={`block w-full rounded-t transition-colors ${
                x.mes === m.mes ? "bg-unipaz-accent" : "bg-unipaz-primary group-hover:bg-unipaz-accent"
              }`}
              style={{ height: `${x.usuarios ? Math.max(3, (x.usuarios / max) * 100) : 0}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 pl-1" aria-hidden>
        {m.serie.map((x) => (
          <span key={x.mes} className="flex-1 text-center text-[10px] capitalize text-unipaz-muted sm:text-xs">
            {nombreMes(x.mes).split(" ")[0]}
          </span>
        ))}
      </div>
      <p className="mt-4 text-xs text-unipaz-muted">
        Un usuario es un navegador distinto en el mes (identificador anónimo, sin datos personales). La
        medición comenzó en diciembre de 2026.
      </p>
    </Tarjeta>
  );
}

function Contenido({ s, onFiltrar }: { s: Estadisticas; onFiltrar: Props["onFiltrar"] }) {
  const kpis = [
    { icono: <ChartIcon className="h-6 w-6" />, valor: numero(s.total), label: "Trabajos depositados" },
    { icono: <CapIcon className="h-6 w-6" />, valor: numero(s.programas), label: "Programas académicos" },
    { icono: <EscuelaIcon escuela="" className="h-6 w-6" />, valor: numero(s.escuelas), label: "Escuelas" },
    {
      icono: <CalendarIcon className="h-6 w-6" />,
      valor: s.anio_min && s.anio_max ? `${s.anio_max - s.anio_min + 1}` : "—",
      label: s.anio_min && s.anio_max ? `Años con producción (${s.anio_min}–${s.anio_max})` : "Años con producción",
    },
    { icono: <UploadIcon className="h-6 w-6" />, valor: numero(s.ultimos_30_dias), label: "Cargados en los últimos 30 días" },
  ];

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 pt-8 md:grid-cols-5">
        {kpis.map((k) => (
          <li key={k.label} className="rounded-xl border border-unipaz-line bg-white p-5 shadow-card">
            <span className="text-unipaz-accent">{k.icono}</span>
            <p className="mt-2 text-3xl font-extrabold text-unipaz-primary">{k.valor}</p>
            <p className="mt-1 text-xs font-semibold text-unipaz-muted">{k.label}</p>
          </li>
        ))}
      </ul>

      <Tarjeta titulo="Trabajos por año" className="mt-8">
        <BarrasAnio datos={s.por_anio} onAnio={(anio) => onFiltrar({ anio: String(anio) })} />
      </Tarjeta>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Tarjeta titulo="Distribución por escuela">
          <ul className="space-y-4">
            {s.por_escuela.map((e) => {
              const pct = s.total ? (e.total / s.total) * 100 : 0;
              const c = colorEscuela(e.nombre);
              return (
                <li key={e.nombre}>
                  <button
                    type="button"
                    onClick={() => onFiltrar({ escuela: e.nombre })}
                    className="group w-full text-left focus:outline-none"
                  >
                    <span className="mb-1 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-unipaz-ink group-hover:underline">
                        <EscuelaIcon escuela={e.nombre} className={`h-4 w-4 ${c.text}`} />
                        {capitalizar(e.nombre)}
                      </span>
                      <span className="text-unipaz-muted">
                        <b className="text-unipaz-ink">{numero(e.total)}</b> · {pct.toFixed(1)}%
                      </span>
                    </span>
                    <span className="block h-3 overflow-hidden rounded-full bg-unipaz-light">
                      <span className={`block h-full rounded-full ${c.bg} transition-all group-hover:opacity-80`} style={{ width: `${pct}%` }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Tarjeta>

        <Tarjeta titulo="Pregrado y posgrado">
          <Dona datos={s.por_nivel} total={s.total} onNivel={(nivel) => onFiltrar({ nivel })} />
        </Tarjeta>
      </div>

      <Tarjeta titulo="Trabajos por programa académico" className="mt-8">
        <Programas datos={s.por_programa} onPrograma={(p) => onFiltrar({ escuela: p.escuela, programa: p.nombre })} />
      </Tarjeta>
    </>
  );
}

function Tarjeta({ titulo, children, className = "" }: { titulo: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-unipaz-line bg-white p-6 shadow-card ${className}`}>
      <h2 className="mb-5 border-l-4 border-unipaz-accent pl-3 text-lg font-bold text-unipaz-primary">{titulo}</h2>
      {children}
    </section>
  );
}

function BarrasAnio({ datos, onAnio }: { datos: Estadisticas["por_anio"]; onAnio: (a: number) => void }) {
  const max = Math.max(1, ...datos.map((d) => d.total));
  const pico = datos.reduce((a, b) => (b.total > a.total ? b : a), datos[0]);

  return (
    <div>
      {pico && (
        <p className="mb-4 text-sm text-unipaz-muted">
          Año con más trabajos: <b className="text-unipaz-ink">{pico.nombre}</b> ({numero(pico.total)}).
        </p>
      )}
      <div className="flex h-64 items-end gap-1 border-b border-l border-unipaz-line pl-1 sm:gap-1.5" role="list">
        {datos.map((d) => (
          <button
            key={d.nombre}
            type="button"
            role="listitem"
            onClick={() => onAnio(d.nombre)}
            title={`${d.nombre}: ${numero(d.total)} trabajos`}
            aria-label={`${d.nombre}: ${d.total} trabajos`}
            className="group relative flex h-full flex-1 flex-col justify-end focus:outline-none"
          >
            <span className="pointer-events-none absolute -top-1 left-1/2 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-unipaz-dark px-2 py-1 text-xs font-bold text-white group-hover:block group-focus-visible:block">
              {d.nombre}: {numero(d.total)}
            </span>
            <span
              className="block w-full rounded-t bg-unipaz-primary transition-colors group-hover:bg-unipaz-accent group-focus-visible:bg-unipaz-accent"
              style={{ height: `${Math.max(2, (d.total / max) * 100)}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-1 pl-1 sm:gap-1.5" aria-hidden>
        {datos.map((d, i) => (
          <span key={d.nombre} className="flex-1 text-center text-[10px] text-unipaz-muted sm:text-xs">
            {i % 2 === 0 || datos.length < 14 ? `'${String(d.nombre).slice(2)}` : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function Dona({
  datos,
  total,
  onNivel,
}: {
  datos: Estadisticas["por_nivel"];
  total: number;
  onNivel: (n: string) => void;
}) {
  const colores = ["#273475", "#BB5A04", "#009738", "#8C969E"];
  const r = 40;
  const circ = 2 * Math.PI * r;
  let acumulado = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
      <svg viewBox="0 0 100 100" className="h-44 w-44 -rotate-90" role="img" aria-label="Distribución por nivel">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#FAFAFC" strokeWidth="16" />
        {datos.map((d, i) => {
          const frac = total ? d.total / total : 0;
          const el = (
            <circle
              key={d.nombre}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={colores[i % colores.length]}
              strokeWidth="16"
              strokeDasharray={`${frac * circ} ${circ}`}
              strokeDashoffset={-acumulado * circ}
            />
          );
          acumulado += frac;
          return el;
        })}
      </svg>
      <ul className="space-y-3">
        {datos.map((d, i) => (
          <li key={d.nombre}>
            <button type="button" onClick={() => onNivel(d.nombre)} className="flex items-center gap-3 text-left hover:underline">
              <span className="h-4 w-4 rounded" style={{ background: colores[i % colores.length] }} />
              <span>
                <span className="block font-bold text-unipaz-ink">{capitalizar(d.nombre)}</span>
                <span className="text-sm text-unipaz-muted">
                  {numero(d.total)} · {total ? ((d.total / total) * 100).toFixed(1) : 0}%
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Programas({
  datos,
  onPrograma,
}: {
  datos: Estadisticas["por_programa"];
  onPrograma: (p: Estadisticas["por_programa"][number]) => void;
}) {
  const escuelas = useMemo(() => [...new Set(datos.map((d) => d.escuela))], [datos]);
  const [escuela, setEscuela] = useState("");
  const lista = escuela ? datos.filter((d) => d.escuela === escuela) : datos;
  const max = Math.max(1, ...lista.map((d) => d.total));

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por escuela">
        {["", ...escuelas].map((e) => (
          <button
            key={e || "todas"}
            type="button"
            role="tab"
            aria-selected={escuela === e}
            onClick={() => setEscuela(e)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              escuela === e ? "bg-unipaz-primary text-white" : "bg-unipaz-light text-unipaz-primary hover:bg-unipaz-primary/10"
            }`}
          >
            {e ? capitalizar(e) : "Todas"}
          </button>
        ))}
      </div>
      <ul className="space-y-2.5">
        {lista.map((p) => {
          const c = colorEscuela(p.escuela);
          return (
            <li key={`${p.escuela}-${p.nombre}`}>
              <button
                type="button"
                onClick={() => onPrograma(p)}
                className="group grid w-full grid-cols-1 items-center gap-1 text-left sm:grid-cols-[minmax(0,2fr)_3fr_auto] sm:gap-4"
              >
                <span className="truncate text-sm font-semibold text-unipaz-ink group-hover:underline" title={capitalizar(p.nombre)}>
                  {capitalizar(p.nombre)}
                </span>
                <span className="block h-3 overflow-hidden rounded-full bg-unipaz-light">
                  <span className={`block h-full rounded-full ${c.bg} group-hover:opacity-80`} style={{ width: `${(p.total / max) * 100}%` }} />
                </span>
                <span className="text-sm font-bold text-unipaz-ink sm:w-12 sm:text-right">{numero(p.total)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 flex flex-wrap gap-4 text-xs text-unipaz-muted">
        {escuelas.map((e) => (
          <span key={e} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-full ${colorEscuela(e).bg}`} /> {capitalizar(e)}
          </span>
        ))}
      </p>
    </div>
  );
}
