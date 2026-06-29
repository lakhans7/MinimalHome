import * as IntentLauncher from "expo-intent-launcher";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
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

  const openHomeAppPicker = async () => {
    if (Platform.OS !== "android") return;
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.HOME_SETTINGS
      );
    } catch {
      try {
        await IntentLauncher.startActivityAsync(
          IntentLauncher.ActivityAction.SETTINGS
        );
      } catch {
        /* */
      }
    }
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
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            color: colors.muted,
            letterSpacing: 1.5,
            marginTop: -spacing.sm,
            marginBottom: spacing.lg,
          }}
        >
          OPENS ANDROID&apos;S DEFAULT HOME APP PICKER (POST-APK INSTALL).
        </Text>

        <View style={{ height: spacing.xl }} />
        <Divider colors={colors} thick />
        <View style={{ height: spacing.xl }} />

        {/* STATS */}
        <SectionLabel colors={colors}>Statistics</SectionLabel>
        <View style={styles.statRow}>
          <Text style={[styles.statLabel, { color: colors.muted }]}>
            SCREEN TIME
          </Text>
          <Text style={[styles.statValue, { color: colors.onSurface }]}>
            {formatDurationShort(stats.screenTimeMs)}
          </Text>
        </View>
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
        <View style={styles.statRow}>
          <Text style={[styles.statLabel, { color: colors.muted }]}>
            PICKUPS
          </Text>
          <Text style={[styles.statValue, { color: colors.onSurface }]}>
            {stats.pickups}
          </Text>
        </View>
        <View style={{ height: spacing.lg }} />
        <HardButton
          testID="reset-stats-button"
          label="Reset statistics"
          colors={colors}
          variant="outline"
          onPress={resetStats}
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
          onPress={resetAll}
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
          MINIMAL PRO LAUNCHER · v1.1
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
