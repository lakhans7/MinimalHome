import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  Animated,
  FlatList,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HardButton, WheelPicker } from "@/src/launcher/components";
import { AppEntry } from "@/src/launcher/presets";
import { formatCountdown, useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";
import {
  DeviceApp,
  getInstalledApps,
  launchInstalledApp,
} from "@/src/utils/installed-apps";
import { openLauncherApp } from "@/src/utils/open-app";

async function openApp(app: AppEntry) {
  await openLauncherApp(app);
}

export default function BreakScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    colors,
    themeMode,
    activeBreak,
    breakRemainingMs,
    startBreak,
    stopBreak,
    apps,
    incrementOpenCount,
  } = useLauncher();
  const [dialValue, setDialValue] = useState<number>(5);

  // Every app actually installed on the device. During a break the user gets
  // unrestricted access to all of them. Falls back to the curated catalog when
  // the native list is unavailable (web / Expo Go).
  const [deviceApps, setDeviceApps] = useState<DeviceApp[] | null>(null);
  useEffect(() => {
    let mounted = true;
    getInstalledApps().then((list) => {
      if (mounted) setDeviceApps(list);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Swipe-right reveals the allowed apps panel
  const [showApps, setShowApps] = useState(false);
  const swipeX = React.useRef(new Animated.Value(0)).current;
  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) =>
        Math.abs(g.dx) > 20 && Math.abs(g.dy) < 30,
      onPanResponderMove: (_e, g) => {
        if (g.dx >= 0) swipeX.setValue(Math.min(g.dx, 200));
      },
      onPanResponderRelease: (_e, g) => {
        if (g.dx > 80) {
          setShowApps(true);
          Animated.timing(swipeX, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }).start();
        } else {
          Animated.timing(swipeX, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const onAppPress = (a: AppEntry) => {
    incrementOpenCount(a.id);
    openApp(a);
  };

  if (!activeBreak) {
    // Setup screen
    return (
      <View
        testID="break-screen"
        style={{
          flex: 1,
          backgroundColor: colors.surface,
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
          paddingHorizontal: spacing.xl,
        }}
      >
        <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
        <View style={styles.topBar}>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.muted,
              fontWeight: "700",
            }}
          >
            BREAK MODE
          </Text>
          <Pressable
            testID="break-cancel"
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
              }}
            >
              ← BACK
            </Text>
          </Pressable>
        </View>
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: fontSize.xxxl,
            fontWeight: "800",
            color: colors.onSurface,
            letterSpacing: -1,
            textTransform: "uppercase",
            marginTop: spacing.lg,
          }}
        >
          Choose{"\n"}duration
        </Text>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <WheelPicker
            testIDPrefix="break-dial"
            min={1}
            max={30}
            step={1}
            value={dialValue}
            onChange={setDialValue}
            colors={colors}
          />
        </View>
        <HardButton
          testID="break-start"
          label={`Start break · ${dialValue} min`}
          colors={colors}
          onPress={() => {
            startBreak(dialValue);
            setShowApps(false);
          }}
        />
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 1.5,
            color: colors.muted,
            marginTop: spacing.lg,
            textAlign: "center",
          }}
        >
          DURING A BREAK, ALL YOUR APPS ARE UNLOCKED.
        </Text>
      </View>
    );
  }

  // Active break screen — countdown + swipe-right reveals apps
  return (
    <View
      testID="break-active"
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        paddingTop: insets.top + spacing.lg,
        paddingBottom: insets.bottom + spacing.lg,
      }}
      {...panResponder.panHandlers}
    >
      <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
      <View style={[styles.topBar, { paddingHorizontal: spacing.xl }]}>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 2,
            color: colors.muted,
            fontWeight: "700",
          }}
        >
          BREAK ACTIVE
        </Text>
        <Pressable testID="break-stop" onPress={stopBreak} hitSlop={12}>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.error,
              fontWeight: "700",
            }}
          >
            END
          </Text>
        </Pressable>
      </View>

      {showApps ? (
        <View
          testID="break-apps-panel"
          style={{ flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xl }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: spacing.lg,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: fontSize.xxl,
                fontWeight: "800",
                color: colors.onSurface,
                textTransform: "uppercase",
              }}
            >
              All apps
            </Text>
            <Pressable
              testID="break-apps-back"
              onPress={() => setShowApps(false)}
              hitSlop={10}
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
                ← TIMER
              </Text>
            </Pressable>
          </View>
          <Text
            testID="break-mini-timer"
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.muted,
              marginBottom: spacing.md,
            }}
          >
            BREAK ENDS IN {formatCountdown(breakRemainingMs)}
          </Text>
          {deviceApps && deviceApps.length > 0 ? (
            <FlatList
              data={deviceApps}
              keyExtractor={(i) => i.packageName}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <Pressable
                  testID={`break-app-${item.packageName}`}
                  onPress={() => launchInstalledApp(item.packageName)}
                  style={({ pressed }) => ({
                    paddingVertical: spacing.sm,
                    opacity: pressed ? 0.5 : 1,
                  })}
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
                    {item.label}
                  </Text>
                </Pressable>
              )}
            />
          ) : (
            <FlatList
              data={apps}
              keyExtractor={(i) => i.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <Pressable
                  testID={`break-app-${item.id}`}
                  onPress={() => onAppPress(item)}
                  style={({ pressed }) => ({
                    paddingVertical: spacing.sm,
                    opacity: pressed ? 0.5 : 1,
                  })}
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
                    {item.name}
                  </Text>
                </Pressable>
              )}
              ListEmptyComponent={
                <Text
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: fontSize.sm,
                    letterSpacing: 2,
                    color: colors.muted,
                  }}
                >
                  NO APPS AVAILABLE.
                </Text>
              }
            />
          )}
        </View>
      ) : (
        <Animated.View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            transform: [{ translateX: swipeX }],
            paddingHorizontal: spacing.xl,
          }}
        >
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 4,
              color: colors.muted,
              marginBottom: spacing.lg,
            }}
          >
            BREAK ENDS IN
          </Text>
          <Text
            testID="break-countdown"
            style={{
              fontFamily: fonts.display,
              fontSize: 120,
              lineHeight: 120,
              fontWeight: "800",
              color: colors.onSurface,
              letterSpacing: -4,
            }}
          >
            {formatCountdown(breakRemainingMs)}
          </Text>
          <View style={{ height: spacing.xxxl }} />
          <Pressable
            testID="break-show-apps"
            onPress={() => setShowApps(true)}
            style={{
              borderWidth: 2,
              borderColor: colors.borderStrong,
              paddingVertical: spacing.md,
              paddingHorizontal: spacing.xl,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.display,
                fontWeight: "800",
                fontSize: fontSize.lg,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                color: colors.onSurface,
              }}
            >
              All apps →
            </Text>
          </Pressable>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 1.5,
              color: colors.muted,
              marginTop: spacing.md,
              textAlign: "center",
            }}
          >
            SWIPE RIGHT, OR DRAG ANYWHERE
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
