import { Heading, Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";

interface PageTitleProps {
  title: string;
  description?: ReactNode;
}

export function PageTitle({ title, description }: PageTitleProps) {
  return (
    <VStack gap={1}>
      <Heading level={1}>{title}</Heading>
      {description ? <Text color="secondary">{description}</Text> : null}
    </VStack>
  );
}
