"use client";

import { VStack } from "@astryxdesign/core/VStack";
import { PageTitle } from "@/components/shared";
import { ChangePasswordForm } from "@/features/auth";
import { useAuthStore } from "@/lib/auth-store";

export function AccountView() {
  const user = useAuthStore((state) => state.user);
  const identity = [user?.name, user?.email].filter(Boolean).join(" · ");

  return (
    <VStack gap={6} maxWidth={480}>
      <PageTitle title="Account" description={identity || undefined} />
      <ChangePasswordForm />
    </VStack>
  );
}
