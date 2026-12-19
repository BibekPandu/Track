"use client";

import { Button } from "@astryxdesign/core/Button";
import { Link } from "@astryxdesign/core/Link";
import { VStack } from "@astryxdesign/core/VStack";
import { IconFormField } from "@/components/shared";
import { useVerifyResetCode } from "../../hooks/useVerifyResetCode";

export function VerifyCodeForm() {
  const { values, errors, setField, onSubmit, requestNewCode, isPending } = useVerifyResetCode();

  return (
    <form onSubmit={onSubmit} noValidate>
      <VStack gap={5} hAlign="stretch">
        <IconFormField
          label="6-digit code"
          startIcon="track:key"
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
          className="mt-1 min-h-12 rounded-xl font-semibold tracking-[-0.01em] transition-[background-color,transform] duration-150 active:scale-[0.99]"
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
