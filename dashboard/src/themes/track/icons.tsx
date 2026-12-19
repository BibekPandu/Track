import React from "react";
import type { NamespacedIconName } from "@astryxdesign/core/Icon";
import type { ReactNode, SVGProps } from "react";

const svgProps: SVGProps<SVGSVGElement> = {
  width: "1em",
  height: "1em",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

function BrandIcon() {
  return (
    <svg {...svgProps}>
      <path d="M4 17C7 17 8 11 12 11C16 11 17 7 20 7" />
      <circle cx="4" cy="17" r="2" />
      <circle cx="20" cy="7" r="2" />
      <path d="M12 5V7" />
      <path d="M12 15V19" />
    </svg>
  );
}

function OverviewIcon() {
  return (
    <svg {...svgProps}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function LiveMapIcon() {
  return (
    <svg {...svgProps}>
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
      <line x1="9" y1="3" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="21" />
    </svg>
  );
}

function PathsIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="6" cy="19" r="2.5" />
      <circle cx="18" cy="5" r="2.5" />
      <path d="M8.5 19H13.5C15.5 19 17 17.5 17 15.5C17 13.5 15.5 12 13.5 12H10.5C8.5 12 7 10.5 7 8.5C7 6.5 8.5 5 10.5 5H15.5" />
    </svg>
  );
}

function RecordingsIcon() {
  return (
    <svg {...svgProps}>
      <path d="M3 12H6.5L9 5L14 19L16.5 12H21" />
    </svg>
  );
}

function ReviewQueueIcon() {
  return (
    <svg {...svgProps}>
      <path d="M9 11L11.5 13.5L16 9" />
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
    </svg>
  );
}

function ContributorsIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19C3 16.2 5.7 14 9 14C12.3 14 15 16.2 15 19" />
      <circle cx="16.5" cy="9.5" r="2.2" />
      <path d="M16 14.2C18.5 14.5 20.5 16.4 20.5 19" />
    </svg>
  );
}

function RegionsIcon() {
  return (
    <svg {...svgProps}>
      <path d="M12 3L21 8L12 13L3 8L12 3Z" />
      <path d="M3 13L12 18L21 13" />
      <path d="M3 17.5L12 22L21 17.5" />
    </svg>
  );
}

function ExportsIcon() {
  return (
    <svg {...svgProps}>
      <path d="M12 3V14" />
      <path d="M7.5 9.5L12 14L16.5 9.5" />
      <path d="M4 16.5V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V16.5" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg {...svgProps}>
      <line x1="4" y1="7" x2="10" y2="7" />
      <line x1="14" y1="7" x2="20" y2="7" />
      <circle cx="12" cy="7" r="2" />
      <line x1="4" y1="17" x2="8" y2="17" />
      <line x1="12" y1="17" x2="20" y2="17" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5C5.9 16.5 8.7 14.5 12 14.5C15.3 14.5 18.1 16.5 19 19.5" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2V4" />
      <path d="M12 20V22" />
      <path d="M4.93 4.93L6.34 6.34" />
      <path d="M17.66 17.66L19.07 19.07" />
      <path d="M2 12H4" />
      <path d="M20 12H22" />
      <path d="M6.34 17.66L4.93 19.07" />
      <path d="M19.07 4.93L17.66 6.34" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg {...svgProps}>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5A8.5 8.5 0 1 0 20.5 14.5Z" />
    </svg>
  );
}

export type TrackIconName =
  | "track:brand"
  | "track:overview"
  | "track:live-map"
  | "track:paths"
  | "track:recordings"
  | "track:review-queue"
  | "track:contributors"
  | "track:regions"
  | "track:exports"
  | "track:settings"
  | "track:account"
  | "track:sun"
  | "track:moon";

export const trackIconRegistry: Record<TrackIconName, ReactNode> &
  Partial<Record<NamespacedIconName, ReactNode>> = {
  "track:brand": <BrandIcon />,
  "track:overview": <OverviewIcon />,
  "track:live-map": <LiveMapIcon />,
  "track:paths": <PathsIcon />,
  "track:recordings": <RecordingsIcon />,
  "track:review-queue": <ReviewQueueIcon />,
  "track:contributors": <ContributorsIcon />,
  "track:regions": <RegionsIcon />,
  "track:exports": <ExportsIcon />,
  "track:settings": <SettingsIcon />,
  "track:account": <AccountIcon />,
  "track:sun": <SunIcon />,
  "track:moon": <MoonIcon />,
};
