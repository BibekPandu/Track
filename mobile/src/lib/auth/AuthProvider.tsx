import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';
import { ApiError } from '@/lib/api/api-error';
import { clearRefreshToken, getRefreshToken, saveRefreshToken } from './secure-session';
import * as authService from '@/features/auth/services/auth.service';
import type { AuthUser } from '@/features/auth/types/auth.types';

export type SessionState =
  | { status: 'restoring' }
  | { status: 'guest' }
  | { status: 'restore-error'; message: string }
  | { status: 'authenticated'; accessToken: string; user: AuthUser };

interface AuthContextValue {
  session: SessionState;
  signIn: (phone: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  retryRestore: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getRestoreErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'We could not check your saved session. Try again or sign in.';
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<SessionState>({ status: 'restoring' });
  const [restoreAttempt, setRestoreAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      setSession({ status: 'restoring' });
      try {
        const storedRefreshToken = await getRefreshToken();
        if (!storedRefreshToken) {
          if (active) setSession({ status: 'guest' });
          return;
        }

        const refreshed = await authService.refreshSession(storedRefreshToken);
        if (refreshed.refreshToken) await saveRefreshToken(refreshed.refreshToken);
        const { user } = await authService.getCurrentUser(refreshed.accessToken);

        if (active) {
          setSession({
            status: 'authenticated',
            accessToken: refreshed.accessToken,
            user,
          });
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          try {
            await clearRefreshToken();
            if (active) setSession({ status: 'guest' });
          } catch {
            if (active) {
              setSession({
                status: 'restore-error',
                message: 'We could not clear your expired session. Try again.',
              });
            }
          }
          return;
        }
        setSession({ status: 'restore-error', message: getRestoreErrorMessage(error) });
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, [restoreAttempt]);

  const signIn = useCallback(async (phone: string, password: string) => {
    const result = await authService.login(phone, password);
    await saveRefreshToken(result.refreshToken);
    setSession({
      status: 'authenticated',
      accessToken: result.accessToken,
      user: result.user,
    });
  }, []);

  const signOut = useCallback(async () => {
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) await authService.logout(refreshToken);
    } finally {
      try {
        await clearRefreshToken();
      } finally {
        setSession({ status: 'guest' });
      }
    }
  }, []);

  const retryRestore = useCallback(() => {
    setRestoreAttempt((attempt) => attempt + 1);
  }, []);

  return (
    <AuthContext.Provider value={{ session, signIn, signOut, retryRestore }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
