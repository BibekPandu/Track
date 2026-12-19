"use client";

import { HStack } from "@astryxdesign/core/HStack";
import { Section } from "@astryxdesign/core/Section";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { ReactNode } from "react";

export interface FilterToolbarProps {
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    label: string;
    width?: number;
  };
  filters?: ReactNode;
  actions?: ReactNode;
}

/** Standard horizontal filter bar placed directly beneath PageTitle. */
export function FilterToolbar({ search, filters, actions }: FilterToolbarProps) {
  return (
    <Section variant="muted" paddingInline={4} paddingBlock={3}>
      <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
        <HStack gap={3} vAlign="center" wrap="wrap">
          {search ? (
            <TextInput
              type="search"
              label={search.label}
              isLabelHidden
              placeholder={search.placeholder}
              startIcon="search"
              hasClear
              width={search.width ?? 240}
              value={search.value}
              onChange={search.onChange}
            />
          ) : null}
          {filters}
        </HStack>
        {actions ? (
          <HStack gap={3} vAlign="center" wrap="wrap">
            {actions}
          </HStack>
        ) : null}
      </HStack>
    </Section>
  );
}
