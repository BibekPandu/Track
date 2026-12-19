import type { ReactNode } from "react";

export interface BentoCardProps {
  padding?: 4 | 5 | 6;
  fillHeight?: boolean;
  className?: string;
  children: ReactNode;
}

const PADDING_CLASSES: Record<4 | 5 | 6, string> = {
  4: "p-5",
  5: "p-6",
  6: "p-7",
};

/**
 * Clean elevated white bento surface card with guaranteed internal padding
 * and subtle sage hairline border.
 */
export function BentoCard({
  padding = 5,
  fillHeight = false,
  className,
  children,
}: BentoCardProps) {
  const mergedClassName = [
    "flex w-full min-w-0 flex-col rounded-[20px] border border-[#CBE4D1]/70 bg-white shadow-[0_2px_8px_rgba(5,31,32,0.04),0_12px_28px_-10px_rgba(5,31,32,0.08)]",
    PADDING_CLASSES[padding],
    fillHeight ? "h-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={mergedClassName}>{children}</div>;
}
