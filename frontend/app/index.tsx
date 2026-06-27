import * as Battery from "expo-battery";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppEntry } from "@/src/launcher/presets";
import { useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";

function format2(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function useBattery() {
  const [level, setLevel] = useState<number | null>(null);
  useEffect(() => {
    let mounted = true;
    let sub: { remove?: () => void } | undefined;
    (async () => {
      try {
        const lvl = await Battery.getBatteryLevelAsync();
        if (mounted) setLevel(lvl);
        sub = Battery.addBatteryLevelListener(({ batteryLevel }) => {
          if (mounted) setLevel(batteryLevel);
        });
      } catch {
        if (mounted) setLevel(null);
      }
    })();
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);
  return level;
}

async function openApp(app: AppEntry) {
  // Try the deep-link scheme first; if it fails, try the http fallback.
  const targets = [app.scheme, app.fallback].filter(
    (v): v is string => !!v && v.length > 0
  );
  for (const url of targets) {
    try {
      await Linking.openURL(url);
      return;
    } catch {
      // continue to next
    }
  }
}

export default function Launcher() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    hydrated,
    colors,
    visibleApps,
    focusActiveNow,
    settings,
  } = useLauncher();
  const now = useClock();
  const battery = useBattery();

  const timeStr = `${format2(now.getHours())}:${format2(now.getMinutes())}`;
  const dateStr = useMemo(
    () =>
      now
        .toLocaleDateString(undefined, {
          weekday: "short",
          day: "2-digit",
          month: "short",
        })
        .toUpperCase(),
    [now]
  );

  if (!hydrated) {
    return (
      <View style={[styles.root, { backgroundColor: colors.surface }]} />
    );
  }

  return (
    <View
      testID="launcher-home"
      style={[
        styles.root,
        {
          backgroundColor: colors.surface,
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}
    >
      <StatusBar style={colors.surface === "#000000" ? "light" : "dark"} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          testID="launcher-time-press"
          onPress={() => router.push("/lock")}
          onLongPress={() => router.push("/lock")}
          delayLongPress={350}
          hitSlop={8}
        >
          <Text
            testID="launcher-time"
            style={{
              fontFamily: fonts.display,
              fontSize: fontSize.display,
              fontWeight: "800",
              color: colors.onSurface,
              letterSpacing: -2,
              lineHeight: fontSize.display + 4,
            }}
          >
            {timeStr}
          </Text>
        </Pressable>
        <View style={styles.metaRow}>
          <Text
            testID="launcher-date"
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.muted,
            }}
          >
            {dateStr}
          </Text>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.muted,
              marginHorizontal: spacing.sm,
            }}
          >
            ·
          </Text>
          <Text
            testID="launcher-battery"
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.muted,
            }}
          >
            {battery === null ? "BAT —" : `BAT ${Math.round(battery * 100)}%`}
          </Text>

          {focusActiveNow ? (
            <View
              testID="focus-pill"
              style={{
                marginLeft: spacing.md,
                paddingHorizontal: spacing.sm,
                paddingVertical: 2,
                backgroundColor: colors.brandPrimary,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: fontSize.sm,
                  letterSpacing: 2,
                  color: colors.onBrandPrimary,
                  fontWeight: "700",
                }}
              >
                FOCUS
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* App list */}
      <FlatList
        testID="app-list"
        style={{ flex: 1, marginTop: spacing.xxxl }}
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingBottom: spacing.xxl,
        }}
        data={visibleApps}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View testID="launcher-empty" style={{ paddingTop: spacing.xxl }}>
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: fontSize.xxl,
                fontWeight: "800",
                color: colors.onSurface,
                letterSpacing: 1,
                textTransform: "uppercase",
              }}
            >
              {settings.focusEnabled && focusActiveNow
                ? "Focus active.\nNon-essential\napps hidden."
                : "No apps selected.\nTap setup."}
            </Text>
            <Pressable
              testID="launcher-empty-setup"
              onPress={() => router.push("/manage")}
              style={{
                marginTop: spacing.xl,
                alignSelf: "flex-start",
                borderWidth: 2,
                borderColor: colors.borderStrong,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.md,
                backgroundColor: colors.brandPrimary,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.display,
                  fontWeight: "800",
                  fontSize: fontSize.lg,
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  color: colors.onBrandPrimary,
                }}
              >
                SETUP
              </Text>
            </Pressable>
          </View>
        }
        renderItem={({ item, index }) => (
          <Pressable
            testID={`app-row-${item.id}`}
            onPress={() => openApp(item)}
            style={({ pressed }) => ({
              paddingVertical: spacing.md,
              opacity: pressed ? 0.5 : 1,
            })}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.display,
                  fontSize: fontSize.xxl,
                  fontWeight: "800",
                  color: colors.onSurface,
                  letterSpacing: 0.5,
                  textTransform: "lowercase",
                  flex: 1,
                }}
              >
                {item.name}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: fontSize.sm,
                  color: colors.muted,
                  letterSpacing: 2,
                }}
              >
                {format2(index + 1)}
              </Text>
            </View>
          </Pressable>
        )}
      />

      {/* Bottom row: SETTINGS + MANAGE */}
      <View
        style={[
          styles.footer,
          {
            borderTopColor: colors.borderStrong,
          },
        ]}
      >
        <Pressable
          testID="open-manage"
          onPress={() => router.push("/manage")}
          hitSlop={12}
        >
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.onSurface,
              fontWeight: "700",
            }}
          >
            APPS ({visibleApps.length})
          </Text>
        </Pressable>
        <Pressable
          testID="open-lock"
          onPress={() => router.push("/lock")}
          hitSlop={12}
        >
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.onSurface,
              fontWeight: "700",
            }}
          >
            LOCK
          </Text>
        </Pressable>
        <Pressable
          testID="open-settings"
          onPress={() => router.push("/settings")}
          hitSlop={12}
        >
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.onSurface,
              fontWeight: "700",
            }}
          >
            SETTINGS →
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 0,
  },
  header: {
    paddingHorizontal: spacing.xl,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.md,
    flexWrap: "wrap",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 2,
    marginTop: spacing.sm,
  },
});
