/** Validación en el navegador (la API vuelve a validar todo con las mismas reglas). */
import type { Campo } from "@/lib/types";

export interface Formulario {
  escuela: string;
  programa: string;
  titulo: string;
  autores: string[];
  anio: string;
  resumen: string;
  palabrasClave: string;
  archivo: File | null;
}

export const FORM_VACIO: Formulario = {
  escuela: "",
  programa: "",
  titulo: "",
  autores: [""],
  anio: "",
  resumen: "",
  palabrasClave: "",
  archivo: null,
};

export const LIMITES = {
  titulo: [10, 500],
  autor: [3, 150],
  resumen: [50, 10_000],
  maxAutores: 10,
  maxPalabras: 15,
} as const;

export function separarPalabras(texto: string): string[] {
  return [...new Set(texto.split(/[,;]/).map((p) => p.trim().replace(/\s+/g, " ")).filter(Boolean))];
}

export function validar(
  f: Formulario,
  limites: { anioMin: number; anioMax: number; maxPdfMb: number },
): Partial<Record<Campo, string>> {
  const e: Partial<Record<Campo, string>> = {};
  if (!f.escuela) e.escuela = "Selecciona la escuela";
  if (!f.programa) e.programa = "Selecciona el programa";

  const titulo = f.titulo.trim();
  if (titulo.length < LIMITES.titulo[0] || titulo.length > LIMITES.titulo[1])
    e.titulo = `El título debe tener entre ${LIMITES.titulo[0]} y ${LIMITES.titulo[1]} caracteres`;

  const autores = f.autores.map((a) => a.trim()).filter(Boolean);
  if (autores.length === 0) e.autores = "Agrega al menos un autor";
  else if (autores.some((a) => a.length < LIMITES.autor[0] || a.length > LIMITES.autor[1]))
    e.autores = `Cada autor debe tener entre ${LIMITES.autor[0]} y ${LIMITES.autor[1]} caracteres`;

  const anio = Number(f.anio);
  if (!Number.isInteger(anio) || anio < limites.anioMin || anio > limites.anioMax)
    e.anio = `El año debe estar entre ${limites.anioMin} y ${limites.anioMax}`;

  const resumen = f.resumen.trim();
  if (resumen.length < LIMITES.resumen[0] || resumen.length > LIMITES.resumen[1])
    e.resumen = `El resumen debe tener entre ${LIMITES.resumen[0]} y ${LIMITES.resumen[1].toLocaleString("es-CO")} caracteres`;

  const palabras = separarPalabras(f.palabrasClave);
  if (palabras.length === 0) e.palabras_clave = "Agrega al menos una palabra clave";
  else if (palabras.length > LIMITES.maxPalabras) e.palabras_clave = `Máximo ${LIMITES.maxPalabras} palabras clave`;

  if (!f.archivo) e.archivo = "Adjunta el PDF del trabajo";
  else if (f.archivo.size > limites.maxPdfMb * 1024 * 1024)
    e.archivo = `El PDF debe pesar máximo ${limites.maxPdfMb} MB`;

  return e;
}

/** Comprueba la firma real del archivo (no solo la extensión). */
export async function esPdf(archivo: File): Promise<boolean> {
  const cabecera = await archivo.slice(0, 5).text();
  return cabecera === "%PDF-";
}
