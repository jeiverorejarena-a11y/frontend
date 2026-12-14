/**
 * Pantalla de acceso: login, cambio de contraseña en primer ingreso y
 * recuperación de contraseña por correo. Sin auto-registro: los usuarios los
 * crea el administrador del CDI.
 */
import { useState, type FormEvent } from "react";

import { Logo } from "@/components/Logo";
import { env } from "@/config/env";

import { mensajeAuth, useAuth } from "./AuthContext";

type Modo = "login" | "recuperar" | "codigo";

export function LoginPage() {
  const { signIn, completeNewPassword, newPasswordRequired, requestPasswordReset, confirmPasswordReset } =
    useAuth();
  const [modo, setModo] = useState<Modo>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(accion: () => Promise<void>) {
    setError(null);
    setAviso(null);
    setBusy(true);
    try {
      await accion();
    } catch (err) {
      setError(mensajeAuth(err));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (newPasswordRequired) {
      void run(() => completeNewPassword(newPassword));
    } else if (modo === "login") {
      void run(() => signIn(username, password));
    } else if (modo === "recuperar") {
      void run(async () => {
        await requestPasswordReset(username);
        setModo("codigo");
        setAviso("Te enviamos un código de verificación a tu correo.");
      });
    } else {
      void run(async () => {
        await confirmPasswordReset(username, code, newPassword);
        setModo("login");
        setPassword("");
        setNewPassword("");
        setCode("");
        setAviso("Contraseña actualizada. Ya puedes iniciar sesión.");
      });
    }
  }

  const titulo = newPasswordRequired
    ? "Define tu nueva contraseña"
    : modo === "login"
      ? "Iniciar sesión"
      : "Recuperar contraseña";
  const boton = newPasswordRequired
    ? "Guardar contraseña"
    : modo === "login"
      ? "Iniciar sesión"
      : modo === "recuperar"
        ? "Enviar código"
        : "Cambiar contraseña";

  return (
    <main className="flex min-h-screen bg-unipaz-light">
      <aside className="relative hidden w-2/5 flex-col justify-between overflow-hidden bg-unipaz-dark p-12 text-white lg:flex">
        {/* Foto del campus (Biblioteca UNIPAZ): web/public/login-fondo.jpg */}
        <div
          aria-hidden
          className="absolute inset-0 bg-cover"
          style={{ backgroundImage: "url('/login-fondo.jpg')", backgroundPosition: "center 60%" }}
        />
        {/* Velo azul: fuerte arriba (logo) y abajo (texto), suave al centro (foto). */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-unipaz-dark/85 via-unipaz-dark/25 to-unipaz-dark/95"
        />
        <div className="relative">
          <Logo variante="blanco" className="h-28 w-auto drop-shadow-lg" />
        </div>
        <div className="relative [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">
          <h1 className="text-3xl font-extrabold leading-tight">Repositorio Digital CDI UNIPAZ</h1>
          <p className="mt-3 text-white/90">
            Carga de trabajos de grado al repositorio institucional. Acceso exclusivo para usuarios
            autorizados.
          </p>
          <p className="mt-8 text-sm text-white/70">Instituto Universitario de la Paz · Barrancabermeja</p>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-unipaz-intense via-unipaz-primary to-unipaz-intense" />
      </aside>

      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl border border-unipaz-line bg-white p-8 shadow-card">
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-unipaz-intense">Cargar documentos</p>
          <h2 className="mt-1 text-2xl font-bold text-unipaz-primary">{titulo}</h2>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            {newPasswordRequired ? (
              <>
                <p className="text-sm text-unipaz-muted">
                  Es tu primer ingreso. Define una contraseña personal (mínimo 8 caracteres, con
                  mayúscula, minúscula y número).
                </p>
                <Field id="new-password" label="Nueva contraseña" type="password" autoComplete="new-password" value={newPassword} onChange={setNewPassword} autoFocus />
              </>
            ) : (
              <>
                <Field id="username" label="Correo electrónico" type="email" autoComplete="username" value={username} onChange={setUsername} autoFocus disabled={modo === "codigo"} />
                {modo === "login" && (
                  <Field id="password" label="Contraseña" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
                )}
                {modo === "codigo" && (
                  <>
                    <Field id="code" label="Código de verificación" type="text" autoComplete="one-time-code" value={code} onChange={setCode} autoFocus />
                    <Field id="reset-password" label="Nueva contraseña" type="password" autoComplete="new-password" value={newPassword} onChange={setNewPassword} />
                  </>
                )}
              </>
            )}

            {aviso && (
              <p role="status" className="rounded bg-unipaz-primary/10 px-3 py-2 text-sm text-unipaz-primary">
                {aviso}
              </p>
            )}
            {error && (
              <p role="alert" className="rounded bg-status-error/10 px-3 py-2 text-sm text-status-error">
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? "Procesando..." : boton}
            </button>
          </form>

          {!newPasswordRequired && (
            <div className="mt-5 flex items-center justify-between text-sm">
              {modo === "login" ? (
                <button type="button" onClick={() => { setModo("recuperar"); setError(null); setAviso(null); }} className="font-semibold text-unipaz-primary hover:underline">
                  ¿Olvidaste tu contraseña?
                </button>
              ) : (
                <button type="button" onClick={() => { setModo("login"); setError(null); setAviso(null); }} className="font-semibold text-unipaz-primary hover:underline">
                  ← Volver a iniciar sesión
                </button>
              )}
              {env.consultaUrl && (
                <a href={env.consultaUrl} className="text-unipaz-muted hover:text-unipaz-primary">
                  Ir al repositorio
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function Field({
  id,
  label,
  type,
  value,
  onChange,
  autoComplete,
  autoFocus,
  disabled,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-unipaz-ink">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="input py-2.5 disabled:bg-unipaz-light disabled:text-unipaz-muted"
        required
      />
    </div>
  );
}
