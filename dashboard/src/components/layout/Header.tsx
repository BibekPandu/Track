"use client";

import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TopNav, TopNavHeading, TopNavItem } from "@astryxdesign/core/TopNav";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { isNavActive } from "@/constants/navigation";
import { PATHS } from "@/constants/paths";
import { useDashboardSearch } from "@/providers";
import { ThemeModeToggle } from "./ThemeModeToggle";
import { UserMenu } from "./UserMenu";

const HEADER_QUICK_LINKS = [
  { href: PATHS.HOME, label: "Overview", icon: "track:overview" },
  { href: PATHS.LIVE_MAP, label: "Live map", icon: "track:live-map" },
  { href: PATHS.REVIEW_QUEUE, label: "Review queue", icon: "track:review-queue" },
] as const;

const SEARCHABLE_PATHS = new Set<string>([
  PATHS.HOME,
  PATHS.LIVE_MAP,
  PATHS.TRAIL_PATHS,
  PATHS.RECORDINGS,
  PATHS.REVIEW_QUEUE,
  PATHS.CONTRIBUTORS,
]);

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { query, setQuery } = useDashboardSearch();

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!SEARCHABLE_PATHS.has(pathname)) {
      router.push(PATHS.RECORDINGS);
    }
  };

  return (
    <TopNav
      label="Main navigation"
      heading={
        <TopNavHeading
          logo={<NavIcon icon={<Icon icon="track:brand" />} />}
          heading="Pathline"
          headingHref={PATHS.HOME}
          as={NextLink}
        />
      }
      startContent={
        <HStack gap={1} vAlign="center">
          {HEADER_QUICK_LINKS.map((item) => (
            <TopNavItem
              key={item.href}
              as={NextLink}
              href={item.href}
              label={item.label}
              icon={<Icon icon={item.icon} />}
              isSelected={isNavActive(item.href, pathname)}
            />
          ))}
        </HStack>
      }
      centerContent={
        <form onSubmit={handleSearchSubmit}>
          <TextInput
            type="search"
            label="Search path or recording ID"
            isLabelHidden
            placeholder="Search path or recording ID"
            startIcon="search"
            hasClear
            size="sm"
            width={280}
            value={query}
            onChange={setQuery}
          />
        </form>
      }
      endContent={
        <HStack gap={2} vAlign="center">
          <ThemeModeToggle />
          <IconButton
            as={NextLink}
            href={PATHS.REVIEW_QUEUE}
            label="Review queue"
            icon={<Icon icon="track:review-queue" />}
            variant="ghost"
            size="sm"
          />
          <IconButton
            as={NextLink}
            href={PATHS.SETTINGS}
            label="Settings"
            icon={<Icon icon="track:settings" />}
            variant="ghost"
            size="sm"
          />
          <Button
            as={NextLink}
            href={PATHS.EXPORTS}
            label="Export paths"
            variant="primary"
            size="sm"
          />
          <UserMenu />
        </HStack>
      }
    />
  );
}
