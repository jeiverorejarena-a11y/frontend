/** Header institucional + barra de navegación (UI pública, sin sesión). */
import { env } from "@/config/env";
import type { Vista } from "@/lib/router";

import { ChartIcon, SearchIcon, UploadIcon } from "./Icons";
import { Logo } from "./Logo";

interface Props {
  vista: Vista;
  onInicio: () => void;
  onEscuelas: () => void;
  onEstadisticas: () => void;
}

export function Header({ vista, onInicio, onEscuelas, onEstadisticas }: Props) {
  const link =
    "flex items-center gap-2 px-4 py-4 text-sm font-semibold transition-colors hover:bg-white/10 focus:outline-none focus-visible:bg-white/15";
  const activo = "border-b-[3px] border-white";

  return (
    <header>
      <div className="flex items-center justify-between gap-4 border-b border-unipaz-line bg-white px-4 py-3 md:px-12">
        <button
          type="button"
          onClick={onInicio}
          className="flex items-center gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary"
        >
          <Logo />
          <div className="hidden border-l-2 border-unipaz-line pl-4 sm:block">
            <p className="text-xl font-extrabold text-unipaz-primary">CDI UNIPAZ</p>
            <p className="text-xs font-semibold text-unipaz-muted">
              Centro de Información · Repositorio Digital
            </p>
          </div>
        </button>
        <a
          href="https://unipaz.edu.co/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden text-sm font-semibold text-unipaz-primary hover:text-unipaz-intense hover:underline md:block"
        >
          unipaz.edu.co
        </a>
      </div>

      <nav aria-label="Principal" className="bg-unipaz-dark text-white">
        <div className="flex flex-wrap items-center px-2 md:px-10">
          <ul className="flex flex-wrap items-center">
            {/* Primero del menú, al lado de Consultar. */}
            {env.cargaUrl && (
              <li>
                <a
                  href={env.cargaUrl}
                  className="my-2 mr-2 flex items-center gap-2 rounded-md border border-white/70 px-4 py-2 text-sm font-bold transition-colors hover:bg-white hover:text-unipaz-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <UploadIcon className="h-4 w-4" /> Cargar documentos
                </a>
              </li>
            )}
            <li>
              <button type="button" onClick={onInicio} className={`${link} ${vista === "inicio" ? activo : ""}`}>
                <SearchIcon className="h-4 w-4" /> Consultar
              </button>
            </li>
            <li>
              <button type="button" onClick={onEscuelas} className={link}>
                Escuelas y programas
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onEstadisticas}
                className={`${link} ${vista === "estadisticas" ? activo : ""}`}
              >
                <ChartIcon className="h-4 w-4" /> Estadísticas
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
