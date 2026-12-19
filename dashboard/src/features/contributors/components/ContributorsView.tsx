"use client";

import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Selector } from "@astryxdesign/core/Selector";
import { Table, type TableColumn } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useMemo, useState } from "react";
import {
  FilterToolbar,
  PageContainer,
  PageTitle,
  SectionCard,
  StatGrid,
  type StatItem,
} from "@/components/shared";
import {
  OPTION1_CONTRIBUTORS,
  REGION_OPTIONS,
  type TrailContributor,
  type TrailRegionId,
} from "@/features/trail-data";
import { useDashboardSearch } from "@/providers";

type ContributorRow = TrailContributor & Record<string, unknown>;

const COLUMNS: TableColumn<ContributorRow>[] = [
  {
    key: "name",
    header: "Contributor",
    renderCell: (row) => (
      <HStack gap={3} vAlign="center">
        <Avatar name={row.name} size="sm" tooltip={false} />
        <VStack gap={0.5}>
          <Text weight="medium">{row.name}</Text>
          <Text type="supporting" color="secondary">
            {row.role}
          </Text>
        </VStack>
      </HStack>
    ),
  },
  {
    key: "regionLabel",
    header: "Region",
    renderCell: (row) => <Text type="body">{row.regionLabel}</Text>,
  },
  {
    key: "distanceKm",
    header: "Distance mapped",
    align: "end",
    renderCell: (row) => (
      <Text type="body" weight="medium" hasTabularNumbers>
        {row.distanceKm.toFixed(1)} km
      </Text>
    ),
  },
  {
    key: "recordingsCount",
    header: "Recordings",
    align: "end",
    renderCell: (row) => (
      <Text type="body" hasTabularNumbers>
        {row.recordingsCount}
      </Text>
    ),
  },
  {
    key: "avgAccuracyMeters",
    header: "Accuracy",
    align: "end",
    renderCell: (row) => (
      <Text type="body" hasTabularNumbers>
        ±{row.avgAccuracyMeters.toFixed(1)} m
      </Text>
    ),
  },
  {
    key: "approvalRatePct",
    header: "Approval rate",
    renderCell: (row) => (
      <HStack gap={2} vAlign="center">
        <VStack width={88}>
          <ProgressBar
            label={`${row.name} approval rate`}
            isLabelHidden
            value={row.approvalRatePct}
            max={100}
            variant={row.approvalRatePct >= 90 ? "success" : "warning"}
          />
        </VStack>
        <Text type="label" hasTabularNumbers>
          {row.approvalRatePct}%
        </Text>
      </HStack>
    ),
  },
  {
    key: "lastActive",
    header: "Last active",
    renderCell: (row) => (
      <Text type="supporting" color="secondary">
        {row.lastActive}
      </Text>
    ),
  },
];

export function ContributorsView() {
  const { query: searchQuery, setQuery: setSearchQuery } = useDashboardSearch();
  const [region, setRegion] = useState<TrailRegionId>("all");

  const filteredContributors = useMemo<ContributorRow[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    return OPTION1_CONTRIBUTORS.filter((contributor) => {
      if (region !== "all" && contributor.regionId !== region) return false;
      if (!q) return true;
      return (
        contributor.name.toLowerCase().includes(q) ||
        contributor.role.toLowerCase().includes(q) ||
        contributor.regionLabel.toLowerCase().includes(q)
      );
    }).map((contributor) => ({ ...contributor }));
  }, [searchQuery, region]);

  const statItems = useMemo<StatItem[]>(() => {
    const count = filteredContributors.length;
    const distance = filteredContributors.reduce((sum, c) => sum + c.distanceKm, 0);
    const recordings = filteredContributors.reduce((sum, c) => sum + c.recordingsCount, 0);
    const avgAccuracy =
      count > 0
        ? (
            filteredContributors.reduce((sum, c) => sum + c.avgAccuracyMeters, 0) / count
          ).toFixed(1)
        : "0.0";
    return [
      { id: "active", label: "Active walkers (30d)", value: 286 },
      { id: "distance", label: "Distance by listed leads", value: `${distance.toFixed(1)} km` },
      { id: "recordings", label: "Submitted tracks", value: recordings },
      { id: "accuracy", label: "Mean GPS accuracy", value: `±${avgAccuracy} m` },
    ];
  }, [filteredContributors]);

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
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || region !== "all";

  return (
    <PageContainer>
      <PageTitle
        title="Contributors"
        subtitle="Field mappers and trail surveyors"
        badge={<Badge label="286 active walkers" variant="success" />}
      />

      <FilterToolbar
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Search walker, role, or region",
          label: "Search contributors",
          width: 230,
        }}
        filters={
          <Selector
            label="Filter contributors by region"
            isLabelHidden
            options={[...REGION_OPTIONS]}
            value={region}
            onChange={handleRegionChange}
            width={210}
          />
        }
        actions={
          hasActiveFilters ? (
            <Button label="Reset filters" variant="ghost" size="sm" onClick={handleReset} />
          ) : undefined
        }
      />

      <StatGrid items={statItems} />

      <SectionCard
        title="Field survey leads"
        subtitle="Volume, GPS accuracy, and review rate"
      >
        <Table
          data={filteredContributors}
          columns={COLUMNS}
          idKey="id"
          density="balanced"
          hasHover
          emptyState={
            <EmptyState
              isCompact
              title="No contributors match"
              description="Clear the search filter or select all regions to view active mappers."
              actions={
                <Button
                  label="Reset filters"
                  variant="secondary"
                  size="sm"
                  onClick={handleReset}
                />
              }
            />
          }
        />
      </SectionCard>
    </PageContainer>
  );
}
