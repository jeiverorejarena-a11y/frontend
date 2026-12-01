/**
 * Cliente HTTP que adjunta el ID token de Cognito a cada request.
 * El Cognito User Pool Authorizer de API Gateway valida el ID token.
 *
 * Aurora Serverless se pausa tras 5 min sin uso; mientras arranca la API
 * responde 503 DATABASE_RESUMING. Aquí se reintenta solo (~30 s).
 */
import { fetchAuthSession } from "aws-amplify/auth";

import { env } from "@/config/env";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
    /** Errores por campo (422 VALIDATION_ERROR). */
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

const RETRY_DELAY_MS = 4000;
const MAX_ATTEMPTS = 8;

async function authHeader(): Promise<Record<string, string>> {
  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();
  return token ? { Authorization: token } : {};
}

async function request<T>(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
  onRetry?: () => void,
): Promise<T> {
  const base = env.apiUrl.replace(/\/$/, "");
  const url = `${base}/${path.replace(/^\//, "")}`;

  for (let attempt = 1; ; attempt++) {
    const headers: Record<string, string> = await authHeader();
    if (body !== undefined) headers["Content-Type"] = "application/json";

    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, "No se pudo conectar con el servidor. Revisa tu conexión.");
    }

    if (res.ok) return (await res.json()) as T;

    if (res.status === 503 && attempt < MAX_ATTEMPTS) {
      onRetry?.();
      await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      continue;
    }

    let message =
      res.status === 401
        ? "Tu sesión expiró. Vuelve a iniciar sesión."
        : res.status === 429
          ? "Demasiadas solicitudes, intenta en un momento"
          : `Error ${res.status}`;
    let code: string | undefined;
    let fields: Record<string, string> | undefined;
    try {
      const data = await res.json();
      message = data?.error?.message ?? data?.message ?? message;
      code = data?.error?.code;
      fields = data?.error?.fields;
    } catch {
      // cuerpo no-JSON: se mantiene el mensaje genérico
    }
    throw new ApiError(res.status, message, code, fields);
  }
}

export const apiGet = <T>(path: string, onRetry?: () => void) =>
  request<T>("GET", path, undefined, onRetry);

export const apiPost = <T>(path: string, body: unknown, onRetry?: () => void) =>
  request<T>("POST", path, body, onRetry);
