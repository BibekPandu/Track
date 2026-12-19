"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Text } from "@astryxdesign/core/Text";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import {
  FilterToolbar,
  PageContainer,
  PageTitle,
  SectionCard,
  StatGrid,
  type StatItem,
} from "@/components/shared";
import { PATHS } from "@/constants/paths";
import {
  filterPathlineTracks,
  getQualityBadgeVariant,
  OPTION1_PATHLINE_TRACKS,
  PATH_LAYER_OPTIONS,
  PathlineTrackList,
  type PathLayerFilter,
  REGION_OPTIONS,
  type TrailRegionId,
} from "@/features/trail-data";
import { useDashboardSearch } from "@/providers";

export function RecordingsView() {
  const { query: searchQuery, setQuery: setSearchQuery } = useDashboardSearch();
  const [region, setRegion] = useState<TrailRegionId>("all");
  const [layer, setLayer] = useState<PathLayerFilter>("all");
  const [selectedTrackId, setSelectedTrackId] = useState<string>("REC-4821");

  const filteredTracks = useMemo(
    () =>
      filterPathlineTracks(OPTION1_PATHLINE_TRACKS, {
        query: searchQuery,
        region,
        layer,
      }),
    [searchQuery, region, layer],
  );

  const effectiveSelectedId = useMemo(() => {
    if (filteredTracks.some((track) => track.id === selectedTrackId)) {
      return selectedTrackId;
    }
    return filteredTracks[0]?.id ?? "";
  }, [filteredTracks, selectedTrackId]);

  const selectedTrack = useMemo(
    () => filteredTracks.find((track) => track.id === effectiveSelectedId) ?? null,
    [filteredTracks, effectiveSelectedId],
  );

  const statItems = useMemo<StatItem[]>(() => {
    const count = filteredTracks.length;
    const avgAccuracy =
      count > 0
        ? (
            filteredTracks.reduce((sum, item) => sum + item.accuracyMeters, 0) / count
          ).toFixed(1)
        : "0.0";
    const highConfidenceCount = filteredTracks.filter(
      (item) => item.confidencePct >= 85,
    ).length;
    const pendingCount = filteredTracks.filter(
      (item) => item.reviewStatus === "pending",
    ).length;
    return [
      { id: "count", label: "Matching tracks", value: count },
      { id: "accuracy", label: "Avg GPS accuracy", value: `±${avgAccuracy} m` },
      { id: "high-conf", label: "High confidence", value: highConfidenceCount },
      { id: "pending", label: "Pending review", value: pendingCount },
    ];
  }, [filteredTracks]);

  const handleLayerChange = (value: string) => {
    if (value === "all" || value === "trails" || value === "gallies") {
      setLayer(value);
    }
  };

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

  const handleReset = () => {
    setSearchQuery("");
    setRegion("all");
    setLayer("all");
    setSelectedTrackId("REC-4821");
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || region !== "all" || layer !== "all";

  return (
    <PageContainer>
      <PageTitle
        title="Recordings"
        subtitle="Uploaded GPS tracks and waypoint quality"
        badge={<Badge label="3,912 total" variant="info" />}
        actions={
          <Button
            label="Open review queue"
            variant="secondary"
            as={NextLink}
            href={PATHS.REVIEW_QUEUE}
          />
        }
      />

      <FilterToolbar
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Search ID, trail, or walker",
          label: "Search recordings",
          width: 230,
        }}
        filters={
          <>
            <SegmentedControl
              value={layer}
              onChange={handleLayerChange}
              label="Filter recordings by path type"
              size="sm"
            >
              {PATH_LAYER_OPTIONS.map((opt) => (
                <SegmentedControlItem key={opt.value} value={opt.value} label={opt.label} />
              ))}
            </SegmentedControl>
            <Selector
              label="Filter recordings by region"
              isLabelHidden
              options={[...REGION_OPTIONS]}
              value={region}
              onChange={handleRegionChange}
              width={210}
            />
          </>
        }
        actions={
          hasActiveFilters ? (
            <Button label="Reset filters" variant="ghost" size="sm" onClick={handleReset} />
          ) : undefined
        }
      />

      <StatGrid items={statItems} />

      <PathlineTrackList
        tracks={filteredTracks}
        title="Pathline tracks"
        subtitle="Filter by quality or click a row to inspect notes"
        selectedTrackId={effectiveSelectedId}
        onSelectTrack={setSelectedTrackId}
        onResetFilters={handleReset}
      />

      {selectedTrack ? (
        <SectionCard
          title={`${selectedTrack.id} · ${selectedTrack.title}`}
          subtitle={`Recorded by ${selectedTrack.contributorName} · ±${selectedTrack.accuracyMeters.toFixed(1)} m GPS accuracy`}
          badge={
            <Badge
              label={selectedTrack.quality}
              variant={getQualityBadgeVariant(selectedTrack.quality)}
            />
          }
          actions={
            <Button
              label="Open in review queue"
              variant="primary"
              size="sm"
              as={NextLink}
              href={`${PATHS.REVIEW_QUEUE}?track=${selectedTrack.id}`}
            />
          }
        >
          <Text type="body" color="secondary">
            {selectedTrack.notes}
          </Text>
        </SectionCard>
      ) : null}
    </PageContainer>
  );
}
