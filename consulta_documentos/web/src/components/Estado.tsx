/** Mensajes de carga / base iniciándose / error para un ApiState. */
import type { ApiState } from "@/lib/useApi";

export function Estado<T>({
  state,
  mensaje = "Cargando...",
  onReintentar,
}: {
  state: ApiState<T>;
  mensaje?: string;
  onReintentar?: () => void;
}) {
  if (state.status === "loading") {
    return (
      <div role="status" className="flex items-center justify-center gap-3 py-10 text-unipaz-muted">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-unipaz-primary border-t-transparent" />
        {state.resuming
          ? "Iniciando el repositorio, esto toma unos segundos la primera vez..."
          : mensaje}
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div role="alert" className="rounded-lg border border-status-error/30 bg-status-error/5 p-4 text-center text-sm text-status-error">
        <p>{state.message}</p>
        {onReintentar && (
          <button type="button" onClick={onReintentar} className="btn-outline mt-3 py-1.5 text-sm">
            Reintentar
          </button>
        )}
      </div>
    );
  }
  return null;
}
