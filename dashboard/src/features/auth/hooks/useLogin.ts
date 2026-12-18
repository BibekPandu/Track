"use client";

import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useZodForm } from "@/hooks";
import { ApiError } from "@/lib/api";
import { setSignedIn } from "@/lib/auth-store";
import { useFeedback } from "@/lib/feedback";
import { canAccessDashboard } from "@/permissions";
import { loginSchema } from "../schemas";
import { login, logout } from "../services/auth.service";
import type { LoginInput } from "../types";

const LOGIN_FIELDS = ["email", "password"] as const;

export function useLogin() {
  const feedback = useFeedback();
  const form = useZodForm(loginSchema, { email: "", password: "" });

  const mutation = useMutation({
    mutationFn: async (input: LoginInput) => {
      const result = await login(input);
      if (!canAccessDashboard(result.data.user)) {
        await logout().catch(() => undefined);
        throw new ApiError(403, "PERMISSION_FORBIDDEN", "This account cannot access the dashboard.");
      }
      return result;
    },
    onSuccess: (result) => {
      setSignedIn(result.data.accessToken, result.data.user);
      feedback.success(result.message);
    },
    onError: (error) => {
      form.setErrors(feedback.fail(error, LOGIN_FIELDS));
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
