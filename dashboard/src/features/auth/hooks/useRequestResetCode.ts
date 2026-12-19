"use client";

import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useZodForm } from "@/hooks";
import { useFeedback } from "@/lib/feedback";
import { requestResetCodeSchema } from "../schemas";
import { requestResetCode } from "../services/auth.service";
import { useRecoveryStore } from "./recovery-store";

const REQUEST_FIELDS = ["email"] as const;

export function useRequestResetCode() {
  const feedback = useFeedback();
  const setEmailSent = useRecoveryStore((state) => state.setEmailSent);
  const form = useZodForm(requestResetCodeSchema, {
    email: useRecoveryStore.getState().email,
  });

  const mutation = useMutation({
    mutationFn: requestResetCode,
    onSuccess: (result, variables) => {
      feedback.success(result.message);
      setEmailSent(variables.email);
    },
    onError: (error) => {
      form.setErrors(feedback.fail(error, REQUEST_FIELDS));
    },
  });

  function onSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (mutation.isPending) return;
    const data = form.validate();
    if (data) mutation.mutate(data);
  }

  return {
    values: form.values,
    errors: form.errors,
    setField: form.setField,
    onSubmit,
    isPending: mutation.isPending,
  };
}
