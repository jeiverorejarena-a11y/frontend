/** Formato de textos: los datos históricos vienen en MAYÚSCULAS. */

const MENORES = new Set([
  "a", "al", "con", "de", "del", "e", "el", "en", "la", "las", "lo", "los",
  "o", "para", "por", "u", "un", "una", "y",
]);
const ROMANOS = /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/i;

/** "ESCUELA DE INGENIERÍAS" -> "Escuela de Ingenierías". */
export function capitalizar(texto: string | null | undefined): string {
  if (!texto) return "";
  return texto
    .toLocaleLowerCase("es-CO")
    .split(/(\s+)/)
    .map((w, i) => {
      if (/^\s+$/.test(w) || w === "") return w;
      if (ROMANOS.test(w)) return w.toUpperCase();
      if (i > 0 && MENORES.has(w)) return w;
      return w.charAt(0).toLocaleUpperCase("es-CO") + w.slice(1);
    })
    .join("");
}

/** Lista de palabras clave a partir del texto separado por comas/punto y coma. */
export function palabrasClave(texto: string | null | undefined): string[] {
  if (!texto) return [];
  return [...new Set(texto.split(/[,;]/).map((p) => p.trim()).filter(Boolean))];
}

export function numero(n: number | null | undefined): string {
  return n === null || n === undefined ? "—" : n.toLocaleString("es-CO");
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
