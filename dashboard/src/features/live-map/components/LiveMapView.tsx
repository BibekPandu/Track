"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import {
  FilterToolbar,
  MetricGrid,
  MetricTile,
  PageContainer,
  PageTitle,
  SectionCard,
  SplitLayout,
} from "@/components/shared";
import { PATHS } from "@/constants/paths";
import {
  getQualityBadgeVariant,
  getQualityStatusVariant,
  matchesLayerFilter,
  NetworkMapCanvas,
  OPTION1_MAP_SEGMENTS,
  PATH_LAYER_OPTIONS,
  type PathLayerFilter,
  REGION_OPTIONS,
  type TrailMapSegment,
  type TrailRegionId,
} from "@/features/trail-data";

function getSegmentStatusLabel(status: TrailMapSegment["status"]): string {
  switch (status) {
    case "approved":
      return "Approved path";
    case "pending":
      return "Pending review";
    case "selected":
      return "Pending review (highlighted)";
    case "rejected":
      return "Rejected / drift";
  }
}

function getSegmentStatusVariant(
  status: TrailMapSegment["status"],
): "success" | "warning" | "error" | "accent" {
  switch (status) {
    case "approved":
      return "success";
    case "pending":
    case "selected":
      return "warning";
    case "rejected":
      return "error";
  }
}

