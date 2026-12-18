"use client";

import { TopNav, TopNavHeading } from "@astryxdesign/core/TopNav";
import NextLink from "next/link";
import { PATHS } from "@/constants/paths";
import { UserMenu } from "./UserMenu";

export function Header() {
  return (
    <TopNav
      label="Main navigation"
      heading={<TopNavHeading heading="Track" headingHref={PATHS.HOME} as={NextLink} />}
      endContent={<UserMenu />}
    />
  );
}
