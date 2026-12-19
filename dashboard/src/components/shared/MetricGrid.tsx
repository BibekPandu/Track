import { Text } from "@astryxdesign/core/Text";
import type { ReactNode } from "react";

export interface MetricTileProps {
  label: string;
  value?: ReactNode;
  children?: ReactNode;
}

/**
 * Compact muted metric tile used inside inspectors, review panels, and region cards.
 * Guaranteed uniform padding, crisp border, and zero overflow.
 */
export function MetricTile({ label, value, children }: MetricTileProps) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-1 rounded-xl border border-[#CBE4D1]/70 bg-[#EBF5EE] px-4 py-3">
      <Text
        type="supporting"
        maxLines={1}
        className="text-[0.75rem] leading-[1.3] font-medium text-[#235347]"
      >
        {label}
      </Text>
      {children ?? (
        <Text
          type="label"
          weight="semibold"
          hasTabularNumbers
          className="text-[0.9375rem] leading-[1.3] text-[#051F20]"
        >
          {value}
        </Text>
      )}
    </div>
  );
}

const COLUMN_CLASSES: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

export function MetricGrid({
  columns = 2,
  children,
}: {
  columns?: 2 | 3 | 4;
  minWidth?: number;
  children: ReactNode;
}) {
  return (
    <div className={`grid w-full min-w-0 gap-3 ${COLUMN_CLASSES[columns]}`}>
      {children}
    </div>
  );
}
