"use client";

import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import {
  MetricGrid,
  MetricTile,
  PageContainer,
  PageTitle,
  SectionCard,
  SplitLayout,
} from "@/components/shared";
import { ChangePasswordForm, useLogout } from "@/features/auth";
import { useAuthStore } from "@/lib/auth-store";

export function AccountView() {
  const user = useAuthStore((state) => state.user);
  const { logout, isLoggingOut } = useLogout();
  const identity = [user?.name, user?.email].filter(Boolean).join(" · ");

  return (
    <PageContainer>
      <PageTitle
        title="Account"
        subtitle={identity || "Manage your Track · Pathline account and credentials"}
        badge={user?.role ? <Badge label={user.role} variant="info" /> : undefined}
      />

      <SplitLayout
        ratio="1:1"
        primary={
          <SectionCard
            title="Workspace profile"
            subtitle="Active dashboard session and role details"
            fillHeight
            footer={
              <HStack hAlign="end">
                <Button
                  label={isLoggingOut ? "Signing out…" : "Sign out"}
                  variant="secondary"
                  size="sm"
                  isDisabled={isLoggingOut}
                  onClick={logout}
                />
              </HStack>
            }
          >
            <VStack gap={4}>
              <HStack gap={3} vAlign="center">
                <Avatar name={user?.name ?? "Map team"} size="lg" tooltip={false} />
                <VStack gap={0.5}>
                  <Text weight="semibold" type="large">
                    {user?.name ?? "Signed-in reviewer"}
                  </Text>
                  <Text type="supporting" color="secondary">
                    {user?.email ?? "Active workspace session"}
                  </Text>
                </VStack>
              </HStack>

              <MetricGrid columns={2}>
                <MetricTile label="Role" value={user?.role ?? "Staff"} />
                <MetricTile
                  label="Permissions"
                  value={user?.permissions?.length ? `${user.permissions.length} assigned` : "Full access"}
                />
              </MetricGrid>
            </VStack>
          </SectionCard>
        }
        secondary={
          <SectionCard
            title="Security & password"
            subtitle="Password rotation across devices"
            fillHeight
          >
            <ChangePasswordForm showHeader={false} />
          </SectionCard>
        }
      />
    </PageContainer>
  );
}
