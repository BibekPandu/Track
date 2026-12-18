"use client";

import { Avatar } from "@astryxdesign/core/Avatar";
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
} from "@astryxdesign/core/DropdownMenu";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useRouter } from "next/navigation";
import { PATHS } from "@/constants/paths";
import { useLogout } from "@/features/auth";
import { useAuthStore } from "@/lib/auth-store";

export function UserMenu() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { logout, isLoggingOut } = useLogout();
  const label = user?.name || user?.email || "Account";

  return (
    <DropdownMenu
      placement="below"
      alignment="end"
      hasChevron
      button={{
        label,
        variant: "ghost",
        size: "sm",
        icon: <Avatar name={user?.name} size="xsm" tooltip={false} />,
      }}
      header={
        <VStack gap={0.5} paddingInline={3} paddingBlock={2}>
          <Text weight="medium" type="body">
            {user?.name ?? "Signed in"}
          </Text>
          {user?.email ? (
            <Text type="supporting" color="secondary">
              {user.email}
            </Text>
          ) : null}
        </VStack>
      }
    >
      <DropdownMenuItem label="Account" onClick={() => router.push(PATHS.ACCOUNT)} />
      <DropdownMenuDivider />
      <DropdownMenuItem
        label={isLoggingOut ? "Signing out…" : "Sign out"}
        variant="destructive"
        isDisabled={isLoggingOut}
        onClick={logout}
      />
    </DropdownMenu>
  );
}
