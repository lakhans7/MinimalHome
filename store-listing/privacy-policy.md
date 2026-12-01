# Privacy Policy — Fokus

**Last updated: August 22, 2026**

Fokus ("the app") is a minimalist Android home-screen launcher that helps you run
focused work sessions and timed breaks. This policy explains what data the app
touches and why.

## Data we collect

Fokus does not have a backend server and does not create user accounts. Nothing
described below is transmitted to us — most of it never leaves your device.

| Data | Why we access it | Where it goes |
|---|---|---|
| Approximate location (coarse) | To show local weather on the lock screen | Sent directly from your device to the Open-Meteo weather API (open-meteo.com) to fetch a forecast. We do not receive, log, or store it ourselves. |
| List of installed apps | Fokus is a launcher — it needs to know what's on your device to show your app list and let you choose which apps stay reachable during a focus session | Stays on-device only |
| App usage you generate in Fokus (open counts, focus/break durations) | To show your own stats inside the app (e.g. "Focus: 3h this week") | Stored locally on your device only |
| Notifications | To tell you when a break or focus session ends | Handled entirely by Android; no data sent anywhere |

## Permissions and why the app asks for them

- **Location (approximate)** — lock-screen weather. You can deny this; the app
  just won't show a weather row.
- **Display over other apps** — optional. Only used if you turn on "break
  reminder over apps" in Settings, which shows a full-screen reminder when a
  break ends instead of a notification.
- **Query all installed apps** — required for a launcher to function; lets you
  pick which apps are reachable during focus mode and which are always
  available.
- **Notifications** — to alert you when a timer ends.
- **Set wallpaper** — used once to apply a plain black wallpaper as part of the
  minimal home-screen look.
- **Run in foreground / background** — keeps your focus or break countdown
  accurate while the screen is off or another app is open.

The app declares a couple of permissions used by underlying libraries
(biometric-related) that Fokus's own code does not currently use for any
feature.

## Data we do not collect

We do not collect your name, email, contacts, messages, browsing history,
photos, or biometric data. We do not use analytics or advertising SDKs. We do
not sell or share data with third parties, because we don't collect any to
share.

## Third-party services

- **Open-Meteo** (open-meteo.com) — provides the weather forecast shown on the
  lock screen, using the approximate location your device sends directly to
  it. See Open-Meteo's own terms for how they handle that request.

## Children's privacy

Fokus is not directed at children and does not knowingly collect data from
anyone.

## Changes to this policy

If what the app collects changes, this page will be updated with a new date
at the top.

## Contact

Questions about this policy: lakhanc.ronaldo67@gmail.com
