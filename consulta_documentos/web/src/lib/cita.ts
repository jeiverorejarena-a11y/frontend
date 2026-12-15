/**
 * Citación y gestores bibliográficos para un trabajo de grado.
 *
 * Los autores vienen como un texto en MAYÚSCULAS: "JOSE NICOLAS SILVA MENESES Y
 * ANA PEREZ". Para separar nombres y apellidos se usa la convención colombiana
 * (dos nombres y dos apellidos): con 3 o más palabras, las dos últimas son los
 * apellidos; con 2, la última. Las partículas (de, del, la…) van con la palabra
 * siguiente. Es automático: en nombres poco comunes puede requerir revisión.
 */
import type { Trabajo } from "./types";
import { capitalizar, limpiarTitulo } from "./format";

export const INSTITUCION = "Instituto Universitario de la Paz";
export const REPOSITORIO = "Repositorio Digital CDI UNIPAZ";

const PARTICULAS = new Set(["de", "del", "la", "las", "los", "y", "van", "von", "da", "do", "dos"]);

const esInicial = (p: string) => /^\p{L}\.?$/u.test(p);

export interface Autor {
  nombres: string; // "José Nicolás"
  apellidos: string; // "Silva Meneses"
  completo: string; // "José Nicolás Silva Meneses"
}

/** "A, B Y C" -> ["A", "B", "C"] (descarta vacíos, p. ej. un "Y" final). */
export function separarAutores(autor: string | null | undefined): string[] {
  if (!autor) return [];
  return autor
    .split(/,|\s+y\s+|\s+y$/i)
    .map((a) => a.replace(/\s+/g, " ").trim())
    .filter((a) => a.length > 1);
}

export function parsearAutor(texto: string): Autor {
  const palabras = capitalizar(texto).split(" ").filter(Boolean);
  // Agrupa partículas con la palabra siguiente: ["de", "la", "Hoz"] -> ["de la Hoz"].
  const unidades: string[] = [];
  let pendiente = "";
  for (const p of palabras) {
    if (PARTICULAS.has(p.toLowerCase())) {
      pendiente = pendiente ? `${pendiente} ${p.toLowerCase()}` : p.toLowerCase();
    } else {
      unidades.push(pendiente ? `${pendiente} ${p}` : p);
      pendiente = "";
    }
  }
  if (pendiente) unidades.push(pendiente);

  let nApellidos = unidades.length >= 3 ? 2 : unidades.length === 2 ? 1 : 0;
  // Una inicial ("J.") es parte de los nombres, nunca un apellido: "Cleo J. Medina".
  while (nApellidos > 0 && esInicial(unidades[unidades.length - nApellidos])) nApellidos--;
  const nombres = unidades.slice(0, unidades.length - nApellidos).join(" ");
  const apellidos = unidades.slice(unidades.length - nApellidos).join(" ");
  return { nombres, apellidos, completo: unidades.join(" ") };
}

export function autores(trabajo: Pick<Trabajo, "autor">): Autor[] {
  return separarAutores(trabajo.autor).map(parsearAutor);
}

/** "José Nicolás" -> "J. N." */
function iniciales(nombres: string): string {
  return nombres
    .split(" ")
    .filter((p) => p && !PARTICULAS.has(p.toLowerCase()))
    .map((p) => `${p.charAt(0).toUpperCase()}.`)
    .join(" ");
}

/** Autor en formato APA: "Silva Meneses, J. N." (o el nombre tal cual si no se puede separar). */
function autorApa(a: Autor): string {
  if (!a.apellidos) return a.completo;
  return a.nombres ? `${a.apellidos}, ${iniciales(a.nombres)}` : a.apellidos;
}

const quitarTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Nombres propios y siglas conocidos a partir de textos escritos con
 * mayúsculas normales (resumen y palabras clave): palabras con mayúscula
 * inicial que no empiezan una oración ("Barrancabermeja") y siglas ("SAS").
 * Clave: la palabra en minúsculas y sin tildes; valor: cómo se escribe.
 */
function nombresPropios(...textos: (string | null | undefined)[]): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const texto of textos) {
    if (!texto || texto === texto.toUpperCase()) continue; // ignora textos en MAYÚSCULAS
    const re = /(^|[.!?¿¡:;]\s*|[\s,(])(\p{Lu}[\p{L}]*)/gu;
    let m: RegExpExecArray | null;
    while ((m = re.exec(texto))) {
      const inicioOracion = m.index === 0 || /[.!?¿¡:]/.test(m[1]);
      const palabra = m[2];
      const esSigla = palabra.length > 1 && palabra === palabra.toUpperCase();
      if ((!inicioOracion || esSigla) && palabra.length > 1) mapa.set(quitarTildes(palabra), palabra);
    }
  }
  return mapa;
}

/**
 * Título en tipo oración (como pide APA): primera letra en mayúscula y el resto
 * en minúscula, conservando los nombres propios y siglas detectados en `propios`.
 */
export function tipoOracion(texto: string | null | undefined, propios = new Map<string, string>()): string {
  if (!texto) return "";
  const t = texto.trim().toLocaleLowerCase("es-CO").replace(/[\p{L}]+/gu, (w) => propios.get(quitarTildes(w)) ?? w);
  return t.charAt(0).toLocaleUpperCase("es-CO") + t.slice(1);
}

export interface CitaApa {
  /** Partes para mostrar con el título en cursiva. */
  antes: string;
  titulo: string;
  despues: string;
  /** Cita completa en texto plano (para copiar). */
  texto: string;
}

/**
 * APA 7 para trabajo de grado en repositorio institucional:
 * Apellido, A. A., y Apellido, B. B. (Año). *Título* [Trabajo de grado, Institución]. Repositorio. URL
 */
