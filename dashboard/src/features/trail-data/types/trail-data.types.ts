export type TrailRegionId =
  | "all"
  | "annapurna"
  | "kathmandu-gallies"
  | "langtang"
  | "everest";

export type ConcreteTrailRegionId = Exclude<TrailRegionId, "all">;

export interface TrailRegionOption {
  value: TrailRegionId;
  label: string;
}

export type TimeframeId = "30d" | "7d" | "90d";

export interface TimeframeOption {
  value: TimeframeId;
  label: string;
}

export type PathLayerFilter = "all" | "trails" | "gallies";

export type PathCategory = "trail" | "gully";

export type TrackQuality = "High" | "Fair" | "Low";

export type ReviewStatus = "pending" | "approved" | "rejected" | "merged";

export type KpiTone = "success" | "warning" | "error";

export interface TrailKpiSnapshot {
  value: string;
  deltaLabel: string;
  sparkline: readonly number[];
}

export interface TrailKpiItem {
  id: string;
  label: string;
  value: string;
  deltaLabel: string;
  tone: KpiTone;
  sparkline: readonly number[];
  byTimeframe: Record<TimeframeId, TrailKpiSnapshot>;
}

export interface MapPolylinePoint {
  x: number;
  y: number;
}

export type MapSegmentStatus = "approved" | "pending" | "selected" | "rejected";

export interface TrailMapSegment {
  id: string;
  name: string;
  regionId: ConcreteTrailRegionId;
  regionLabel: string;
  category: PathCategory;
  status: MapSegmentStatus;
  distanceKm: number;
  durationLabel: string;
  quality: TrackQuality;
  confidencePct: number;
  waypoints: number;
  accuracyMeters: number;
  points: readonly MapPolylinePoint[];
}

export interface PathlineTrackItem {
  id: string;
  title: string;
  regionId: ConcreteTrailRegionId;
  regionLabel: string;
  category: PathCategory;
  distanceKm: number;
  distanceLabel: string;
  durationLabel: string;
  recordedAtLabel: string;
  contributorName: string;
  confidencePct: number;
  waypoints: number;
  accuracyMeters: number;
  quality: TrackQuality;
  reviewStatus: ReviewStatus;
  notes: string;
}

export interface WeeklyMappedPoint {
  weekLabel: string;
  kilometres: number;
  isHighlighted?: boolean;
}

export interface RegionCoverageItem {
  id: ConcreteTrailRegionId;
  name: string;
  coveragePct: number;
  mappedKm: number;
  targetKm: number;
  pendingReviews: number;
  activeWalkers: number;
  primaryCategory: PathCategory;
}

export interface OfficialTrailPath {
  id: string;
  name: string;
  regionId: ConcreteTrailRegionId;
  regionLabel: string;
  category: PathCategory;
  lengthKm: number;
  surface: string;
  difficulty: "Easy" | "Moderate" | "Steep";
  status: "Approved" | "Needs survey" | "Seasonal";
  recordingsCount: number;
  updatedAt: string;
}

export interface TrailContributor {
  id: string;
  name: string;
  role: string;
  regionId: ConcreteTrailRegionId;
  regionLabel: string;
  distanceKm: number;
  recordingsCount: number;
  avgAccuracyMeters: number;
  approvalRatePct: number;
  lastActive: string;
}

export type ExportFormat = "GeoJSON" | "GPX" | "CSV";

export interface TrailExportRecord {
  id: string;
  fileName: string;
  format: ExportFormat;
  regionLabel: string;
  pathCount: number;
  sizeLabel: string;
  createdAt: string;
  createdBy: string;
  status: "Ready" | "Archived";
}

export interface TrailWorkspaceSettings {
  minGpsAccuracyMeters: number;
  autoSnapToleranceMeters: number;
  defaultMapLayer: PathLayerFilter;
  autoFlagLowQuality: boolean;
  requireTwoReviewersForTrails: boolean;
}

export interface TrailTrackFilter {
  query?: string;
  region?: TrailRegionId;
  layer?: PathLayerFilter;
}
