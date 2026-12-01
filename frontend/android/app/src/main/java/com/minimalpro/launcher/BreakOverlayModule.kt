package com.minimalpro.launcher

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import android.provider.Settings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class BreakOverlayModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "BreakOverlay"

  @ReactMethod
  fun hasOverlayPermission(promise: Promise) {
    val ok = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M)
      Settings.canDrawOverlays(reactApplicationContext)
    else true
    promise.resolve(ok)
  }

  @ReactMethod
  fun requestOverlayPermission() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return
    val ctx = reactApplicationContext
    val intent = Intent(
      Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
      Uri.parse("package:" + ctx.packageName)
    )
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
      ctx.startActivity(intent)
    } catch (_: Exception) {
    }
  }

  /** Start (or restart) the native break countdown that ends at [endAtMillis]. */
  @ReactMethod
  fun startBreak(endAtMillis: Double, minutes: Int) {
    val ctx = reactApplicationContext
    val intent = Intent(ctx, BreakOverlayService::class.java).apply {
      action = BreakOverlayService.ACTION_START
      putExtra(BreakOverlayService.EXTRA_END_AT, endAtMillis.toLong())
      putExtra(BreakOverlayService.EXTRA_MINUTES, minutes)
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      ctx.startForegroundService(intent)
    } else {
      ctx.startService(intent)
    }
  }

  @ReactMethod
  fun stopBreak() {
    val ctx = reactApplicationContext
    val intent = Intent(ctx, BreakOverlayService::class.java).apply {
      action = BreakOverlayService.ACTION_STOP
    }
    try {
      ctx.startService(intent)
    } catch (_: Exception) {
    }
  }

  /**
   * Open the device camera app. Uses startActivity (not startActivityForResult) —
   * OEM camera apps often refuse / immediately close when launched "for result".
   */
  @ReactMethod
  fun openCamera(promise: Promise) {
    val ctx = reactApplicationContext
    val pm = ctx.packageManager
    val flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP

    // Intent.CATEGORY_APP_CAMERA does not exist in the Android SDK (verified
    // against android-35's Intent.class — the real CATEGORY_APP_* constants
    // are BROWSER/CALCULATOR/CALENDAR/CONTACTS/EMAIL/FILES/FITNESS/GALLERY/
    // MAPS/MARKET/MESSAGING/MUSIC/WEATHER, no CAMERA). Referencing it failed
    // this file's compilation outright, so this whole module — and every
    // build of the app — never built successfully until this was removed.
    // The two intents below plus the package-name and label-matching
    // fallbacks later in this function already cover camera launch.
    val intents = listOf(
      Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA),
      Intent("android.media.action.STILL_IMAGE_CAMERA_SECURE")
    )
    for (intent in intents) {
      intent.addFlags(flags)
      if (intent.resolveActivity(pm) != null) {
        try {
          ctx.startActivity(intent)
          promise.resolve(true)
          return
        } catch (_: Exception) {
        }
      }
    }

    for (pkg in CAMERA_PACKAGES) {
      val launch = pm.getLaunchIntentForPackage(pkg) ?: continue
      launch.addFlags(flags)
      try {
        ctx.startActivity(launch)
        promise.resolve(true)
        return
      } catch (_: Exception) {
      }
    }

    val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      pm.queryIntentActivities(launcher, PackageManager.MATCH_ALL)
    } else {
      @Suppress("DEPRECATION")
      pm.queryIntentActivities(launcher, 0)
    }
    val cameraApp = resolved.firstOrNull { info ->
      val pkg = info.activityInfo?.packageName ?: return@firstOrNull false
      if (pkg == ctx.packageName) return@firstOrNull false
      val label = info.loadLabel(pm).toString()
      pkg.contains("camera", ignoreCase = true) ||
        label.contains("camera", ignoreCase = true) ||
        label.contains("kamera", ignoreCase = true)
    }
    val pkg = cameraApp?.activityInfo?.packageName
    if (pkg != null) {
      val launch = pm.getLaunchIntentForPackage(pkg)
      if (launch != null) {
        launch.addFlags(flags)
        try {
          ctx.startActivity(launch)
          promise.resolve(true)
          return
        } catch (_: Exception) {
        }
      }
    }

    promise.resolve(false)
  }

  /** Return any break state produced by the native overlay, then clear it. */
  @ReactMethod
  fun consumePendingBreakState(promise: Promise) {
    val prefs = reactApplicationContext.getSharedPreferences(
      BreakOverlayService.PREFS,
      Context.MODE_PRIVATE
    )
    if (!prefs.getBoolean(BreakOverlayService.KEY_HAS_PENDING, false)) {
      promise.resolve(null)
      return
    }
    val map = Arguments.createMap()
    map.putBoolean("cleared", prefs.getBoolean(BreakOverlayService.KEY_CLEARED, false))
    map.putBoolean("expiredOnly", prefs.getBoolean(BreakOverlayService.KEY_EXPIRED_ONLY, false))
    map.putDouble("startedAt", prefs.getLong(BreakOverlayService.KEY_STARTED_AT, 0L).toDouble())
    map.putDouble("durationMs", prefs.getLong(BreakOverlayService.KEY_DURATION_MS, 0L).toDouble())
    map.putInt("minutes", prefs.getInt(BreakOverlayService.KEY_MINUTES, 5))
    prefs.edit().putBoolean(BreakOverlayService.KEY_HAS_PENDING, false).apply()
    promise.resolve(map)
  }

  companion object {
    private val CAMERA_PACKAGES = arrayOf(
      "com.google.android.GoogleCamera",
      "com.android.camera2",
      "com.android.camera",
      "com.sec.android.app.camera",
      "com.huawei.camera",
      "com.hihonor.camera",
      "com.oplus.camera",
      "com.oneplus.camera",
      "com.motorola.camera3",
      "com.motorola.camera2",
      "com.motorola.camera",
      "org.codeaurora.snapcam",
      "com.sonyericsson.android.camera",
      "com.transsion.camera",
      "com.nothing.camera",
      "com.miui.camera"
    )
  }
}
