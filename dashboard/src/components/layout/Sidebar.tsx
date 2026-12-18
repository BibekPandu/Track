"use client";

import { SideNav, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { isNavActive, visibleNavItems } from "@/constants/navigation";
import { useAuthStore } from "@/lib/auth-store";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const items = visibleNavItems(user);

  return (
    <SideNav>
      <SideNavSection title="Main" isHeaderHidden>
        {items.map((item) => (
          <SideNavItem
            key={item.href}
            as={NextLink}
            href={item.href}
            label={item.label}
            isSelected={isNavActive(item.href, pathname)}
          />
        ))}
      </SideNavSection>
    </SideNav>
  );
}
