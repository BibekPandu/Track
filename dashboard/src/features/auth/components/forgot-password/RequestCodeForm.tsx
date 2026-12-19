"use client";

import { Button } from "@astryxdesign/core/Button";
import { VStack } from "@astryxdesign/core/VStack";
import { IconFormField } from "@/components/shared";
import { useRequestResetCode } from "../../hooks/useRequestResetCode";

export function RequestCodeForm() {
  const { values, errors, setField, onSubmit, isPending } = useRequestResetCode();

  return (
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
        <Button
          type="submit"
          label="Send code"
          variant="primary"
          size="lg"
          isLoading={isPending}
          className="mt-1 min-h-12 rounded-xl font-semibold tracking-[-0.01em] transition-[background-color,transform] duration-150 active:scale-[0.99]"
        />
      </VStack>
    </form>
  );
}
