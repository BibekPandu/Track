import type {
  ExportFormat,
  OfficialTrailPath,
  PathLayerFilter,
  PathlineTrackItem,
  RegionCoverageItem,
  TimeframeId,
  TimeframeOption,
  TrackQuality,
  TrailContributor,
  TrailExportRecord,
  TrailKpiItem,
  TrailMapSegment,
  TrailRegionOption,
  TrailTrackFilter,
  TrailWorkspaceSettings,
  WeeklyMappedPoint,
} from "../types/trail-data.types";

export const OPTION1_WORLD_WIDTH = 760;
export const OPTION1_WORLD_HEIGHT = 340;

export const REGION_OPTIONS: readonly TrailRegionOption[] = [
  { value: "all", label: "All regions" },
  { value: "annapurna", label: "Annapurna" },
  { value: "kathmandu-gallies", label: "Kathmandu Valley gallies" },
  { value: "langtang", label: "Langtang" },
  { value: "everest", label: "Everest" },
];

export const TIMEFRAME_OPTIONS: readonly TimeframeOption[] = [
  { value: "30d", label: "Last 30 days" },
  { value: "7d", label: "Last 7 days" },
  { value: "90d", label: "Last 90 days" },
];

export const PATH_LAYER_OPTIONS: readonly { value: PathLayerFilter; label: string }[] = [
  { value: "all", label: "All paths" },
  { value: "trails", label: "Trails" },
  { value: "gallies", label: "Gallies" },
];

export const OPTION1_KPIS: readonly TrailKpiItem[] = [
  {
    id: "path-length",
    label: "Path length mapped",
    value: "1,284 km",
    deltaLabel: "+6.2% vs prior 30 days",
    tone: "success",
    sparkline: [18, 28, 23, 45, 40, 68, 76],
    byTimeframe: {
      "30d": {
        value: "1,284 km",
        deltaLabel: "+6.2% vs prior 30 days",
        sparkline: [18, 28, 23, 45, 40, 68, 76],
      },
      "7d": {
        value: "131 km",
        deltaLabel: "+25.9% vs prior 7 days",
        sparkline: [24, 30, 38, 44, 52, 64, 78],
      },
      "90d": {
        value: "3,420 km",
        deltaLabel: "+14.8% vs prior 90 days",
        sparkline: [14, 22, 34, 41, 55, 63, 74],
      },
    },
  },
  {
    id: "recordings-uploaded",
    label: "Recordings uploaded",
    value: "3,912",
    deltaLabel: "+212 this week",
    tone: "success",
    sparkline: [32, 22, 48, 38, 60, 54, 72],
    byTimeframe: {
      "30d": {
        value: "3,912",
        deltaLabel: "+212 this week",
        sparkline: [32, 22, 48, 38, 60, 54, 72],
      },
      "7d": {
        value: "212",
        deltaLabel: "+18.4% vs prior week",
        sparkline: [28, 36, 33, 49, 58, 61, 70],
      },
      "90d": {
        value: "10,840",
        deltaLabel: "+11.2% vs prior quarter",
        sparkline: [20, 31, 42, 48, 57, 68, 79],
      },
    },
  },
  {
    id: "awaiting-review",
    label: "Awaiting review",
    value: "47",
    deltaLabel: "12 older than 3 days",
    tone: "warning",
    sparkline: [68, 56, 65, 40, 46, 25, 18],
    byTimeframe: {
      "30d": {
        value: "47",
        deltaLabel: "12 older than 3 days",
        sparkline: [68, 56, 65, 40, 46, 25, 18],
      },
      "7d": {
        value: "19",
        deltaLabel: "4 older than 3 days",
        sparkline: [52, 48, 44, 36, 30, 24, 18],
      },
      "90d": {
        value: "47",
        deltaLabel: "12 older than 3 days",
        sparkline: [72, 66, 58, 52, 46, 34, 24],
      },
    },
  },
  {
    id: "active-walkers",
    label: "Active walkers",
    value: "286",
    deltaLabel: "+9.8%",
    tone: "success",
    sparkline: [26, 32, 26, 52, 47, 64, 61],
    byTimeframe: {
      "30d": {
        value: "286",
        deltaLabel: "+9.8%",
        sparkline: [26, 32, 26, 52, 47, 64, 61],
      },
      "7d": {
        value: "118",
        deltaLabel: "+6.3%",
        sparkline: [30, 35, 40, 44, 51, 56, 60],
      },
      "90d": {
        value: "412",
        deltaLabel: "+16.4%",
        sparkline: [20, 28, 36, 44, 56, 62, 70],
      },
    },
  },
];

