/**
 * App consulta_documentos: UI PÚBLICA del repositorio (sin login).
 * Las estadísticas detalladas son privadas: están en la web de carga, solo
 * para el grupo de administradores.
 */
import { useEffect } from "react";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InicioPage } from "@/features/inicio/InicioPage";
import { TrabajoPage } from "@/features/trabajo/TrabajoPage";
import { useRuta } from "@/lib/router";
import type { Filtros, Portada } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { registrarVisita } from "@/lib/visitante";

export function App() {
  const { ruta, irInicio, buscar, abrirTrabajo } = useRuta();
  // Se cargan una vez y se comparten entre vistas (la API las cachea 2-5 min).
  const filtros = useApi<Filtros>("filtros");
  const portada = useApi<Portada>("portada");

  // Una visita por sesión para "usuarios mensuales" (ID anónimo, sin datos personales).
  useEffect(registrarVisita, []);

  /** "Escuelas y programas" del menú: lleva a los filtros de la lista de trabajos. */
  function irEscuelas() {
    if (ruta.vista !== "inicio") irInicio();
    requestAnimationFrame(() =>
      document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth" }),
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
      <Header vista={ruta.vista} onInicio={() => irInicio()} onEscuelas={irEscuelas} />

      <main id="contenido" className="flex-1">
        {ruta.vista === "trabajo" && ruta.trabajoId && (
          <TrabajoPage key={ruta.trabajoId} id={ruta.trabajoId} onIrInicio={irInicio} onAbrir={abrirTrabajo} />
        )}
        {ruta.vista === "inicio" && (
          <InicioPage
            busqueda={ruta.busqueda}
            filtros={filtros.data}
            portada={portada.data}
            onBuscar={buscar}
            onAbrir={abrirTrabajo}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
