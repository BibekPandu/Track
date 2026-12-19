import type { ReactNode } from "react";

export type SplitRatio = "1:1" | "2:1" | "1:2";

export interface SplitLayoutProps {
  ratio?: SplitRatio;
  primary: ReactNode;
  secondary: ReactNode;
}

const RATIO_GRID_CLASSES: Record<SplitRatio, string> = {
  "1:1": "lg:grid-cols-2",
  "2:1": "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  "1:2": "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
};

/**
 * Responsive two-pane CSS Grid layout with equal-height stretching on desktop
 * and strict min-w-0 bounds so child cards never overflow horizontally.
 */
export function SplitLayout({ ratio = "1:1", primary, secondary }: SplitLayoutProps) {
  return (
    <div
      className={`grid w-full min-w-0 grid-cols-1 items-stretch gap-5 ${RATIO_GRID_CLASSES[ratio]}`}
    >
      <div className="flex min-w-0 flex-col">{primary}</div>
      <div className="flex min-w-0 flex-col">{secondary}</div>
    </div>
  );
}
