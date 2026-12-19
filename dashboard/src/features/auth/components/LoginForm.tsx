"use client";

import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import NextLink from "next/link";
import { AuthCard, IconFormField } from "@/components/shared";
import { PATHS } from "@/constants/paths";
import { useLogin } from "../hooks/useLogin";

export function LoginForm() {
  const { values, errors, setField, onSubmit, isPending } = useLogin();

  return (
    <AuthCard
      title="Log in to your account"
      footer={
        <Text
          type="supporting"
          className="text-center text-[0.8125rem] leading-[1.45] text-[#235347]/80"
        >
          Authorized Pathline workspace access only.
        </Text>
      }
    >
      <form onSubmit={onSubmit} noValidate>
        <VStack gap={5} hAlign="stretch">
          <IconFormField
            label="Email address"
            type="email"
            startIcon="track:mail"
            autoComplete="username"
            placeholder="Enter your email"
            value={values.email}
            onChange={(value) => setField("email", value)}
            error={errors.email}
            isDisabled={isPending}
          />

          <VStack gap={2} hAlign="stretch">
            <IconFormField
              label="Password"
              type="password"
              startIcon="track:lock"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={values.password}
              onChange={(value) => setField("password", value)}
              error={errors.password}
              isDisabled={isPending}
            />

            <HStack hAlign="end">
              <Link
                as={NextLink}
                href={PATHS.FORGOT_PASSWORD}
                type="supporting"
                weight="semibold"
                className="text-[0.8125rem] text-[#163832] underline-offset-4 hover:text-[#051F20] hover:underline"
              >
                Forgot your password?
              </Link>
            </HStack>
          </VStack>

          <Button
            type="submit"
            label="Log in"
            variant="primary"
            size="lg"
            isLoading={isPending}
            className="mt-1 min-h-12 rounded-xl font-semibold tracking-[-0.01em] transition-[background-color,transform] duration-150 active:scale-[0.99]"
          />
        </VStack>
      </form>
    </AuthCard>
  );
}
