"use client";

import { Link } from "@astryxdesign/core/Link";
import NextLink from "next/link";
import { useEffect } from "react";
import { AuthCard } from "@/components/shared";
import { PATHS } from "@/constants/paths";
import { type RecoveryStep, useRecoveryStore } from "../hooks/recovery-store";
import { RequestCodeForm, ResetPasswordForm, VerifyCodeForm } from "./forgot-password";

const COPY: Record<RecoveryStep, { title: string; description: string }> = {
  email: {
    title: "Forgot your password?",
    description: "Enter your email address to receive a 6-digit reset code.",
  },
  code: {
    title: "Enter the code",
    description: "The verification code expires in 5 minutes.",
  },
  password: {
    title: "Choose a new password",
    description: "At least 8 characters, with a letter and a number.",
  },
  done: {
    title: "Password updated",
    description: "You can now log in with your new password.",
  },
};

export function ForgotPasswordFlow() {
  const step = useRecoveryStore((state) => state.step);
  const reset = useRecoveryStore((state) => state.reset);

  useEffect(() => () => reset(), [reset]);

  const { title, description } = COPY[step];

  return (
    <AuthCard
      title={title}
      description={description}
      footer={
        <Link
          as={NextLink}
          href={PATHS.LOGIN}
          type="supporting"
          weight="semibold"
          onClick={reset}
          className="text-[0.8125rem] text-[#163832] underline-offset-4 hover:text-[#051F20] hover:underline"
        >
          Back to log in
        </Link>
      }
    >
      {step === "email" && <RequestCodeForm />}
      {step === "code" && <VerifyCodeForm />}
      {step === "password" && <ResetPasswordForm />}
    </AuthCard>
  );
}
