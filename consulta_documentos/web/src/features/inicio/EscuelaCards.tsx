/**
 * Tarjetas "Explorar por escuela" (equivalen a las "categorías" del diseño de referencia).
 *
 * Nombres cortos solo en las tarjetas (en filtros y fichas se usa el nombre
 * oficial): "Ingenierías", "Posgrados". Además una tarjeta destacada para el
 * programa Medicina Veterinaria y Zootecnia (de la Escuela de Ciencias), que
 * filtra por ese programa.
 */
import type { ReactNode } from "react";

import { BookIcon, EscuelaIcon, PawIcon } from "@/components/Icons";
import { capitalizar, colorEscuela, numero } from "@/lib/format";
import type { EscuelaFiltro } from "@/lib/types";

interface Props {
  escuelas?: EscuelaFiltro[];
  escuela: string;
  programa: string;
  onSeleccionar: (escuela: string, programa?: string) => void;
}

/** Programa destacado con tarjeta propia. */
const PROGRAMA_DESTACADO = "VETERINARIA";

function nombreCorto(escuela: string): string {
  const e = escuela.toUpperCase();
  if (e.includes("INGENIER")) return "Ingenierías";
  if (e.includes("POSGRADO")) return "Posgrados";
  return capitalizar(escuela);
}

function trabajosDeGrado(n: number): string {
  return `${numero(n)} ${n === 1 ? "trabajo de grado" : "trabajos de grado"}`;
}

export function EscuelaCards({ escuelas, escuela, programa, onSeleccionar }: Props) {
  const total = escuelas?.reduce((s, e) => s + e.total, 0);

  // Busca el programa destacado dentro de su escuela.
  const destacado = escuelas
    ?.flatMap((e) => e.programas.map((p) => ({ escuela: e.nombre, ...p })))
    .find((p) => p.nombre.toUpperCase().includes(PROGRAMA_DESTACADO));

  return (
    <section id="escuelas" aria-labelledby="escuelas-title" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-12">
      <h2 id="escuelas-title" className="section-title">
        Explorar por escuela
      </h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <Card
          activa={!escuela && !programa}
          onClick={() => onSeleccionar("")}
          icono={<BookIcon className="h-10 w-10" />}
          color="text-unipaz-primary"
          titulo="Todos los trabajos de grado"
          detalle={total === undefined ? "—" : trabajosDeGrado(total)}
        />
        {(escuelas ?? []).map((e) => (
          <Card
            key={e.nombre}
            activa={escuela === e.nombre && !programa}
            onClick={() => onSeleccionar(e.nombre)}
            icono={<EscuelaIcon escuela={e.nombre} className="h-10 w-10" />}
            color={colorEscuela(e.nombre).text}
            titulo={nombreCorto(e.nombre)}
            detalle={`${trabajosDeGrado(e.total)} · ${e.programas.length} programas`}
          />
        ))}
        {destacado && (
          <Card
            activa={programa === destacado.nombre}
            onClick={() => onSeleccionar(destacado.escuela, destacado.nombre)}
            icono={<PawIcon className="h-10 w-10" />}
            color="text-unipaz-intense"
            titulo={capitalizar(destacado.nombre)}
            detalle={trabajosDeGrado(destacado.total)}
          />
        )}
        {!escuelas &&
          [0, 1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl border-2 border-unipaz-line bg-white" />
          ))}
      </div>
    </section>
  );
}

function Card({
  activa,
  onClick,
  icono,
  color,
  titulo,
  detalle,
}: {
  activa: boolean;
  onClick: () => void;
  icono: ReactNode;
  color: string;
  titulo: string;
  detalle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={`group rounded-xl border-2 bg-white px-4 py-6 text-center shadow-card transition-all hover:-translate-y-1 hover:shadow-cardHover focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary focus-visible:ring-offset-2 ${
        activa ? "border-unipaz-accent ring-1 ring-unipaz-accent" : "border-unipaz-primary/70"
      }`}
    >
      <span className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-unipaz-light ${color}`}>
        {icono}
      </span>
      <span className="block text-base font-bold leading-snug text-unipaz-ink">{titulo}</span>
      <span className="mt-1 block text-sm text-unipaz-muted">{detalle}</span>
    </button>
  );
}
