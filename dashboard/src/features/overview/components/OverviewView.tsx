"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import { PageContainer, SectionCard } from "@/components/shared";
import { PATHS } from "@/constants/paths";
import {
  filterMapSegments,
  filterPathlineTracks,
  getKpisForTimeframe,
  getQualityBadgeVariant,
  NetworkMapCanvas,
  OPTION1_MAP_SEGMENTS,
  OPTION1_PATHLINE_TRACKS,
  OPTION1_REGION_COVERAGE,
  OPTION1_REVIEW_QUEUE,
  OPTION1_WEEKLY_BARS,
  PATH_LAYER_OPTIONS,
  PathlineTrackList,
  type PathLayerFilter,
  REGION_OPTIONS,
  SparklineCanvas,
  TIMEFRAME_OPTIONS,
  type TimeframeId,
  type TrailRegionId,
  WeeklyBarsCanvas,
} from "@/features/trail-data";
import { useAuthStore } from "@/lib/auth-store";
import { useDashboardSearch } from "@/providers";
import type { TrackIconName } from "@/themes/track/icons";

const KPI_ICON_MAP: Record<string, TrackIconName> = {
  "path-length": "track:paths",
  "recordings-uploaded": "track:recordings",
  "awaiting-review": "track:review-queue",
  "active-walkers": "track:contributors",
};

