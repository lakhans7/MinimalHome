export type AppEntry = {
  id: string;
  name: string;
  scheme: string;
  fallback?: string;
  // Android package name — preferred launch path on device (more reliable than
  // custom URL schemes, which many apps no longer register).
  packageName?: string;
  enabled: boolean;
  openCount: number;
  // Epoch ms of when the user enabled this app — drives the home ordering.
  // Undefined for apps that have never been selected.
  selectedAt?: number;
};

// The four core utilities are always pinned to the top of the home screen in
// this exact order, regardless of what the user selects. They cannot be
// toggled off and do not count against the selection cap.
export const ESSENTIAL_IDS = ["phone", "messages", "camera", "calendar"] as const;

export function isEssential(id: string): boolean {
  return (ESSENTIAL_IDS as readonly string[]).includes(id);
}

// Expanded catalog acting as the "list of installed apps" the user picks
// from. On Android we prefer packageName / system intents over schemes.
export const DEFAULT_PRESETS: AppEntry[] = [
  { id: "phone",     name: "Phone",     scheme: "tel:",                fallback: "tel:",                        enabled: true,  openCount: 0 },
  { id: "messages",  name: "Messages",  scheme: "sms:",                fallback: "sms:",                        enabled: true,  openCount: 0 },
  { id: "camera",    name: "Camera",    scheme: "camera://",           fallback: "camera://",                   enabled: true,  openCount: 0 },
  { id: "gmail",     name: "Gmail",     scheme: "googlegmail://",      fallback: "https://mail.google.com",     packageName: "com.google.android.gm",                 enabled: true,  openCount: 0 },
  { id: "outlook",   name: "Outlook",   scheme: "ms-outlook://",       fallback: "https://outlook.office.com",  packageName: "com.microsoft.office.outlook",         enabled: false, openCount: 0 },
  { id: "teams",     name: "Teams",     scheme: "msteams://",          fallback: "https://teams.microsoft.com", packageName: "com.microsoft.teams",                  enabled: true,  openCount: 0 },
  { id: "slack",     name: "Slack",     scheme: "slack://open",        fallback: "https://slack.com",           packageName: "com.Slack",                            enabled: true,  openCount: 0 },
  { id: "calendar",  name: "Calendar",  scheme: "content://com.android.calendar/time", fallback: "https://calendar.google.com", enabled: true,  openCount: 0 },
  { id: "maps",      name: "Maps",      scheme: "geo:0,0",             fallback: "https://maps.google.com",     packageName: "com.google.android.apps.maps",         enabled: true,  openCount: 0 },
  { id: "chrome",    name: "Chrome",    scheme: "googlechrome://",     fallback: "https://www.google.com",      packageName: "com.android.chrome",                   enabled: true,  openCount: 0 },
  { id: "whatsapp",  name: "WhatsApp",  scheme: "whatsapp://",         fallback: "https://wa.me",               packageName: "com.whatsapp",                         enabled: true,  openCount: 0 },
  { id: "paytm",     name: "PayTM",     scheme: "paytmmp://",          fallback: "https://paytm.com",           packageName: "net.one97.paytm",                      enabled: true,  openCount: 0 },
  { id: "phonepe",   name: "PhonePe",   scheme: "phonepe://",          fallback: "https://www.phonepe.com",     packageName: "com.phonepe.app",                      enabled: true,  openCount: 0 },
  { id: "youtube",   name: "YouTube",   scheme: "vnd.youtube://",      fallback: "https://youtube.com",         packageName: "com.google.android.youtube",           enabled: false, openCount: 0 },
  { id: "instagram", name: "Instagram", scheme: "instagram://",        fallback: "https://instagram.com",       packageName: "com.instagram.android",                enabled: false, openCount: 0 },
  { id: "x",         name: "X",         scheme: "twitter://",          fallback: "https://x.com",               packageName: "com.twitter.android",                 enabled: false, openCount: 0 },
  { id: "linkedin",  name: "LinkedIn",  scheme: "linkedin://",         fallback: "https://www.linkedin.com",    packageName: "com.linkedin.android",                enabled: false, openCount: 0 },
  { id: "spotify",   name: "Spotify",   scheme: "spotify://",          fallback: "https://spotify.com",         packageName: "com.spotify.music",                   enabled: false, openCount: 0 },
  { id: "zoom",      name: "Zoom",      scheme: "zoomus://",           fallback: "https://zoom.us",             packageName: "us.zoom.videomeetings",               enabled: false, openCount: 0 },
  { id: "notes",     name: "Notes",     scheme: "googlekeep://",       fallback: "https://keep.google.com",     packageName: "com.google.android.keep",             enabled: false, openCount: 0 },
  { id: "drive",     name: "Drive",     scheme: "googledrive://",      fallback: "https://drive.google.com",    packageName: "com.google.android.apps.docs",        enabled: false, openCount: 0 },
  { id: "photos",    name: "Photos",    scheme: "googlephotos://",     fallback: "https://photos.google.com",   packageName: "com.google.android.apps.photos",      enabled: false, openCount: 0 },
  { id: "settings",  name: "Settings",  scheme: "app-settings:",       fallback: "app-settings:",               packageName: "com.android.settings",                enabled: false, openCount: 0 },
  { id: "files",     name: "Files",     scheme: "content://com.android.externalstorage", fallback: "content://com.android.externalstorage", packageName: "com.google.android.documentsui", enabled: false, openCount: 0 },
  { id: "clock",     name: "Clock",     scheme: "clock://",            fallback: "clock://",                    packageName: "com.google.android.deskclock",         enabled: false, openCount: 0 },
];

// Max number of NON-essential apps the user may select. The 4 essentials are
// always present on top of these.
export const MAX_ALLOWED_APPS = 12;
