import { useRouter } from "expo-router";
import React from "react";
import * as IntentLauncher from "expo-intent-launcher";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BrutalToggle,
  Divider,
  HardButton,
  SectionLabel,
} from "@/src/launcher/components";
import { useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";

function format2(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    colors,
    settings,
    setThemeMode,
    setFocusEnabled,
    setFocusHours,
    resetAll,
    focusActiveNow,
  } = useLauncher();

  const cycleStart = () => {
    const next = (settings.focusStartHour + 1) % 24;
    setFocusHours(next, settings.focusEndHour);
  };
  const cycleEnd = () => {
    const next = (settings.focusEndHour + 1) % 24;
    setFocusHours(settings.focusStartHour, next);
  };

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
        /* ignore */
      }
    }
  };

  const themeOption = (
    mode: "system" | "light" | "dark",
    label: string,
    id: string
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
          marginRight: spacing.sm,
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
          <View style={{ marginRight: -spacing.sm }}>
            {themeOption("system", "Auto", "theme-system")}
          </View>
        </View>

        <View style={{ height: spacing.xl }} />
        <Divider colors={colors} thick />
        <View style={{ height: spacing.xl }} />

        {/* FOCUS MODE */}
        <SectionLabel colors={colors}>Focus Mode</SectionLabel>
        <View style={styles.row}>
          <View style={{ flex: 1, paddingRight: spacing.lg }}>
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: fontSize.xl,
                fontWeight: "800",
                color: colors.onSurface,
                textTransform: "lowercase",
              }}
            >
              Enable focus
            </Text>
            <Text
              style={{
                fontFamily: fonts.mono,
                fontSize: fontSize.sm,
                color: colors.muted,
                letterSpacing: 1.5,
                marginTop: 2,
              }}
            >
              HIDES NON-ESSENTIAL APPS DURING WORK HOURS.
            </Text>
          </View>
          <BrutalToggle
            testID="focus-enabled-toggle"
            value={settings.focusEnabled}
            onChange={setFocusEnabled}
            colors={colors}
          />
        </View>

        {settings.focusEnabled ? (
          <View style={{ marginTop: spacing.lg }}>
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <Pressable
                testID="focus-start-button"
                onPress={cycleStart}
                style={{
                  flex: 1,
                  borderWidth: 2,
                  borderColor: colors.borderStrong,
                  paddingVertical: spacing.md,
                  paddingHorizontal: spacing.lg,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: fontSize.sm,
                    letterSpacing: 2,
                    color: colors.muted,
                  }}
                >
                  START
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.display,
                    fontSize: fontSize.xxl,
                    fontWeight: "800",
                    color: colors.onSurface,
                    marginTop: 2,
                  }}
                >
                  {format2(settings.focusStartHour)}:00
                </Text>
              </Pressable>
              <Pressable
                testID="focus-end-button"
                onPress={cycleEnd}
                style={{
                  flex: 1,
                  borderWidth: 2,
                  borderColor: colors.borderStrong,
                  paddingVertical: spacing.md,
                  paddingHorizontal: spacing.lg,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: fontSize.sm,
                    letterSpacing: 2,
                    color: colors.muted,
                  }}
                >
                  END
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.display,
                    fontSize: fontSize.xxl,
                    fontWeight: "800",
                    color: colors.onSurface,
                    marginTop: 2,
                  }}
                >
                  {format2(settings.focusEndHour)}:00
                </Text>
              </Pressable>
            </View>
            <Text
              testID="focus-status"
              style={{
                fontFamily: fonts.mono,
                fontSize: fontSize.sm,
                color: focusActiveNow ? colors.onSurface : colors.muted,
                letterSpacing: 1.5,
                marginTop: spacing.md,
                fontWeight: focusActiveNow ? "700" : "400",
              }}
            >
              {focusActiveNow
                ? "● FOCUS ACTIVE NOW"
                : "○ FOCUS INACTIVE (OUTSIDE WINDOW)"}
            </Text>
            <Text
              style={{
                fontFamily: fonts.mono,
                fontSize: fontSize.sm,
                color: colors.muted,
                letterSpacing: 1.5,
                marginTop: spacing.sm,
              }}
            >
              TAP A CARD TO CYCLE +1 HOUR.
            </Text>
          </View>
        ) : null}

        <View style={{ height: spacing.xl }} />
        <Divider colors={colors} thick />
        <View style={{ height: spacing.xl }} />

        {/* LAUNCHER */}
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
            Manage apps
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
          OPENS ANDROID&apos;S DEFAULT HOME APP PICKER. WORKS AFTER YOU INSTALL THE
          APK BUILT FROM THIS APP — IN EXPO GO IT JUST OPENS GENERIC SETTINGS.
        </Text>

        <View style={{ height: spacing.xl }} />
        <HardButton
          testID="reset-button"
          label="Reset to defaults"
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
          MINIMAL PRO LAUNCHER · v1.0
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
  },
});
