"use client";

import { Button } from "@astryxdesign/core/Button";
import { Link } from "@astryxdesign/core/Link";
import { VStack } from "@astryxdesign/core/VStack";
import { FormField } from "@/components/shared";
import { useVerifyResetCode } from "../../hooks/useVerifyResetCode";

export function VerifyCodeForm() {
  const { values, errors, setField, onSubmit, requestNewCode, isPending } = useVerifyResetCode();

  return (
    <form onSubmit={onSubmit} noValidate>
      <VStack gap={4} hAlign="stretch">
        <FormField
          label="6-digit code"
          size="lg"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          value={values.code}
          onChange={(value) => setField("code", value.replace(/\D/g, "").slice(0, 6))}
          error={errors.code}
          isDisabled={isPending}
        />
        <Button
          type="submit"
          label="Verify code"
          variant="primary"
          size="lg"
          isLoading={isPending}
        />
        <VStack hAlign="center">
          <Link type="supporting" onClick={requestNewCode}>
            Request a new code
          </Link>
        </VStack>
      </VStack>
    </form>
  );
}
