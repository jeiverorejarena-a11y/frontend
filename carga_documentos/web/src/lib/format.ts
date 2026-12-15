/** Formato de textos: los datos históricos vienen en MAYÚSCULAS. */

const MENORES = new Set([
  "a", "al", "con", "de", "del", "e", "el", "en", "la", "las", "lo", "los",
  "o", "para", "por", "u", "un", "una", "y",
]);
const ROMANOS = /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/i;

/** "ESCUELA DE INGENIERÍAS" -> "Escuela de Ingenierías". */
export function capitalizar(texto: string | null | undefined): string {
  if (!texto) return "";
  return limpiarTitulo(texto)
    .toLocaleLowerCase("es-CO")
    .split(/(\s+)/)
    .map((w, i) => {
      if (/^\s+$/.test(w) || w === "") return w;
      if (ROMANOS.test(w.replace(/[^\p{L}]/gu, ""))) return w.toUpperCase();
      if (i > 0 && MENORES.has(w)) return w;
      // Primera letra, aunque la palabra empiece con signos: "(biocitricos)" -> "(Biocitricos)".
      return w.replace(/\p{L}/u, (c) => c.toLocaleUpperCase("es-CO"));
    })
    .join("");
}

/**
 * Limpia artefactos de la importación desde Excel: " / " entre palabras (saltos
 * de línea de la celda) y espacios repetidos. "DISTRITO DE / BARRANCABERMEJA" ->
 * "DISTRITO DE BARRANCABERMEJA". No toca "/" pegadas a palabras ("Ingeniería/Calidad").
 */
export function limpiarTitulo(texto: string): string {
  return texto.replace(/\s+\/\s+/g, " ").replace(/\s{2,}/g, " ").trim();
}

/** Lista de palabras clave a partir del texto separado por comas/punto y coma. */
export function palabrasClave(texto: string | null | undefined): string[] {
  if (!texto) return [];
  return [...new Set(texto.split(/[,;]/).map((p) => p.trim()).filter(Boolean))];
}

export function numero(n: number | null | undefined): string {
  return n === null || n === undefined ? "—" : n.toLocaleString("es-CO");
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** "2026-12" -> "dic 2026" (corto) o "diciembre de 2026" (largo). */
export function nombreMes(yyyymm: string, largo = false): string {
  const [y, m] = yyyymm.split("-").map(Number);
  if (!y || !m) return yyyymm;
  return largo ? `${MESES_LARGOS[m - 1]} de ${y}` : `${MESES[m - 1]} ${y}`;
}

/** Color institucional por escuela (consistente en tarjetas, portadas y gráficas). */
export function colorEscuela(escuela: string | null | undefined): {
  bg: string;
  text: string;
  hex: string;
} {
  const e = (escuela ?? "").toUpperCase();
  if (e.includes("POSGRADO")) return { bg: "bg-unipaz-orange", text: "text-unipaz-orange", hex: "#BB5A04" };
  if (e.includes("INGENIER")) return { bg: "bg-unipaz-primary", text: "text-unipaz-primary", hex: "#273475" };
  if (e.includes("CIENCIA")) return { bg: "bg-unipaz-accent", text: "text-unipaz-accent", hex: "#009738" };
  return { bg: "bg-unipaz-muted", text: "text-unipaz-muted", hex: "#8C969E" };
}
