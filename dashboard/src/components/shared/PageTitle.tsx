import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export interface PageTitleProps {
  title: string;
  subtitle?: ReactNode;
  /** Alias for `subtitle` kept for compatibility with existing views. */
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
}

export function PageTitle({
  title,
  subtitle,
  description,
  badge,
  actions,
}: PageTitleProps) {
  const resolvedSubtitle = subtitle ?? description;

  return (
    <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
      <VStack gap={1}>
        <HStack gap={2} vAlign="center" wrap="wrap">
          <Heading level={1}>{title}</Heading>
          {badge}
        </HStack>
        {resolvedSubtitle ? (
          <Text type="body" color="secondary">
            {resolvedSubtitle}
          </Text>
        ) : null}
      </VStack>
      {actions ? (
        <HStack gap={2} vAlign="center" wrap="wrap">
          {actions}
        </HStack>
      ) : null}
    </HStack>
  );
}
