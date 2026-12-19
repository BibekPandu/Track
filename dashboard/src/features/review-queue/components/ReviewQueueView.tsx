"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useEffect, useMemo, useState } from "react";
import {
  FilterToolbar,
  MetricGrid,
  MetricTile,
  PageContainer,
  PageTitle,
  SectionCard,
  SplitLayout,
} from "@/components/shared";
import {
  getQualityBadgeVariant,
  getQualityStatusVariant,
  NetworkMapCanvas,
  OPTION1_MAP_SEGMENTS,
  OPTION1_PATHLINE_TRACKS,
  OPTION1_REVIEW_QUEUE,
  type PathlineTrackItem,
  type ReviewStatus,
  type TrailMapSegment,
} from "@/features/trail-data";
import { useFeedback } from "@/lib/feedback";

const BASE_PENDING_TOTAL = 47;

function segmentToTrackItem(segment: TrailMapSegment): PathlineTrackItem {
  const reviewStatus: ReviewStatus =
    segment.status === "approved"
      ? "approved"
      : segment.status === "rejected"
        ? "rejected"
        : "pending";

  return {
    id: segment.id,
    title: segment.name,
    regionId: segment.regionId,
    regionLabel: segment.regionLabel,
    category: segment.category,
    distanceKm: segment.distanceKm,
    distanceLabel: `${segment.distanceKm.toFixed(1)} km`,
    durationLabel: segment.durationLabel,
    recordedAtLabel: "Network catalog",
    contributorName: "Map team",
    confidencePct: segment.confidencePct,
    waypoints: segment.waypoints,
    accuracyMeters: segment.accuracyMeters,
    quality: segment.quality,
    reviewStatus,
    notes: `${segment.regionLabel} ${segment.category} segment (${segment.waypoints} waypoints, ±${segment.accuracyMeters.toFixed(1)} m GPS accuracy).`,
  };
}

function resolveTrackById(id: string): PathlineTrackItem | null {
  const track = OPTION1_PATHLINE_TRACKS.find((item) => item.id === id);
  if (track) return track;
  const segment = OPTION1_MAP_SEGMENTS.find((seg) => seg.id === id);
  return segment ? segmentToTrackItem(segment) : null;
}

function getReviewStatusLabel(status: ReviewStatus): string {
  switch (status) {
    case "pending":
      return "Awaiting review";
    case "approved":
      return "Approved";
    case "merged":
      return "Merged into official path";
    case "rejected":
      return "Rejected";
  }
}

function getReviewStatusDot(
  status: ReviewStatus,
): "warning" | "success" | "accent" | "error" {
  switch (status) {
    case "pending":
      return "warning";
    case "approved":
      return "success";
    case "merged":
      return "accent";
    case "rejected":
      return "error";
  }
}

