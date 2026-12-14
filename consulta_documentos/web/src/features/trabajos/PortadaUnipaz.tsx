/**
 * Portada generada con la identidad UNIPAZ para un trabajo de grado (los PDF
 * no tienen miniatura). Se adapta al ancho de su contenedor: los tamaños de
 * texto usan unidades `cqw` (porcentaje del ancho de la portada).
 */
import { capitalizar } from "@/lib/format";

interface Props {
  titulo: string | null;
  autor: string | null;
  escuela: string | null;
  anio: number | null;
  /** Puesto en el ranking (1 = más visto). Opcional. */
  posicion?: number;
}

export function PortadaUnipaz({ titulo, autor, escuela, anio, posicion }: Props) {
  return (
    <div
      className="relative flex h-full w-full select-none flex-col overflow-hidden rounded-md bg-white text-left ring-1 ring-black/5"
      style={{ containerType: "inline-size" }}
    >
      {/* Banda superior: azul institucional con corte diagonal, emblema y marca. */}
      <div className="relative h-[19%] shrink-0">
        <div className="absolute inset-0 bg-unipaz-primary [clip-path:polygon(0_0,100%_0,100%_66%,0_100%)]" />
        <div className="absolute inset-y-0 right-0 w-[45%] bg-unipaz-intense [clip-path:polygon(40%_0,100%_0,100%_66%,0_83%)]" />
        <div className="relative flex h-[72%] items-center gap-[3cqw] px-[7cqw]">
          {/* Pastilla blanca: el rombo azul del emblema no se perdería sobre la banda azul. */}
          <span className="flex aspect-square h-[78%] items-center justify-center rounded-[2cqw] bg-white p-[1cqw] shadow-sm">
            <img src="/emblema-unipaz.png" alt="" className="h-full w-auto" draggable={false} />
          </span>
          <span className="text-[8cqw] font-extrabold leading-none tracking-wide text-white">UNIPAZ</span>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex min-h-0 flex-1 flex-col px-[7cqw] pt-[6cqw]">
        <p className="text-[4.3cqw] font-bold uppercase tracking-[0.12em] text-unipaz-accent">
          Trabajo de grado{anio ? ` · ${anio}` : ""}
        </p>
        <p className="mt-[3cqw] line-clamp-5 text-[6.6cqw] font-extrabold uppercase leading-[1.25] text-unipaz-dark">
          {titulo ?? "Sin título"}
        </p>
        <span className="mt-[4cqw] block h-[1.4cqw] w-[20cqw] shrink-0 bg-unipaz-accent" />
        <p className="mt-[4cqw] truncate text-[4.6cqw] text-unipaz-muted">{capitalizar(autor)}</p>
        <p className="truncate text-[4.6cqw] text-unipaz-muted">{capitalizar(escuela)}</p>
      </div>

      {/* Banda inferior con la franja verde del logo. */}
      <div className="relative h-[14%] shrink-0">
        <div className="absolute inset-0 bg-unipaz-dark [clip-path:polygon(0_40%,100%_0,100%_100%,0_100%)]" />
        <div className="absolute inset-x-0 top-[20%] h-[9%] bg-unipaz-accent/90 [clip-path:polygon(0_100%,100%_0,100%_45%,0_100%)]" />
      </div>

      {posicion !== undefined && (
        <span className="absolute bottom-[11%] right-[6cqw] flex h-[17cqw] w-[17cqw] items-center justify-center rounded-full border-[1.4cqw] border-white bg-unipaz-intense text-[7.5cqw] font-extrabold text-white shadow-md">
          {posicion}
        </span>
      )}
    </div>
  );
}
