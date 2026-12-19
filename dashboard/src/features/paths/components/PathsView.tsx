"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Table, type TableColumn } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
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
  matchesLayerFilter,
  type OfficialTrailPath,
  OPTION1_OFFICIAL_PATHS,
  PATH_LAYER_OPTIONS,
  type PathLayerFilter,
  REGION_OPTIONS,
  type TrailRegionId,
} from "@/features/trail-data";
import { useDashboardSearch } from "@/providers";

function getPathStatusVariant(
  status: OfficialTrailPath["status"],
): "success" | "warning" | "neutral" {
  switch (status) {
    case "Approved":
      return "success";
    case "Needs survey":
      return "warning";
    case "Seasonal":
      return "neutral";
  }
}

type OfficialPathRow = OfficialTrailPath & Record<string, unknown>;

const COLUMNS: TableColumn<OfficialPathRow>[] = [
  {
    key: "id",
    header: "ID",
    renderCell: (row) => (
      <Text type="code" weight="medium">
        {row.id}
      </Text>
    ),
  },
  {
    key: "name",
    header: "Name",
    renderCell: (row) => (
      <VStack gap={0.5}>
        <Text weight="medium">{row.name}</Text>
        <Text type="supporting" color="secondary">
          {row.surface} · {row.difficulty}
        </Text>
      </VStack>
    ),
  },
  {
    key: "regionLabel",
    header: "Region",
    renderCell: (row) => <Text type="body">{row.regionLabel}</Text>,
  },
  {
    key: "category",
    header: "Type",
    renderCell: (row) => (
      <Text type="label" color="secondary">
        {row.category === "trail" ? "Trail" : "Gully"}
      </Text>
    ),
  },
  {
    key: "lengthKm",
    header: "Length",
    align: "end",
    renderCell: (row) => (
      <Text type="body" weight="medium" hasTabularNumbers>
        {row.lengthKm.toFixed(1)} km
      </Text>
    ),
  },
  {
    key: "status",
    header: "Status",
    renderCell: (row) => (
      <HStack gap={2} vAlign="center">
        <StatusDot variant={getPathStatusVariant(row.status)} label={row.status} />
        <Text type="label">{row.status}</Text>
      </HStack>
    ),
  },
  {
    key: "updatedAt",
    header: "Updated",
    renderCell: (row) => (
      <Text type="supporting" color="secondary">
        {row.updatedAt}
      </Text>
    ),
  },
];

export function PathsView() {
  const { query: searchQuery, setQuery: setSearchQuery } = useDashboardSearch();
  const [layer, setLayer] = useState<PathLayerFilter>("all");
  const [region, setRegion] = useState<TrailRegionId>("all");

  const filteredPaths = useMemo<OfficialPathRow[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    return OPTION1_OFFICIAL_PATHS.filter((path) => {
      if (region !== "all" && path.regionId !== region) return false;
      if (!matchesLayerFilter(path.category, layer)) return false;
      if (!q) return true;
      return (
        path.id.toLowerCase().includes(q) ||
        path.name.toLowerCase().includes(q) ||
        path.regionLabel.toLowerCase().includes(q) ||
        path.surface.toLowerCase().includes(q)
      );
    }).map((path) => ({ ...path }));
  }, [searchQuery, layer, region]);

  const statItems = useMemo<StatItem[]>(() => {
    const totalLength = filteredPaths.reduce((sum, item) => sum + item.lengthKm, 0);
    const approvedCount = filteredPaths.filter((item) => item.status === "Approved").length;
    const totalRecordings = filteredPaths.reduce((sum, item) => sum + item.recordingsCount, 0);
    return [
      { id: "count", label: "Matching paths", value: filteredPaths.length },
      { id: "length", label: "Cataloged distance", value: `${totalLength.toFixed(1)} km` },
      { id: "approved", label: "Approved segments", value: approvedCount },
      { id: "recordings", label: "Linked recordings", value: totalRecordings },
    ];
  }, [filteredPaths]);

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
    setLayer("all");
    setRegion("all");
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || layer !== "all" || region !== "all";

  return (
    <PageContainer>
      <PageTitle
        title="Paths"
        subtitle="Approved trail and gully catalog"
        badge={<Badge label={`${OPTION1_OFFICIAL_PATHS.length} cataloged`} variant="info" />}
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
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Search path ID, name, or surface",
          label: "Search official paths",
        }}
        filters={
          <>
            <SegmentedControl
              value={layer}
              onChange={handleLayerChange}
              label="Filter official paths by type"
              size="sm"
            >
              {PATH_LAYER_OPTIONS.map((opt) => (
                <SegmentedControlItem key={opt.value} value={opt.value} label={opt.label} />
              ))}
            </SegmentedControl>
            <Selector
              label="Filter official paths by region"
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

      <SectionCard
        title="Official path catalog"
        subtitle="Approved trails, seasonal links, and gallies"
      >
        <Table
          data={filteredPaths}
          columns={COLUMNS}
          idKey="id"
          density="balanced"
          hasHover
          emptyState={
            <EmptyState
              isCompact
              title="No paths match your filters"
              description="Try clearing the search query or selecting all regions and path types."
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
