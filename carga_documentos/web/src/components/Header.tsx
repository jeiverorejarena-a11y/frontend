/** Header institucional + barra de navegación con la sesión del usuario. */
import { useAuth } from "@/auth/AuthContext";
import { env } from "@/config/env";

import { UserIcon } from "./Icons";
import { Logo } from "./Logo";

export type Pestana = "nuevo" | "recientes" | "estadisticas";

export function Header({ pestana, onPestana }: { pestana: Pestana; onPestana: (p: Pestana) => void }) {
  const { user, signOut } = useAuth();
  const tab =
    "px-4 py-4 text-sm font-semibold transition-colors hover:bg-white/10 focus:outline-none focus-visible:bg-white/15";
  const activo = "border-b-[3px] border-white";

  return (
    <header>
      <div className="flex items-center justify-between gap-4 border-b border-unipaz-line bg-white px-4 py-3 md:px-12">
        <div className="flex items-center gap-4">
          <Logo />
          <div className="hidden border-l-2 border-unipaz-line pl-4 sm:block">
            <p className="text-xl font-extrabold text-unipaz-primary">CDI UNIPAZ</p>
            <p className="text-xs font-semibold text-unipaz-muted">Repositorio Digital · Carga de documentos</p>
          </div>
        </div>
        {env.consultaUrl && (
          <a
            href={env.consultaUrl}
            className="hidden text-sm font-semibold text-unipaz-primary hover:text-unipaz-intense hover:underline md:block"
          >
            Ver repositorio público →
          </a>
        )}
      </div>

      <nav aria-label="Principal" className="bg-unipaz-dark text-white">
        <div className="flex flex-wrap items-center justify-between px-2 md:px-10">
          <div role="tablist" className="flex">
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "nuevo"}
              onClick={() => onPestana("nuevo")}
              className={`${tab} ${pestana === "nuevo" ? activo : ""}`}
            >
              Nuevo trabajo de grado
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "recientes"}
              onClick={() => onPestana("recientes")}
              className={`${tab} ${pestana === "recientes" ? activo : ""}`}
            >
              Cargados recientemente
            </button>
            {user?.esAdmin && (
              <button
                type="button"
                role="tab"
                aria-selected={pestana === "estadisticas"}
                onClick={() => onPestana("estadisticas")}
                className={`${tab} ${pestana === "estadisticas" ? activo : ""}`}
              >
                Estadísticas
              </button>
            )}
          </div>
          <div className="flex items-center gap-3 py-2 pr-2 text-sm">
            <span className="hidden items-center gap-2 text-white/85 sm:flex">
              <UserIcon className="h-4 w-4" />
              {user?.email ?? user?.username}
            </span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="rounded-md border border-white/30 px-3 py-1.5 font-semibold hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
