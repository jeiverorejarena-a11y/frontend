/**
 * Cliente HTTP para la API pública (sin token).
 *
 * Aurora Serverless se pausa tras 5 min sin uso; la primera consulta responde
 * 503 DATABASE_RESUMING mientras arranca (~15 s). Este cliente reintenta solo y
 * avisa con `onRetry` para que la UI muestre "iniciando...".
 */
import { env } from "@/config/env";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
    /** Segundos para reintentar (429 de límites de descarga). */
    public readonly retryAfter?: number,
  ) {
    super(message);
  }
}

const RETRY_DELAY_MS = 4000;
const MAX_ATTEMPTS = 8; // ~30 s

type Params = Record<string, string | number | undefined | null>;

export function buildUrl(path: string, params?: Params): string {
  const base = env.apiUrl.replace(/\/$/, "");
  const url = new URL(`${base}/${path.replace(/^\//, "")}`);
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  return url.toString();
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

export async function apiGet<T>(
  path: string,
  opts: { params?: Params; signal?: AbortSignal; onRetry?: (attempt: number) => void } = {},
): Promise<T> {
  const url = buildUrl(path, opts.params);

  for (let attempt = 1; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { signal: opts.signal });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      throw new ApiError(0, "No se pudo conectar con el repositorio. Revisa tu conexión.");
    }

    if (res.ok) return (await res.json()) as T;

    if (res.status === 503 && attempt < MAX_ATTEMPTS) {
      opts.onRetry?.(attempt);
      await sleep(RETRY_DELAY_MS, opts.signal);
      continue;
    }

    let message =
      res.status === 429 ? "Demasiadas solicitudes, intenta en un momento" : `Error ${res.status}`;
    let code: string | undefined;
    let retryAfter: number | undefined;
    try {
      const body = await res.json();
      message = body?.error?.message ?? body?.message ?? message;
      code = body?.error?.code;
      retryAfter = typeof body?.error?.retry_after === "number" ? body.error.retry_after : undefined;
    } catch {
      // cuerpo no-JSON: se mantiene el mensaje genérico
    }
    throw new ApiError(res.status, message, code, retryAfter);
  }
}
