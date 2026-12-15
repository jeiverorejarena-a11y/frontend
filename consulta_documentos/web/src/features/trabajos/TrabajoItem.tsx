/** Ítem de la lista de publicaciones: portada UNIPAZ + metadatos. El PDF se abre desde la ficha. */
import { FileIcon } from "@/components/Icons";
import { capitalizar, limpiarTitulo, palabrasClave } from "@/lib/format";
import type { TrabajoResumen } from "@/lib/types";

import { PortadaUnipaz } from "./PortadaUnipaz";

const MAX_PALABRAS = 5;

export function TrabajoItem({ trabajo, onAbrir }: { trabajo: TrabajoResumen; onAbrir: () => void }) {
  const palabras = palabrasClave(trabajo.palabras_clave);

  return (
    <article className="flex gap-5 border-b border-unipaz-line py-6 last:border-b-0">
      <Portada onClick={onAbrir} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-unipaz-primary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            {trabajo.nivel ? capitalizar(trabajo.nivel) : "Trabajo de grado"}
          </span>
          {trabajo.programa && (
            <span className="rounded border border-unipaz-line bg-unipaz-light px-2.5 py-0.5 text-xs font-semibold text-unipaz-primary">
              {capitalizar(trabajo.programa)}
            </span>
          )}
          {trabajo.tiene_documento && (
            <button
              type="button"
              onClick={onAbrir}
              className="inline-flex items-center gap-1 rounded border border-unipaz-primary/30 bg-unipaz-primary/5 px-2 py-0.5 text-xs font-bold text-unipaz-primary hover:bg-unipaz-primary/10"
            >
              <FileIcon className="h-3.5 w-3.5" /> PDF disponible
            </button>
          )}
        </div>

        <h3 className="mt-2 text-lg font-bold leading-snug text-unipaz-primary">
          <button
            type="button"
            onClick={onAbrir}
            className="text-left [overflow-wrap:anywhere] hover:underline focus:outline-none focus-visible:underline"
          >
            {trabajo.titulo ? limpiarTitulo(trabajo.titulo) : "(Sin título)"}
          </button>
        </h3>

        <p className="mt-1 text-sm text-unipaz-muted">
          {trabajo.anio && <span className="font-semibold text-unipaz-ink">({trabajo.anio}) </span>}
          {capitalizar(trabajo.autor) || "Autor no registrado"}
          {trabajo.escuela && <> · {capitalizar(trabajo.escuela)}</>}
        </p>

        {trabajo.resumen && (
          <p className="mt-3 text-sm leading-relaxed text-gray-700 [overflow-wrap:anywhere]">
            {trabajo.resumen}
            {trabajo.resumen_truncado && "…"}
          </p>
        )}

        {palabras.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Palabras clave">
            {palabras.slice(0, MAX_PALABRAS).map((p) => (
              <li key={p} className="max-w-full rounded-full border border-unipaz-primary/20 bg-unipaz-primary/5 px-2.5 py-0.5 text-xs font-semibold text-unipaz-primary [overflow-wrap:anywhere]">
                {p}
              </li>
            ))}
            {palabras.length > MAX_PALABRAS && (
              <li className="px-1 text-xs text-unipaz-muted">+{palabras.length - MAX_PALABRAS}</li>
            )}
          </ul>
        )}
      </div>
    </article>
  );
}

/** Portada UNIPAZ (la misma del carrusel); clic abre la ficha. */
function Portada({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={-1}
      aria-hidden
      className="hidden aspect-[3/4.15] w-24 shrink-0 self-start rounded-md shadow-card transition-transform hover:-translate-y-0.5 hover:shadow-cardHover sm:block"
    >
      <PortadaUnipaz />
    </button>
  );
}
