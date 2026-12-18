import { create } from "zustand";

export interface User {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  role: string;
  permissions: string[];
}

export type AuthState =
  | { status: "loading"; accessToken: null; user: null }
  | { status: "guest"; accessToken: null; user: null }
  | { status: "signed-in"; accessToken: string; user: User };

// In memory only. The refresh token lives in an HttpOnly cookie that scripts cannot read.
export const useAuthStore = create<AuthState>(() => ({
  status: "loading",
  accessToken: null,
  user: null,
}));

export function setSignedIn(accessToken: string, user: User): void {
  useAuthStore.setState({ status: "signed-in", accessToken, user });
}

export function setGuest(): void {
  useAuthStore.setState({ status: "guest", accessToken: null, user: null });
}

export function setAccessToken(accessToken: string): void {
  useAuthStore.setState((state) => (state.status === "signed-in" ? { ...state, accessToken } : state));
}
