import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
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

import { DialPicker, HardButton } from "@/src/launcher/components";
import { AppEntry } from "@/src/launcher/presets";
import { formatCountdown, useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";

async function openApp(app: AppEntry) {
  const targets = [app.scheme, app.fallback].filter(
    (v): v is string => !!v && v.length > 0
  );
  for (const url of targets) {
    try {
      await Linking.openURL(url);
      return;
    } catch {
      /* */
    }
  }
}

export default function BreakScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    colors,
    activeBreak,
    breakRemainingMs,
    startBreak,
    stopBreak,
    enabledApps,
    incrementOpenCount,
  } = useLauncher();
  const [dialValue, setDialValue] = useState<number>(30);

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
        <StatusBar style={colors.surface === "#000000" ? "light" : "dark"} />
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
          <DialPicker
            testIDPrefix="break-dial"
            options={[30, 60, 90]}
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
          DURING BREAK, SWIPE RIGHT TO ACCESS YOUR ALLOWED APPS.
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
      <StatusBar style={colors.surface === "#000000" ? "light" : "dark"} />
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
              Allowed apps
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
          <FlatList
            data={enabledApps}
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
                NO ALLOWED APPS. ADD THEM IN APPS.
              </Text>
            }
          />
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
              Swipe right →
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
            OR DRAG ANYWHERE TO ACCESS ALLOWED APPS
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
