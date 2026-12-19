import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import type { ReactNode } from "react";

export interface PageTitleProps {
  title: string;
  subtitle?: ReactNode;
  /** Alias for `subtitle` kept for compatibility with existing views. */
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
}

export function PageTitle({
  title,
  subtitle,
  description,
  badge,
  actions,
}: PageTitleProps) {
  const resolvedSubtitle = subtitle ?? description;

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-4 pb-1">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <Heading
            level={1}
            className="text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] text-[#051F20] text-balance"
          >
            {title}
          </Heading>
          {badge}
        </div>
        {resolvedSubtitle ? (
          <Text
            type="body"
            className="max-w-[65ch] text-[0.9375rem] leading-[1.5] text-[#235347] text-pretty"
          >
            {resolvedSubtitle}
          </Text>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
