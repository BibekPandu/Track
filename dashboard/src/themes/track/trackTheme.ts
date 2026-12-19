import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { trackIconRegistry } from "./icons";

export const colorModes = ["light"] as const;

export const trackTheme = defineTheme({
  name: "track",
  extends: neutralTheme,

  typography: {
    scale: { base: 14, ratio: 1.2 },
    body: {
      family: "var(--font-inter)",
      fallbacks:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
    heading: {
      family: "var(--font-space-grotesk)",
      fallbacks:
        'var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      weights: { 3: "bold", 4: "bold" },
    },
    code: {
      family: "var(--font-jetbrains-mono)",
      fallbacks:
        '"SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
  },

  tokens: {
    // Pine & mint palette:
    // #051F20 near-black pine · #0B2B26 dark forest · #163832 deep evergreen
    // #235347 muted spruce    · #8EB69B soft sage   · #DAF1DE pale mint/frost
    "--color-background-body": "#EBF5EE",
    "--color-background-surface": "#FFFFFF",
    "--color-background-card": "#FFFFFF",
    "--color-background-popover": "#FFFFFF",
    "--color-background-muted": "#DAF1DE",
    "--color-background-inverted": "#051F20",

    // Text hierarchy (>= 4.5:1 contrast)
    "--color-text-primary": "#051F20",
    "--color-text-secondary": "#235347",
    "--color-text-disabled": "#5A7B68",
    "--color-text-accent": "#235347",

    // Brand accent (Muted spruce #235347 / Pale mint #DAF1DE)
    "--color-accent": "#235347",
    "--color-accent-muted": "#CBE4D1",
    "--color-on-accent": "#DAF1DE",

    // Icons
    "--color-icon-accent": "#235347",
    "--color-icon-primary": "#051F20",
    "--color-icon-secondary": "#235347",
    "--color-icon-disabled": "#5A7B68",

    // Borders
    "--color-border": "#B5D1BC",
    "--color-border-emphasized": "#8EB69B",
    "--color-border-control": "#8EB69B",

    // Overlays & tracks
    "--color-overlay": "rgba(5, 31, 32, 0.48)",
    "--color-overlay-hover": "rgba(35, 83, 71, 0.08)",
    "--color-overlay-pressed": "rgba(35, 83, 71, 0.14)",
    "--color-neutral": "rgba(5, 31, 32, 0.06)",
    "--color-skeleton": "#CBE4D1",
    "--color-track": "#B5D1BC",
    "--color-tint-hover": "#051F20",

    // Status tokens (harmonized with pine palette, paired with text labels)
    "--color-success": "#235347",
    "--color-success-muted": "#DAF1DE",
    "--color-on-success": "#DAF1DE",
    "--color-on-success-muted": "#0B2B26",
    "--color-text-success": "#163832",

    "--color-warning": "#B57921",
    "--color-warning-muted": "#F5ECD7",
    "--color-on-warning": "#051F20",
    "--color-on-warning-muted": "#5C3D0C",
    "--color-text-warning": "#5C3D0C",

    "--color-error": "#B83B32",
    "--color-error-muted": "#F6DFDD",
    "--color-on-error": "#FFFFFF",
    "--color-on-error-muted": "#7A201A",
    "--color-text-error": "#7A201A",

    "--color-info": "#235347",
    "--color-info-muted": "#DAF1DE",
    "--color-on-info": "#DAF1DE",
    "--color-on-info-muted": "#0B2B26",
    "--color-text-info": "#163832",

    // Harmonized badge / surface palette stops
    "--color-background-blue": "#DAF1DE",
    "--color-border-blue": "#8EB69B",
    "--color-icon-blue": "#235347",
    "--color-text-blue": "#0B2B26",
    "--color-background-green": "#CBE4D1",
    "--color-border-green": "#8EB69B",
    "--color-icon-green": "#163832",
    "--color-text-green": "#0B2B26",

    "--color-background-purple": "#CBE4D1",
    "--color-border-purple": "#8EB69B",
    "--color-icon-purple": "#235347",
    "--color-text-purple": "#0B2B26",

    "--color-background-yellow": "#F5ECD7",
    "--color-border-yellow": "#DEC796",
    "--color-icon-yellow": "#5C3D0C",
    "--color-text-yellow": "#5C3D0C",

    "--color-background-orange": "#F3E4D7",
    "--color-border-orange": "#DEC0A4",
    "--color-icon-orange": "#7A3F14",
    "--color-text-orange": "#7A3F14",

    "--color-background-red": "#F6DFDD",
    "--color-border-red": "#E3B8B4",
    "--color-icon-red": "#7A201A",
    "--color-text-red": "#7A201A",

    "--color-background-gray": "#CBE4D1",
    "--color-border-gray": "#8EB69B",
    "--color-icon-gray": "#235347",
    "--color-text-gray": "#051F20",

    // Map / Chart data tokens (read by <canvas> via useTheme().token())
    "--color-data-categorical-green": "#235347",
    "--color-data-categorical-orange": "#0B2B26",
    "--color-data-categorical-red": "#B83B32",
    "--color-data-categorical-cyan": "#8EB69B",
    "--color-data-orange-3": "#B57921",
    "--color-data-shamrock-1": "#DAF1DE",
    "--color-data-shamrock-2": "#8EB69B",
    "--color-data-shamrock-3": "#235347",

    // Shape & radii
    "--radius-inner": "0.5rem",
    "--radius-element": "0.75rem",
    "--radius-container": "1rem",
    "--radius-page": "1.25rem",

    // Refined pine-tinted elevation shadows (single elevation — no double border)
    "--shadow-low":
      "0 2px 6px rgba(5, 31, 32, 0.04), 0 12px 28px -8px rgba(5, 31, 32, 0.08)",
    "--shadow-med":
      "0 4px 10px rgba(5, 31, 32, 0.06), 0 18px 36px -10px rgba(5, 31, 32, 0.12)",
    "--shadow-high":
      "0 8px 18px rgba(5, 31, 32, 0.08), 0 28px 56px -14px rgba(5, 31, 32, 0.18)",
    "--shadow-inset-hover": "inset 0px 0px 0px 2px rgba(35, 83, 71, 0.24)",
    "--shadow-inset-selected": "inset 0px 0px 0px 2px rgba(35, 83, 71, 0.56)",
  },

  components: {
    card: {
      base: {
        padding: "var(--spacing-5)",
        borderRadius: "1.25rem",
        borderColor: "transparent",
        boxShadow: "var(--shadow-low)",
      },
    },
    section: {
      base: {
        borderRadius: "1rem",
      },
    },
    "side-nav": {
      base: {
        backgroundColor: "#0B2B26",
        borderColor: "#163832",
        "--color-text-primary": "#DAF1DE",
        "--color-text-secondary": "#8EB69B",
        "--color-icon-primary": "#DAF1DE",
        "--color-icon-secondary": "#8EB69B",
      },
    },
    "side-nav-item": {
      base: {
        borderRadius: "0.875rem",
        color: "#DAF1DE",
        "--color-text-primary": "#DAF1DE",
        "--color-icon-primary": "#8EB69B",
        "--color-icon-secondary": "#8EB69B",
      },
      selected: {
        backgroundColor: "#DAF1DE",
        color: "#051F20",
        fontWeight: "600",
        "--color-text-primary": "#051F20",
        "--color-icon-primary": "#051F20",
        "--color-icon-secondary": "#051F20",
      },
    },
    "top-nav": {
      base: {
        backgroundColor: "#FFFFFF",
        borderColor: "transparent",
        boxShadow: "0 1px 0 rgba(5, 31, 32, 0.06)",
        "--color-text-primary": "#051F20",
        "--color-text-secondary": "#235347",
        "--color-icon-primary": "#051F20",
        "--color-icon-secondary": "#235347",
      },
    },
    "segmented-control": {
      base: {
        backgroundColor: "#EBF5EE",
        borderRadius: "0.75rem",
        borderColor: "#B5D1BC",
        borderWidth: "1px",
        padding: "0.25rem",
      },
    },
    "segmented-control-item": {
      base: {
        borderRadius: "0.5rem",
        color: "#163832",
        fontWeight: "500",
      },
      selected: {
        backgroundColor: "#235347",
        color: "#DAF1DE",
        fontWeight: "600",
        boxShadow: "0 2px 6px rgba(5, 31, 32, 0.14)",
        "--color-text-primary": "#DAF1DE",
        "--color-icon-primary": "#DAF1DE",
      },
    },
  },

  icons: trackIconRegistry,
});
