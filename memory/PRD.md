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
   pill, single-column text app list, footer with `APPS (n)`, `LOCK`, and
   `SETTINGS →` links. Tapping the clock also opens Lock Mode.
2. **Manage Apps (`/manage`)** — Toggle each preset on/off, mark essential vs
   non-essential, add custom entry (name + scheme/url), delete custom entries.
3. **Settings (`/settings`)** — Theme (Light/Dark/Auto), Focus Mode toggle +
   Start/End hour cycler, link to Manage Apps, Reset to defaults.
4. **Lock Mode (`/lock`)** — Distraction-free overlay screen:
   - Giant 128pt clock + full date
   - "Control Panel" with two large buttons: **Wi-Fi** opens
     `ACTION_WIFI_SETTINGS` intent, **Data** opens
     `ACTION_DATA_USAGE_SETTINGS` (falls back to Wireless Settings → app
     settings). On iOS / web both fall back to `Linking.openSettings()`.
   - **Notifications** stream — user-typed reminders, persisted in
     AsyncStorage; tap ✕ to dismiss.
   - `EXIT ↑` returns to the launcher.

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

## Out of scope (Android platform limits — not Expo)
- **Replacing the OS lock screen:** Google removed this API in Android 5.0.
  No third-party launcher (Nova included) can do this. Our `/lock` route is
  an in-app dashboard the user can leave open; it's not the OS lockscreen.
- **Replacing the notification shade / Quick Settings panel:** Owned by
  SystemUI; not replaceable. We provide an in-app "Control Panel" with
  Wi-Fi / Data shortcuts that jump to the corresponding OS Settings page.
- **Reading other apps' notifications** for the lock-mode stream requires
  `NotificationListenerService` (native Android only). Today we use
  user-typed reminders.

## Out of scope (Expo Go limitation)
- True home-button replacement at OS level requires native Android
  `CATEGORY_HOME` intent filter — only available after exporting an APK and
  selecting Minimal Pro in Android's "Default apps → Home app" settings.
