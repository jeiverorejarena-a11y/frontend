/** Ficha técnica completa de un trabajo (modal accesible) con acceso al documento. */
import { useEffect, useRef, useState } from "react";

import { CloseIcon, DownloadIcon, EscuelaIcon, EyeIcon, FileIcon, InfoIcon, LinkIcon } from "@/components/Icons";
import { Estado } from "@/components/Estado";
import { ApiError, apiGet, buildUrl } from "@/lib/apiClient";
import { capitalizar, colorEscuela, numero, palabrasClave } from "@/lib/format";
import type { Documento, Trabajo } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { visitanteId } from "@/lib/visitante";

export function FichaModal({ id, onCerrar }: { id: number; onCerrar: () => void }) {
  // `v` = visitante anónimo: la API cuenta la vista (1 por trabajo al día).
  const state = useApi<Trabajo>(`trabajos/${id}`, { v: visitanteId() });
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    cerrarRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onCerrar]);

  async function copiarEnlace() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // el navegador no permite el portapapeles: no se hace nada
    }
  }

  const t = state.status === "ok" ? state.data : undefined;
  const c = colorEscuela(t?.escuela);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-unipaz-dark/70 p-4 backdrop-blur-sm"
      onClick={onCerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ficha-titulo"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <div className={`flex items-start justify-between gap-4 px-6 py-5 text-white ${c.bg}`}>
          <div className="flex items-center gap-3">
            <EscuelaIcon escuela={t?.escuela} className="h-8 w-8 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Ficha del trabajo de grado</p>
              <p className="text-sm font-semibold">{t ? capitalizar(t.escuela) : "Cargando…"}</p>
            </div>
          </div>
          <button
            ref={cerrarRef}
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ficha"
            className="rounded p-1.5 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6">
          {!t && <Estado state={state} mensaje="Cargando ficha..." />}

          {t && (
            <>
              <h2 id="ficha-titulo" className="text-xl font-bold leading-snug text-unipaz-primary">
                {t.titulo ?? "(Sin título)"}
              </h2>

              {t.metricas && (
                <p className="mt-3 flex flex-wrap gap-4 text-sm text-unipaz-muted">
                  <span className="flex items-center gap-1.5">
                    <EyeIcon className="h-4 w-4 text-unipaz-primary" />
                    <b className="text-unipaz-ink">{numero(t.metricas.vistas)}</b>
                    {t.metricas.vistas === 1 ? "consulta" : "consultas"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <DownloadIcon className="h-4 w-4 text-unipaz-primary" />
                    <b className="text-unipaz-ink">{numero(t.metricas.descargas)}</b>
                    {t.metricas.descargas === 1 ? "descarga" : "descargas"}
                  </span>
                </p>
              )}

              <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-[max-content_1fr]">
                <Fila label="Autor(es)" valor={capitalizar(t.autor)} />
                <Fila label="Año" valor={t.anio ? String(t.anio) : null} />
                <Fila label="Programa" valor={capitalizar(t.programa)} />
                <Fila label="Escuela" valor={capitalizar(t.escuela)} />
                <Fila label="Nivel" valor={capitalizar(t.nivel)} />
                <Fila label="Código del programa" valor={t.codigo} />
              </dl>

              {t.resumen && (
                <section className="mt-6">
                  <h3 className="mb-2 border-l-4 border-unipaz-accent pl-2 text-sm font-bold uppercase tracking-wide text-unipaz-primary">
                    Resumen
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{t.resumen}</p>
                </section>
              )}

              {palabrasClave(t.palabras_clave).length > 0 && (
                <section className="mt-6">
                  <h3 className="mb-2 border-l-4 border-unipaz-accent pl-2 text-sm font-bold uppercase tracking-wide text-unipaz-primary">
                    Palabras clave
                  </h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {palabrasClave(t.palabras_clave).map((p) => (
                      <li key={p} className="rounded-full border border-unipaz-accent/30 bg-unipaz-accent/5 px-3 py-1 text-xs font-semibold text-unipaz-accentDark">
                        {p}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <DocumentoBloque id={t.id} documento={t.documento} />
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-unipaz-line px-6 py-4">
          <button type="button" onClick={() => void copiarEnlace()} className="btn-outline py-2 text-sm">
            <LinkIcon className="h-4 w-4" /> {copiado ? "¡Enlace copiado!" : "Copiar enlace"}
          </button>
          <button type="button" onClick={onCerrar} className="btn-primary py-2 text-sm">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Acceso al documento completo. Al usuario no le importa dónde está guardado:
 *   - PDF en S3  -> se pide una URL temporal y el navegador descarga el archivo.
 *   - Drive      -> se abre el documento en una pestaña nueva.
 */
function DocumentoBloque({ id, documento }: { id: number; documento: Documento | null }) {
  const [estado, setEstado] = useState<"idle" | "cargando" | "error" | "espera">("idle");
  const [error, setError] = useState("");
  /** Segundos restantes cuando aplica el límite "1 descarga por minuto". */
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (estado !== "espera") return;
    if (espera <= 0) {
      setEstado("idle");
      return;
    }
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [estado, espera]);

  async function descargar() {
    setEstado("cargando");
    try {
      const { url } = await apiGet<{ url: string }>(`trabajos/${id}/descarga`, {
        params: { v: visitanteId() },
      });
      // La URL responde con Content-Disposition: attachment -> descarga sin salir de la página.
      window.location.assign(url);
      setEstado("idle");
    } catch (err) {
      if (err instanceof ApiError && err.code === "DESCARGA_REPETIDA" && err.retryAfter) {
        setEspera(err.retryAfter);
        setEstado("espera");
        return;
      }
      setError(err instanceof Error ? err.message : "No se pudo descargar el documento");
      setEstado("error");
    }
  }

  if (!documento) {
    return (
      <p className="mt-6 flex items-start gap-2 rounded-lg bg-unipaz-light p-3 text-sm text-unipaz-muted">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-unipaz-primary" />
        Este trabajo no tiene documento digital disponible. Comunícate con el Centro de Información (CDI) de UNIPAZ.
      </p>
    );
  }

  return (
    <section className="mt-6 flex flex-col items-start gap-3 rounded-lg border border-unipaz-accent/30 bg-unipaz-accent/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-9 shrink-0 items-center justify-center rounded bg-status-error text-[10px] font-extrabold text-white">
          PDF
        </span>
        <div>
          <p className="text-sm font-bold text-unipaz-ink">Documento completo</p>
          <p className="text-xs text-unipaz-muted">
            {documento.tipo === "descarga" ? "Se descargará en tu equipo." : "Se abrirá en una pestaña nueva."}
          </p>
          {estado === "error" && (
            <p role="alert" className="mt-1 text-xs text-status-error">
              {error}
            </p>
          )}
          {estado === "espera" && (
            <p role="status" aria-live="polite" className="mt-1 text-xs font-semibold text-status-warning">
              Ya descargaste este documento. Podrás descargarlo de nuevo en {espera} s.
            </p>
          )}
        </div>
      </div>
      {documento.tipo === "enlace" ? (
        // Pasa por la API (cuenta la descarga) y redirige a Drive.
        <a
          href={buildUrl(`trabajos/${id}/abrir`, { v: visitanteId() })}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary py-2 text-sm"
        >
          <FileIcon className="h-4 w-4" /> Ver documento
        </a>
      ) : (
        <button
          type="button"
          onClick={() => void descargar()}
          disabled={estado === "cargando" || estado === "espera"}
          className="btn-primary py-2 text-sm"
        >
          <DownloadIcon className="h-4 w-4" />{" "}
          {estado === "cargando" ? "Preparando..." : estado === "espera" ? `Espera ${espera} s` : "Descargar PDF"}
        </button>
      )}
    </section>
  );
}

function Fila({ label, valor }: { label: string; valor: string | null | undefined }) {
  if (!valor) return null;
  return (
    <>
      <dt className="font-bold text-unipaz-muted">{label}</dt>
      <dd className="text-unipaz-ink">{valor}</dd>
    </>
  );
}
