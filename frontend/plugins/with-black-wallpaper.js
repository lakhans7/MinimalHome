/**
 * Expo config plugin: makes Minimal Pro paint the device wallpaper solid black
 * on first launch.
 *
 * Why: when the user is in another app and swipes to the recents/overview
 * screen (or any transition that reveals the system wallpaper), Android shows
 * the wallpaper behind it. Setting a black wallpaper keeps that surface black,
 * matching the launcher's minimalist look.
 *
 * What it does:
 *   1. Adds the (normal, install-time) SET_WALLPAPER permission.
 *   2. Injects a one-time WallpaperManager call into MainActivity.onCreate that
 *      paints a black bitmap as the system (home) wallpaper only — the lock
 *      screen is intentionally left untouched. A SharedPreferences flag
 *      guarantees it only ever runs once.
 */
const { withAndroidManifest, withMainActivity } = require("@expo/config-plugins");

const PERMISSION = "android.permission.SET_WALLPAPER";
const MARKER = "// minimal-pro:black-wallpaper";

function addPermission(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest["uses-permission"] = manifest["uses-permission"] || [];
    const exists = manifest["uses-permission"].some(
      (p) => p.$ && p.$["android:name"] === PERMISSION
    );
    if (!exists) {
      manifest["uses-permission"].push({ $: { "android:name": PERMISSION } });
    }
    return cfg;
  });
}

// Fully-qualified names are used throughout so no extra imports are needed.
const INJECTED = `
    ${MARKER}
    try {
      val mpPrefs = getSharedPreferences("minimal_pro", android.content.Context.MODE_PRIVATE)
      if (!mpPrefs.getBoolean("black_wallpaper_set", false)) {
        val mpWm = android.app.WallpaperManager.getInstance(applicationContext)
        val mpBmp = android.graphics.Bitmap.createBitmap(1, 1, android.graphics.Bitmap.Config.ARGB_8888)
        mpBmp.eraseColor(android.graphics.Color.BLACK)
        if (android.os.Build.VERSION.SDK_INT >= 24) {
          mpWm.setBitmap(
            mpBmp,
            null,
            true,
            android.app.WallpaperManager.FLAG_SYSTEM
          )
        } else {
          @Suppress("DEPRECATION")
          mpWm.setBitmap(mpBmp)
        }
        mpBmp.recycle()
        mpPrefs.edit().putBoolean("black_wallpaper_set", true).apply()
      }
    } catch (e: Exception) {
      // Wallpaper setting is best-effort; never block app start.
    }
`;

function injectMainActivity(config) {
  return withMainActivity(config, (cfg) => {
    if (cfg.modResults.language !== "kt") {
      throw new Error(
        "with-black-wallpaper: expected a Kotlin MainActivity (.kt)"
      );
    }
    let src = cfg.modResults.contents;
    if (src.includes(MARKER)) return cfg; // already injected — stay idempotent

    const match = src.match(/super\.onCreate\([^)]*\)[^\n]*\n/);
    if (!match) {
      throw new Error(
        "with-black-wallpaper: could not find super.onCreate(...) to inject after"
      );
    }
    const insertAt = src.indexOf(match[0]) + match[0].length;
    src = src.slice(0, insertAt) + INJECTED + src.slice(insertAt);
    cfg.modResults.contents = src;
    return cfg;
  });
}

module.exports = (config) => injectMainActivity(addPermission(config));
