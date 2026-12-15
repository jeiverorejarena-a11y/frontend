/** Tipos de la API carga_documentos (ver backend api/openapi.yaml). */

export interface Catalogo {
  escuelas: { nombre: string; programas: string[] }[];
  anio_min: number;
  anio_max: number;
  max_pdf_mb: number;
}

export interface UploadUrl {
  url: string;
  fields: Record<string, string>;
  s3_key: string;
  expires_in: number;
}

export interface TrabajoNuevo {
  escuela: string;
  programa: string;
  titulo: string;
  autores: string[];
  anio: number;
  resumen: string;
  palabras_clave: string;
  s3_key: string;
}

export interface TrabajoCreado {
  id: number;
  codigo: string | null;
  nivel: string;
  titulo: string;
  creado_en: string;
}

export interface TrabajoReciente {
  id: number;
  titulo: string | null;
  autor: string | null;
  anio: number | null;
  escuela: string | null;
  programa: string | null;
  creado_por: string | null;
  creado_en: string | null;
  pdf_url: string;
}

/** Campos del formulario con posible error (coinciden con `error.fields` de la API). */
export type Campo =
  | "escuela"
  | "programa"
  | "titulo"
  | "autores"
  | "anio"
  | "resumen"
  | "palabras_clave"
  | "archivo";

// ── Estadísticas privadas (GET /estadisticas, solo grupo administradores) ────
export interface Conteo {
  nombre: string;
  total: number;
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
  totales: { vistas: number; descargas: number };
  mas_consultados: { mes: TrabajoPopular[]; total: TrabajoPopular[] };
  mas_descargados: { mes: TrabajoPopular[]; total: TrabajoPopular[] };
}

export interface RespuestaEstadisticas {
  estadisticas: Estadisticas;
  uso: Metricas;
}

/** Filtro que abre la búsqueda en la web pública al hacer clic en una barra. */
export interface Busqueda {
  q: string;
  escuela: string;
  programa: string;
  anio: string;
  nivel: string;
}
