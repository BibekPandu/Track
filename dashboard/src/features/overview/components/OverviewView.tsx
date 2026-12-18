"use client";

import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ErrorState, PageTitle } from "@/components/shared";
import { useAuthStore } from "@/lib/auth-store";
import { useOverview } from "../hooks/useOverview";
import type { Overview } from "../types";

const TILES: { key: keyof Overview; label: string }[] = [
  { key: "staff", label: "Admins and staff" },
  { key: "customers", label: "Customers" },
  { key: "activeSessions", label: "Active sessions" },
];

export function OverviewView() {
  const user = useAuthStore((state) => state.user);
  const { overview, isError, errorMessage, refetch } = useOverview();

  return (
    <VStack gap={6}>
      <PageTitle title="Overview" description={`Welcome back, ${user?.name ?? ""}.`} />

      {isError && !overview ? (
        <ErrorState message={errorMessage} onRetry={refetch} />
      ) : (
        <Grid columns={{ minWidth: 220, max: 3 }} gap={4}>
          {TILES.map((tile) => (
            <Card key={tile.key} padding={5}>
              <VStack gap={2}>
                <Text type="label" color="secondary">
                  {tile.label}
                </Text>
                <Text type="display-3" hasTabularNumbers>
                  {overview ? overview[tile.key] : "–"}
                </Text>
              </VStack>
            </Card>
          ))}
        </Grid>
      )}
    </VStack>
  );
}
