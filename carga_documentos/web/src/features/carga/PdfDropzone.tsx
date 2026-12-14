/** Zona para adjuntar el PDF (clic o arrastrar y soltar). */
import { useRef, useState, type DragEvent } from "react";

import { CloseIcon, UploadIcon } from "@/components/Icons";

interface Props {
  archivo: File | null;
  maxMb: number;
  error?: string;
  disabled?: boolean;
  onArchivo: (f: File | null) => void;
}

function tamano(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;
}

export function PdfDropzone({ archivo, maxMb, error, disabled, onArchivo }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [encima, setEncima] = useState(false);

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setEncima(false);
    if (disabled) return;
    const f = e.dataTransfer.files?.[0];
    if (f) onArchivo(f);
  }

  if (archivo) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-lg border-2 border-unipaz-primary/30 bg-unipaz-primary/5 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-9 shrink-0 items-center justify-center rounded bg-unipaz-primary text-[10px] font-extrabold text-white">
            PDF
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-unipaz-ink">{archivo.name}</p>
            <p className="text-xs text-unipaz-muted">{tamano(archivo.size)}</p>
          </div>
        </div>
        {!disabled && (
          <button
            type="button"
            onClick={() => {
              onArchivo(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            aria-label="Quitar archivo"
            className="rounded p-1.5 text-unipaz-muted hover:bg-white hover:text-unipaz-primary"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor="archivo"
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
          encima
            ? "border-unipaz-primary bg-unipaz-primary/5"
            : error
              ? "border-status-error bg-status-error/5"
              : "border-gray-300 bg-unipaz-light hover:border-unipaz-primary"
        }`}
      >
        <UploadIcon className="h-10 w-10 text-unipaz-primary" />
        <span className="text-sm font-semibold text-unipaz-ink">
          Arrastra aquí el PDF o <span className="text-unipaz-primary underline">selecciónalo</span>
        </span>
        <span className="text-xs text-unipaz-muted">Solo archivos PDF · máximo {maxMb} MB</span>
      </label>
      <input
        ref={inputRef}
        id="archivo"
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "archivo-error" : undefined}
        onChange={(e) => onArchivo(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}
