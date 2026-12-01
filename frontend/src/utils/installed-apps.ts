import { Platform } from "react-native";
import {
  InstalledApps,
  RNLauncherKitHelper,
} from "react-native-launcher-kit";

export type DeviceApp = {
  label: string;
  packageName: string;
};

/**
 * Returns every user-facing app installed on the device, sorted A→Z.
 * Android only — requires the QUERY_ALL_PACKAGES permission and a native
 * build (won't return anything in Expo Go or on web).
 */
export async function getInstalledApps(): Promise<DeviceApp[]> {
  if (Platform.OS !== "android") return [];
  try {
    const apps = await InstalledApps.getSortedApps({
      includeVersion: false,
      includeAccentColor: false,
    });
    return apps
      .filter((a) => !!a.label && !!a.packageName)
      .map((a) => ({ label: a.label, packageName: a.packageName }));
  } catch {
    return [];
  }
}

/** Launch an installed app by its Android package name. */
export function launchInstalledApp(packageName: string): void {
  try {
    RNLauncherKitHelper.launchApplication(packageName);
  } catch {
    /* app may have been uninstalled */
  }
}
