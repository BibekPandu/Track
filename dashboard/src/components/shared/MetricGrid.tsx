import { Grid } from "@astryxdesign/core/Grid";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export interface MetricTileProps {
  label: string;
  value?: ReactNode;
  children?: ReactNode;
}

/** Compact muted metric tile used inside inspectors and regional summary cards. */
export function MetricTile({ label, value, children }: MetricTileProps) {
  return (
    <Section variant="muted" padding={3}>
      <VStack gap={0.5}>
        <Text type="supporting" color="secondary">
          {label}
        </Text>
        {children ?? (
          <Text type="label" weight="semibold" hasTabularNumbers>
            {value}
          </Text>
        )}
      </VStack>
    </Section>
  );
}

export function MetricGrid({
  columns = 2,
  minWidth,
  children,
}: {
  columns?: 2 | 3 | 4;
  minWidth?: number;
  children: ReactNode;
}) {
  return (
    <Grid columns={minWidth ? { minWidth, max: columns } : columns} gap={3}>
      {children}
    </Grid>
  );
}
