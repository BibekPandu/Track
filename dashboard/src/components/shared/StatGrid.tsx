import { Badge, type BadgeVariant } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export interface StatItem {
  id: string;
  label: string;
  value: string | number;
  badge?: {
    label: string;
    variant?: BadgeVariant;
  };
  helper?: string;
  trailing?: ReactNode;
}

/** Single KPI card that stretches to match sibling cards in the same StatGrid row. */
export function StatCard({ item }: { item: StatItem }) {
  return (
    <Card padding={5} height="100%">
      <HStack hAlign="between" vAlign="end" gap={3} height="100%">
        <VStack gap={2} height="100%" vAlign="between">
          <VStack gap={1.5}>
            <Text type="label" color="secondary">
              {item.label}
            </Text>
            <Text type="display-2" weight="bold" hasTabularNumbers>
              {item.value}
            </Text>
          </VStack>
          {item.badge ? (
            <HStack>
              <Badge label={item.badge.label} variant={item.badge.variant ?? "neutral"} />
            </HStack>
          ) : item.helper ? (
            <Text type="supporting" color="secondary">
              {item.helper}
            </Text>
          ) : null}
        </VStack>
        {item.trailing}
      </HStack>
    </Card>
  );
}

/** Responsive 1-to-4 column KPI summary row with uniform breakpoint and card height. */
export function StatGrid({ items }: { items: readonly StatItem[] }) {
  return (
    <Grid columns={{ minWidth: 220, max: 4 }} gap={4}>
      {items.map((item) => (
        <StatCard key={item.id} item={item} />
      ))}
    </Grid>
  );
}