export function ReviewQueueView() {
  const feedback = useFeedback();
  const [selectedId, setSelectedId] = useState<string>(OPTION1_REVIEW_QUEUE[0]?.id ?? "REC-4821");
  const [requestedTrackId, setRequestedTrackId] = useState<string | null>(null);
  const [queueFilter, setQueueFilter] = useState<"all" | "pending">("all");
  const [decisions, setDecisions] = useState<Record<string, ReviewStatus>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const trackParam = params.get("track");
    if (!trackParam) return;

    const matched = resolveTrackById(trackParam);
    if (matched) {
      setRequestedTrackId(matched.id);
      setSelectedId(matched.id);
      if (matched.reviewStatus !== "pending") {
        setQueueFilter("all");
      }
    }
  }, []);

  const baseItems = useMemo<readonly PathlineTrackItem[]>(() => {
    if (!requestedTrackId) return OPTION1_REVIEW_QUEUE;
    if (OPTION1_REVIEW_QUEUE.some((item) => item.id === requestedTrackId)) {
      return OPTION1_REVIEW_QUEUE;
    }
    const extra = resolveTrackById(requestedTrackId);
    return extra ? [extra, ...OPTION1_REVIEW_QUEUE] : OPTION1_REVIEW_QUEUE;
  }, [requestedTrackId]);

  const itemsWithStatus = useMemo(
    () =>
      baseItems.map((item) => ({
        ...item,
        reviewStatus: decisions[item.id] ?? item.reviewStatus,
      })),
    [baseItems, decisions],
  );

  const visibleItems = useMemo(() => {
    if (queueFilter === "pending") {
      return itemsWithStatus.filter((item) => item.reviewStatus === "pending");
    }
    return itemsWithStatus;
  }, [itemsWithStatus, queueFilter]);

  const effectiveSelectedId = useMemo(() => {
    if (visibleItems.some((item) => item.id === selectedId)) {
      return selectedId;
    }
    return visibleItems[0]?.id ?? "";
  }, [visibleItems, selectedId]);

  const selectedTrack = useMemo(
    () => visibleItems.find((item) => item.id === effectiveSelectedId) ?? null,
    [visibleItems, effectiveSelectedId],
  );

  const resolvedCount = Object.values(decisions).filter(
    (status) => status !== "pending",
  ).length;
  const pendingTotal = Math.max(0, BASE_PENDING_TOTAL - resolvedCount);

  const previewSegments = useMemo<readonly TrailMapSegment[]>(() => {
    return OPTION1_MAP_SEGMENTS.map((seg) => {
      const override = decisions[seg.id];
      if (!override) return seg;
      if (override === "approved" || override === "merged") {
        return { ...seg, status: "approved" };
      }
      if (override === "rejected") {
        return { ...seg, status: "rejected" };
      }
      return seg;
    });
  }, [decisions]);

  const handleDecision = (nextStatus: Exclude<ReviewStatus, "pending">) => {
    if (!selectedTrack) return;

    const updatedDecisions = {
      ...decisions,
      [selectedTrack.id]: nextStatus,
    };
    setDecisions(updatedDecisions);

    if (nextStatus === "approved") {
      feedback.success(`${selectedTrack.id} (${selectedTrack.title}) approved and published.`);
    } else if (nextStatus === "merged") {
      feedback.success(`${selectedTrack.id} merged into the official path geometry.`);
    } else {
      feedback.success(`${selectedTrack.id} rejected and flagged for re-survey.`);
    }

    const nextPending = baseItems.find(
      (item) =>
        item.id !== selectedTrack.id &&
        (updatedDecisions[item.id] ?? item.reviewStatus) === "pending",
    );
    if (nextPending) {
      setSelectedId(nextPending.id);
    }
  };

  const handleResetQueue = () => {
    setDecisions({});
    setQueueFilter("all");
    setSelectedId(baseItems[0]?.id ?? "REC-4821");
    feedback.success("Review queue reset to initial 47 pending traces.");
  };

  const handleFilterChange = (value: string) => {
    if (value === "all" || value === "pending") {
      setQueueFilter(value);
    }
  };

  return (
    <PageContainer>
      <PageTitle
        title="Review queue"
        subtitle="Verify submitted GPS traces against official paths"
        badge={
          <Badge
            label={String(pendingTotal)}
            variant={pendingTotal > 0 ? "warning" : "success"}
          />
        }
        actions={
          resolvedCount > 0 ? (
            <Button
              label="Reset demo decisions"
              variant="secondary"
              size="sm"
              onClick={handleResetQueue}
            />
          ) : undefined
        }
      />

      <FilterToolbar
        filters={
          <SegmentedControl
            value={queueFilter}
            onChange={handleFilterChange}
            label="Filter review queue items"
            size="sm"
          >
            <SegmentedControlItem value="all" label="All queue items" />
            <SegmentedControlItem value="pending" label="Pending only" />
          </SegmentedControl>
        }
        actions={
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {visibleItems.length} traces shown · {pendingTotal} pending total
          </Text>
        }
      />

      <SplitLayout
        ratio="1:2"
        primary={
          <SectionCard
            title="Priority queue"
            fillHeight
            actions={
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {visibleItems.length} shown
              </Text>
            }
          >
            {visibleItems.length === 0 ? (
              <EmptyState
                isCompact
                title="All visible items reviewed"
                description="Switch back to All queue items or reset the demo decisions."
                actions={
                  <Button
                    label="Show all items"
                    variant="secondary"
                    size="sm"
                    onClick={() => setQueueFilter("all")}
                  />
                }
              />
            ) : (
              <List density="balanced" hasDividers edge="outset">
                {visibleItems.map((item) => (
                  <ListItem
                    key={item.id}
                    itemKey={item.id}
                    label={`${item.id} · ${item.title}`}
                    description={`${item.distanceLabel} · ${item.durationLabel} · ${getReviewStatusLabel(item.reviewStatus)}`}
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
                    onClick={() => setSelectedId(item.id)}
                  />
                ))}
              </List>
            )}
          </SectionCard>
        }
        secondary={
          <SectionCard
            title={selectedTrack ? `${selectedTrack.id} · ${selectedTrack.title}` : "Trace inspector"}
            subtitle={
              selectedTrack
                ? `${selectedTrack.regionLabel} · Recorded by ${selectedTrack.contributorName} (${selectedTrack.recordedAtLabel})`
                : undefined
            }
            badge={
              selectedTrack ? (
                <Badge
                  label={selectedTrack.quality}
                  variant={getQualityBadgeVariant(selectedTrack.quality)}
                />
              ) : undefined
            }
            actions={
              selectedTrack ? (
                <HStack gap={2} vAlign="center">
                  <StatusDot
                    variant={getReviewStatusDot(selectedTrack.reviewStatus)}
                    label={getReviewStatusLabel(selectedTrack.reviewStatus)}
                  />
                  <Text type="label">
                    {getReviewStatusLabel(selectedTrack.reviewStatus)}
                  </Text>
                </HStack>
              ) : undefined
            }
            fillHeight
            footer={
              selectedTrack ? (
                <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
                  <Text type="supporting" color="secondary">
                    {selectedTrack.waypoints} GPS waypoints captured
                  </Text>
                  <HStack gap={2} vAlign="center" wrap="wrap">
                    <Button
                      label="Reject"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDecision("rejected")}
                    />
                    <Button
                      label="Merge"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDecision("merged")}
                    />
                    <Button
                      label="Approve"
                      variant="primary"
                      size="sm"
                      onClick={() => handleDecision("approved")}
                    />
                  </HStack>
                </HStack>
              ) : undefined
            }
          >
            {selectedTrack ? (
              <VStack gap={4}>
                <NetworkMapCanvas
                  segments={previewSegments}
                  selectedId={selectedTrack.id}
                  onSelectSegment={(id) => {
                    if (visibleItems.some((item) => item.id === id)) {
                      setSelectedId(id);
                    }
                  }}
                  showAccuracyBand
                />

                <MetricGrid columns={4} minWidth={140}>
                  <MetricTile label="Length" value={selectedTrack.distanceLabel} />
                  <MetricTile label="Duration" value={selectedTrack.durationLabel} />
                  <MetricTile
                    label="GPS accuracy"
                    value={`±${selectedTrack.accuracyMeters.toFixed(1)} m`}
                  />
                  <MetricTile label="Confidence">
                    <ProgressBar
                      label="Trace confidence"
                      isLabelHidden
                      value={selectedTrack.confidencePct}
                      max={100}
                      hasValueLabel
                      variant={getQualityStatusVariant(selectedTrack.quality)}
                    />
                  </MetricTile>
                </MetricGrid>

                <Text type="body" color="secondary">
                  {selectedTrack.notes}
                </Text>
              </VStack>
            ) : (
              <EmptyState
                isCompact
                title={
                  queueFilter === "pending"
                    ? "No pending traces left"
                    : "No trace selected"
                }
                description={
                  queueFilter === "pending"
                    ? "All traces in the current queue have been reviewed. Switch to All queue items or reset the demo decisions."
                    : "Choose a recording from the priority queue to inspect and review."
                }
                actions={
                  queueFilter === "pending" ? (
                    <HStack gap={2} wrap="wrap">
                      <Button
                        label="Show all items"
                        variant="secondary"
                        size="sm"
                        onClick={() => setQueueFilter("all")}
                      />
                      {resolvedCount > 0 ? (
                        <Button
                          label="Reset demo decisions"
                          variant="ghost"
                          size="sm"
                          onClick={handleResetQueue}
                        />
                      ) : null}
                    </HStack>
                  ) : undefined
                }
              />
            )}
          </SectionCard>
        }
      />
    </PageContainer>
  );
}
