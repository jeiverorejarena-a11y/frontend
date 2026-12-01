/** Hook de lectura: carga `path` cuando cambian `key`/params, con cancelación y reintento. */
import { useCallback, useEffect, useState } from "react";

import { apiGet } from "./apiClient";

export type ApiState<T> =
  | { status: "loading"; resuming: boolean; data?: T }
  | { status: "ok"; data: T }
  | { status: "error"; message: string; data?: T };

export function useApi<T>(
  path: string | null,
  params?: Record<string, string | number | undefined | null>,
): ApiState<T> & { reload: () => void } {
  const [state, setState] = useState<ApiState<T>>({ status: "loading", resuming: false });
  const [nonce, setNonce] = useState(0);
  const key = path ? `${path}?${JSON.stringify(params ?? {})}` : null;

  useEffect(() => {
    if (!path) return;
    const ctrl = new AbortController();
    // Conserva los datos previos mientras carga (evita parpadeos al paginar).
    setState((prev) => ({ status: "loading", resuming: false, data: prev.data }));
    apiGet<T>(path, {
      params,
      signal: ctrl.signal,
      onRetry: () => setState((prev) => ({ status: "loading", resuming: true, data: prev.data })),
    })
      .then((data) => setState({ status: "ok", data }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState((prev) => ({
          status: "error",
          message: err instanceof Error ? err.message : "Error inesperado",
          data: prev.data,
        }));
      });
    return () => ctrl.abort();
    // `key` resume path+params; nonce fuerza recarga manual.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, reload };
}
