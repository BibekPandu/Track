import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export interface PageContainerProps {
  children: ReactNode;
  maxWidth?: number;
}

/** Standard outer wrapper for every dashboard view so horizontal bounds and vertical rhythm stay uniform. */
export function PageContainer({ children, maxWidth = 1440 }: PageContainerProps) {
  return (
    <VStack gap={6} width="100%" maxWidth={maxWidth}>
      {children}
    </VStack>
  );
}