export function getKpisForTimeframe(timeframe: TimeframeId): readonly TrailKpiItem[] {
  return OPTION1_KPIS.map((kpi) => {
    const snapshot = kpi.byTimeframe[timeframe];
    return {
      ...kpi,
      value: snapshot.value,
      deltaLabel: snapshot.deltaLabel,
      sparkline: snapshot.sparkline,
    };
  });
}

export const OPTION1_PATHLINE_TRACKS: readonly PathlineTrackItem[] = [
  {
    id: "REC-4821",
    title: "Annapurna trail",
    regionId: "annapurna",
    regionLabel: "Annapurna",
    category: "trail",
    distanceKm: 4.2,
    distanceLabel: "4.2 km",
    durationLabel: "2 h 10 min",
    recordedAtLabel: "Today, 09:20 AM",
    contributorName: "Suman Gurung",
    confidencePct: 92,
    waypoints: 184,
    accuracyMeters: 2.8,
    quality: "High",
    reviewStatus: "pending",
    notes: "Ghorepani ridge · stone steps",
  },
  {
    id: "REC-4820",
    title: "Kirtipur gully",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    distanceKm: 1.8,
    distanceLabel: "1.8 km",
    durationLabel: "24 min",
    recordedAtLabel: "Today, 08:40 AM",
    contributorName: "Asha Maharjan",
    confidencePct: 68,
    waypoints: 76,
    accuracyMeters: 5.4,
    quality: "Fair",
    reviewStatus: "pending",
    notes: "Kirtipur courtyard · brick alley",
  },
  {
    id: "REC-4817",
    title: "Langtang trail",
    regionId: "langtang",
    regionLabel: "Langtang",
    category: "trail",
    distanceKm: 6.9,
    distanceLabel: "6.9 km",
    durationLabel: "3 h 40 min",
    recordedAtLabel: "Yesterday, 04:15 PM",
    contributorName: "Pemba Tamang",
    confidencePct: 95,
    waypoints: 312,
    accuracyMeters: 2.1,
    quality: "High",
    reviewStatus: "pending",
    notes: "Lama Hotel ascent · suspension bridge",
  },
  {
    id: "REC-4812",
    title: "Patan gully",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    distanceKm: 0.9,
    distanceLabel: "0.9 km",
    durationLabel: "15 min",
    recordedAtLabel: "Yesterday, 11:05 AM",
    contributorName: "Rohan Shrestha",
    confidencePct: 34,
    waypoints: 42,
    accuracyMeters: 11.8,
    quality: "Low",
    reviewStatus: "pending",
    notes: "Nagbahal alley · 11.8 m drift",
  },
  {
    id: "REC-4809",
    title: "Everest trail",
    regionId: "everest",
    regionLabel: "Everest",
    category: "trail",
    distanceKm: 5.1,
    distanceLabel: "5.1 km",
    durationLabel: "3 h 05 min",
    recordedAtLabel: "Dec 14, 02:30 PM",
    contributorName: "Nima Sherpa",
    confidencePct: 71,
    waypoints: 228,
    accuracyMeters: 4.9,
    quality: "Fair",
    reviewStatus: "pending",
    notes: "Namche–Khumjung contour · seasonal snow",
  },
  {
    id: "REC-4804",
    title: "Bhadgaon courtyard gully",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    distanceKm: 1.4,
    distanceLabel: "1.4 km",
    durationLabel: "21 min",
    recordedAtLabel: "Dec 13, 05:10 PM",
    contributorName: "Bikash Suwal",
    confidencePct: 89,
    waypoints: 94,
    accuracyMeters: 3.1,
    quality: "High",
    reviewStatus: "approved",
    notes: "Pottery Square · stone arches",
  },
  {
    id: "REC-4798",
    title: "Mardi ridge spur",
    regionId: "annapurna",
    regionLabel: "Annapurna",
    category: "trail",
    distanceKm: 7.4,
    distanceLabel: "7.4 km",
    durationLabel: "4 h 05 min",
    recordedAtLabel: "Dec 12, 01:45 PM",
    contributorName: "Kiran Pun",
    confidencePct: 94,
    waypoints: 348,
    accuracyMeters: 2.4,
    quality: "High",
    reviewStatus: "approved",
    notes: "Forest Camp to Low Camp ridge",
  },
];

export const OPTION1_REVIEW_QUEUE: readonly PathlineTrackItem[] =
  OPTION1_PATHLINE_TRACKS.slice(0, 5);

