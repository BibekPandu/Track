import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import type { ReactNode } from "react";

export interface SectionCardProps {
  title: string;
  subtitle?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  fillHeight?: boolean;
  padding?: 4 | 5 | 6;
  children: ReactNode;
}

const PADDING_CLASSES: Record<4 | 5 | 6, string> = {
  4: "p-5",
  5: "p-6",
  6: "p-7",
};

/**
 * Standard elevated white surface card with guaranteed internal padding,
 * crisp visual hierarchy, optional footer rule, and strict overflow containment.
 */
export function SectionCard({
  title,
  subtitle,
  badge,
  actions,
  footer,
  fillHeight = false,
  padding = 5,
  children,
}: SectionCardProps) {
  return (
    <section
      className={`flex w-full min-w-0 flex-col justify-between gap-5 overflow-hidden rounded-[20px] border border-[#CBE4D1]/70 bg-white shadow-[0_2px_8px_rgba(5,31,32,0.04),0_12px_28px_-10px_rgba(5,31,32,0.08)] ${PADDING_CLASSES[padding]} ${
        fillHeight ? "h-full" : ""
      }`}
    >
      <div className="flex w-full min-w-0 flex-col gap-5">
        <div className="flex w-full min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <Heading
                level={2}
                className="text-[1.0625rem] leading-[1.25] font-bold tracking-[-0.015em] text-[#051F20]"
              >
                {title}
              </Heading>
              {badge}
            </div>
            {subtitle ? (
              <Text type="supporting" className="text-[0.8125rem] leading-[1.45] text-[#235347]/80">
                {subtitle}
              </Text>
            ) : null}
          </div>

          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              {actions}
            </div>
          ) : null}
        </div>

        <div className="flex w-full min-w-0 flex-col gap-5">{children}</div>
      </div>

      {footer ? (
        <div className="flex w-full min-w-0 flex-col gap-4 border-t border-[#EBF5EE] pt-4">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