export function OverviewView() {
  const user = useAuthStore((state) => state.user);
  const { query: searchQuery, clearQuery } = useDashboardSearch();

  const [region, setRegion] = useState<TrailRegionId>("all");
  const [timeframe, setTimeframe] = useState<TimeframeId>("30d");
  const [layer, setLayer] = useState<PathLayerFilter>("all");
  const [selectedTrackId, setSelectedTrackId] = useState<string>("REC-4821");

  const kpis = useMemo(() => getKpisForTimeframe(timeframe), [timeframe]);

  const filteredMapSegments = useMemo(
    () =>
      filterMapSegments(OPTION1_MAP_SEGMENTS, {
        query: searchQuery,
        region,
        layer,
      }),
    [searchQuery, region, layer],
  );

  const filteredReviewQueue = useMemo(
    () =>
      filterPathlineTracks(OPTION1_REVIEW_QUEUE, {
        query: searchQuery,
        region,
        layer,
      }),
    [searchQuery, region, layer],
  );

  const filteredPathlineTracks = useMemo(
    () =>
      filterPathlineTracks(OPTION1_PATHLINE_TRACKS, {
        query: searchQuery,
        region,
        layer,
      }),
    [searchQuery, region, layer],
  );

  const effectiveSelectedId = useMemo(() => {
    if (filteredMapSegments.some((seg) => seg.id === selectedTrackId)) {
      return selectedTrackId;
    }
    return filteredMapSegments[0]?.id ?? selectedTrackId;
  }, [filteredMapSegments, selectedTrackId]);

  const activeRegionLabel =
    REGION_OPTIONS.find((opt) => opt.value === region)?.label ?? "All regions";
  const activeTimeframeLabel =
    TIMEFRAME_OPTIONS.find((opt) => opt.value === timeframe)?.label ?? "Last 30 days";
  const firstName = user?.name?.trim().split(/\s+/)[0];

  const handleRegionChange = (value: string | null) => {
    if (
      value === "all" ||
      value === "annapurna" ||
      value === "kathmandu-gallies" ||
      value === "langtang" ||
      value === "everest"
    ) {
      setRegion(value);
    }
  };

  const handleTimeframeChange = (value: string | null) => {
    if (value === "30d" || value === "7d" || value === "90d") {
      setTimeframe(value);
    }
  };

  const handleLayerChange = (value: string) => {
    if (value === "all" || value === "trails" || value === "gallies") {
      setLayer(value);
    }
  };

  const handleResetFilters = () => {
    clearQuery();
    setRegion("all");
    setLayer("all");
    setSelectedTrackId("REC-4821");
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || region !== "all" || layer !== "all";

  return (
    <PageContainer>
      <HStack gap={5} hAlign="between" vAlign="center" wrap="wrap" width="100%">
        <VStack gap={3} className="min-w-72 flex-[1_1_320px]">
          <VStack gap={1}>
            <Heading level={1}>{firstName ? `Hi, ${firstName}` : "Overview"}</Heading>
            <Text type="body" color="secondary">
              Path network across {activeRegionLabel.toLowerCase()}, {activeTimeframeLabel.toLowerCase()}
            </Text>
          </VStack>

          <HStack gap={2} wrap="wrap" vAlign="center">
            <Selector
              label="Filter by region"
              isLabelHidden
              options={[...REGION_OPTIONS]}
              value={region}
              onChange={handleRegionChange}
              width={205}
            />
            <Selector
              label="Select timeframe"
              isLabelHidden
              options={[...TIMEFRAME_OPTIONS]}
              value={timeframe}
              onChange={handleTimeframeChange}
              width={150}
            />
            {hasActiveFilters ? (
              <Button
                label="Reset filters"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
              />
            ) : null}
          </HStack>
        </VStack>

        <VStack className="min-w-72 flex-[1.5_1_640px]">
          <Grid columns={{ minWidth: 165, max: 4 }} gap={3}>
            {kpis.map((kpi) => (
              <Card key={kpi.id} padding={4} height="100%">
                <VStack gap={2} height="100%" vAlign="between">
                  <HStack gap={2} hAlign="between" vAlign="center">
                    <Text type="supporting" color="secondary" weight="medium" maxLines={1}>
                      {kpi.label}
                    </Text>
                    <Icon
                      icon={KPI_ICON_MAP[kpi.id] ?? "track:overview"}
                      size="sm"
                      color="accent"
                    />
                  </HStack>

                  <HStack gap={2} hAlign="between" vAlign="end">
                    <Text type="display-3" weight="bold" hasTabularNumbers>
                      {kpi.value}
                    </Text>
                    <SparklineCanvas
                      values={kpi.sparkline}
                      tone={kpi.tone}
                      ariaLabel={`${kpi.label} trend`}
                    />
                  </HStack>

                  <HStack>
                    <Badge label={kpi.deltaLabel} variant={kpi.tone} />
                  </HStack>
                </VStack>
              </Card>
            ))}
          </Grid>
        </VStack>
      </HStack>

      <HStack gap={4} vAlign="stretch" wrap="wrap" width="100%">
        <VStack className="min-w-64 flex-[1_1_270px]">
          <SectionCard
            title="Review queue"
            fillHeight
            actions={
              <Link
                as={NextLink}
                href={PATHS.REVIEW_QUEUE}
                type="label"
                weight="semibold"
              >
                View all 47
              </Link>
            }
          >
            {filteredReviewQueue.length === 0 ? (
              <EmptyState
                isCompact
                title="No queue items match"
                description="No pending recordings match the active filters."
                actions={
                  <Button
                    label="Reset filters"
                    variant="secondary"
                    size="sm"
                    onClick={handleResetFilters}
                  />
                }
              />
            ) : (
              <List density="balanced" hasDividers edge="outset">
                {filteredReviewQueue.map((item) => (
                  <ListItem
                    key={item.id}
                    itemKey={item.id}
                    label={item.id}
                    description={`${item.title} · ${item.distanceLabel} · ${item.durationLabel}`}
                    startContent={
                      <Icon
                        icon={
                          item.category === "trail"
                            ? "track:paths"
                            : "track:recordings"
                        }
                        color="accent"
                      />
                    }
                    endContent={
                      <Badge
                        label={item.quality}
                        variant={getQualityBadgeVariant(item.quality)}
                      />
                    }
                    isSelected={effectiveSelectedId === item.id}
                    onClick={() => setSelectedTrackId(item.id)}
                  />
                ))}
              </List>
            )}
          </SectionCard>
        </VStack>

        <VStack className="min-w-80 flex-[1.7_1_420px]">
          <SectionCard
            title="Network map"
            fillHeight
            actions={
              <SegmentedControl
                value={layer}
                onChange={handleLayerChange}
                label="Filter network map layers"
                size="sm"
              >
                {PATH_LAYER_OPTIONS.map((opt) => (
                  <SegmentedControlItem
                    key={opt.value}
                    value={opt.value}
                    label={opt.label}
                  />
                ))}
              </SegmentedControl>
            }
          >
            <NetworkMapCanvas
              segments={filteredMapSegments}
              selectedId={effectiveSelectedId}
              onSelectSegment={setSelectedTrackId}
            />
          </SectionCard>
        </VStack>

        <VStack className="min-w-60 flex-[1_1_260px]">
          <SectionCard
            title="Coverage by region"
            fillHeight
            actions={
              <Link
                as={NextLink}
                href={PATHS.REGIONS}
                type="label"
                weight="semibold"
              >
                All regions
              </Link>
            }
          >
            <VStack gap={4}>
              {OPTION1_REGION_COVERAGE.map((reg) => (
                <ProgressBar
                  key={reg.id}
                  label={reg.name}
                  value={reg.coveragePct}
                  max={100}
                  hasValueLabel
                  formatValueLabel={(val) => `${val}% · ${reg.mappedKm} km`}
                  variant={region === reg.id ? "success" : "accent"}
                />
              ))}
            </VStack>
          </SectionCard>
        </VStack>
      </HStack>

      <HStack gap={4} vAlign="stretch" wrap="wrap" width="100%">
        <VStack className="min-w-80 flex-[1.6_1_520px]">
          <PathlineTrackList
            tracks={filteredPathlineTracks}
            fillHeight
            selectedTrackId={effectiveSelectedId}
            onSelectTrack={setSelectedTrackId}
            onResetFilters={handleResetFilters}
          />
        </VStack>

        <VStack className="min-w-52 flex-[0.65_1_210px]">
          <Card variant="purple" padding={5} height="100%">
            <VStack gap={4} height="100%" vAlign="between" hAlign="center">
              <VStack gap={2} hAlign="center">
                <Icon icon="track:review-queue" size="lg" color="accent" />
                <Heading level={2} className="text-center">
                  47 pending review
                </Heading>
                <Text type="supporting" color="secondary" className="text-center">
                  12 traces older than 3 days across trails and gallies
                </Text>
              </VStack>

              <Button
                as={NextLink}
                href={PATHS.REVIEW_QUEUE}
                label="Open queue"
                variant="primary"
              />
            </VStack>
          </Card>
        </VStack>

        <VStack className="min-w-72 flex-[1_1_320px]">
          <SectionCard
            title="Kilometres mapped per week"
            subtitle="Approved paths only"
            fillHeight
            footer={
              <HStack hAlign="between" vAlign="center" gap={2}>
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  Dec 14 peak · 131 km
                </Text>
                <Link
                  as={NextLink}
                  href={PATHS.EXPORTS}
                  type="label"
                  weight="semibold"
                >
                  Export data
                </Link>
              </HStack>
            }
          >
            <WeeklyBarsCanvas bars={OPTION1_WEEKLY_BARS} />
          </SectionCard>
        </VStack>
      </HStack>
    </PageContainer>
  );
}
