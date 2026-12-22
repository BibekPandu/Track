const colors = require('./src/constants/theme.tokens.json');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        canvas: colors.light.canvas,
        'canvas-dark': colors.dark.canvas,
        surface: colors.light.surface,
        'surface-dark': colors.dark.surface,
        'surface-alt': colors.light.surfaceAlt,
        'surface-alt-dark': colors.dark.surfaceAlt,
        ink: colors.light.ink,
        'ink-dark': colors.dark.ink,
        muted: colors.light.muted,
        'muted-dark': colors.dark.muted,
        primary: colors.light.primary,
        'primary-dark': colors.dark.primary,
        'on-primary': colors.light.onPrimary,
        'on-primary-dark': colors.dark.onPrimary,
        border: colors.light.border,
        'border-dark': colors.dark.border,
        error: colors.light.error,
        'error-dark': colors.dark.error,
        'error-surface': colors.light.errorSurface,
        'error-surface-dark': colors.dark.errorSurface,
      },
    },
  },
};
