# Minimal Pro Launcher — PRD

## Vision
A distraction-free "minimal mode" home screen for professionals. Inspired by
Nova / Niagara / Light Phone — typography-led, no app icons, no chrome. Built
with Expo so it can be set as the user's Android default launcher after the
APK is generated from the platform's Publish flow.

## User choices (confirmed)
- 1c — Pre-defined curated catalog + toggle on/off + custom deep-link entries
- 2  — Light / Dark mode toggle (plus Auto = system)
- 3c — Focus Mode toggle: during configured work hours non-essential apps are hidden
- 4  — Local AsyncStorage only (no backend sync)

## Screens
1. **Launcher Home (`/`)** — Oversized clock, date · battery, optional FOCUS
   pill, single-column text app list, footer with `APPS (n)` and
   `SETTINGS →` links.
2. **Manage Apps (`/manage`)** — Toggle each preset on/off, mark essential vs
   non-essential, add custom entry (name + scheme/url), delete custom entries.
3. **Settings (`/settings`)** — Theme (Light/Dark/Auto), Focus Mode toggle +
   Start/End hour cycler, link to Manage Apps, Reset to defaults.

## Behavior
- Tapping an app row calls `Linking.openURL(scheme)`; on failure tries
  the optional `fallback` URL. Schemes like `tel:`, `sms:`, `googlegmail://`,
  `msteams://`, `slack://`, `paytmmp://`, `phonepe://`, etc. open the real
  installed apps on Android.
- Focus Mode evaluates current hour against the user-configured `start..end`
  window (supports overnight). When active, only `essential` apps render and
  the `FOCUS` pill is shown.
- Theme is reactive — switching propagates instantly through every screen.
- All state persists in AsyncStorage under `minimal-launcher/state/v1`.
- Battery % comes from `expo-battery`; falls back to `BAT —` if unavailable
  (e.g. web preview).

## Out of scope (Expo Go limitation)
- True home-button replacement at OS level requires native Android
  `CATEGORY_HOME` intent filter — only available after exporting an APK and
  selecting Minimal Pro in Android's "Default apps → Home app" settings.