export const OPTION1_MAP_SEGMENTS: readonly TrailMapSegment[] = [
  {
    id: "PTH-101",
    name: "Annapurna south spine",
    regionId: "annapurna",
    regionLabel: "Annapurna",
    category: "trail",
    status: "approved",
    distanceKm: 18.6,
    durationLabel: "6 h 20 min",
    quality: "High",
    confidencePct: 97,
    waypoints: 640,
    accuracyMeters: 2.0,
    points: [
      { x: 70, y: 290 },
      { x: 140, y: 262 },
      { x: 230, y: 220 },
      { x: 315, y: 186 },
      { x: 380, y: 140 },
      { x: 455, y: 112 },
      { x: 520, y: 80 },
      { x: 615, y: 58 },
      { x: 690, y: 40 },
    ],
  },
  {
    id: "REC-4817",
    name: "Langtang trail",
    regionId: "langtang",
    regionLabel: "Langtang",
    category: "trail",
    status: "approved",
    distanceKm: 6.9,
    durationLabel: "3 h 40 min",
    quality: "High",
    confidencePct: 95,
    waypoints: 312,
    accuracyMeters: 2.1,
    points: [
      { x: 380, y: 140 },
      { x: 342, y: 96 },
      { x: 290, y: 90 },
      { x: 225, y: 112 },
      { x: 160, y: 110 },
      { x: 105, y: 92 },
      { x: 60, y: 90 },
    ],
  },
  {
    id: "REC-4812",
    name: "Patan gully",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    status: "approved",
    distanceKm: 0.9,
    durationLabel: "15 min",
    quality: "Low",
    confidencePct: 34,
    waypoints: 42,
    accuracyMeters: 11.8,
    points: [
      { x: 90, y: 312 },
      { x: 140, y: 305 },
      { x: 190, y: 312 },
      { x: 250, y: 300 },
    ],
  },
  {
    id: "PTH-204",
    name: "Lalitpur courtyard link",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    status: "approved",
    distanceKm: 1.2,
    durationLabel: "18 min",
    quality: "High",
    confidencePct: 90,
    waypoints: 64,
    accuracyMeters: 2.9,
    points: [
      { x: 140, y: 305 },
      { x: 145, y: 270 },
    ],
  },
  {
    id: "REC-4809",
    name: "Everest trail",
    regionId: "everest",
    regionLabel: "Everest",
    category: "trail",
    status: "pending",
    distanceKm: 5.1,
    durationLabel: "3 h 05 min",
    quality: "Fair",
    confidencePct: 71,
    waypoints: 228,
    accuracyMeters: 4.9,
    points: [
      { x: 520, y: 80 },
      { x: 548, y: 114 },
      { x: 562, y: 154 },
      { x: 600, y: 190 },
    ],
  },
  {
    id: "REC-4820",
    name: "Kirtipur gully",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    status: "pending",
    distanceKm: 1.8,
    durationLabel: "24 min",
    quality: "Fair",
    confidencePct: 68,
    waypoints: 76,
    accuracyMeters: 5.4,
    points: [
      { x: 60, y: 90 },
      { x: 48, y: 122 },
      { x: 70, y: 154 },
      { x: 110, y: 175 },
    ],
  },
  {
    id: "REC-4821",
    name: "Annapurna trail",
    regionId: "annapurna",
    regionLabel: "Annapurna",
    category: "trail",
    status: "selected",
    distanceKm: 4.2,
    durationLabel: "2 h 10 min",
    quality: "High",
    confidencePct: 92,
    waypoints: 184,
    accuracyMeters: 2.8,
    points: [
      { x: 230, y: 220 },
      { x: 278, y: 256 },
      { x: 340, y: 266 },
      { x: 400, y: 250 },
      { x: 505, y: 238 },
      { x: 580, y: 200 },
      { x: 650, y: 184 },
      { x: 710, y: 150 },
    ],
  },
  {
    id: "REC-4792",
    name: "Swayambhu west stepway",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    status: "rejected",
    distanceKm: 0.7,
    durationLabel: "11 min",
    quality: "Low",
    confidencePct: 26,
    waypoints: 29,
    accuracyMeters: 16.2,
    points: [
      { x: 188, y: 312 },
      { x: 186, y: 332 },
    ],
  },
];

export const OPTION1_WEEKLY_BARS: readonly WeeklyMappedPoint[] = [
  { weekLabel: "Oct 26", kilometres: 62 },
  { weekLabel: "Nov 2", kilometres: 78 },
  { weekLabel: "Nov 9", kilometres: 71 },
  { weekLabel: "Nov 16", kilometres: 95 },
  { weekLabel: "Nov 23", kilometres: 88 },
  { weekLabel: "Nov 30", kilometres: 112 },
  { weekLabel: "Dec 7", kilometres: 104 },
  { weekLabel: "Dec 14", kilometres: 131, isHighlighted: true },
];

