/** Últimos trabajos cargados desde esta UI, con enlace temporal (5 min) al PDF. */
import { useCallback, useEffect, useState } from "react";

import { apiGet } from "@/lib/apiClient";
import { capitalizar } from "@/lib/format";
import type { TrabajoReciente } from "@/lib/types";

function fecha(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso.replace(" ", "T"));
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}

export function RecientesPage({ version }: { version: number }) {
  const [items, setItems] = useState<TrabajoReciente[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(() => {
    setCargando(true);
    setError(null);
    apiGet<{ items: TrabajoReciente[] }>("trabajos")
      .then((r) => setItems(r.items))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Error al cargar"))
      .finally(() => setCargando(false));
  }, []);

  useEffect(cargar, [cargar, version]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between gap-4 border-b-2 border-unipaz-line pb-3">
        <h1 className="text-2xl font-bold text-unipaz-primary">Cargados recientemente</h1>
        <button type="button" onClick={cargar} disabled={cargando} className="btn-outline py-1.5 text-sm">
          {cargando ? "Actualizando..." : "Actualizar"}
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-status-error/30 bg-status-error/5 p-4 text-sm text-status-error">
          {error}
        </p>
      )}

      {items && items.length === 0 && (
        <p className="rounded-lg bg-white p-10 text-center text-unipaz-muted shadow-card">
          Aún no se han cargado trabajos desde esta plataforma.
        </p>
      )}

      {items && items.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-unipaz-line bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-unipaz-light text-xs font-bold uppercase tracking-wide text-unipaz-muted">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Trabajo</th>
                <th className="px-4 py-3">Programa</th>
                <th className="px-4 py-3">Año</th>
                <th className="px-4 py-3">Cargado</th>
                <th className="px-4 py-3">
                  <span className="sr-only">PDF</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-unipaz-line">
              {items.map((t) => (
                <tr key={t.id} className="align-top">
                  <td className="px-4 py-3 font-semibold text-unipaz-muted">{t.id}</td>
                  <td className="max-w-md px-4 py-3">
                    <p className="font-semibold text-unipaz-primary">{t.titulo}</p>
                    <p className="mt-0.5 text-xs text-unipaz-muted">{capitalizar(t.autor)}</p>
                  </td>
                  <td className="px-4 py-3 text-unipaz-ink">{capitalizar(t.programa)}</td>
                  <td className="px-4 py-3">{t.anio}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-unipaz-muted">
                    {fecha(t.creado_en)}
                    <br />
                    {t.creado_por}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={t.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whitespace-nowrap rounded-md border border-unipaz-primary px-3 py-1 text-xs font-bold text-unipaz-primary hover:bg-unipaz-primary hover:text-white"
                    >
                      Ver PDF
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
