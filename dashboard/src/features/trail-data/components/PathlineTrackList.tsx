"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import { SectionCard } from "@/components/shared";
import { PATHS } from "@/constants/paths";
import {
  getQualityBadgeVariant,
  getQualityStatusVariant,
} from "../data/option1.data";
import type { PathlineTrackItem, TrackQuality } from "../types/trail-data.types";

export interface PathlineTrackListProps {
  tracks: readonly PathlineTrackItem[];
  title?: string;
  subtitle?: string;
  selectedTrackId?: string;
  onSelectTrack?: (trackId: string) => void;
  onResetFilters?: () => void;
  showQualityFilter?: boolean;
  fillHeight?: boolean;
  viewAllHref?: string;
  viewAllLabel?: string;
}

type QualityFilter = "all" | TrackQuality;

export function PathlineTrackList({
  tracks,
  title = "Pathline activity",
  subtitle = "Recent GPS recordings and waypoint confidence",
  selectedTrackId,
  onSelectTrack,
  onResetFilters,
  showQualityFilter = true,
  fillHeight = false,
  viewAllHref = PATHS.REVIEW_QUEUE,
  viewAllLabel = "View queue",
}: PathlineTrackListProps) {
  const [qualityFilter, setQualityFilter] = useState<QualityFilter>("all");

  const visibleTracks = useMemo(() => {
    if (qualityFilter === "all") return tracks;
    return tracks.filter((track) => track.quality === qualityFilter);
  }, [tracks, qualityFilter]);

  const handleQualityChange = (value: string) => {
    if (value === "all" || value === "High" || value === "Fair" || value === "Low") {
      setQualityFilter(value);
    }
  };

  return (
    <SectionCard
      title={title}
      subtitle={subtitle}
      fillHeight={fillHeight}
      actions={
        <HStack gap={3} vAlign="center" wrap="wrap">
          {showQualityFilter ? (
            <SegmentedControl
              value={qualityFilter}
              onChange={handleQualityChange}
              label="Filter pathline tracks by quality"
              size="sm"
            >
              <SegmentedControlItem value="all" label="All" />
              <SegmentedControlItem value="High" label="High" />
              <SegmentedControlItem value="Fair" label="Fair" />
              <SegmentedControlItem value="Low" label="Low" />
            </SegmentedControl>
          ) : null}

          <Link as={NextLink} href={viewAllHref} type="label" weight="semibold">
            {viewAllLabel}
          </Link>
        </HStack>
      }
    >
      {visibleTracks.length === 0 ? (
        <EmptyState
          isCompact
          title="No pathline tracks match"
          description="Try clearing the quality filter or widening your search and region filters."
          actions={
            qualityFilter !== "all" ? (
              <Button
                label="Show all qualities"
                variant="secondary"
                size="sm"
                onClick={() => setQualityFilter("all")}
              />
            ) : onResetFilters ? (
              <Button
                label="Reset filters"
                variant="secondary"
                size="sm"
                onClick={onResetFilters}
              />
            ) : undefined
          }
        />
      ) : (
        <VStack gap={3}>
          {visibleTracks.map((track) => {
            const isSelected = selectedTrackId === track.id;
            const statusVariant = getQualityStatusVariant(track.quality);
            const badgeVariant = getQualityBadgeVariant(track.quality);

            return (
              <Card
                key={track.id}
                padding={4}
                elevation={isSelected ? "med" : "low"}
                variant={isSelected ? "purple" : "default"}
              >
                <HStack gap={3} vAlign="center" wrap="wrap">
                  <HStack gap={3} vAlign="center" className="min-w-48 flex-[1.5_1_210px]">
                    <StatusDot variant={statusVariant} label={`${track.quality} quality`} />
                    <VStack gap={0.5}>
                      <Link
                        as={NextLink}
                        href={`${PATHS.REVIEW_QUEUE}?track=${track.id}`}
                        color="primary"
                        weight="semibold"
                      >
                        {track.id} · {track.title}
                      </Link>
                      <Text type="supporting" color="secondary">
                        {track.regionLabel} · {track.recordedAtLabel}
                      </Text>
                    </VStack>
                  </HStack>

                  <VStack gap={0.5} width={120}>
                    <Text type="supporting" color="secondary">
                      Distance
                    </Text>
                    <Text type="body" weight="medium" hasTabularNumbers>
                      {track.distanceLabel} · {track.durationLabel}
                    </Text>
                  </VStack>

                  <HStack gap={2} vAlign="center" width={156}>
                    <VStack width={104}>
                      <ProgressBar
                        label={`${track.id} pathline confidence`}
                        isLabelHidden
                        value={track.confidencePct}
                        max={100}
                        variant={statusVariant}
                      />
                    </VStack>
                    <VStack width={42} hAlign="end">
                      <Text type="label" hasTabularNumbers>
                        {track.confidencePct}%
                      </Text>
                    </VStack>
                  </HStack>

                  <HStack gap={2} vAlign="center" hAlign="end" width={196}>
                    <VStack width={52} hAlign="end">
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        {track.waypoints} pts
                      </Text>
                    </VStack>
                    <Badge label={track.quality} variant={badgeVariant} />
                    {onSelectTrack ? (
                      <Button
                        label={isSelected ? "Selected" : "Locate"}
                        variant={isSelected ? "primary" : "secondary"}
                        size="sm"
                        width={84}
                        onClick={() => onSelectTrack(track.id)}
                      />
                    ) : (
                      <Link
                        as={NextLink}
                        href={`${PATHS.REVIEW_QUEUE}?track=${track.id}`}
                        type="label"
                        weight="semibold"
                      >
                        Review
                      </Link>
                    )}
                  </HStack>
                </HStack>
              </Card>
            );
          })}
        </VStack>
      )}
    </SectionCard>
  );
}
