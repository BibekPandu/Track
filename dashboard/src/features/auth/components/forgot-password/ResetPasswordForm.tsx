"use client";

import { Button } from "@astryxdesign/core/Button";
import { VStack } from "@astryxdesign/core/VStack";
import { IconFormField } from "@/components/shared";
import { useResetPassword } from "../../hooks/useResetPassword";

export function ResetPasswordForm() {
  const { values, errors, setField, onSubmit, isPending } = useResetPassword();

  return (
    <form onSubmit={onSubmit} noValidate>
      <VStack gap={5} hAlign="stretch">
        <IconFormField
          label="New password"
          type="password"
          startIcon="track:lock"
          autoComplete="new-password"
          placeholder="Enter new password"
          value={values.password}
          onChange={(value) => setField("password", value)}
          error={errors.password}
          isDisabled={isPending}
        />
        <IconFormField
          label="Confirm new password"
          type="password"
          startIcon="track:lock"
          autoComplete="new-password"
          placeholder="Re-enter new password"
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
          className="mt-1 min-h-12 rounded-xl font-semibold tracking-[-0.01em] transition-[background-color,transform] duration-150 active:scale-[0.99]"
        />
      </VStack>
    </form>
  );
}
