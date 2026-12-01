/** Filtros combinables: escuela, programa (depende de la escuela), año y nivel. */
import { capitalizar } from "@/lib/format";
import type { Busqueda, Filtros } from "@/lib/types";

interface Props {
  filtros?: Filtros;
  busqueda: Busqueda;
  onCambiar: (b: Busqueda) => void;
}

export function FiltrosBar({ filtros, busqueda, onCambiar }: Props) {
  const escuelas = filtros?.escuelas ?? [];
  const programas = busqueda.escuela
    ? escuelas.find((e) => e.nombre === busqueda.escuela)?.programas ?? []
    : escuelas.flatMap((e) => e.programas).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const set = (cambios: Partial<Busqueda>) => onCambiar({ ...busqueda, ...cambios, page: 1 });
  const hayFiltros = busqueda.q || busqueda.escuela || busqueda.programa || busqueda.anio || busqueda.nivel;

  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-unipaz-line bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_0.6fr_0.7fr_auto]">
      <Select
        id="f-escuela"
        label="Escuela"
        value={busqueda.escuela}
        onChange={(v) => set({ escuela: v, programa: "" })}
        opciones={escuelas.map((e) => ({ value: e.nombre, label: `${capitalizar(e.nombre)} (${e.total})` }))}
        todas="Todas las escuelas"
      />
      <Select
        id="f-programa"
        label="Programa"
        value={busqueda.programa}
        onChange={(v) => set({ programa: v })}
        opciones={programas.map((p) => ({ value: p.nombre, label: `${capitalizar(p.nombre)} (${p.total})` }))}
        todas="Todos los programas"
      />
      <Select
        id="f-anio"
        label="Año"
        value={busqueda.anio}
        onChange={(v) => set({ anio: v })}
        opciones={(filtros?.anios ?? []).map((a) => ({ value: String(a), label: String(a) }))}
        todas="Todos"
      />
      <Select
        id="f-nivel"
        label="Nivel"
        value={busqueda.nivel}
        onChange={(v) => set({ nivel: v })}
        opciones={(filtros?.niveles ?? []).map((n) => ({ value: n.nombre, label: capitalizar(n.nombre) }))}
        todas="Todos"
      />
      <div className="flex items-end">
        <button
          type="button"
          disabled={!hayFiltros}
          onClick={() => onCambiar({ q: "", escuela: "", programa: "", anio: "", nivel: "", page: 1 })}
          className="btn-outline w-full py-2 text-sm"
        >
          Limpiar
        </button>
      </div>
    </div>
  );
}

function Select({
  id,
  label,
  value,
  onChange,
  opciones,
  todas,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  opciones: { value: string; label: string }[];
  todas: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-bold uppercase tracking-wide text-unipaz-muted">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="input cursor-pointer">
        <option value="">{todas}</option>
        {opciones.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
