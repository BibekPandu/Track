"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useZodForm } from "@/hooks";
import { setGuest } from "@/lib/auth-store";
import { useFeedback } from "@/lib/feedback";
import { changePasswordSchema, type ChangePasswordValues } from "../schemas";
import { changePassword } from "../services/auth.service";

const CHANGE_PASSWORD_FIELDS = ["currentPassword", "newPassword"] as const;

export function useChangePassword() {
  const queryClient = useQueryClient();
  const feedback = useFeedback();
  const form = useZodForm(changePasswordSchema, {
    currentPassword: "",
    newPassword: "",
    confirmation: "",
  });

  const mutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }: ChangePasswordValues) =>
      changePassword({ currentPassword, newPassword }),
    onSuccess: (result) => {
      feedback.success(result.message);
      queryClient.clear();
      setGuest();
    },
    onError: (error) => {
      form.setErrors(feedback.fail(error, CHANGE_PASSWORD_FIELDS));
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
