import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Divider, HardButton, SectionLabel } from "@/src/launcher/components";
import { formatDurationShort, useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";
import {
  hasOverlayPermission,
  isBreakOverlaySupported,
  requestOverlayPermission,
} from "@/src/utils/break-overlay";
import {
  isDefaultLauncher,
  openSystemSettings,
  requestDefaultLauncher,
} from "@/src/utils/launcher";

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    colors,
    settings,
    setThemeMode,
    resetAll,
    resetStats,
    stats,
  } = useLauncher();

  // Whether Minimal Pro is already the default launcher. When it is, we hide
  // the "Set as default launcher" row entirely.
  const [isDefault, setIsDefault] = useState(false);
  const [overlayOn, setOverlayOn] = useState(false);
  const refreshStatus = useCallback(() => {
    isDefaultLauncher().then(setIsDefault);
    hasOverlayPermission().then(setOverlayOn);
  }, []);

  useEffect(() => {
    refreshStatus();
    // Re-check when returning to the app (e.g. after the system picker).
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") refreshStatus();
    });
    return () => sub.remove();
  }, [refreshStatus]);

  const openHomeAppPicker = async () => {
    await requestDefaultLauncher();
    refreshStatus();
  };

  // Both wipes are irreversible (no undo, no confirmation from HardButton
  // itself — see components.tsx) — previously a single mis-tap on "Reset
  // everything" instantly cleared every selected app, reminder, and stat
  // with no way back. Native confirm dialog closes that gap.
  const confirmResetStats = () => {
    Alert.alert(
      "Reset statistics?",
      "This clears your focus and break time totals. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetStats },
      ]
    );
  };

  const confirmResetAll = () => {
    Alert.alert(
      "Reset everything?",
      "This clears your selected apps, reminders, and statistics, and can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetAll },
      ]
    );
  };

  const themeOption = (
    mode: "system" | "light" | "dark",
    label: string,
    id: string,
    isLast?: boolean
  ) => {
    const active = settings.themeMode === mode;
    return (
      <Pressable
        key={mode}
        testID={id}
        onPress={() => setThemeMode(mode)}
        style={{
          flex: 1,
          paddingVertical: spacing.md,
          alignItems: "center",
          borderWidth: 2,
          borderColor: colors.borderStrong,
          backgroundColor: active ? colors.brandPrimary : "transparent",
          marginRight: isLast ? 0 : spacing.sm,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: fontSize.base,
            fontWeight: "800",
            color: active ? colors.onBrandPrimary : colors.onSurface,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.lg,
            borderBottomColor: colors.borderStrong,
          },
        ]}
      >
        <Pressable
          testID="settings-back"
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.onSurface,
              fontWeight: "700",
              marginBottom: spacing.sm,
            }}
          >
            ← BACK
          </Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: fontSize.xxxl,
            fontWeight: "800",
            color: colors.onSurface,
            letterSpacing: -1,
            textTransform: "uppercase",
          }}
        >
          Settings
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.xl,
          paddingBottom: insets.bottom + spacing.xxxl,
        }}
      >
        {/* APPEARANCE */}
        <SectionLabel colors={colors}>Appearance</SectionLabel>
        <View style={{ flexDirection: "row" }}>
          {themeOption("light", "Light", "theme-light")}
          {themeOption("dark", "Dark", "theme-dark")}
          {themeOption("system", "Auto", "theme-system", true)}
        </View>

        <View style={{ height: spacing.xl }} />
        <Divider colors={colors} thick />
        <View style={{ height: spacing.xl }} />

        {/* ALLOWED APPS LINK */}
        <SectionLabel colors={colors}>Launcher</SectionLabel>
        <Pressable
          testID="open-manage-from-settings"
          onPress={() => router.push("/manage")}
          style={styles.linkRow}
        >
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: fontSize.xl,
              fontWeight: "800",
              color: colors.onSurface,
              textTransform: "lowercase",
            }}
          >
            Allowed apps
          </Text>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              color: colors.onSurface,
              letterSpacing: 2,
              fontWeight: "700",
            }}
          >
            →
          </Text>
        </Pressable>

        {isBreakOverlaySupported ? (
          <>
            <Divider colors={colors} />
            <Pressable
              testID="toggle-break-overlay"
              onPress={() => {
                if (!overlayOn) requestOverlayPermission();
                else openSystemSettings();
              }}
              style={styles.linkRow}
            >
              <View style={{ flex: 1, paddingRight: spacing.md }}>
                <Text
                  style={{
                    fontFamily: fonts.display,
                    fontSize: fontSize.xl,
                    fontWeight: "800",
                    color: colors.onSurface,
                    textTransform: "lowercase",
                  }}
                >
                  Break reminder over apps
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: fontSize.sm,
                    color: colors.muted,
                    letterSpacing: 0.5,
                    marginTop: 4,
                    lineHeight: fontSize.sm + 6,
                  }}
                >
                  {overlayOn
                    ? "On — when a break ends, Fokus appears over the app you're in."
                    : "Off — when a break ends, you'll get a notification instead. Turning this on needs Android's \u201Cdisplay over other apps\u201D permission, which shows a security warning (that's expected)."}
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: fontSize.sm,
                  color: overlayOn ? colors.onSurface : colors.muted,
                  letterSpacing: 2,
                  fontWeight: "700",
                }}
              >
                {overlayOn ? "ON" : "OFF"}
              </Text>
            </Pressable>
          </>
        ) : null}
        {!isDefault ? (
          <>
            <Divider colors={colors} />
            <Pressable
              testID="open-home-picker"
              onPress={openHomeAppPicker}
              style={styles.linkRow}
            >
              <Text
                style={{
                  fontFamily: fonts.display,
                  fontSize: fontSize.xl,
                  fontWeight: "800",
                  color: colors.onSurface,
                  textTransform: "lowercase",
                }}
              >
                Set as default launcher
              </Text>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: fontSize.sm,
                  color: colors.onSurface,
                  letterSpacing: 2,
                  fontWeight: "700",
                }}
              >
                →
              </Text>
            </Pressable>
          </>
        ) : null}
        <Divider colors={colors} />
        <Pressable
          testID="open-system-settings"
          onPress={openSystemSettings}
          style={styles.linkRow}
        >
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: fontSize.xl,
              fontWeight: "800",
              color: colors.onSurface,
              textTransform: "lowercase",
            }}
          >
            System settings
          </Text>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              color: colors.onSurface,
              letterSpacing: 2,
              fontWeight: "700",
            }}
          >
            →
          </Text>
        </Pressable>

        <View style={{ height: spacing.xl }} />
        <Divider colors={colors} thick />
        <View style={{ height: spacing.xl }} />

        {/* STATS */}
        <SectionLabel colors={colors}>Statistics</SectionLabel>
        <View style={styles.statRow}>
          <Text style={[styles.statLabel, { color: colors.muted }]}>
            FOCUS TIME
          </Text>
          <Text style={[styles.statValue, { color: colors.onSurface }]}>
            {formatDurationShort(stats.focusTotalMs)}
          </Text>
        </View>
        <View style={styles.statRow}>
          <Text style={[styles.statLabel, { color: colors.muted }]}>
            BREAK TIME
          </Text>
          <Text style={[styles.statValue, { color: colors.onSurface }]}>
            {formatDurationShort(stats.breakTotalMs)}
          </Text>
        </View>
        <View style={{ height: spacing.lg }} />
        <HardButton
          testID="reset-stats-button"
          label="Reset statistics"
          colors={colors}
          variant="outline"
          onPress={confirmResetStats}
          small
        />

        <View style={{ height: spacing.xl }} />
        <Divider colors={colors} thick />
        <View style={{ height: spacing.xl }} />

        <HardButton
          testID="reset-button"
          label="Reset everything"
          colors={colors}
          variant="danger"
          onPress={confirmResetAll}
        />

        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            color: colors.muted,
            letterSpacing: 2,
            marginTop: spacing.xxl,
            textAlign: "center",
          }}
        >
          FOKUS · MINDFUL LIVING
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    borderBottomWidth: 2,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingVertical: spacing.sm,
  },
  statLabel: {
    fontFamily: fonts.mono,
    fontSize: fontSize.sm,
    letterSpacing: 2,
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: fontSize.xl,
    fontWeight: "800",
  },
});
