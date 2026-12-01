/** App consulta_documentos: UI PÚBLICA del repositorio (sin login, sin PDF). */
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { EstadisticasPage } from "@/features/estadisticas/EstadisticasPage";
import { InicioPage } from "@/features/inicio/InicioPage";
import { FichaModal } from "@/features/trabajos/FichaModal";
import { useRuta } from "@/lib/router";
import type { Estadisticas, Filtros } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export function App() {
  const { ruta, irInicio, irEstadisticas, buscar, abrirTrabajo, cerrarTrabajo } = useRuta();
  // Se cargan una vez y se comparten entre vistas (la API las cachea 5 min).
  const filtros = useApi<Filtros>("filtros");
  const stats = useApi<Estadisticas>("estadisticas");

  function irEscuelas() {
    if (ruta.vista !== "inicio") irInicio();
    requestAnimationFrame(() =>
      document.getElementById("escuelas")?.scrollIntoView({ behavior: "smooth" }),
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Saltar al contenido
      </a>
      <Header
        vista={ruta.vista}
        onInicio={() => irInicio()}
        onEscuelas={irEscuelas}
        onEstadisticas={irEstadisticas}
      />

      <main id="contenido" className="flex-1">
        {ruta.vista === "estadisticas" ? (
          <EstadisticasPage state={stats} onFiltrar={(b) => irInicio(b)} />
        ) : (
          <InicioPage
            busqueda={ruta.busqueda}
            filtros={filtros.data}
            stats={stats.data}
            onBuscar={buscar}
            onAbrir={abrirTrabajo}
          />
        )}
      </main>

      <Footer />

      {ruta.trabajoId && <FichaModal id={ruta.trabajoId} onCerrar={cerrarTrabajo} />}
    </div>
  );
}
