import Constants from "expo-constants";
import { RNLauncherKitHelper } from "react-native-launcher-kit";

// Our own Android package, used to compare against the system's current home app.
const PACKAGE_NAME =
  Constants.expoConfig?.android?.package ?? "com.minimalpro.launcher";

/** True when Minimal Pro is the device's current default home launcher. */
export async function isDefaultLauncher(): Promise<boolean> {
  try {
    const current = await RNLauncherKitHelper.getDefaultLauncherPackageName();
    return current === PACKAGE_NAME;
  } catch {
    return false;
  }
}

/** Show the system dialog to pick the default launcher (RoleManager on Android 10+). */
export async function requestDefaultLauncher(): Promise<void> {
  try {
    await RNLauncherKitHelper.requestDefaultLauncher();
  } catch {
    /* user dismissed / unavailable */
  }
}

/** Open the device's system Settings app. */
export async function openSystemSettings(): Promise<void> {
  try {
    await RNLauncherKitHelper.goToSettings();
  } catch {
    /* unavailable */
  }
}
