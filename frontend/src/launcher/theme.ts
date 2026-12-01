import { Platform } from "react-native";

export type ThemeMode = "light" | "dark";

export const palette = {
  light: {
    surface: "#FFFFFF",
    onSurface: "#000000",
    surfaceSecondary: "#F5F5F5",
    onSurfaceSecondary: "#1C1C1E",
    surfaceTertiary: "#E5E5EA",
    surfaceInverse: "#000000",
    onSurfaceInverse: "#FFFFFF",
    brandPrimary: "#000000",
    onBrandPrimary: "#FFFFFF",
    muted: "#8E8E93",
    border: "#E5E5EA",
    borderStrong: "#000000",
    divider: "#E5E5EA",
    error: "#FF3B30",
  },
  dark: {
    surface: "#000000",
    onSurface: "#FFFFFF",
    surfaceSecondary: "#121212",
    onSurfaceSecondary: "#E5E5EA",
    surfaceTertiary: "#1C1C1E",
    surfaceInverse: "#FFFFFF",
    onSurfaceInverse: "#000000",
    brandPrimary: "#FFFFFF",
    onBrandPrimary: "#000000",
    muted: "#8E8E93",
    border: "#2C2C2E",
    borderStrong: "#FFFFFF",
    divider: "#2C2C2E",
    error: "#FF453A",
  },
} as const;

// Widened to `string` per key rather than `(typeof palette)["light"]`: the
// latter locks every field to the light theme's exact literal hex values
// (`palette` is `as const`), so `dark`'s own literals (e.g. surface:
// "#000000" vs light's "#FFFFFF") fail to type-check as a Palette even
// though they're the same shape — and any `colors.foo === "#000000"` check
// against a `Palette`-typed value gets flagged as an impossible comparison
// even when `colors` is genuinely the dark palette at runtime.
export type Palette = { readonly [K in keyof (typeof palette)["light"]]: string };

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const fontSize = {
  sm: 12,
  base: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 48,
  display: 72,
};

// Brutalist look without depending on remote fonts: use platform-native
// sans (display) and monospace (mono caption). Heavy weight + uppercase
// + letter spacing gives the intended typographic character.
export const fonts = {
  display: Platform.select({
    ios: "Helvetica Neue",
    android: "sans-serif",
    default: "System",
  }) as string,
  mono: Platform.select({
    ios: "Menlo",
    android: "monospace",
    default: "monospace",
  }) as string,
};
