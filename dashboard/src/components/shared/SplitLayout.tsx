import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export type SplitRatio = "1:1" | "2:1" | "1:2";

export interface SplitLayoutProps {
  ratio?: SplitRatio;
  primary: ReactNode;
  secondary: ReactNode;
}

const RATIO_CLASSES: Record<SplitRatio, { primary: string; secondary: string }> = {
  "1:1": {
    primary: "min-w-80 flex-[1_1_420px]",
    secondary: "min-w-80 flex-[1_1_420px]",
  },
  "2:1": {
    primary: "min-w-80 flex-[2_1_480px]",
    secondary: "min-w-72 flex-[1_1_320px]",
  },
  "1:2": {
    primary: "min-w-72 flex-[1_1_320px]",
    secondary: "min-w-80 flex-[2_1_480px]",
  },
};

/**
 * Responsive two-pane layout with equal-height stretching on desktop and clean full-width
 * stacking when space narrows (preventing orphan half-width wrapped panels).
 */
export function SplitLayout({ ratio = "1:1", primary, secondary }: SplitLayoutProps) {
  const classes = RATIO_CLASSES[ratio];
  return (
    <HStack gap={4} vAlign="stretch" wrap="wrap" width="100%">
      <VStack className={classes.primary}>{primary}</VStack>
      <VStack className={classes.secondary}>{secondary}</VStack>
    </HStack>
  );
}
