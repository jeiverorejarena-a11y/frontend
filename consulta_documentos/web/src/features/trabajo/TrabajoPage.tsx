/**
 * Página propia de un trabajo de grado (/trabajo/:id), al estilo de los
 * repositorios institucionales (DSpace):
 *   - Izquierda: portada, documento, citar, compartir, gestor bibliográfico, métricas.
 *   - Derecha: etiquetas, título, autores, año/programa/escuela, palabras clave,
 *     resumen, enlace permanente y cita APA 7.
 *   - Abajo: trabajos relacionados por palabras clave.
 * Autores, programa, escuela y palabras clave son enlaces a la búsqueda.
 */
import { useEffect, useState, type ReactNode } from "react";

import { Estado } from "@/components/Estado";
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  FacebookIcon,
  LinkIcon,
  MailIcon,
  QuoteIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/Icons";
import { autores, bibtex, citaApa, csv, descargarArchivo, nombreArchivo, ris } from "@/lib/cita";
import { capitalizar, numero, palabrasClave } from "@/lib/format";
import { urlTrabajo, vieneDelSitio } from "@/lib/router";
import type { Busqueda, Trabajo, TrabajoRelacionado } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { visitanteId } from "@/lib/visitante";
import { PortadaUnipaz } from "@/features/trabajos/PortadaUnipaz";

import { AccionDocumento } from "./AccionDocumento";

const RESUMEN_CORTO = 700;

interface Props {
  id: number;
  onIrInicio: (b?: Partial<Busqueda>) => void;
  onAbrir: (id: number) => void;
}

/** Copia al portapapeles y marca durante 2 s qué se copió. */
function useCopiar() {
  const [copiado, setCopiado] = useState<string | null>(null);
  async function copiar(clave: string, texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(clave);
      setTimeout(() => setCopiado((c) => (c === clave ? null : c)), 2000);
    } catch {
      // el navegador no permite el portapapeles
    }
  }
  return { copiado, copiar };
}

export function TrabajoPage({ id, onIrInicio, onAbrir }: Props) {
  // `v` = visitante anónimo: la API cuenta la consulta (1 por trabajo al día).
  const state = useApi<Trabajo>(`trabajos/${id}`, { v: visitanteId() });
  const relacionados = useApi<{ items: TrabajoRelacionado[] }>(`trabajos/${id}/relacionados`);
  const t = state.status === "ok" ? state.data : undefined;

  // Con llaves: scrollTo puede devolver un valor y React lo tomaría como limpieza.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);
  useEffect(() => {
    const previo = document.title;
    if (t?.titulo) document.title = `${capitalizar(t.titulo)} · CDI UNIPAZ`;
    return () => {
      document.title = previo;
    };
  }, [t?.titulo]);

  const volver = () => (vieneDelSitio() ? window.history.back() : onIrInicio());

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <button
        type="button"
        onClick={volver}
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-unipaz-primary hover:underline"
      >
        <ArrowLeftIcon className="h-4 w-4" /> Volver
      </button>

      {!t && (
        <div className="rounded-xl bg-white p-6 shadow-card">
          <Estado state={state} mensaje="Cargando el trabajo..." onReintentar={state.reload} />
        </div>
      )}

      {t && <Ficha t={t} onIrInicio={onIrInicio} />}

      {t && relacionados.data && relacionados.data.items.length > 0 && (
        <Relacionados items={relacionados.data.items} onAbrir={onAbrir} />
      )}
    </div>
  );
}