export const OPTION1_REGION_COVERAGE: readonly RegionCoverageItem[] = [
  {
    id: "annapurna",
    name: "Annapurna",
    coveragePct: 72,
    mappedKm: 318,
    targetKm: 442,
    pendingReviews: 14,
    activeWalkers: 96,
    primaryCategory: "trail",
  },
  {
    id: "kathmandu-gallies",
    name: "Kathmandu Valley gallies",
    coveragePct: 58,
    mappedKm: 164,
    targetKm: 283,
    pendingReviews: 18,
    activeWalkers: 108,
    primaryCategory: "gully",
  },
  {
    id: "langtang",
    name: "Langtang",
    coveragePct: 31,
    mappedKm: 142,
    targetKm: 458,
    pendingReviews: 9,
    activeWalkers: 48,
    primaryCategory: "trail",
  },
  {
    id: "everest",
    name: "Everest",
    coveragePct: 24,
    mappedKm: 97,
    targetKm: 404,
    pendingReviews: 6,
    activeWalkers: 34,
    primaryCategory: "trail",
  },
];

export const OPTION1_OFFICIAL_PATHS: readonly OfficialTrailPath[] = [
  {
    id: "PTH-101",
    name: "Ghorepani – Tadapani Ridge",
    regionId: "annapurna",
    regionLabel: "Annapurna",
    category: "trail",
    lengthKm: 18.6,
    surface: "Stone steps & forest earth",
    difficulty: "Moderate",
    status: "Approved",
    recordingsCount: 142,
    updatedAt: "Dec 15, 2026",
  },
  {
    id: "PTH-108",
    name: "Kirtipur Bagh Bhairab Alley Network",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    lengthKm: 4.3,
    surface: "Brick paving",
    difficulty: "Easy",
    status: "Needs survey",
    recordingsCount: 58,
    updatedAt: "Dec 15, 2026",
  },
  {
    id: "PTH-114",
    name: "Lama Hotel – Langtang Village",
    regionId: "langtang",
    regionLabel: "Langtang",
    category: "trail",
    lengthKm: 14.8,
    surface: "Granite & suspension span",
    difficulty: "Steep",
    status: "Approved",
    recordingsCount: 89,
    updatedAt: "Dec 14, 2026",
  },
  {
    id: "PTH-119",
    name: "Patan Nagbahal – Durbar Link",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    category: "gully",
    lengthKm: 2.1,
    surface: "Flagstone & courtyard",
    difficulty: "Easy",
    status: "Approved",
    recordingsCount: 117,
    updatedAt: "Dec 14, 2026",
  },
  {
    id: "PTH-125",
    name: "Namche – Khumjung Panorama Contour",
    regionId: "everest",
    regionLabel: "Everest",
    category: "trail",
    lengthKm: 9.4,
    surface: "Alpine gravel",
    difficulty: "Moderate",
    status: "Seasonal",
    recordingsCount: 64,
    updatedAt: "Dec 13, 2026",
  },
  {
    id: "PTH-132",
    name: "Mardi Himal Low Camp Spine",
    regionId: "annapurna",
    regionLabel: "Annapurna",
    category: "trail",
    lengthKm: 12.2,
    surface: "Rhododendron ridge",
    difficulty: "Steep",
    status: "Approved",
    recordingsCount: 73,
    updatedAt: "Dec 12, 2026",
  },
];

export const OPTION1_CONTRIBUTORS: readonly TrailContributor[] = [
  {
    id: "CTR-01",
    name: "Suman Gurung",
    role: "Lead Trail Mapper",
    regionId: "annapurna",
    regionLabel: "Annapurna",
    distanceKm: 248.4,
    recordingsCount: 68,
    avgAccuracyMeters: 2.4,
    approvalRatePct: 96,
    lastActive: "18 min ago",
  },
  {
    id: "CTR-02",
    name: "Asha Maharjan",
    role: "Urban Gully Surveyor",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    distanceKm: 134.9,
    recordingsCount: 94,
    avgAccuracyMeters: 3.6,
    approvalRatePct: 91,
    lastActive: "42 min ago",
  },
  {
    id: "CTR-03",
    name: "Pemba Tamang",
    role: "Field Mapper",
    regionId: "langtang",
    regionLabel: "Langtang",
    distanceKm: 186.2,
    recordingsCount: 51,
    avgAccuracyMeters: 2.2,
    approvalRatePct: 98,
    lastActive: "2 h ago",
  },
  {
    id: "CTR-04",
    name: "Nima Sherpa",
    role: "High-Altitude Walker",
    regionId: "everest",
    regionLabel: "Everest",
    distanceKm: 162.0,
    recordingsCount: 39,
    avgAccuracyMeters: 3.1,
    approvalRatePct: 89,
    lastActive: "Yesterday",
  },
  {
    id: "CTR-05",
    name: "Rohan Shrestha",
    role: "Community Walker",
    regionId: "kathmandu-gallies",
    regionLabel: "Kathmandu Valley gallies",
    distanceKm: 78.5,
    recordingsCount: 44,
    avgAccuracyMeters: 6.2,
    approvalRatePct: 79,
    lastActive: "Yesterday",
  },
];

