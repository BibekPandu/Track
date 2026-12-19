"use client";

import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading, Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { FormField } from "@/components/shared";
import { useChangePassword } from "../hooks/useChangePassword";

export function ChangePasswordForm({ showHeader = true }: { showHeader?: boolean }) {
  const { values, errors, setField, onSubmit, isPending } = useChangePassword();

  return (
    <form onSubmit={onSubmit} noValidate>
      <VStack gap={4}>
        {showHeader ? (
          <VStack gap={1}>
            <Heading level={3} accessibilityLevel={2}>
              Change password
            </Heading>
            <Text size="sm" color="secondary">
              You will be signed out on all devices and asked to sign in again.
            </Text>
          </VStack>
        ) : (
          <Text type="supporting" color="secondary">
            Updating your password signs out active sessions on all devices.
          </Text>
        )}

        <FormField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={(value) => setField("currentPassword", value)}
          error={errors.currentPassword}
          isDisabled={isPending}
        />
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          description="At least 8 characters, with a letter and a number."
          value={values.newPassword}
          onChange={(value) => setField("newPassword", value)}
          error={errors.newPassword}
          isDisabled={isPending}
        />
        <FormField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={values.confirmation}
          onChange={(value) => setField("confirmation", value)}
          error={errors.confirmation}
          isDisabled={isPending}
        />

        <HStack>
          <Button
            type="submit"
            label="Change password"
            variant="primary"
            isLoading={isPending}
          />
        </HStack>
      </VStack>
    </form>
  );
}
