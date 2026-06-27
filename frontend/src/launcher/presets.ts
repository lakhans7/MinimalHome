export type AppEntry = {
  id: string;
  name: string;
  // Primary deep link scheme to try first.
  scheme: string;
  // Optional fallback web URL.
  fallback?: string;
  // Whether enabled in the launcher.
  enabled: boolean;
  // Whether this app is considered "essential" during Focus Mode.
  essential: boolean;
  // True for user-added custom entries.
  custom?: boolean;
};

// Curated catalog for "Minimal App for Professionals".
// schemes are best-effort; Linking.canOpenURL is gated on Android by the
// queries field in app.json — we attempt openURL anyway and catch errors.
export const DEFAULT_PRESETS: AppEntry[] = [
  { id: "phone",     name: "Phone",     scheme: "tel:",                fallback: "tel:",                     enabled: true,  essential: true  },
  { id: "messages",  name: "Messages",  scheme: "sms:",                fallback: "sms:",                     enabled: true,  essential: true  },
  { id: "camera",    name: "Camera",    scheme: "camera://",           fallback: "camera://",                enabled: true,  essential: false },
  { id: "gmail",     name: "Gmail",     scheme: "googlegmail://",      fallback: "https://mail.google.com",  enabled: true,  essential: true  },
  { id: "outlook",   name: "Outlook",   scheme: "ms-outlook://",       fallback: "https://outlook.office.com", enabled: false, essential: true },
  { id: "teams",     name: "Teams",     scheme: "msteams://",          fallback: "https://teams.microsoft.com", enabled: true,  essential: true },
  { id: "slack",     name: "Slack",     scheme: "slack://open",        fallback: "https://slack.com",        enabled: true,  essential: true  },
  { id: "calendar",  name: "Calendar",  scheme: "content://com.android.calendar/time", fallback: "https://calendar.google.com", enabled: true, essential: true },
  { id: "maps",      name: "Maps",      scheme: "geo:0,0",             fallback: "https://maps.google.com",  enabled: true,  essential: false },
  { id: "notes",     name: "Notes",     scheme: "googlekeep://",       fallback: "https://keep.google.com",  enabled: true,  essential: false },
  { id: "paytm",     name: "PayTM",     scheme: "paytmmp://",          fallback: "https://paytm.com",        enabled: true,  essential: false },
  { id: "phonepe",   name: "PhonePe",   scheme: "phonepe://",          fallback: "https://www.phonepe.com",  enabled: true,  essential: false },
  { id: "whatsapp",  name: "WhatsApp",  scheme: "whatsapp://",         fallback: "https://wa.me",            enabled: false, essential: false },
  { id: "zoom",      name: "Zoom",      scheme: "zoomus://",           fallback: "https://zoom.us",          enabled: false, essential: true  },
  { id: "linkedin",  name: "LinkedIn",  scheme: "linkedin://",         fallback: "https://www.linkedin.com", enabled: false, essential: false },
];
