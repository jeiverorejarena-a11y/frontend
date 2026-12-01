/**
 * Sube el PDF directo a S3 con el POST prefirmado que entrega la API.
 * Usa XMLHttpRequest para poder mostrar el progreso de la subida.
 */
import type { UploadUrl } from "./types";

export function uploadPdf(
  destino: UploadUrl,
  archivo: File,
  onProgress: (porcentaje: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    // Los campos firmados van primero; el archivo debe ser el último campo.
    Object.entries(destino.fields).forEach(([k, v]) => form.append(k, v));
    form.append("file", archivo);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", destino.url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else if (xhr.status === 400 && xhr.responseText.includes("EntityTooLarge")) {
        reject(new Error("El PDF supera el tamaño máximo permitido."));
      } else if (xhr.status === 403) {
        reject(new Error("El permiso de subida expiró o el archivo no es un PDF. Intenta de nuevo."));
      } else {
        reject(new Error(`No se pudo subir el PDF (error ${xhr.status}).`));
      }
    };
    xhr.onerror = () => reject(new Error("Se perdió la conexión mientras se subía el PDF."));
    xhr.send(form);
  });
}
