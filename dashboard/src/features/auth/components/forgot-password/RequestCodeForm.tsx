"use client";

import { Button } from "@astryxdesign/core/Button";
import { VStack } from "@astryxdesign/core/VStack";
import { FormField } from "@/components/shared";
import { useRequestResetCode } from "../../hooks/useRequestResetCode";

export function RequestCodeForm() {
  const { values, errors, setField, onSubmit, isPending } = useRequestResetCode();

  return (
    <form onSubmit={onSubmit} noValidate>
      <VStack gap={4} hAlign="stretch">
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
        <Button
          type="submit"
          label="Send code"
          variant="primary"
          size="lg"
          isLoading={isPending}
        />
      </VStack>
    </form>
  );
}
