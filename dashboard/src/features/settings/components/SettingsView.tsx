"use client";

import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Section } from "@astryxdesign/core/Section";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Slider } from "@astryxdesign/core/Slider";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";
import {
  PageContainer,
  PageTitle,
  SectionCard,
  SplitLayout,
} from "@/components/shared";
import {
  OPTION1_DEFAULT_SETTINGS,
  PATH_LAYER_OPTIONS,
  type PathLayerFilter,
  type TrailWorkspaceSettings,
} from "@/features/trail-data";
import { useFeedback } from "@/lib/feedback";
import { type ThemeMode, useThemeMode } from "@/providers";

export function SettingsView() {
  const feedback = useFeedback();
  const { mode, setMode } = useThemeMode();
  const [settings, setSettings] = useState<TrailWorkspaceSettings>(
    OPTION1_DEFAULT_SETTINGS,
  );

  const handleDefaultLayerChange = (value: string) => {
    if (value === "all" || value === "trails" || value === "gallies") {
      setSettings((prev) => ({ ...prev, defaultMapLayer: value satisfies PathLayerFilter }));
    }
  };

  const handleModeChange = (value: string) => {
    if (value === "light" || value === "dark") {
      setMode(value satisfies ThemeMode);
    }
  };

  const handleSave = () => {
    feedback.success(
      `Workspace settings saved (GPS threshold ±${settings.minGpsAccuracyMeters} m, snap ${settings.autoSnapToleranceMeters} m).`,
    );
  };

  const handleReset = () => {
    setSettings(OPTION1_DEFAULT_SETTINGS);
    feedback.success("Restored default pathline review thresholds.");
  };

  return (
    <PageContainer>
      <PageTitle
        title="Settings"
        subtitle="Quality thresholds, map defaults, and theme"
        actions={
          <HStack gap={2} vAlign="center">
            <Button
              label="Reset defaults"
              variant="secondary"
              onClick={handleReset}
            />
            <Button label="Save settings" variant="primary" onClick={handleSave} />
          </HStack>
        }
      />

      <SplitLayout
        ratio="1:1"
        primary={
          <SectionCard
            title="GPS & review thresholds"
            subtitle="Horizontal accuracy gates and snap tolerance"
            fillHeight
          >
            <VStack gap={5}>
              <Slider
                label="GPS accuracy threshold"
                value={settings.minGpsAccuracyMeters}
                onChange={(val: number | [number, number]) => {
                  if (typeof val === "number") {
                    setSettings((prev) => ({ ...prev, minGpsAccuracyMeters: val }));
                  }
                }}
                min={1}
                max={20}
                step={1}
                valueDisplay="text"
                formatValue={(val) => `±${val} m`}
                description="Recordings worse than this horizontal error are flagged Fair or Low."
              />

              <NumberInput
                label="Auto-snap tolerance"
                value={settings.autoSnapToleranceMeters}
                onChange={(val) =>
                  setSettings((prev) => ({ ...prev, autoSnapToleranceMeters: val }))
                }
                min={1}
                max={25}
                step={1}
                units="m"
                hasNumberSteppers
                description="Maximum corridor offset before prompting a manual path merge."
              />

              <Divider />

              <VStack gap={4}>
                <Switch
                  label="Auto-flag low-quality traces"
                  description="Send recordings below 50% confidence directly to the priority review queue."
                  value={settings.autoFlagLowQuality}
                  onChange={(checked) =>
                    setSettings((prev) => ({ ...prev, autoFlagLowQuality: checked }))
                  }
                />
                <Switch
                  label="Require two reviewers for official mountain trails"
                  description="Add a secondary verification step before publishing approved ridge segments."
                  value={settings.requireTwoReviewersForTrails}
                  onChange={(checked) =>
                    setSettings((prev) => ({
                      ...prev,
                      requireTwoReviewersForTrails: checked,
                    }))
                  }
                />
              </VStack>
            </VStack>
          </SectionCard>
        }
        secondary={
          <SectionCard
            title="Workspace preferences"
            subtitle="Default map layer and theme mode"
            fillHeight
          >
            <VStack gap={4}>
              <Section variant="muted" padding={4}>
                <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
                  <VStack gap={0.5}>
                    <Text type="label" weight="semibold">
                      Default map layer
                    </Text>
                    <Text type="supporting" color="secondary">
                      Initial path category filter applied when opening Overview or Live map.
                    </Text>
                  </VStack>

                  <SegmentedControl
                    value={settings.defaultMapLayer}
                    onChange={handleDefaultLayerChange}
                    label="Default map layer"
                    size="sm"
                  >
                    {PATH_LAYER_OPTIONS.map((opt) => (
                      <SegmentedControlItem
                        key={opt.value}
                        value={opt.value}
                        label={opt.label}
                      />
                    ))}
                  </SegmentedControl>
                </HStack>
              </Section>

              <Section variant="muted" padding={4}>
                <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
                  <VStack gap={0.5}>
                    <Text type="label" weight="semibold">
                      Appearance mode
                    </Text>
                    <Text type="supporting" color="secondary">
                      Light or dark workspace appearance.
                    </Text>
                  </VStack>

                  <SegmentedControl
                    value={mode}
                    onChange={handleModeChange}
                    label="Appearance mode"
                    size="sm"
                  >
                    <SegmentedControlItem
                      value="light"
                      label="Light"
                      icon={<Icon icon="track:sun" size="xsm" />}
                    />
                    <SegmentedControlItem
                      value="dark"
                      label="Dark"
                      icon={<Icon icon="track:moon" size="xsm" />}
                    />
                  </SegmentedControl>
                </HStack>
              </Section>
            </VStack>
          </SectionCard>
        }
      />
    </PageContainer>
  );
}
