/**
 * Design Tokens - Centralized design system
 * Ensures consistency across all screens
 */

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

export const TYPOGRAPHY = {
  // Screen titles
  screenTitle: {
    fontSize: 28,
    fontWeight: "700" as const,
    lineHeight: 34,
  },
  // Section headers
  sectionHeader: {
    fontSize: 18,
    fontWeight: "600" as const,
    lineHeight: 24,
  },
  // Card titles
  cardTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    lineHeight: 22,
  },
  // Body text
  body: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
  },
  // Small text / labels
  label: {
    fontSize: 12,
    fontWeight: "500" as const,
    lineHeight: 16,
  },
  // Meta text (timestamps, versions)
  meta: {
    fontSize: 11,
    fontWeight: "400" as const,
    lineHeight: 14,
  },
  // Button text
  button: {
    fontSize: 14,
    fontWeight: "600" as const,
    lineHeight: 18,
  },
} as const;

export const SHADOWS = {
  // Subtle shadow for cards
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  // Elevated shadow for modals
  elevated: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
} as const;

export const COLORS = {
  // Primary brand color
  primary: "#0a7ea4",
  primaryLight: "#e0f2fe",
  primaryDark: "#075985",

  // Semantic colors
  success: "#22c55e",
  successLight: "#dcfce7",
  warning: "#f59e0b",
  warningLight: "#fef3c7",
  error: "#ef4444",
  errorLight: "#fee2e2",
  info: "#3b82f6",
  infoLight: "#dbeafe",

  // Neutral colors
  background: "#ffffff",
  surface: "#f8fafc",
  border: "#e2e8f0",
  divider: "#e5e7eb",

  // Text colors
  foreground: "#0f172a",
  muted: "#64748b",
  mutedLight: "#94a3b8",

  // Dark mode
  darkBackground: "#0f172a",
  darkSurface: "#1e293b",
  darkBorder: "#334155",
  darkForeground: "#f1f5f9",
  darkMuted: "#cbd5e1",
} as const;

export const ENVIRONMENT_COLORS = {
  dev: "#3b82f6",
  staging: "#f59e0b",
  prod: "#ef4444",
} as const;

export const ANIMATION = {
  // Button press scale
  buttonScale: 0.97,
  // Standard timing
  timing: 200,
  // Haptic feedback styles
  haptic: {
    light: "light" as const,
    medium: "medium" as const,
    heavy: "heavy" as const,
  },
} as const;

export const CARD_PADDING = SPACING.lg;
export const SCREEN_PADDING = SPACING.lg;
export const BUTTON_HEIGHT = 48;
export const INPUT_HEIGHT = 48;
