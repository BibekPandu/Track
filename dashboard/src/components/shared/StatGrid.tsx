import { Badge, type BadgeVariant } from "@astryxdesign/core/Badge";
import { Text } from "@astryxdesign/core/Text";
import type { ReactNode } from "react";

export interface StatItem {
  id: string;
  label: string;
  value: string | number;
  badge?: {
    label: string;
    variant?: BadgeVariant;
  };
  helper?: string;
  trailing?: ReactNode;
}

/** Single KPI card with guaranteed padding, crisp border, and tabular numerals. */
export function StatCard({ item }: { item: StatItem }) {
  return (
    <div className="flex h-full min-w-0 items-end justify-between gap-4 rounded-[20px] border border-[#CBE4D1]/70 bg-white p-5 shadow-[0_2px_8px_rgba(5,31,32,0.04),0_12px_28px_-10px_rgba(5,31,32,0.08)]">
      <div className="flex h-full min-w-0 flex-col justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Text type="label" className="text-[0.8125rem] font-medium text-[#235347]">
            {item.label}
          </Text>
          <Text
            type="display-2"
            weight="bold"
            hasTabularNumbers
            className="text-[1.75rem] leading-[1.1] tracking-[-0.025em] text-[#051F20]"
          >
            {item.value}
          </Text>
        </div>

        {item.badge ? (
          <div>
            <Badge label={item.badge.label} variant={item.badge.variant ?? "neutral"} />
          </div>
        ) : item.helper ? (
          <Text type="supporting" className="text-[0.75rem] text-[#235347]/80">
            {item.helper}
          </Text>
        ) : null}
      </div>

      {item.trailing ? <div className="shrink-0">{item.trailing}</div> : null}
    </div>
  );
}

/** Responsive 1-to-4 column KPI summary row with explicit gaps and uniform card heights. */
export function StatGrid({ items }: { items: readonly StatItem[] }) {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <StatCard key={item.id} item={item} />
      ))}
    </div>
  );
}
