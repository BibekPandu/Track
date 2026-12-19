import { Badge, type BadgeVariant } from "@astryxdesign/core/Badge";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon, type NamespacedIconName } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";
import { BentoCard } from "./BentoCard";

export interface QuickKpiCardProps {
  label: string;
  value: string | number;
  icon: NamespacedIconName;
  badgeLabel?: string;
  badgeVariant?: BadgeVariant;
  trailing?: ReactNode;
}

/**
 * Compact elevated white KPI bento card with a pale-mint icon pill,
 * tabular bold metric, optional sparkline/visual slot, and status badge.
 */
export function QuickKpiCard({
  label,
  value,
  icon,
  badgeLabel,
  badgeVariant = "neutral",
  trailing,
}: QuickKpiCardProps) {
  return (
    <BentoCard padding={4} fillHeight>
      <VStack gap={3} height="100%" vAlign="between">
        <HStack gap={2} hAlign="between" vAlign="center">
          <Text
            type="supporting"
            weight="medium"
            maxLines={1}
            className="text-[#235347]"
          >
            {label}
          </Text>
          <VStack
            hAlign="center"
            vAlign="center"
            className="h-8 w-8 shrink-0 rounded-xl bg-[#DAF1DE]"
          >
            <Icon icon={icon} size="xsm" className="text-[#235347]" />
          </VStack>
        </HStack>

        <HStack gap={2} hAlign="between" vAlign="end">
          <Text
            type="display-3"
            weight="bold"
            hasTabularNumbers
            className="leading-[1.08] tracking-[-0.02em] text-[#051F20]"
          >
            {value}
          </Text>
          {trailing}
        </HStack>

        {badgeLabel ? (
          <HStack>
            <Badge label={badgeLabel} variant={badgeVariant} />
          </HStack>
        ) : null}
      </VStack>
    </BentoCard>
  );
}
