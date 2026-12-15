/**
 * Botón de acceso al documento completo. Al usuario no le importa dónde está:
 *   - PDF en S3  -> pide una URL temporal y el navegador descarga el archivo
 *                   (con los límites anti-abuso: 1 por minuto, 20 por día).
 *   - Drive      -> pasa por la API (cuenta la descarga) y abre el documento.
 */
import { useEffect, useState } from "react";

import { DownloadIcon, FileIcon, InfoIcon } from "@/components/Icons";
import { ApiError, apiGet, buildUrl } from "@/lib/apiClient";
import type { Documento } from "@/lib/types";
import { visitanteId } from "@/lib/visitante";

export function AccionDocumento({ id, documento }: { id: number; documento: Documento | null }) {
  const [estado, setEstado] = useState<"idle" | "cargando" | "error" | "espera">("idle");
  const [mensaje, setMensaje] = useState("");
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (estado !== "espera") return;
    if (espera <= 0) {
      setEstado("idle");
      return;
    }
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [estado, espera]);

  async function descargar() {
    setEstado("cargando");
    try {
      const { url } = await apiGet<{ url: string }>(`trabajos/${id}/descarga`, { params: { v: visitanteId() } });
      window.location.assign(url); // Content-Disposition: attachment -> descarga sin salir
      setEstado("idle");
    } catch (err) {
      if (err instanceof ApiError && err.code === "DESCARGA_REPETIDA" && err.retryAfter) {
        setEspera(err.retryAfter);
        setEstado("espera");
        return;
      }
      setMensaje(err instanceof Error ? err.message : "No se pudo descargar el documento");
      setEstado("error");
    }
  }

  if (!documento) {
    return (
      <p className="flex items-start gap-2 rounded-lg bg-unipaz-light p-3 text-xs text-unipaz-muted">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-unipaz-primary" />
        Sin documento digital. Consúltalo en el Centro de Información (CDI) de UNIPAZ.
      </p>
    );
  }

  const clase = "btn-primary w-full py-2.5 text-sm";
  return (
    <div>
      {documento.tipo === "enlace" ? (
        <a
          href={buildUrl(`trabajos/${id}/abrir`, { v: visitanteId() })}
          target="_blank"
          rel="noopener noreferrer"
          className={clase}
        >
          <FileIcon className="h-4 w-4" /> Ver documento
        </a>
      ) : (
        <button
          type="button"
          onClick={() => void descargar()}
          disabled={estado === "cargando" || estado === "espera"}
          className={clase}
        >
          <DownloadIcon className="h-4 w-4" />
          {estado === "cargando" ? "Preparando..." : estado === "espera" ? `Espera ${espera} s` : "Descargar PDF"}
        </button>
      )}
      {estado === "error" && (
        <p role="alert" className="mt-2 text-xs text-status-error">
          {mensaje}
        </p>
      )}
      {estado === "espera" && (
        <p role="status" aria-live="polite" className="mt-2 text-xs font-semibold text-unipaz-intense">
          Ya descargaste este documento. Podrás descargarlo de nuevo en {espera} s.
        </p>
      )}
    </div>
  );
}
