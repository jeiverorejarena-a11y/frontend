/**
 * Pestaña "Estadísticas" de la web de carga (solo grupo administradores).
 * Carga GET /estadisticas (la API exige el grupo y responde 403 si no).
 */
import { useCallback, useEffect, useState } from "react";

import { env } from "@/config/env";
import { apiGet } from "@/lib/apiClient";
import type { Busqueda, RespuestaEstadisticas } from "@/lib/types";

import { EstadisticasPage } from "./EstadisticasPage";

/** Abre la búsqueda filtrada en la web pública (pestaña nueva). */
function abrirBusqueda(b: Partial<Busqueda>) {
  if (!env.consultaUrl) return;
  const params = new URLSearchParams();
  Object.entries(b).forEach(([k, v]) => v && params.set(k, String(v)));
  window.open(`${env.consultaUrl.replace(/\/$/, "")}/?${params}`, "_blank", "noopener");
}

export function EstadisticasAdmin() {
  const [datos, setDatos] = useState<RespuestaEstadisticas | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [iniciando, setIniciando] = useState(false);

  const cargar = useCallback(() => {
    setCargando(true);
    setError(null);
    apiGet<RespuestaEstadisticas>("estadisticas", () => setIniciando(true))
      .then(setDatos)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "No se pudieron cargar las estadísticas"))
      .finally(() => {
        setCargando(false);
        setIniciando(false);
      });
  }, []);

  useEffect(cargar, [cargar]);

  return (
    <EstadisticasPage
      datos={datos?.estadisticas}
      metricas={datos?.uso}
      estado={{ cargando, iniciando, error, onReintentar: cargar }}
      onFiltrar={abrirBusqueda}
    />
  );
}
