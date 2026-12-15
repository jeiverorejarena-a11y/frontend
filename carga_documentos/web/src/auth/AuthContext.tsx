/**
 * Contexto de autenticación sobre Amplify Auth (Cognito).
 *
 * Expone el estado de sesión y los métodos de login, cambio de contraseña en
 * primer ingreso (NEW_PASSWORD_REQUIRED), recuperación de contraseña por
 * correo y logout. Los usuarios los crea un administrador (sin auto-registro).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  confirmResetPassword,
  confirmSignIn,
  fetchAuthSession,
  getCurrentUser,
  resetPassword,
  signIn,
  signOut,
} from "aws-amplify/auth";

interface AuthUser {
  username: string;
  email?: string;
  /**
   * Pertenece al grupo "administradores" de Cognito (claim `cognito:groups`).
   * Solo decide si se muestra la pestaña; la API vuelve a verificarlo.
   */
  esAdmin: boolean;
}

export const GRUPO_ADMIN = "administradores";

interface AuthState {
  loading: boolean;
  user: AuthUser | null;
  /** true cuando Cognito exige cambiar la contraseña temporal. */
  newPasswordRequired: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  completeNewPassword: (newPassword: string) => Promise<void>;
  /** Envía un código de verificación al correo del usuario. */
  requestPasswordReset: (username: string) => Promise<void>;
  confirmPasswordReset: (username: string, code: string, newPassword: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthCtx = createContext<AuthState | undefined>(undefined);

/** Traduce los errores de Cognito a mensajes en español para el usuario. */
export function mensajeAuth(err: unknown): string {
  const name = err instanceof Error ? err.name : "";
  switch (name) {
    case "NotAuthorizedException":
    case "UserNotFoundException":
      return "Correo o contraseña incorrectos.";
    case "InvalidPasswordException":
      return "La contraseña debe tener mínimo 8 caracteres, con mayúscula, minúscula y número.";
    case "CodeMismatchException":
      return "El código de verificación no es correcto.";
    case "ExpiredCodeException":
      return "El código de verificación expiró. Solicita uno nuevo.";
    case "LimitExceededException":
    case "TooManyRequestsException":
      return "Demasiados intentos. Espera unos minutos e intenta de nuevo.";
    case "PasswordResetRequiredException":
      return "Debes restablecer tu contraseña. Usa «¿Olvidaste tu contraseña?».";
    case "UserNotConfirmedException":
      return "Tu usuario aún no está activo. Comunícate con el administrador.";
    case "EmptySignInUsername":
    case "EmptySignInPassword":
    case "EmptyResetPasswordUsername":
      return "Completa todos los campos.";
    case "UserAlreadyAuthenticatedException":
      return "Ya hay una sesión iniciada. Recarga la página.";
    default:
      return "No se pudo completar la operación. Intenta de nuevo.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [newPasswordRequired, setNewPasswordRequired] = useState(false);

  const loadCurrentUser = useCallback(async () => {
    try {
      const current = await getCurrentUser();
      const session = await fetchAuthSession();
      const payload = session.tokens?.idToken?.payload;
      const email = payload?.email as string | undefined;
      const grupos = payload?.["cognito:groups"];
      const esAdmin = Array.isArray(grupos) && grupos.includes(GRUPO_ADMIN);
      setUser({ username: current.username, email, esAdmin });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCurrentUser();
  }, [loadCurrentUser]);

  const handleSignIn = useCallback(
    async (username: string, password: string) => {
      const out = await signIn({ username: username.trim().toLowerCase(), password });
      if (out.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") {
        setNewPasswordRequired(true);
        return;
      }
      if (out.nextStep.signInStep === "RESET_PASSWORD") {
        const err = new Error("reset");
        err.name = "PasswordResetRequiredException";
        throw err;
      }
      await loadCurrentUser();
    },
    [loadCurrentUser],
  );

  const completeNewPassword = useCallback(
    async (newPassword: string) => {
      await confirmSignIn({ challengeResponse: newPassword });
      setNewPasswordRequired(false);
      await loadCurrentUser();
    },
    [loadCurrentUser],
  );

  const requestPasswordReset = useCallback(async (username: string) => {
    await resetPassword({ username: username.trim().toLowerCase() });
  }, []);

  const confirmPasswordReset = useCallback(
    async (username: string, code: string, newPassword: string) => {
      await confirmResetPassword({
        username: username.trim().toLowerCase(),
        confirmationCode: code.trim(),
        newPassword,
      });
    },
    [],
  );

  const handleSignOut = useCallback(async () => {
    await signOut();
    setUser(null);
    setNewPasswordRequired(false);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      user,
      newPasswordRequired,
      signIn: handleSignIn,
      completeNewPassword,
      requestPasswordReset,
      confirmPasswordReset,
      signOut: handleSignOut,
    }),
    [
      loading,
      user,
      newPasswordRequired,
      handleSignIn,
      completeNewPassword,
      requestPasswordReset,
      confirmPasswordReset,
      handleSignOut,
    ],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