export function LiveMapView() {
  const [layer, setLayer] = useState<PathLayerFilter>("all");
  const [region, setRegion] = useState<TrailRegionId>("all");
  const [showApproved, setShowApproved] = useState(true);
  const [showPending, setShowPending] = useState(true);
  const [showRejected, setShowRejected] = useState(false);
  const [showAccuracyBand, setShowAccuracyBand] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("REC-4821");

  const visibleSegments = useMemo(() => {
    return OPTION1_MAP_SEGMENTS.filter((seg) => {
      if (region !== "all" && seg.regionId !== region) return false;
      if (!matchesLayerFilter(seg.category, layer)) return false;
      if (seg.status === "approved" && !showApproved) return false;
      if ((seg.status === "pending" || seg.status === "selected") && !showPending) {
        return false;
      }
      if (seg.status === "rejected" && !showRejected) return false;
      return true;
    });
  }, [region, layer, showApproved, showPending, showRejected]);

  const effectiveSelectedId = useMemo(() => {
    if (visibleSegments.some((seg) => seg.id === selectedId)) {
      return selectedId;
    }
    return visibleSegments[0]?.id ?? "";
  }, [visibleSegments, selectedId]);

  const selectedSegment = useMemo(
    () => visibleSegments.find((seg) => seg.id === effectiveSelectedId) ?? null,
    [visibleSegments, effectiveSelectedId],
  );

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

  return (
    <PageContainer>
      <PageTitle
        title="Live map"
        subtitle="Approved paths, pending traces, and accuracy corridors"
        badge={<Badge label={`${visibleSegments.length} visible`} variant="info" />}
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
        filters={
          <>
            <SegmentedControl
              value={layer}
              onChange={handleLayerChange}
              label="Filter map by path type"
              size="sm"
            >
              {PATH_LAYER_OPTIONS.map((opt) => (
                <SegmentedControlItem key={opt.value} value={opt.value} label={opt.label} />
              ))}
            </SegmentedControl>
            <Selector
              label="Filter map by region"
              isLabelHidden
              options={[...REGION_OPTIONS]}
              value={region}
              onChange={handleRegionChange}
              width={210}
            />
          </>
        }
        actions={
          <HStack gap={5} vAlign="center" wrap="wrap">
            <Switch
              label="Approved"
              value={showApproved}
              onChange={setShowApproved}
              size="sm"
            />
            <Switch
              label="Pending"
              value={showPending}
              onChange={setShowPending}
              size="sm"
            />
            <Switch
              label="Rejected"
              value={showRejected}
              onChange={setShowRejected}
              size="sm"
            />
            <Switch
              label="GPS accuracy band"
              value={showAccuracyBand}
              onChange={setShowAccuracyBand}
              size="sm"
            />
          </HStack>
        }
      />

      <SplitLayout
        ratio="2:1"
        primary={
          <SectionCard
            title="Network canvas"
            subtitle="Click any path polyline to inspect segment metadata"
            fillHeight
          >
            <NetworkMapCanvas
              segments={visibleSegments}
              selectedId={effectiveSelectedId}
              onSelectSegment={setSelectedId}
              showAccuracyBand={showAccuracyBand}
              height="lg"
            />
          </SectionCard>
        }
        secondary={
          <SectionCard
            title="Segment inspector"
            fillHeight
            badge={
              selectedSegment ? (
                <Badge
                  label={selectedSegment.quality}
                  variant={getQualityBadgeVariant(selectedSegment.quality)}
                />
              ) : undefined
            }
            footer={
              <VStack gap={2}>
                <Text type="label" weight="semibold">
                  Map line language
                </Text>
                <HStack gap={2} vAlign="center">
                  <StatusDot variant="success" label="Approved path line" />
                  <Text type="supporting" color="secondary">
                    Solid green · Verified official path
                  </Text>
                </HStack>
                <HStack gap={2} vAlign="center">
                  <StatusDot variant="warning" label="Pending path line" />
                  <Text type="supporting" color="secondary">
                    Dashed amber · Awaiting review
                  </Text>
                </HStack>
                <HStack gap={2} vAlign="center">
                  <StatusDot variant="error" label="Rejected path line" />
                  <Text type="supporting" color="secondary">
                    Dashed red · Rejected / multipath drift
                  </Text>
                </HStack>
                <HStack gap={2} vAlign="center">
                  <StatusDot variant="accent" label="Selected segment" isPulsing />
                  <Text type="supporting" color="secondary">
                    Cased highlight · Active trace with endpoints
                  </Text>
                </HStack>
              </VStack>
            }
          >
            {selectedSegment ? (
              <VStack gap={4}>
                <VStack gap={1}>
                  <Text type="code" weight="semibold" color="accent">
                    {selectedSegment.id}
                  </Text>
                  <Heading level={3}>{selectedSegment.name}</Heading>
                  <Text type="supporting" color="secondary">
                    {selectedSegment.regionLabel} ·{" "}
                    {selectedSegment.category === "trail" ? "Mountain trail" : "Urban gully"}
                  </Text>
                </VStack>

                <HStack gap={2} vAlign="center">
                  <StatusDot
                    variant={getSegmentStatusVariant(selectedSegment.status)}
                    label={getSegmentStatusLabel(selectedSegment.status)}
                  />
                  <Text type="label">{getSegmentStatusLabel(selectedSegment.status)}</Text>
                </HStack>

                <MetricGrid columns={2}>
                  <MetricTile
                    label="Distance"
                    value={`${selectedSegment.distanceKm.toFixed(1)} km`}
                  />
                  <MetricTile label="Duration" value={selectedSegment.durationLabel} />
                  <MetricTile label="Waypoints" value={`${selectedSegment.waypoints} pts`} />
                  <MetricTile
                    label="GPS accuracy"
                    value={`±${selectedSegment.accuracyMeters.toFixed(1)} m`}
                  />
                </MetricGrid>

                <ProgressBar
                  label="Pathline confidence"
                  value={selectedSegment.confidencePct}
                  max={100}
                  hasValueLabel
                  variant={getQualityStatusVariant(selectedSegment.quality)}
                />

                <HStack gap={2} wrap="wrap">
                  <Button
                    label="Review trace"
                    variant="primary"
                    size="sm"
                    as={NextLink}
                    href={`${PATHS.REVIEW_QUEUE}?track=${selectedSegment.id}`}
                  />
                  <Button
                    label="View directory"
                    variant="secondary"
                    size="sm"
                    as={NextLink}
                    href={PATHS.TRAIL_PATHS}
                  />
                </HStack>
              </VStack>
            ) : (
              <Text type="supporting" color="secondary">
                Enable at least one status layer to inspect a segment.
              </Text>
            )}
          </SectionCard>
        }
      />
    </PageContainer>
  );
}
