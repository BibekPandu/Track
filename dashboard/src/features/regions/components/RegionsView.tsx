"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import {
  FilterToolbar,
  MetricGrid,
  MetricTile,
  PageContainer,
  PageTitle,
  SectionCard,
} from "@/components/shared";
import { PATHS } from "@/constants/paths";
import {
  matchesLayerFilter,
  OPTION1_REGION_COVERAGE,
  PATH_LAYER_OPTIONS,
  type PathLayerFilter,
} from "@/features/trail-data";

export function RegionsView() {
  const [layer, setLayer] = useState<PathLayerFilter>("all");

  const visibleRegions = useMemo(
    () =>
      OPTION1_REGION_COVERAGE.filter((region) =>
        matchesLayerFilter(region.primaryCategory, layer),
      ),
    [layer],
  );

  const totals = useMemo(() => {
    const mappedKm = visibleRegions.reduce((sum, r) => sum + r.mappedKm, 0);
    const targetKm = visibleRegions.reduce((sum, r) => sum + r.targetKm, 0);
    const pendingReviews = visibleRegions.reduce((sum, r) => sum + r.pendingReviews, 0);
    return { mappedKm, targetKm, pendingReviews };
  }, [visibleRegions]);

  const handleLayerChange = (value: string) => {
    if (value === "all" || value === "trails" || value === "gallies") {
      setLayer(value);
    }
  };

  return (
    <PageContainer>
      <PageTitle
        title="Regions"
        subtitle="Regional pathline coverage across target corridors"
        badge={<Badge label={`${totals.mappedKm} / ${totals.targetKm} km`} variant="info" />}
        actions={
          <Button
            label="Open live map"
            variant="secondary"
            as={NextLink}
            href={PATHS.LIVE_MAP}
          />
        }
      />

      <FilterToolbar
        filters={
          <SegmentedControl
            value={layer}
            onChange={handleLayerChange}
            label="Filter regions by primary path type"
            size="sm"
          >
            {PATH_LAYER_OPTIONS.map((opt) => (
              <SegmentedControlItem key={opt.value} value={opt.value} label={opt.label} />
            ))}
          </SegmentedControl>
        }
        actions={
          <Text type="label" color="secondary">
            {visibleRegions.length} active survey regions · {totals.pendingReviews} traces awaiting review
          </Text>
        }
      />

      <Grid columns={{ minWidth: 340, max: 2 }} gap={4}>
        {visibleRegions.map((region) => (
          <SectionCard
            key={region.id}
            title={region.name}
            subtitle={`Primary focus: ${
              region.primaryCategory === "trail"
                ? "Mountain trails"
                : "Urban gallies & alleys"
            }`}
            badge={
              <Badge
                label={`${region.pendingReviews} pending`}
                variant={region.pendingReviews >= 12 ? "warning" : "neutral"}
              />
            }
            fillHeight
            footer={
              <HStack gap={2} hAlign="end" wrap="wrap">
                <Button
                  label="Inspect paths"
                  variant="secondary"
                  size="sm"
                  as={NextLink}
                  href={PATHS.TRAIL_PATHS}
                />
                <Button
                  label="Review queue"
                  variant="ghost"
                  size="sm"
                  as={NextLink}
                  href={PATHS.REVIEW_QUEUE}
                />
              </HStack>
            }
          >
            <ProgressBar
              label="Corridor coverage"
              value={region.coveragePct}
              max={100}
              hasValueLabel
              formatValueLabel={(val) => `${val}% mapped`}
              variant={region.coveragePct >= 50 ? "success" : "accent"}
            />

            <MetricGrid columns={3}>
              <MetricTile label="Mapped" value={`${region.mappedKm} km`} />
              <MetricTile label="Target" value={`${region.targetKm} km`} />
              <MetricTile label="Walkers" value={region.activeWalkers} />
            </MetricGrid>
          </SectionCard>
        ))}
      </Grid>
    </PageContainer>
  );
}
