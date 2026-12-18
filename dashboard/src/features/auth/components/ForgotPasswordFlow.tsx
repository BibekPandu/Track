"use client";

import { Card } from "@astryxdesign/core/Card";
import { Link } from "@astryxdesign/core/Link";
import { Heading, Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import NextLink from "next/link";
import { useEffect } from "react";
import { PATHS } from "@/constants/paths";
import { type RecoveryStep, useRecoveryStore } from "../hooks/recovery-store";
import { RequestCodeForm, ResetPasswordForm, VerifyCodeForm } from "./forgot-password";

const COPY: Record<RecoveryStep, { title: string; description: string }> = {
  email: {
    title: "Forgot your password?",
    description: "Enter your email to get a 6-digit code.",
  },
  code: {
    title: "Enter the code",
    description: "The code expires in 5 minutes.",
  },
  password: {
    title: "Choose a new password",
    description: "At least 8 characters, with a letter and a number.",
  },
  done: {
    title: "Password updated",
    description: "You can now sign in with your new password.",
  },
};

export function ForgotPasswordFlow() {
  const step = useRecoveryStore((state) => state.step);
  const reset = useRecoveryStore((state) => state.reset);

  useEffect(() => () => reset(), [reset]);

  const { title, description } = COPY[step];

  return (
    <Card padding={8} width="100%">
      <VStack gap={4} hAlign="stretch">
        <VStack gap={1} hAlign="center">
          <Heading level={2} accessibilityLevel={1}>
            {title}
          </Heading>
          <Text color="secondary" size="sm" justify="center">
            {description}
          </Text>
        </VStack>

        {step === "email" && <RequestCodeForm />}
        {step === "code" && <VerifyCodeForm />}
        {step === "password" && <ResetPasswordForm />}

        <VStack hAlign="center">
          <Link as={NextLink} href={PATHS.LOGIN} type="supporting" onClick={reset}>
            Back to sign in
          </Link>
        </VStack>
      </VStack>
    </Card>
  );
}
