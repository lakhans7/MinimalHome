/**
 * Expo config plugin: injects an Android `MAIN + HOME + DEFAULT` intent filter
 * into the MainActivity so the app is detected as a Home Launcher and shows
 * up in Settings → Apps → Default apps → Home app.
 *
 * Done via withAndroidManifest because Expo's app.json `intentFilters`
 * field is unreliable for the HOME category in SDK 54 — see
 * https://github.com/expo/expo/issues/40769
 */
const { withAndroidManifest, AndroidConfig } = require("@expo/config-plugins");

const HOME = "android.intent.category.HOME";
const DEFAULT = "android.intent.category.DEFAULT";
const MAIN = "android.intent.action.MAIN";

function hasHomeIntent(activity) {
  const filters = activity["intent-filter"] || [];
  return filters.some((filter) => {
    const cats = filter.category || [];
    return cats.some((c) => c.$ && c.$["android:name"] === HOME);
  });
}

const withHomeLauncherIntent = (config) => {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults;
    const mainActivity =
      AndroidConfig.Manifest.getMainActivityOrThrow(manifest);

    if (!mainActivity["intent-filter"]) {
      mainActivity["intent-filter"] = [];
    }

    if (!hasHomeIntent(mainActivity)) {
      mainActivity["intent-filter"].push({
        action: [{ $: { "android:name": MAIN } }],
        category: [
          { $: { "android:name": HOME } },
          { $: { "android:name": DEFAULT } },
        ],
      });
    }

    return cfg;
  });
};

module.exports = withHomeLauncherIntent;
