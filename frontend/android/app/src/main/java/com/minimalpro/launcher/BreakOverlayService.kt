package com.minimalpro.launcher

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Keeps a break countdown alive while the app is backgrounded and, the moment the
 * break ends, draws a "Break over" card on top of whatever app the user is in
 * (requires the "Display over other apps" permission).
 *
 * The card's actions (Restart / Extend / Done) reschedule the countdown natively
 * and stash the resulting break state in SharedPreferences so the JS layer can
 * reconcile it the next time Fokus is foregrounded.
 */
class BreakOverlayService : Service() {

  private val handler = Handler(Looper.getMainLooper())
  private var endRunnable: Runnable? = null
  private var windowManager: WindowManager? = null
  private var overlayView: View? = null

  private var endAt: Long = 0L
  private var minutes: Int = 5

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      ACTION_STOP -> {
        teardown()
        stopSelf()
        return START_NOT_STICKY
      }
      else -> {
        endAt = intent?.getLongExtra(EXTRA_END_AT, 0L) ?: 0L
        minutes = intent?.getIntExtra(EXTRA_MINUTES, 5) ?: 5
        startForegroundCompat()
        scheduleEnd()
      }
    }
    return START_STICKY
  }

  private fun scheduleEnd() {
    endRunnable?.let { handler.removeCallbacks(it) }
    val delay = (endAt - System.currentTimeMillis()).coerceAtLeast(0L)
    val r = Runnable { showOverlay() }
    endRunnable = r
    handler.postDelayed(r, delay)
  }

  private fun startForegroundCompat() {
    val channelId = "fokus_break"
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      if (nm.getNotificationChannel(channelId) == null) {
        val channel = NotificationChannel(
          channelId,
          "Break timer",
          NotificationManager.IMPORTANCE_LOW
        )
        channel.setShowBadge(false)
        nm.createNotificationChannel(channel)
      }
    }
    val notification: Notification = androidx.core.app.NotificationCompat.Builder(this, channelId)
      .setContentTitle("Break in progress")
      .setContentText("Fokus will let you know when it ends.")
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setOngoing(true)
      .setSilent(true)
      .build()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(
        NOTIF_ID,
        notification,
        android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
      )
    } else {
      startForeground(NOTIF_ID, notification)
    }
  }

  private fun showOverlay() {
    if (overlayView != null) return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) {
      // No permission to draw over other apps — fall back to a high-priority
      // notification that reopens Fokus, and let JS reconcile on next foreground.
      writePending(cleared = false, expiredOnly = true)
      postBreakOverNotification()
      stopSelf()
      return
    }
    val wm = getSystemService(Context.WINDOW_SERVICE) as WindowManager
    windowManager = wm
    val view = buildOverlayView()
    overlayView = view

    val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
    else
      @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE

    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.MATCH_PARENT,
      type,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
        WindowManager.LayoutParams.FLAG_DIM_BEHIND,
      PixelFormat.TRANSLUCENT
    )
    params.dimAmount = 0.7f
    params.gravity = Gravity.CENTER
    try {
      wm.addView(view, params)
    } catch (e: Exception) {
      overlayView = null
    }
  }

  /** Fallback interruption when we can't draw over other apps. */
  private fun postBreakOverNotification() {
    val channelId = "fokus_break_alert"
    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      if (nm.getNotificationChannel(channelId) == null) {
        val channel = NotificationChannel(
          channelId,
          "Break over",
          NotificationManager.IMPORTANCE_HIGH
        )
        channel.enableVibration(true)
        nm.createNotificationChannel(channel)
      }
    }
    val launch = packageManager.getLaunchIntentForPackage(packageName)?.apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }
    val pi = android.app.PendingIntent.getActivity(
      this,
      0,
      launch ?: Intent(),
      android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
    )
    val notification = androidx.core.app.NotificationCompat.Builder(this, channelId)
      .setContentTitle("Break over")
      .setContentText("Your $minutes min break has ended. Tap to return to Fokus.")
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setPriority(androidx.core.app.NotificationCompat.PRIORITY_HIGH)
      .setCategory(androidx.core.app.NotificationCompat.CATEGORY_ALARM)
      .setAutoCancel(true)
      .setContentIntent(pi)
      .build()
    try {
      nm.notify(NOTIF_ALERT_ID, notification)
    } catch (_: Exception) {
    }
  }

  private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

  private fun buildOverlayView(): View {
    val root = FrameLayout(this)

    val card = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor("#0A0A0A"))
      setPadding(dp(28), dp(28), dp(28), dp(24))
    }
    val cardParams = FrameLayout.LayoutParams(
      dp(320),
      FrameLayout.LayoutParams.WRAP_CONTENT
    )
    cardParams.gravity = Gravity.CENTER
    card.layoutParams = cardParams

    val title = TextView(this).apply {
      text = "BREAK OVER"
      setTextColor(Color.WHITE)
      textSize = 30f
      setTypeface(Typeface.DEFAULT_BOLD)
      letterSpacing = -0.02f
    }
    val subtitle = TextView(this).apply {
      text = "Your $minutes min break has ended."
      setTextColor(Color.parseColor("#9A9A9A"))
      textSize = 13f
      setPadding(0, dp(8), 0, dp(24))
    }
    card.addView(title)
    card.addView(subtitle)

    card.addView(makeButton("RESTART · $minutes MIN", filled = true) {
      val now = System.currentTimeMillis()
      endAt = now + minutes * 60_000L
      writePending(cleared = false, startedAt = now, durationMs = minutes * 60_000L)
      removeOverlay()
      scheduleEnd()
    })
    card.addView(spacer(dp(12)))
    card.addView(makeButton("EXTEND · +$EXTEND_MIN MIN", filled = false) {
      val now = System.currentTimeMillis()
      endAt = now + EXTEND_MIN * 60_000L
      // `minutes` also feeds the next expiry's notification/overlay text and
      // is the value handed back to JS as lastBreakMinutes (writePending
      // reads this field, not a parameter) — without updating it here, an
      // extended break keeps reporting the ORIGINAL break's duration
      // everywhere downstream instead of the actual +EXTEND_MIN one.
      minutes = EXTEND_MIN
      writePending(cleared = false, startedAt = now, durationMs = EXTEND_MIN * 60_000L)
      removeOverlay()
      scheduleEnd()
    })
    card.addView(spacer(dp(16)))
    card.addView(TextView(this).apply {
      text = "DONE"
      setTextColor(Color.parseColor("#9A9A9A"))
      textSize = 13f
      setTypeface(Typeface.DEFAULT_BOLD)
      gravity = Gravity.CENTER
      setPadding(0, dp(8), 0, dp(4))
      setOnClickListener {
        writePending(cleared = true)
        teardown()
        stopSelf()
      }
    })

    root.addView(card)
    return root
  }

  private fun spacer(h: Int): View {
    val v = View(this)
    v.layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, h)
    return v
  }

  private fun makeButton(label: String, filled: Boolean, onClick: () -> Unit): Button {
    return Button(this).apply {
      text = label
      isAllCaps = true
      textSize = 14f
      setTypeface(Typeface.DEFAULT_BOLD)
      if (filled) {
        setBackgroundColor(Color.WHITE)
        setTextColor(Color.BLACK)
      } else {
        setBackgroundColor(Color.parseColor("#0A0A0A"))
        setTextColor(Color.WHITE)
      }
      val lp = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        dp(52)
      )
      layoutParams = lp
      setOnClickListener { onClick() }
    }
  }

  private fun removeOverlay() {
    overlayView?.let {
      try {
        windowManager?.removeView(it)
      } catch (_: Exception) {
      }
    }
    overlayView = null
  }

  private fun teardown() {
    endRunnable?.let { handler.removeCallbacks(it) }
    endRunnable = null
    removeOverlay()
  }

  /**
   * Stash the resulting break state for the JS layer to pick up on next foreground.
   * - cleared=true  -> break fully ended/dismissed.
   * - expiredOnly=true -> only mark "expired" (used when overlay can't be drawn).
   * - otherwise     -> an active break (re)started at [startedAt] for [durationMs].
   */
  private fun writePending(
    cleared: Boolean,
    expiredOnly: Boolean = false,
    startedAt: Long = 0L,
    durationMs: Long = 0L
  ) {
    val prefs = getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    prefs.edit()
      .putBoolean(KEY_HAS_PENDING, true)
      .putBoolean(KEY_CLEARED, cleared)
      .putBoolean(KEY_EXPIRED_ONLY, expiredOnly)
      .putLong(KEY_STARTED_AT, startedAt)
      .putLong(KEY_DURATION_MS, durationMs)
      .putInt(KEY_MINUTES, minutes)
      .apply()
  }

  override fun onDestroy() {
    teardown()
    super.onDestroy()
  }

  companion object {
    const val ACTION_START = "com.minimalpro.launcher.BREAK_START"
    const val ACTION_STOP = "com.minimalpro.launcher.BREAK_STOP"
    const val EXTRA_END_AT = "end_at"
    const val EXTRA_MINUTES = "minutes"
    const val EXTEND_MIN = 5
    const val NOTIF_ID = 4711
    const val NOTIF_ALERT_ID = 4712

    const val PREFS = "fokus_break_overlay"
    const val KEY_HAS_PENDING = "has_pending"
    const val KEY_CLEARED = "cleared"
    const val KEY_EXPIRED_ONLY = "expired_only"
    const val KEY_STARTED_AT = "started_at"
    const val KEY_DURATION_MS = "duration_ms"
    const val KEY_MINUTES = "minutes"
  }
}
