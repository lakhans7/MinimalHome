# Data Safety Form — answers to enter in Play Console

Play Console path: **App content → Data safety**. This maps Fokus's actual
behavior to the form's questions.

## Does your app collect or share any of the required user data types?
**Yes** (location) — everything else below is "collected" only in the sense
of staying on-device; Play's form still wants location declared because it
leaves the device (goes to Open-Meteo, not to us).

## Location
- **Approximate location**: Collected — Yes
  - Purpose: **App functionality** (weather display)
  - Shared with third parties: **Yes** — shared with Open-Meteo (open-meteo.com)
    to fetch the forecast. Not shared with us; we have no server.
  - Is this data processed ephemerally: **Yes** (sent to fetch weather, not
    stored by us)
  - Is collection required or optional: **Optional** — user can deny the
    permission; app just hides the weather row
- **Precise location**: Not collected (app only requests
  `ACCESS_COARSE_LOCATION`)

## App activity
- **App interactions** (e.g. which apps you open, focus/break durations):
  - Collected: **Yes**, but mark **"Data is not shared"** and check
    **"Data stays on device"** if the form offers that option (Fokus stores
    this in local device storage only — no backend, never transmitted)
  - Purpose: **App functionality** (shows your own stats back to you)

## Personal info, Financial info, Health & fitness, Messages, Photos/videos,
## Audio, Files & docs, Calendar, Contacts, Identifiers, Device or other IDs
**Not collected** — Fokus does not access or transmit any of these.

## Security practices section
- Is all user data encrypted in transit: **Yes** (location request to
  Open-Meteo goes over HTTPS)
- Do you provide a way for users to request data deletion: mark
  **"Not applicable"** or explain — there is no account and no server-side
  data to delete; uninstalling the app removes all local data. If the form
  requires a URL, point it at the privacy policy's contact section.

## Notes for the "installed apps" permission (QUERY_ALL_PACKAGES)
The Data Safety form doesn't have a dedicated category for "list of installed
apps" — this is covered separately by the **Permissions Declaration** step
under **App content → App access / Permissions**, not Data Safety. Since
Fokus registers as a launcher (HOME/LAUNCHER intent filter) and needs the
full app list to build its launcher UI, this is core functionality — select
the **"Launcher apps"** core-use justification if Play Console offers it when
you declare QUERY_ALL_PACKAGES, rather than a generic justification.
