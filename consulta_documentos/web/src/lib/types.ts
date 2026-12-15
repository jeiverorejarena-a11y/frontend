/** Tipos de la API pública consulta_documentos (ver backend api/openapi.yaml). */

export interface TrabajoResumen {
  id: number;
  titulo: string | null;
  autor: string | null;
  anio: number | null;
  escuela: string | null;
  programa: string | null;
  nivel: string | null;
  palabras_clave: string | null;
  resumen: string | null;
  resumen_truncado: boolean | null;
  tiene_documento: boolean;
}

/** enlace: abrir la URL (Drive). descarga: pedir GET /trabajos/{id}/descarga. */
export type Documento = { tipo: "enlace"; url: string } | { tipo: "descarga" };

export interface Trabajo extends Omit<TrabajoResumen, "resumen_truncado" | "tiene_documento"> {
  codigo: string | null;
  creado_en: string | null;
  documento: Documento | null;
  metricas?: { vistas: number; descargas: number };
}

/** Trabajo relacionado (palabras clave en común) en la página del trabajo. */
export interface TrabajoRelacionado {
  id: number;
  titulo: string | null;
  autor: string | null;
  anio: number | null;
  escuela: string | null;
  programa: string | null;
}

/** Trabajo en un ranking de "más consultados/descargados". */
export interface TrabajoPopular {
  id: number;
  titulo: string | null;
  autor: string | null;
  anio: number | null;
  escuela: string | null;
  programa: string | null;
  total: number;
}

export interface MesMetricas {
  mes: string; // YYYY-MM
  usuarios: number;
  visitas: number;
  vistas: number;
  descargas: number;
}

export interface Metricas {
  mes: string;
  actual: MesMetricas;
  serie: MesMetricas[]; // últimos 12 meses, del más antiguo al actual
  /** Acumulado desde que empezó la medición (diciembre de 2026). */
  totales: { vistas: number; descargas: number };
  mas_consultados: { mes: TrabajoPopular[]; total: TrabajoPopular[] };
  mas_descargados: { mes: TrabajoPopular[]; total: TrabajoPopular[] };
}

export interface Pagina<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface Conteo {
  nombre: string;
  total: number;
}

export interface EscuelaFiltro extends Conteo {
  programas: Conteo[];
}

export interface Filtros {
  escuelas: EscuelaFiltro[];
  anios: number[];
  niveles: Conteo[];
}

export interface Estadisticas {
  total: number;
  programas: number;
  escuelas: number;
  anio_min: number | null;
  anio_max: number | null;
  ultimos_30_dias: number;
  por_escuela: Conteo[];
  por_nivel: Conteo[];
  por_anio: { nombre: number; total: number }[];
  por_programa: (Conteo & { escuela: string })[];
}

/** Criterios de búsqueda (reflejados en la URL). */
export interface Busqueda {
  q: string;
  escuela: string;
  programa: string;
  anio: string;
  nivel: string;
  page: number;
}

export const BUSQUEDA_VACIA: Busqueda = {
  q: "",
  escuela: "",
  programa: "",
  anio: "",
  nivel: "",
  page: 1,
};
