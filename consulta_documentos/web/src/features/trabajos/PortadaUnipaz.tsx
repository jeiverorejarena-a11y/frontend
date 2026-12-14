/**
 * Portada genérica con la identidad UNIPAZ para los trabajos de grado (los PDF
 * no tienen miniatura): fondo blanco, formas azules en dos esquinas y el logo
 * oficial al centro. Sin textos: el título y los datos van fuera de la portada.
 * Se usa en el carrusel "Publicaciones más vistas" y en la lista de trabajos.
 * Las medidas internas usan `cqw` (porcentaje del ancho de la portada).
 */
interface Props {
  /** Puesto en el ranking (1 = más visto). Solo en el carrusel. */
  posicion?: number;
}

export function PortadaUnipaz({ posicion }: Props) {
  return (
    <div
      className="relative h-full w-full select-none overflow-hidden rounded-md bg-white ring-1 ring-black/5"
      style={{ containerType: "inline-size" }}
    >
      {/* Esquina superior izquierda */}
      <div className="absolute left-0 top-0 h-[30%] w-[60%] bg-unipaz-primary [clip-path:polygon(0_0,100%_0,0_100%)]" />
      <div className="absolute left-0 top-0 h-[18%] w-[36%] bg-unipaz-intense [clip-path:polygon(0_0,100%_0,0_100%)]" />

      {/* Esquina inferior derecha */}
      <div className="absolute bottom-0 right-0 h-[30%] w-[60%] bg-unipaz-dark [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
      <div className="absolute bottom-0 right-0 h-[18%] w-[36%] bg-unipaz-primary [clip-path:polygon(100%_0,100%_100%,0_100%)]" />

      {/* Marco fino */}
      <div className="absolute inset-[6cqw] rounded-sm border border-unipaz-primary/15" />

      {/* Logo oficial al centro */}
      <img
        src="/logo-unipaz.png"
        alt=""
        width={531}
        height={512}
        draggable={false}
        className="absolute left-1/2 top-1/2 w-[56%] -translate-x-1/2 -translate-y-1/2"
      />

      {posicion !== undefined && (
        <span className="absolute right-[7cqw] top-[7cqw] flex h-[16cqw] w-[16cqw] items-center justify-center rounded-full bg-unipaz-primary text-[8cqw] font-extrabold text-white shadow-md">
          {posicion}
        </span>
      )}
    </div>
  );
}
