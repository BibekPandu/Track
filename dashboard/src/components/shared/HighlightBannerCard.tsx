import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon, type NamespacedIconName } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import NextLink from "next/link";

export interface HighlightBannerCardProps {
  icon: NamespacedIconName;
  title: string;
  description: string;
  actionLabel: string;
  actionHref?: string;
  onAction?: () => void;
  fillHeight?: boolean;
}

/**
 * Signature dark-forest (#0B2B26) callout card echoing the reference layout's vertical accent tile.
 * Guaranteed internal padding, centered rhythm, and high-contrast mint action button.
 */
export function HighlightBannerCard({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  fillHeight = true,
}: HighlightBannerCardProps) {
  return (
    <div
      className={`flex w-full min-w-0 flex-col items-center justify-between gap-6 rounded-[24px] bg-[#0B2B26] p-6 text-[#DAF1DE] shadow-[0_18px_40px_-14px_rgba(5,31,32,0.42)] ${
        fillHeight ? "h-full" : ""
      }`}
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#163832] ring-1 ring-[#8EB69B]/25">
          <Icon icon={icon} size="md" className="text-[#DAF1DE]" />
        </div>

        <Heading
          level={2}
          className="text-center text-[1.25rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#DAF1DE] text-balance"
        >
          {title}
        </Heading>

        <Text
          type="supporting"
          className="max-w-[24ch] text-center leading-[1.5] text-[#8EB69B] text-pretty"
        >
          {description}
        </Text>
      </div>

      {actionHref ? (
        <Button
          as={NextLink}
          href={actionHref}
          label={actionLabel}
          variant="secondary"
          className="min-h-10 w-full rounded-xl border-0 bg-[#DAF1DE] font-semibold text-[#051F20] hover:bg-[#CBE4D1]"
        />
      ) : (
        <Button
          label={actionLabel}
          variant="secondary"
          onClick={onAction}
          className="min-h-10 w-full rounded-xl border-0 bg-[#DAF1DE] font-semibold text-[#051F20] hover:bg-[#CBE4D1]"
        />
      )}
    </div>
  );
}
