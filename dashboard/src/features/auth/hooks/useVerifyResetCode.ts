"use client";

import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useZodForm } from "@/hooks";
import { useFeedback } from "@/lib/feedback";
import { verifyResetCodeSchema } from "../schemas";
import { verifyResetCode } from "../services/auth.service";
import { useRecoveryStore } from "./recovery-store";

const VERIFY_FIELDS = ["code"] as const;

export function useVerifyResetCode() {
  const feedback = useFeedback();
  const email = useRecoveryStore((state) => state.email);
  const setCodeVerified = useRecoveryStore((state) => state.setCodeVerified);
  const goToEmail = useRecoveryStore((state) => state.goToEmail);
  const form = useZodForm(verifyResetCodeSchema, { code: "" });

  const mutation = useMutation({
    mutationFn: (code: string) => verifyResetCode({ email, code }),
    onSuccess: (result) => {
      feedback.success(result.message);
      setCodeVerified(result.data.resetToken);
    },
    onError: (error) => {
      form.setErrors(feedback.fail(error, VERIFY_FIELDS));
    },
  });

  function onSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (mutation.isPending || !email) return;
    const data = form.validate();
    if (data) mutation.mutate(data.code);
  }

  return {
    email,
    values: form.values,
    errors: form.errors,
    setField: form.setField,
    onSubmit,
    requestNewCode: goToEmail,
    isPending: mutation.isPending,
  };
}
