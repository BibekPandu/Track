"use client";

import { Button } from "@astryxdesign/core/Button";
import { VStack } from "@astryxdesign/core/VStack";
import { FormField } from "@/components/shared";
import { useResetPassword } from "../../hooks/useResetPassword";

export function ResetPasswordForm() {
  const { values, errors, setField, onSubmit, isPending } = useResetPassword();

  return (
    <form onSubmit={onSubmit} noValidate>
      <VStack gap={4} hAlign="stretch">
        <FormField
          label="New password"
          type="password"
          size="lg"
          autoComplete="new-password"
          value={values.password}
          onChange={(value) => setField("password", value)}
          error={errors.password}
          isDisabled={isPending}
        />
        <FormField
          label="Confirm new password"
          type="password"
          size="lg"
          autoComplete="new-password"
          value={values.confirmation}
          onChange={(value) => setField("confirmation", value)}
          error={errors.confirmation}
          isDisabled={isPending}
        />
        <Button
          type="submit"
          label="Update password"
          variant="primary"
          size="lg"
          isLoading={isPending}
        />
      </VStack>
    </form>
  );
}
