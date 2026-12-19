import { Card } from "@astryxdesign/core/Card";
import { Heading, Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export interface AuthCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Reusable floating card surface for unauthenticated screens (login, password recovery).
 * Uses a single layered pine-tinted shadow elevation (no double border under shadow)
 * with generous internal spacing and balanced typography.
 */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Card
      elevation="none"
      width="100%"
      className="rounded-3xl border-0 bg-[#F2FAF4] p-8 shadow-[0_28px_64px_-18px_rgba(5,31,32,0.58),0_6px_18px_-4px_rgba(5,31,32,0.28)] sm:p-10"
    >
      <VStack gap={6} hAlign="stretch" width="100%">
        <VStack gap={2} hAlign="center" width="100%">
          <Heading
            level={2}
            accessibilityLevel={1}
            className="text-center text-[1.625rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#051F20] text-balance"
          >
            {title}
          </Heading>
          {description && (
            <Text
              size="sm"
              className="max-w-[34ch] text-center leading-[1.5] text-[#235347] text-pretty"
            >
              {description}
            </Text>
          )}
        </VStack>

        {children}

        {footer && (
          <VStack gap={2} hAlign="center" width="100%" className="pt-1">
            {footer}
          </VStack>
        )}
      </VStack>
    </Card>
  );
}
