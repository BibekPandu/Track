import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { trackIconRegistry } from "./icons";

export const colorModes = ["light", "dark"] as const;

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
    // Cool airy lavender-slate workspace canvas (light default + deep indigo-slate dark)
    "--color-background-body": ["#F3F4FA", "#0D101B"],
    "--color-background-surface": ["#FFFFFF", "#151929"],
    "--color-background-card": ["#FFFFFF", "#151929"],
    "--color-background-popover": ["#FFFFFF", "#1A1F33"],
    "--color-background-muted": ["#ECEEF8", "#1D2236"],
    "--color-background-inverted": ["#15182B", "#EEF0FA"],

    // Text hierarchy (>= 4.5:1 contrast)
    "--color-text-primary": ["#15182B", "#EEF0FA"],
    "--color-text-secondary": ["#606680", "#9EA4C2"],
    "--color-text-disabled": ["#8F95AD", "#575E7A"],
    "--color-text-accent": ["#4B45D6", "#9E99FF"],

    // Brand accent (Indigo / Pathline violet-blue)
    "--color-accent": ["#5B54F5", "#8B84FF"],
    "--color-accent-muted": ["#ECEBFF", "#24214C"],
    "--color-on-accent": ["#FFFFFF", "#0D101B"],

    // Icons
    "--color-icon-accent": ["#5B54F5", "#8B84FF"],
    "--color-icon-primary": ["#15182B", "#EEF0FA"],
    "--color-icon-secondary": ["#606680", "#9EA4C2"],
    "--color-icon-disabled": ["#8F95AD", "#575E7A"],

    // Borders
    "--color-border": ["#E6E8F2", "#262B42"],
    "--color-border-emphasized": ["#D5D8E8", "#353C5C"],
    "--color-border-control": ["#C8CCE0", "#424A70"],

    // Overlays & tracks
    "--color-overlay": ["rgba(21, 24, 43, 0.42)", "rgba(5, 7, 14, 0.74)"],
    "--color-overlay-hover": ["rgba(91, 84, 245, 0.06)", "rgba(139, 132, 255, 0.10)"],
    "--color-overlay-pressed": ["rgba(91, 84, 245, 0.12)", "rgba(139, 132, 255, 0.18)"],
    "--color-neutral": ["rgba(21, 24, 43, 0.06)", "rgba(238, 240, 250, 0.10)"],
    "--color-skeleton": ["#E6E8F2", "#262B42"],
    "--color-track": ["#DFE2F0", "#2C324D"],
    "--color-tint-hover": ["#15182B", "#EEF0FA"],

    // Status tokens (always paired with explicit text labels in UI)
    "--color-success": ["#16945A", "#34D399"],
    "--color-success-muted": ["#E1F5EB", "#14382A"],
    "--color-on-success": ["#FFFFFF", "#0D101B"],
    "--color-on-success-muted": ["#0F6B40", "#9AF0C7"],
    "--color-text-success": ["#0F6B40", "#34D399"],

    "--color-warning": ["#D98218", "#FBBF24"],
    "--color-warning-muted": ["#FDF1DB", "#3A2B12"],
    "--color-on-warning": ["#15182B", "#0D101B"],
    "--color-on-warning-muted": ["#854C06", "#FDF1DB"],
    "--color-text-warning": ["#854C06", "#FBBF24"],

    "--color-error": ["#C93B32", "#F87171"],
    "--color-error-muted": ["#FBE3E1", "#3D1B1E"],
    "--color-on-error": ["#FFFFFF", "#0D101B"],
    "--color-on-error-muted": ["#8F221B", "#FBE3E1"],
    "--color-text-error": ["#8F221B", "#F87171"],

    // Harmonized badge / surface palette stops
    "--color-background-green": ["#E1F5EB", "#14382A"],
    "--color-border-green": ["#B9E5CE", "#235A43"],
    "--color-icon-green": ["#0F6B40", "#34D399"],
    "--color-text-green": ["#0F6B40", "#9AF0C7"],

    "--color-background-purple": ["#ECEBFF", "#24214C"],
    "--color-border-purple": ["#CBC7FC", "#443E91"],
    "--color-icon-purple": ["#4B45D6", "#9E99FF"],
    "--color-text-purple": ["#3B35B5", "#CFCBFF"],

    "--color-background-yellow": ["#FDF1DB", "#3A2B12"],
    "--color-border-yellow": ["#F0D49B", "#5E461C"],
    "--color-icon-yellow": ["#854C06", "#FBBF24"],
    "--color-text-yellow": ["#854C06", "#FDF1DB"],

    "--color-background-orange": ["#FCE7DC", "#3E2216"],
    "--color-border-orange": ["#F5C5AD", "#693822"],
    "--color-icon-orange": ["#B84A14", "#FB923C"],
    "--color-text-orange": ["#94390C", "#FCE7DC"],

    "--color-background-red": ["#FBE3E1", "#3D1B1E"],
    "--color-border-red": ["#EFC0BC", "#662C30"],
    "--color-icon-red": ["#8F221B", "#F87171"],
    "--color-text-red": ["#8F221B", "#FBE3E1"],

    "--color-background-gray": ["#ECEEF8", "#1D2236"],
    "--color-border-gray": ["#D5D8E8", "#353C5C"],
    "--color-icon-gray": ["#606680", "#9EA4C2"],
    "--color-text-gray": ["#15182B", "#EEF0FA"],

    // Map / Chart data tokens (read by <canvas> via useTheme().token())
    "--color-data-categorical-green": ["#16945A", "#34D399"],
    "--color-data-categorical-orange": ["#5B54F5", "#8B84FF"],
    "--color-data-categorical-red": ["#C93B32", "#F87171"],
    "--color-data-categorical-cyan": ["#C7DCF5", "#243E5C"],
    "--color-data-orange-3": ["#D98218", "#FBBF24"],
    "--color-data-shamrock-1": ["#EEF0F9", "#171C2E"],
    "--color-data-shamrock-2": ["#D5DAF0", "#29314D"],
    "--color-data-shamrock-3": ["#C7C4FA", "#37327A"],

    // Shape & radii
    "--radius-inner": "0.5rem",
    "--radius-element": "0.75rem",
    "--radius-container": "1rem",
    "--radius-page": "1.25rem",

    // Airy light-first shadows + crisp dark rim
    "--shadow-low":
      "0 1px 2px light-dark(rgba(21, 24, 43, 0.04), rgba(0, 0, 0, 0.28)), " +
      "0 6px 16px light-dark(rgba(21, 24, 43, 0.04), rgba(0, 0, 0, 0.36)), " +
      "inset 0 0 0 1px light-dark(transparent, rgba(255, 255, 255, 0.05))",
    "--shadow-med":
      "0 2px 6px light-dark(rgba(21, 24, 43, 0.05), rgba(0, 0, 0, 0.38)), " +
      "0 10px 24px light-dark(rgba(21, 24, 43, 0.07), rgba(0, 0, 0, 0.48)), " +
      "inset 0 0 0 1px light-dark(transparent, rgba(255, 255, 255, 0.07))",
    "--shadow-high":
      "0 4px 10px light-dark(rgba(21, 24, 43, 0.07), rgba(0, 0, 0, 0.48)), " +
      "0 18px 36px light-dark(rgba(21, 24, 43, 0.10), rgba(0, 0, 0, 0.62)), " +
      "inset 0 0 0 1px light-dark(transparent, rgba(255, 255, 255, 0.09))",
    "--shadow-inset-hover":
      "inset 0px 0px 0px 2px light-dark(rgba(91, 84, 245, 0.24), rgba(139, 132, 255, 0.28))",
    "--shadow-inset-selected":
      "inset 0px 0px 0px 2px light-dark(rgba(91, 84, 245, 0.56), rgba(139, 132, 255, 0.58))",
  },

  components: {
    card: {
      base: {
        padding: "var(--spacing-5)",
        borderRadius: "var(--radius-container)",
        borderColor: "var(--color-border)",
        boxShadow: "var(--shadow-low)",
      },
    },
    section: {
      base: {
        padding: "var(--spacing-5)",
        borderRadius: "var(--radius-container)",
      },
    },
    "side-nav": {
      base: {
        backgroundColor: "var(--color-background-surface)",
        borderColor: "var(--color-border)",
      },
    },
    "side-nav-item": {
      base: {
        borderRadius: "var(--radius-element)",
      },
      selected: {
        backgroundColor: "var(--color-accent)",
        color: "var(--color-on-accent)",
        fontWeight: "600",
        "--color-text-primary": "var(--color-on-accent)",
        "--color-icon-primary": "var(--color-on-accent)",
        "--color-icon-secondary": "var(--color-on-accent)",
      },
    },
    "top-nav": {
      base: {
        backgroundColor: "var(--color-background-surface)",
        borderColor: "var(--color-border)",
      },
    },
    "segmented-control": {
      base: {
        backgroundColor: "var(--color-background-muted)",
        borderRadius: "var(--radius-element)",
      },
    },
    "segmented-control-item": {
      selected: {
        backgroundColor: "var(--color-background-surface)",
        color: "var(--color-text-primary)",
        boxShadow: "var(--shadow-low)",
      },
    },
  },

  icons: trackIconRegistry,
});
