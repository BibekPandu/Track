"use client";

import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { HStack } from "@astryxdesign/core/HStack";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Slider } from "@astryxdesign/core/Slider";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";
import {
  FilterTabs,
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

export function SettingsView() {
  const feedback = useFeedback();
  const [settings, setSettings] = useState<TrailWorkspaceSettings>(
    OPTION1_DEFAULT_SETTINGS,
  );

  const handleDefaultLayerChange = (value: string) => {
    if (value === "all" || value === "trails" || value === "gallies") {
      setSettings((prev) => ({ ...prev, defaultMapLayer: value satisfies PathLayerFilter }));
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
        subtitle="Quality thresholds and map defaults"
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
            subtitle="Default map layer"
            fillHeight
          >
            <VStack gap={4}>
              <div className="rounded-xl bg-[#EBF5EE] p-4">
                <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
                  <VStack gap={0.5}>
                    <Text type="label" weight="semibold" className="text-[#051F20]">
                      Default map layer
                    </Text>
                    <Text type="supporting" className="text-[#235347]/85">
                      Initial path category filter applied when opening Overview or Live map.
                    </Text>
                  </VStack>

                  <FilterTabs
                    label="Default map layer"
                    options={PATH_LAYER_OPTIONS}
                    value={settings.defaultMapLayer}
                    onChange={handleDefaultLayerChange}
                  />
                </HStack>
              </div>
            </VStack>
          </SectionCard>
        }
      />
    </PageContainer>
  );
}
