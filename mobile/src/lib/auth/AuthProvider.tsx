import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';
import { ApiError } from '@/lib/api/api-error';
import { showToast } from '@/lib/notifications/toast';
import { clearRefreshToken, getRefreshToken, saveRefreshToken } from './secure-session';
import * as authService from '@/features/auth/services/auth.service';
import type { AuthUser, LoginResponse } from '@/features/auth/types/auth.types';

export type SessionState =
  | { status: 'restoring' }
  | { status: 'guest' }
  | { status: 'restore-error'; message: string }
  | {
      status: 'authenticated';
      accessToken: string;
      accessTokenExpiresAt: number;
      user: AuthUser;
    };

interface AuthContextValue {
  session: SessionState;
  signIn: (phone: string, password: string) => Promise<void>;
  createAccount: (signupToken: string, name: string, password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  signOut: () => Promise<void>;
  signOutAll: () => Promise<void>;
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

  const establishSession = useCallback(async (result: LoginResponse) => {
    await saveRefreshToken(result.refreshToken);
    setSession({
      status: 'authenticated',
      accessToken: result.accessToken,
      accessTokenExpiresAt: Date.now() + result.expiresIn * 1000,
      user: result.user,
    });
  }, []);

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
            accessTokenExpiresAt: Date.now() + refreshed.expiresIn * 1000,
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

  const signIn = useCallback(
    async (phone: string, password: string) => {
      let successMessage: string | null = null;
      const result = await authService.login(phone, password, (message) => {
        successMessage = message;
      });
      await establishSession(result);
      if (successMessage) showToast(successMessage, 'success');
    },
    [establishSession],
  );

  const createAccount = useCallback(
    async (signupToken: string, name: string, password: string) => {
      let successMessage: string | null = null;
      const result = await authService.completeSignup(signupToken, name, password, (message) => {
        successMessage = message;
      });
      await establishSession(result);
      if (successMessage) showToast(successMessage, 'success');
    },
    [establishSession],
  );

  const clearLocalSession = useCallback(async () => {
    try {
      await clearRefreshToken();
    } finally {
      setSession({ status: 'guest' });
    }
  }, []);

  const getActiveAccessToken = useCallback(async () => {
    if (session.status !== 'authenticated') throw new Error('Sign in before using this feature.');
    if (session.accessTokenExpiresAt > Date.now() + 30_000) return session.accessToken;

    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      await clearLocalSession();
      throw new ApiError(401, 'TOKEN_INVALID', 'Your session has expired. Please sign in again.');
    }

    try {
      const refreshed = await authService.refreshSession(refreshToken);
      if (refreshed.refreshToken) await saveRefreshToken(refreshed.refreshToken);
      setSession({
        ...session,
        accessToken: refreshed.accessToken,
        accessTokenExpiresAt: Date.now() + refreshed.expiresIn * 1000,
      });
      return refreshed.accessToken;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await clearLocalSession();
      throw error;
    }
  }, [clearLocalSession, session]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const accessToken = await getActiveAccessToken();
      let successMessage: string | null = null;
      await authService.changePassword(accessToken, currentPassword, newPassword, (message) => {
        successMessage = message;
      });
      await clearLocalSession();
      if (successMessage) showToast(successMessage, 'success');
    },
    [clearLocalSession, getActiveAccessToken],
  );

  const signOut = useCallback(async () => {
    let successMessage: string | null = null;
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        await authService.logout(refreshToken, (message) => {
          successMessage = message;
        });
      }
    } finally {
      await clearLocalSession();
    }
    if (successMessage) showToast(successMessage, 'success');
  }, [clearLocalSession]);

  const signOutAll = useCallback(async () => {
    const accessToken = await getActiveAccessToken();
    let successMessage: string | null = null;
    await authService.logoutAll(accessToken, (message) => {
      successMessage = message;
    });
    await clearLocalSession();
    if (successMessage) showToast(successMessage, 'success');
  }, [clearLocalSession, getActiveAccessToken]);

  const retryRestore = useCallback(() => {
    setRestoreAttempt((attempt) => attempt + 1);
  }, []);

  return (
    <AuthContext.Provider
      value={{ session, signIn, createAccount, changePassword, signOut, signOutAll, retryRestore }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