export const EXPORT_FORMAT_OPTIONS: readonly { value: ExportFormat; label: string }[] = [
  { value: "GeoJSON", label: "GeoJSON (.geojson)" },
  { value: "GPX", label: "GPX Tracks (.gpx)" },
  { value: "CSV", label: "Path Summary (.csv)" },
];

export const OPTION1_EXPORT_HISTORY: readonly TrailExportRecord[] = [
  {
    id: "EXP-309",
    fileName: "pathline-all-regions-dec-2026.geojson",
    format: "GeoJSON",
    regionLabel: "All regions",
    pathCount: 412,
    sizeLabel: "4.8 MB",
    createdAt: "Dec 15, 2026 · 08:15 AM",
    createdBy: "Map team",
    status: "Ready",
  },
  {
    id: "EXP-304",
    fileName: "annapurna-approved-trails.gpx",
    format: "GPX",
    regionLabel: "Annapurna",
    pathCount: 164,
    sizeLabel: "2.3 MB",
    createdAt: "Dec 12, 2026 · 04:40 PM",
    createdBy: "Suman Gurung",
    status: "Ready",
  },
  {
    id: "EXP-298",
    fileName: "kathmandu-gallies-pedestrian-index.csv",
    format: "CSV",
    regionLabel: "Kathmandu Valley gallies",
    pathCount: 138,
    sizeLabel: "312 KB",
    createdAt: "Dec 09, 2026 · 11:20 AM",
    createdBy: "Asha Maharjan",
    status: "Archived",
  },
];

export const OPTION1_DEFAULT_SETTINGS: TrailWorkspaceSettings = {
  minGpsAccuracyMeters: 6,
  autoSnapToleranceMeters: 4,
  defaultMapLayer: "all",
  autoFlagLowQuality: true,
  requireTwoReviewersForTrails: false,
};

export function getQualityBadgeVariant(quality: TrackQuality): "success" | "warning" | "error" {
  switch (quality) {
    case "High":
      return "success";
    case "Fair":
      return "warning";
    case "Low":
      return "error";
  }
}

export function getQualityStatusVariant(quality: TrackQuality): "success" | "warning" | "error" {
  return getQualityBadgeVariant(quality);
}

export function matchesLayerFilter(category: "trail" | "gully", layer: PathLayerFilter): boolean {
  if (layer === "all") return true;
  if (layer === "trails") return category === "trail";
  return category === "gully";
}

export function filterPathlineTracks(
  tracks: readonly PathlineTrackItem[],
  filter: TrailTrackFilter,
): PathlineTrackItem[] {
  const normalizedQuery = filter.query?.trim().toLowerCase() ?? "";
  const region = filter.region ?? "all";
  const layer = filter.layer ?? "all";

  return tracks.filter((track) => {
    if (region !== "all" && track.regionId !== region) return false;
    if (!matchesLayerFilter(track.category, layer)) return false;
    if (!normalizedQuery) return true;

    return (
      track.id.toLowerCase().includes(normalizedQuery) ||
      track.title.toLowerCase().includes(normalizedQuery) ||
      track.regionLabel.toLowerCase().includes(normalizedQuery) ||
      track.contributorName.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function filterMapSegments(
  segments: readonly TrailMapSegment[],
  filter: TrailTrackFilter & { showRejected?: boolean },
): TrailMapSegment[] {
  const normalizedQuery = filter.query?.trim().toLowerCase() ?? "";
  const region = filter.region ?? "all";
  const layer = filter.layer ?? "all";
  const showRejected = filter.showRejected ?? false;

  return segments.filter((segment) => {
    if (!showRejected && segment.status === "rejected") return false;
    if (region !== "all" && segment.regionId !== region) return false;
    if (!matchesLayerFilter(segment.category, layer)) return false;
    if (!normalizedQuery) return true;

    return (
      segment.id.toLowerCase().includes(normalizedQuery) ||
      segment.name.toLowerCase().includes(normalizedQuery) ||
      segment.regionLabel.toLowerCase().includes(normalizedQuery)
    );
  });
}
