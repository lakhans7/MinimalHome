export type AppEntry = {
  id: string;
  name: string;
  scheme: string;
  fallback?: string;
  enabled: boolean;
  openCount: number;
};

// Expanded catalog acting as the "list of installed apps" the user picks
// from (max 15). On real Android Linking.openURL hands off to whichever
// installed app handles the scheme.
export const DEFAULT_PRESETS: AppEntry[] = [
  { id: "phone",     name: "Phone",     scheme: "tel:",                fallback: "tel:",                        enabled: true,  openCount: 0 },
  { id: "messages",  name: "Messages",  scheme: "sms:",                fallback: "sms:",                        enabled: true,  openCount: 0 },
  { id: "camera",    name: "Camera",    scheme: "camera://",           fallback: "camera://",                   enabled: true,  openCount: 0 },
  { id: "gmail",     name: "Gmail",     scheme: "googlegmail://",      fallback: "https://mail.google.com",     enabled: true,  openCount: 0 },
  { id: "outlook",   name: "Outlook",   scheme: "ms-outlook://",       fallback: "https://outlook.office.com",  enabled: false, openCount: 0 },
  { id: "teams",     name: "Teams",     scheme: "msteams://",          fallback: "https://teams.microsoft.com", enabled: true,  openCount: 0 },
  { id: "slack",     name: "Slack",     scheme: "slack://open",        fallback: "https://slack.com",           enabled: true,  openCount: 0 },
  { id: "calendar",  name: "Calendar",  scheme: "content://com.android.calendar/time", fallback: "https://calendar.google.com", enabled: true, openCount: 0 },
  { id: "maps",      name: "Maps",      scheme: "geo:0,0",             fallback: "https://maps.google.com",     enabled: true,  openCount: 0 },
  { id: "chrome",    name: "Chrome",    scheme: "googlechrome://",     fallback: "https://www.google.com",      enabled: true,  openCount: 0 },
  { id: "whatsapp",  name: "WhatsApp",  scheme: "whatsapp://",         fallback: "https://wa.me",               enabled: true,  openCount: 0 },
  { id: "paytm",     name: "PayTM",     scheme: "paytmmp://",          fallback: "https://paytm.com",           enabled: true,  openCount: 0 },
  { id: "phonepe",   name: "PhonePe",   scheme: "phonepe://",          fallback: "https://www.phonepe.com",     enabled: true,  openCount: 0 },
  { id: "youtube",   name: "YouTube",   scheme: "vnd.youtube://",      fallback: "https://youtube.com",         enabled: false, openCount: 0 },
  { id: "instagram", name: "Instagram", scheme: "instagram://",        fallback: "https://instagram.com",       enabled: false, openCount: 0 },
  { id: "x",         name: "X",         scheme: "twitter://",          fallback: "https://x.com",               enabled: false, openCount: 0 },
  { id: "linkedin",  name: "LinkedIn",  scheme: "linkedin://",         fallback: "https://www.linkedin.com",    enabled: false, openCount: 0 },
  { id: "spotify",   name: "Spotify",   scheme: "spotify://",          fallback: "https://spotify.com",         enabled: false, openCount: 0 },
  { id: "zoom",      name: "Zoom",      scheme: "zoomus://",           fallback: "https://zoom.us",             enabled: false, openCount: 0 },
  { id: "notes",     name: "Notes",     scheme: "googlekeep://",       fallback: "https://keep.google.com",     enabled: false, openCount: 0 },
  { id: "drive",     name: "Drive",     scheme: "googledrive://",      fallback: "https://drive.google.com",    enabled: false, openCount: 0 },
  { id: "photos",    name: "Photos",    scheme: "googlephotos://",     fallback: "https://photos.google.com",   enabled: false, openCount: 0 },
  { id: "settings",  name: "Settings",  scheme: "app-settings:",       fallback: "app-settings:",               enabled: false, openCount: 0 },
  { id: "files",     name: "Files",     scheme: "content://com.android.externalstorage", fallback: "content://com.android.externalstorage", enabled: false, openCount: 0 },
  { id: "clock",     name: "Clock",     scheme: "clock://",            fallback: "clock://",                    enabled: false, openCount: 0 },
];

export const MAX_ALLOWED_APPS = 15;
