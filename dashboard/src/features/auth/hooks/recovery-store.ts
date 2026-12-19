import { create } from "zustand";

export type RecoveryStep = "email" | "code" | "password" | "done";

interface RecoveryState {
  step: RecoveryStep;
  email: string;
  resetToken: string;
  setEmailSent: (email: string) => void;
  setCodeVerified: (resetToken: string) => void;
  setPasswordReset: () => void;
  goToEmail: () => void;
  reset: () => void;
}

export const useRecoveryStore = create<RecoveryState>((set) => ({
  step: "email",
  email: "",
  resetToken: "",
  setEmailSent: (email) => set({ step: "code", email, resetToken: "" }),
  setCodeVerified: (resetToken) => set({ step: "password", resetToken }),
  setPasswordReset: () => set({ step: "done", email: "", resetToken: "" }),
  goToEmail: () => set({ step: "email", resetToken: "" }),
  reset: () => set({ step: "email", email: "", resetToken: "" }),
}));
