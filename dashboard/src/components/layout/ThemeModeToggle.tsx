"use client";

import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { type ThemeMode, useThemeMode } from "@/providers";

export function ThemeModeToggle() {
  const { mode, setMode } = useThemeMode();

  const handleChange = (value: string) => {
    if (value === "light" || value === "dark") {
      setMode(value satisfies ThemeMode);
    }
  };

  return (
    <SegmentedControl value={mode} onChange={handleChange} label="Color mode" size="sm">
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
  );
}
