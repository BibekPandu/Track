import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export interface SectionCardProps {
  title: string;
  subtitle?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  fillHeight?: boolean;
  padding?: 4 | 5 | 6;
  children: ReactNode;
}

/** Standard surface card with uniform header alignment, optional footer, and grid height stretching. */
export function SectionCard({
  title,
  subtitle,
  badge,
  actions,
  footer,
  fillHeight = false,
  padding = 5,
  children,
}: SectionCardProps) {
  return (
    <Card padding={padding} height={fillHeight ? "100%" : undefined}>
      <VStack gap={4} height={fillHeight ? "100%" : undefined} vAlign={fillHeight ? "between" : "start"}>
        <VStack gap={4} width="100%">
          <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
            <VStack gap={0.5}>
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Heading level={2}>{title}</Heading>
                {badge}
              </HStack>
              {subtitle ? (
                <Text type="supporting" color="secondary">
                  {subtitle}
                </Text>
              ) : null}
            </VStack>
            {actions ? (
              <HStack gap={2} vAlign="center" wrap="wrap">
                {actions}
              </HStack>
            ) : null}
          </HStack>
          {children}
        </VStack>

        {footer ? (
          <VStack gap={3} width="100%">
            <Divider />
            {footer}
          </VStack>
        ) : null}
      </VStack>
    </Card>
  );
}
