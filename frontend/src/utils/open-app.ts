import * as IntentLauncher from "expo-intent-launcher";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import { RNLauncherKitHelper } from "react-native-launcher-kit";

import { AppEntry } from "@/src/launcher/presets";
import { openNativeCamera } from "@/src/utils/break-overlay";

/**
 * Opens a launcher catalog app the Android-native way.
 *
 * Home previously used Linking.openURL with schemes like `camera://`, which
 * most phones do not handle — so Camera / Phone / Messages / Calendar appeared
 * broken. Essentials now fire standard system intents; everything else prefers
 * a package name launch, then falls back to URL schemes.
 */
export async function openLauncherApp(app: AppEntry): Promise<void> {
  if (Platform.OS === "android") {
    if (await openEssentialByIntent(app.id)) return;
    if (app.packageName && (await launchByPackage(app.packageName))) return;
  }

  const targets = [app.scheme, app.fallback].filter(
    (v): v is string => !!v && v.length > 0
  );
  for (const url of targets) {
    try {
      const can = await Linking.canOpenURL(url).catch(() => true);
      if (!can) continue;
      await Linking.openURL(url);
      return;
    } catch {
      /* try next */
    }
  }
}

async function launchByPackage(packageName: string): Promise<boolean> {
  // launchApplication is fire-and-forget (returns void) AND, on the native
  // side, catches and merely logs its own failures (see this library's
  // AppLauncher.kt — "Failed to create launch intent" is a Log.e, never
  // rethrown) — so it NEVER throws and NEVER signals failure back to JS,
  // even for a package that isn't installed. An earlier fix here trusted
  // "didn't throw == success", which meant a not-installed app silently
  // did nothing: launchByPackage always reported success, so
  // openLauncherApp returned immediately and never reached the
  // URL-scheme fallback below. isPackageInstalled() is the one API this
  // library actually gives a real answer from, so check it first.
  try {
    const installed = await RNLauncherKitHelper.checkIfPackageInstalled(packageName);
    if (!installed) return false;
    RNLauncherKitHelper.launchApplication(packageName);
    return true;
  } catch {
    return false;
  }
}

async function openEssentialByIntent(id: string): Promise<boolean> {
  try {
    switch (id) {
      case "phone":
        // Opens the dialer (default Phone app) — works even with an empty number.
        await IntentLauncher.startActivityAsync("android.intent.action.DIAL", {
          data: "tel:",
        });
        return true;
      case "messages":
        // CATEGORY_APP_MESSAGING is a loose, multi-app category many chat
        // apps (WhatsApp included) self-register under for OS "default
        // apps" pickers -- it is NOT Android's actual default-SMS-app
        // concept, so an implicit intent against it can resolve to
        // whatever messaging app the device considers a match, not
        // necessarily the SMS app (reported: opened WhatsApp on a device
        // that has it installed). "sms:" is routed by Android specifically
        // to the phone's actual default SMS app, which is deterministic.
        await Linking.openURL("sms:");
        return true;
      case "camera":
        return await openNativeCamera();
      case "calendar":
        await IntentLauncher.startActivityAsync("android.intent.action.MAIN", {
          category: "android.intent.category.APP_CALENDAR",
        });
        return true;
      case "settings":
        RNLauncherKitHelper.goToSettings();
        return true;
      case "clock":
        RNLauncherKitHelper.openAlarmApp();
        return true;
      default:
        return false;
    }
  } catch {
    return false;
  }
}