function Ficha({ t, onIrInicio }: { t: Trabajo; onIrInicio: Props["onIrInicio"] }) {
  const url = urlTrabajo(t.id);
  const cita = citaApa(t, url);
  const lista = autores(t);
  const palabras = palabrasClave(t.palabras_clave);
  const { copiado, copiar } = useCopiar();
  const [resumenCompleto, setResumenCompleto] = useState(false);
  const resumenLargo = (t.resumen?.length ?? 0) > RESUMEN_CORTO;

  function citar() {
    void copiar("cita", cita.texto);
    document.getElementById("como-citar")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const textoCompartir = `${capitalizar(t.titulo)} - Repositorio Digital CDI UNIPAZ`;
  const compartir = [
    { nombre: "Facebook", icono: <FacebookIcon className="h-4 w-4" />, href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { nombre: "X", icono: <XIcon className="h-4 w-4" />, href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(textoCompartir)}&url=${encodeURIComponent(url)}` },
    { nombre: "WhatsApp", icono: <WhatsAppIcon className="h-4 w-4" />, href: `https://wa.me/?text=${encodeURIComponent(`${textoCompartir} ${url}`)}` },
    { nombre: "Correo", icono: <MailIcon className="h-4 w-4" />, href: `mailto:?subject=${encodeURIComponent(textoCompartir)}&body=${encodeURIComponent(`${cita.texto}\n\n${url}`)}` },
  ];

  return (
    <>
      {/* Ruta de navegación */}
      <nav aria-label="Ruta de navegación" className="mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-unipaz-muted">
          <Miga onClick={() => onIrInicio()}>Inicio</Miga>
          {t.escuela && <Miga onClick={() => onIrInicio({ escuela: t.escuela! })}>{capitalizar(t.escuela)}</Miga>}
          {t.programa && (
            <Miga onClick={() => onIrInicio({ escuela: t.escuela ?? "", programa: t.programa! })}>
              {capitalizar(t.programa)}
            </Miga>
          )}
          <li aria-current="page" className="min-w-0 max-w-full truncate text-unipaz-ink sm:max-w-md">
            {capitalizar(t.titulo)}
          </li>
        </ol>
      </nav>

      <article className="grid gap-8 rounded-xl bg-white p-6 shadow-card md:grid-cols-[220px_1fr] md:p-8">
        {/* ── Columna izquierda ─────────────────────────────────────────── */}
        <aside className="flex flex-col gap-6">
          <div className="mx-auto aspect-[3/4.15] w-44 shadow-cardHover md:w-full">
            <PortadaUnipaz />
          </div>

          <div className="space-y-2">
            <AccionDocumento id={t.id} documento={t.documento} />
            <button type="button" onClick={citar} className="btn-outline w-full py-2.5 text-sm">
              {copiado === "cita" ? <CheckIcon className="h-4 w-4" /> : <QuoteIcon className="h-4 w-4" />}
              {copiado === "cita" ? "Cita copiada" : "Citar documento"}
            </button>
          </div>

          <Bloque titulo="Compartir">
            <div className="flex justify-center gap-2">
              <BotonRedondo
                etiqueta={copiado === "enlace" ? "Enlace copiado" : "Copiar enlace"}
                onClick={() => void copiar("enlace", url)}
              >
                {copiado === "enlace" ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
              </BotonRedondo>
              {compartir.map((c) => (
                <BotonRedondo key={c.nombre} etiqueta={`Compartir en ${c.nombre}`} href={c.href}>
                  {c.icono}
                </BotonRedondo>
              ))}
            </div>
          </Bloque>

          <Bloque titulo="Gestor bibliográfico">
            <div className="flex justify-center gap-2">
              {(
                [
                  ["BibTeX", () => descargarArchivo(bibtex(t, url), nombreArchivo(t, "bib"), "application/x-bibtex"), "BibTeX (LaTeX)"],
                  ["RIS", () => descargarArchivo(ris(t, url), nombreArchivo(t, "ris"), "application/x-research-info-systems"), "RIS (Zotero, Mendeley, EndNote)"],
                  ["CSV", () => descargarArchivo(csv(t, url), nombreArchivo(t, "csv"), "text/csv"), "CSV (Excel)"],
                ] as [string, () => void, string][]
              ).map(([nombre, accion, titulo]) => (
                <button
                  key={nombre}
                  type="button"
                  onClick={accion}
                  title={`Descargar ${titulo}`}
                  className="rounded-full border border-unipaz-primary px-3 py-1 text-xs font-bold text-unipaz-primary transition-colors hover:bg-unipaz-primary hover:text-white"
                >
                  {nombre}
                </button>
              ))}
            </div>
          </Bloque>

          {t.metricas && (
            <Bloque titulo="Métricas">
              <div className="grid grid-cols-2 gap-2">
                <Metrica icono={<EyeIcon className="h-4 w-4" />} valor={t.metricas.vistas} uno="consulta" varios="consultas" />
                <Metrica icono={<DownloadIcon className="h-4 w-4" />} valor={t.metricas.descargas} uno="descarga" varios="descargas" />
              </div>
            </Bloque>
          )}
        </aside>

        {/* ── Columna derecha ───────────────────────────────────────────── */}
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            {t.documento && (
              <span className="rounded border border-unipaz-primary px-2.5 py-0.5 text-xs font-bold text-unipaz-primary">
                Acceso abierto
              </span>
            )}
            <span className="rounded bg-unipaz-primary px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
              Trabajo de grado
            </span>
            {t.nivel && (
              <span className="rounded bg-unipaz-primary/10 px-2.5 py-0.5 text-xs font-bold text-unipaz-primary">
                {capitalizar(t.nivel)}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold leading-snug text-unipaz-primary [overflow-wrap:anywhere] md:text-3xl">
            {capitalizar(t.titulo) || "Sin título"}
          </h1>

          {lista.length > 0 && (
            <Seccion titulo={lista.length === 1 ? "Autor" : "Autores"}>
              <ul className="space-y-1">
                {lista.map((a) => (
                  <li key={a.completo}>
                    <Enlace onClick={() => onIrInicio({ q: `"${a.completo}"` })}>{a.completo}</Enlace>
                  </li>
                ))}
              </ul>
            </Seccion>
          )}

          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            <Dato titulo="Año">{t.anio ?? "Sin fecha"}</Dato>
            <Dato titulo="Programa">
              {t.programa ? (
                <Enlace onClick={() => onIrInicio({ escuela: t.escuela ?? "", programa: t.programa! })}>
                  {capitalizar(t.programa)}
                </Enlace>
              ) : (
                "—"
              )}
            </Dato>
            <Dato titulo="Escuela">
              {t.escuela ? <Enlace onClick={() => onIrInicio({ escuela: t.escuela! })}>{capitalizar(t.escuela)}</Enlace> : "—"}
            </Dato>
          </dl>

          {palabras.length > 0 && (
            <Seccion titulo="Palabras clave">
              <ul className="flex flex-wrap gap-2">
                {palabras.map((p) => (
                  <li key={p}>
                    <button
                      type="button"
                      onClick={() => onIrInicio({ q: `"${p}"` })}
                      className="max-w-full rounded-full bg-unipaz-primary/10 px-3 py-1 text-left text-xs font-semibold text-unipaz-primary transition-colors [overflow-wrap:anywhere] hover:bg-unipaz-primary hover:text-white"
                    >
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </Seccion>
          )}

          {t.resumen && (
            <Seccion titulo="Resumen">
              <p
                className={`whitespace-pre-line text-sm leading-relaxed text-gray-700 [overflow-wrap:anywhere] ${
                  resumenLargo && !resumenCompleto ? "line-clamp-6" : ""
                }`}
              >
                {t.resumen}
              </p>
              {resumenLargo && (
                <button
                  type="button"
                  onClick={() => setResumenCompleto((v) => !v)}
                  aria-expanded={resumenCompleto}
                  className="mt-2 text-sm font-semibold text-unipaz-intense hover:underline"
                >
                  {resumenCompleto ? "Leer menos ▲" : "Leer más ▼"}
                </button>
              )}
            </Seccion>
          )}

          <Seccion titulo="Enlace permanente">
            <div className="flex items-center gap-2">
              <a href={url} className="min-w-0 truncate text-sm text-unipaz-intense hover:underline">
                {url}
              </a>
              <button
                type="button"
                onClick={() => void copiar("permanente", url)}
                aria-label="Copiar enlace permanente"
                className="shrink-0 rounded p-1.5 text-unipaz-primary hover:bg-unipaz-primary/10"
              >
                {copiado === "permanente" ? <CheckIcon className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
              </button>
            </div>
          </Seccion>

          <Seccion titulo="Cómo citar (APA 7)">
            <div id="como-citar" className="scroll-mt-24 rounded-lg border border-unipaz-line bg-unipaz-light p-4">
              <p className="text-sm leading-relaxed text-unipaz-ink [overflow-wrap:anywhere]">
                {cita.antes}
                <i>{cita.titulo}</i>
                {cita.despues}
              </p>
              <button
                type="button"
                onClick={() => void copiar("cita", cita.texto)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-unipaz-primary hover:underline"
              >
                {copiado === "cita" ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                {copiado === "cita" ? "Cita copiada" : "Copiar cita"}
              </button>
            </div>
            <p className="mt-2 text-xs text-unipaz-muted">
              Cita generada automáticamente a partir de los datos del registro; verifica nombres y
              mayúsculas antes de usarla.
            </p>
          </Seccion>
        </div>
      </article>
    </>
  );
}

function Relacionados({ items, onAbrir }: { items: TrabajoRelacionado[]; onAbrir: (id: number) => void }) {
  return (
    <section aria-labelledby="relacionados-title" className="mt-10">
      <h2 id="relacionados-title" className="section-title">
        Trabajos relacionados
      </h2>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => onAbrir(r.id)}
              className="group flex h-full w-full flex-col items-center rounded-xl border border-unipaz-line bg-white p-5 text-center shadow-card transition-all hover:-translate-y-1 hover:shadow-cardHover focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary"
            >
              <span className="block aspect-[3/4.15] w-24 shadow-card">
                <PortadaUnipaz />
              </span>
              <span className="mt-4 line-clamp-3 text-sm font-bold leading-snug text-unipaz-primary group-hover:underline">
                {capitalizar(r.titulo) || "Sin título"}
              </span>
              <span className="mt-2 text-xs text-unipaz-muted">
                {[capitalizar(r.programa), r.anio].filter(Boolean).join(" · ")}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Piezas pequeñas ──────────────────────────────────────────────────────────
function Miga({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <button type="button" onClick={onClick} className="font-semibold text-unipaz-primary hover:underline">
        {children}
      </button>
      <span aria-hidden>/</span>
    </li>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 text-center text-sm font-extrabold text-unipaz-ink">{titulo}</h2>
      {children}
    </div>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-unipaz-ink">{titulo}</h2>
      {children}
    </section>
  );
}

function Dato({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-extrabold uppercase tracking-wide text-unipaz-ink">{titulo}</dt>
      <dd className="mt-1 text-sm text-unipaz-ink">{children}</dd>
    </div>
  );
}

function Enlace({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="text-left text-sm text-unipaz-intense hover:underline">
      {children}
    </button>
  );
}

function BotonRedondo({
  etiqueta,
  href,
  onClick,
  children,
}: {
  etiqueta: string;
  href?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const clase =
    "flex h-9 w-9 items-center justify-center rounded-full border border-unipaz-primary text-unipaz-primary transition-colors hover:bg-unipaz-primary hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={etiqueta} title={etiqueta} className={clase}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} aria-label={etiqueta} title={etiqueta} className={clase}>
      {children}
    </button>
  );
}

function Metrica({ icono, valor, uno, varios }: { icono: ReactNode; valor: number; uno: string; varios: string }) {
  return (
    <div className="rounded-lg border border-unipaz-line p-3 text-center">
      <span className="mx-auto flex w-fit text-unipaz-primary">{icono}</span>
      <p className="mt-1 text-xl font-extrabold text-unipaz-primary">{numero(valor)}</p>
      <p className="text-[11px] text-unipaz-muted">{valor === 1 ? uno : varios}</p>
    </div>
  );
}
