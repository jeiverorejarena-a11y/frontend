/** App carga_documentos: requiere sesión de Cognito. */
import { useState } from "react";

import { RequireAuth } from "@/auth/RequireAuth";
import { Footer } from "@/components/Footer";
import { Header, type Pestana } from "@/components/Header";
import { CargaPage } from "@/features/carga/CargaPage";
import { RecientesPage } from "@/features/carga/RecientesPage";
import { EstadisticasAdmin } from "@/features/estadisticas/EstadisticasAdmin";

export function App() {
  const [pestana, setPestana] = useState<Pestana>("nuevo");
  // Se incrementa al publicar para refrescar la lista de recientes.
  const [version, setVersion] = useState(0);

  return (
    <RequireAuth>
      <div className="flex min-h-screen flex-col">
        <Header pestana={pestana} onPestana={setPestana} />
        <main className="flex-1">
          {/* Ambas vistas quedan montadas para no perder un formulario a medio llenar. */}
          <div hidden={pestana !== "nuevo"}>
            <CargaPage onPublicado={() => setVersion((v) => v + 1)} />
          </div>
          {pestana === "recientes" && <RecientesPage version={version} />}
          {pestana === "estadisticas" && <EstadisticasAdmin />}
        </main>
        <Footer />
      </div>
    </RequireAuth>
  );
}
