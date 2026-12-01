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