export function citaApa(trabajo: Trabajo, url: string): CitaApa {
  const lista = autores(trabajo).map(autorApa);
  let quienes = "";
  if (lista.length === 1) quienes = lista[0];
  else if (lista.length > 1) quienes = `${lista.slice(0, -1).join(", ")}, y ${lista[lista.length - 1]}`;

  // APA: el autor termina en punto ("Silva Meneses, J. N." ya lo trae; "Jeiver" no).
  if (quienes && !quienes.endsWith(".")) quienes += ".";

  const anio = trabajo.anio ?? "s. f.";
  // Cada palabra clave es como el inicio de una oración ("Comercializadora de
  // cítricos"): se analiza por separado para no tomar su primera palabra como nombre propio.
  const claves = (trabajo.palabras_clave ?? "").split(/[,;]/).map((k) => k.trim()).filter(Boolean);
  const propios = nombresPropios(trabajo.resumen, ...claves);
  // Sin punto final: APA pone el corchete justo después del título.
  const limpio = trabajo.titulo ? limpiarTitulo(trabajo.titulo).replace(/[\s.]+$/, "") : "";
  const titulo = tipoOracion(limpio, propios) || "Sin título";
  const tipo = trabajo.nivel?.toUpperCase().includes("POSGRADO") ? "Trabajo de grado de posgrado" : "Trabajo de grado";

  const fuente = ` [${tipo}, ${INSTITUCION}]. ${REPOSITORIO}. ${url}`;
  // Sin autor, APA pone el título en el lugar del autor: "Título (Año) [...]".
  const antes = quienes ? `${quienes} (${anio}). ` : "";
  const despues = quienes ? fuente : ` (${anio})${fuente}`;
  return { antes, titulo, despues, texto: `${antes}${titulo}${despues}` };
}

// ── Gestores bibliográficos ──────────────────────────────────────────────────
function clave(trabajo: Trabajo): string {
  const primero = autores(trabajo)[0];
  const apellido = (primero?.apellidos || primero?.completo || "unipaz")
    .split(" ")[0]
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z]/g, "")
    .toLowerCase();
  return `${apellido || "unipaz"}${trabajo.anio ?? ""}_${trabajo.id}`;
}

const bibEscape = (s: string) => s.replace(/[{}\\]/g, "").replace(/"/g, "''");

export function bibtex(trabajo: Trabajo, url: string): string {
  const autoresBib = autores(trabajo)
    .map((a) => (a.apellidos ? `${a.apellidos}, ${a.nombres}`.replace(/, $/, "") : a.completo))
    .join(" and ");
  const campos: [string, string | number | null | undefined][] = [
    ["author", autoresBib],
    ["title", capitalizar(trabajo.titulo)],
    ["year", trabajo.anio],
    ["school", INSTITUCION],
    ["type", "Trabajo de grado"],
    ["note", [capitalizar(trabajo.programa), capitalizar(trabajo.escuela)].filter(Boolean).join(". ")],
    ["keywords", trabajo.palabras_clave],
    ["url", url],
  ];
  const cuerpo = campos
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `  ${k} = {${bibEscape(String(v))}}`)
    .join(",\n");
  const tipo = trabajo.nivel?.toUpperCase().includes("POSGRADO") ? "mastersthesis" : "misc";
  return `@${tipo}{${clave(trabajo)},\n${cuerpo}\n}\n`;
}

/** RIS: lo importan Zotero, Mendeley y EndNote. */
export function ris(trabajo: Trabajo, url: string): string {
  const lineas: string[] = ["TY  - THES"];
  for (const a of autores(trabajo)) {
    lineas.push(`AU  - ${a.apellidos ? `${a.apellidos}, ${a.nombres}`.replace(/, $/, "") : a.completo}`);
  }
  lineas.push(`TI  - ${capitalizar(trabajo.titulo)}`);
  if (trabajo.anio) lineas.push(`PY  - ${trabajo.anio}`);
  lineas.push(`PB  - ${INSTITUCION}`, "M3  - Trabajo de grado");
  if (trabajo.programa) lineas.push(`N1  - Programa: ${capitalizar(trabajo.programa)}`);
  for (const k of (trabajo.palabras_clave ?? "").split(/[,;]/).map((s) => s.trim()).filter(Boolean)) {
    lineas.push(`KW  - ${k}`);
  }
  if (trabajo.resumen) lineas.push(`AB  - ${trabajo.resumen.replace(/\s+/g, " ").trim()}`);
  lineas.push(`UR  - ${url}`, "DB  - " + REPOSITORIO, "ER  - ", "");
  return lineas.join("\r\n");
}

const csvCelda = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export function csv(trabajo: Trabajo, url: string): string {
  const columnas: [string, unknown][] = [
    ["id", trabajo.id],
    ["titulo", trabajo.titulo],
    ["autores", autores(trabajo).map((a) => a.completo).join("; ")],
    ["anio", trabajo.anio],
    ["escuela", trabajo.escuela],
    ["programa", trabajo.programa],
    ["nivel", trabajo.nivel],
    ["palabras_clave", trabajo.palabras_clave],
    ["resumen", trabajo.resumen],
    ["url", url],
  ];
  // BOM para que Excel reconozca las tildes.
  return "\uFEFF" + columnas.map(([k]) => csvCelda(k)).join(",") + "\r\n" + columnas.map(([, v]) => csvCelda(v)).join(",") + "\r\n";
}

/** Descarga un archivo de texto generado en el navegador. */
export function descargarArchivo(contenido: string, nombre: string, tipo: string): void {
  const url = URL.createObjectURL(new Blob([contenido], { type: `${tipo};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function nombreArchivo(trabajo: Trabajo, extension: string): string {
  return `trabajo-${trabajo.id}.${extension}`;
}
