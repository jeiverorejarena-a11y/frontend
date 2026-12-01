/**
 * Visitante anónimo para las métricas de uso (usuarios mensuales, vistas, descargas).
 *
 * Es un UUID aleatorio guardado en este navegador: no contiene la IP, el nombre
 * ni ningún dato personal. Si el usuario borra los datos del navegador, cuenta
 * como visitante nuevo.
 */
import { buildUrl } from "./apiClient";

const CLAVE = "unipaz_visitante";
const CLAVE_SESION = "unipaz_visita_registrada";

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  // Respaldo para navegadores antiguos (UUID v4).
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function visitanteId(): string {
  try {
    let id = localStorage.getItem(CLAVE);
    if (!id) {
      id = uuid();
      localStorage.setItem(CLAVE, id);
    }
    return id;
  } catch {
    // Navegación privada sin almacenamiento: ID solo para esta carga de página.
    return uuid();
  }
}

/** Registra una visita por sesión (pestaña). No bloquea ni muestra errores. */
export function registrarVisita(): void {
  try {
    if (sessionStorage.getItem(CLAVE_SESION)) return;
    sessionStorage.setItem(CLAVE_SESION, "1");
  } catch {
    // sin sessionStorage: se registra igual (el backend deduplica usuarios)
  }
  // text/plain evita el preflight CORS; keepalive permite enviarlo aunque se cierre la página.
  void fetch(buildUrl("metricas/visita"), {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ v: visitanteId() }),
    keepalive: true,
  }).catch(() => undefined);
}
