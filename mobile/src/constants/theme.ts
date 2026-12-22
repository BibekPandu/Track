import tokens from './theme.tokens.json';

export const COLORS = tokens;

export type ColorScheme = keyof typeof COLORS;
export type AppColors = (typeof COLORS)[ColorScheme];
