"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setGuest } from "@/lib/auth-store";
import { useFeedback } from "@/lib/feedback";
import { logout } from "../services/auth.service";

export function useLogout() {
  const queryClient = useQueryClient();
  const feedback = useFeedback();

  const mutation = useMutation({
    mutationFn: logout,
    onSuccess: (result) => {
      feedback.success(result.message);
    },
    onError: () => {
      feedback.success("Logged out.");
    },
    onSettled: () => {
      queryClient.clear();
      setGuest();
    },
  });

  return {
    logout: () => mutation.mutate(),
    isLoggingOut: mutation.isPending,
  };
}
