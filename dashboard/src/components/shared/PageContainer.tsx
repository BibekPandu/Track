import type { ReactNode } from "react";

export interface PageContainerProps {
  children: ReactNode;
  maxWidth?: number;
}

/**
 * Standard outer wrapper for every dashboard view.
 * Enforces explicit vertical rhythm (gap-6) and horizontal containment (min-w-0).
 */
export function PageContainer({ children, maxWidth = 1440 }: PageContainerProps) {
  return (
    <div
      className="flex w-full min-w-0 flex-col gap-6"
      style={{ maxWidth }}
    >
      {children}
    </div>
  );
}
