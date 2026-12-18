"use client";

import { Button } from "@astryxdesign/core/Button";
import { Center } from "@astryxdesign/core/Center";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Spinner } from "@astryxdesign/core/Spinner";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <Center axis="both" padding={8}>
      <Spinner size="lg" aria-label={label} />
    </Center>
  );
}

export function EmptyBlock({
  title,
  description,
  icon,
  actions,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
}) {
  return <EmptyState title={title} description={description} icon={icon} actions={actions} />;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      icon={<Icon icon="error" size="lg" color="error" />}
      title="Could not load data"
      description={message}
      actions={onRetry ? <Button label="Retry" variant="secondary" onClick={onRetry} /> : undefined}
    />
  );
}

export function ForbiddenState() {
  return (
    <EmptyState
      icon={<Icon icon="warning" size="lg" color="warning" />}
      title="No access"
      description="Your role does not include this screen. Ask an administrator if you need it."
    />
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <VStack gap={3} paddingBlock={2} role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} height={40} index={index} />
      ))}
    </VStack>
  );
}
