"use client";

import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Link } from "@astryxdesign/core/Link";
import { Heading, Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import NextLink from "next/link";
import { FormField } from "@/components/shared";
import { PATHS } from "@/constants/paths";
import { useLogin } from "../hooks/useLogin";

export function LoginForm() {
  const { values, errors, setField, onSubmit, isPending } = useLogin();

  return (
    <Card padding={8} width="100%">
      <form onSubmit={onSubmit} noValidate>
        <VStack gap={4} hAlign="stretch">
          <VStack gap={1} hAlign="center">
            <Heading level={2} accessibilityLevel={1}>
              Sign in
            </Heading>
            <Text color="secondary" size="sm">
              Sign in to the Track dashboard
            </Text>
          </VStack>

          <FormField
            label="Email"
            type="email"
            size="lg"
            autoComplete="username"
            placeholder="you@example.com"
            value={values.email}
            onChange={(value) => setField("email", value)}
            error={errors.email}
            isDisabled={isPending}
          />
          <FormField
            label="Password"
            type="password"
            size="lg"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={values.password}
            onChange={(value) => setField("password", value)}
            error={errors.password}
            isDisabled={isPending}
          />

          <Button
            type="submit"
            label="Sign in"
            variant="primary"
            size="lg"
            isLoading={isPending}
          />

          <VStack hAlign="center">
            <Link as={NextLink} href={PATHS.FORGOT_PASSWORD} type="supporting">
              Forgot your password?
            </Link>
          </VStack>
        </VStack>
      </form>
    </Card>
  );
}
