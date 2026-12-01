/**
 * Logo oficial UNIPAZ (web/public):
 *   - color:  logo-unipaz.png        (fondos claros)
 *   - blanco: logo-unipaz-blanco.png (fondos oscuros: texto en blanco, emblema a color)
 * Si la imagen no carga, muestra el nombre como texto.
 */
import { useState } from "react";

const ALT = "UNIPAZ - Instituto Universitario de la Paz";

export function Logo({
  variante = "color",
  className = "h-14 w-auto md:h-16",
}: {
  variante?: "color" | "blanco";
  className?: string;
}) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <span
        className={`font-extrabold tracking-wide ${variante === "blanco" ? "text-white" : "text-unipaz-primary"} text-2xl`}
      >
        UNIPAZ
      </span>
    );
  }

  return (
    <img
      src={variante === "blanco" ? "/logo-unipaz-blanco.png" : "/logo-unipaz.png"}
      alt={ALT}
      width={398}
      height={384}
      className={className}
      onError={() => setError(true)}
    />
  );
}
