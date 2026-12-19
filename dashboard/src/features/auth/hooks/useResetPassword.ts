"use client";

import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useZodForm } from "@/hooks";
import { useFeedback } from "@/lib/feedback";
import { resetPasswordSchema } from "../schemas";
import { resetPassword } from "../services/auth.service";
import { useRecoveryStore } from "./recovery-store";

const RESET_FIELDS = ["password"] as const;

export function useResetPassword() {
  const feedback = useFeedback();
  const resetToken = useRecoveryStore((state) => state.resetToken);
  const setPasswordReset = useRecoveryStore((state) => state.setPasswordReset);
  const form = useZodForm(resetPasswordSchema, { password: "", confirmation: "" });

  const mutation = useMutation({
    mutationFn: (password: string) => resetPassword({ resetToken, password }),
    onSuccess: (result) => {
      feedback.success(result.message);
      setPasswordReset();
    },
    onError: (error) => {
      form.setErrors(feedback.fail(error, RESET_FIELDS));
    },
  });

  function onSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (mutation.isPending || !resetToken) return;
    const data = form.validate();
    if (data) mutation.mutate(data.password);
  }

  return {
    values: form.values,
    errors: form.errors,
    setField: form.setField,
    onSubmit,
    isPending: mutation.isPending,
  };
}
