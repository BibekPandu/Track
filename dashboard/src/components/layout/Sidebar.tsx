"use client";

import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { SideNav, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { isNavActive, visibleNavItems } from "@/constants/navigation";
import { useAuthStore } from "@/lib/auth-store";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const items = visibleNavItems(user);
  const workspaceItems = items.filter((item) => item.section === "workspace");
  const accountItems = items.filter((item) => item.section === "account");

  return (
    <SideNav
      footer={
        <HStack gap={2} vAlign="center" paddingInline={2} paddingBlock={1}>
          <Avatar name={user?.name ?? "Map team"} size="xsm" tooltip={false} />
          <VStack gap={0}>
            <Text type="supporting" weight="medium" maxLines={1}>
              {user?.name ?? "Map team"}
            </Text>
            <Text type="supporting" color="secondary" maxLines={1}>
              {user?.role ?? "Path reviewer"}
            </Text>
          </VStack>
        </HStack>
      }
    >
      <SideNavSection title="Workspace">
        {workspaceItems.map((item) => (
          <SideNavItem
            key={item.href}
            as={NextLink}
            href={item.href}
            label={item.label}
            icon={<Icon icon={item.icon} />}
            endContent={item.badge ? <Badge label={item.badge} variant="warning" /> : undefined}
            isSelected={isNavActive(item.href, pathname)}
          />
        ))}
      </SideNavSection>

      {accountItems.length > 0 ? (
        <SideNavSection title="Account" isHeaderHidden>
          {accountItems.map((item) => (
            <SideNavItem
              key={item.href}
              as={NextLink}
              href={item.href}
              label={item.label}
              icon={<Icon icon={item.icon} />}
              isSelected={isNavActive(item.href, pathname)}
            />
          ))}
        </SideNavSection>
      ) : null}
    </SideNav>
  );
}
