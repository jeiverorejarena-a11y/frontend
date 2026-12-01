/** Ítem de la lista de publicaciones: portada ilustrativa + metadatos. El PDF se abre desde la ficha. */
import { EscuelaIcon, FileIcon } from "@/components/Icons";
import { capitalizar, colorEscuela, palabrasClave } from "@/lib/format";
import type { TrabajoResumen } from "@/lib/types";

const MAX_PALABRAS = 5;

export function TrabajoItem({ trabajo, onAbrir }: { trabajo: TrabajoResumen; onAbrir: () => void }) {
  const palabras = palabrasClave(trabajo.palabras_clave);

  return (
    <article className="flex gap-5 border-b border-unipaz-line py-6 last:border-b-0">
      <Portada trabajo={trabajo} onClick={onAbrir} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-unipaz-accent px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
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
              className="inline-flex items-center gap-1 rounded border border-status-error/30 bg-status-error/5 px-2 py-0.5 text-xs font-bold text-status-error hover:bg-status-error/10"
            >
              <FileIcon className="h-3.5 w-3.5" /> PDF disponible
            </button>
          )}
        </div>

        <h3 className="mt-2 text-lg font-bold leading-snug text-unipaz-primary">
          <button
            type="button"
            onClick={onAbrir}
            className="text-left hover:underline focus:outline-none focus-visible:underline"
          >
            {trabajo.titulo ?? "(Sin título)"}
          </button>
        </h3>

        <p className="mt-1 text-sm text-unipaz-muted">
          {trabajo.anio && <span className="font-semibold text-unipaz-ink">({trabajo.anio}) </span>}
          {capitalizar(trabajo.autor) || "Autor no registrado"}
          {trabajo.escuela && <> · {capitalizar(trabajo.escuela)}</>}
        </p>

        {trabajo.resumen && (
          <p className="mt-3 text-sm leading-relaxed text-gray-700">
            {trabajo.resumen}
            {trabajo.resumen_truncado && "…"}
          </p>
        )}

        {palabras.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Palabras clave">
            {palabras.slice(0, MAX_PALABRAS).map((p) => (
              <li key={p} className="rounded-full border border-unipaz-accent/30 bg-unipaz-accent/5 px-2.5 py-0.5 text-xs font-semibold text-unipaz-accentDark">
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

/** Portada generada con el color e ícono de la escuela. */
function Portada({ trabajo, onClick }: { trabajo: TrabajoResumen; onClick: () => void }) {
  const c = colorEscuela(trabajo.escuela);
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={-1}
      aria-hidden
      className={`relative hidden h-40 w-28 shrink-0 flex-col justify-between overflow-hidden rounded-md p-3 text-left text-white shadow-card transition-transform hover:-translate-y-0.5 sm:flex ${c.bg}`}
    >
      <span className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10" />
      <EscuelaIcon escuela={trabajo.escuela} className="relative h-8 w-8 opacity-90" />
      <span className="relative">
        <span className="block text-[10px] font-semibold uppercase leading-tight opacity-80">
          Trabajo de grado
        </span>
        <span className="block text-xl font-extrabold">{trabajo.anio ?? "s. f."}</span>
      </span>
      <span className="absolute bottom-0 left-0 h-1 w-full bg-white/30" />
    </button>
  );
}
