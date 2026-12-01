import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HardButton, WheelPicker } from "@/src/launcher/components";
import { formatCountdown, useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";

export default function FocusScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, activeFocus, focusRemainingMs, startFocus, stopFocus } =
    useLauncher();
  const [dialValue, setDialValue] = useState<number>(30);

  // While focus is running AND this screen is focused, swallow the Android
  // hardware back press — the only way out is "End focus". Scoped to focus so
  // it never leaks to other screens (BackHandler listeners are global).
  useFocusEffect(
    useCallback(() => {
      if (!activeFocus) return;
      const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
      return () => sub.remove();
    }, [activeFocus])
  );

  // --- Setup screen ---------------------------------------------------------
  if (!activeFocus) {
    return (
      <View
        testID="focus-screen"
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
            FOCUS MODE
          </Text>
          <Pressable
            testID="focus-cancel"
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
            testIDPrefix="focus-dial"
            value={dialValue}
            onChange={setDialValue}
            colors={colors}
          />
        </View>
        <HardButton
          testID="focus-start"
          label={`Start focus · ${dialValue} min`}
          colors={colors}
          onPress={() => startFocus(dialValue)}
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
          DURING FOCUS, ONLY ESSENTIALS STAY REACHABLE.
        </Text>
      </View>
    );
  }

  // --- Active focus screen --------------------------------------------------
  return (
    <View
      testID="focus-active"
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
          FOCUS ACTIVE
        </Text>
      </View>

      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 4,
            color: colors.muted,
            marginBottom: spacing.lg,
          }}
        >
          TIME REMAINING
        </Text>
        <Text
          testID="focus-countdown"
          style={{
            fontFamily: fonts.display,
            fontSize: 120,
            lineHeight: 120,
            fontWeight: "800",
            color: colors.onSurface,
            letterSpacing: -4,
          }}
        >
          {formatCountdown(focusRemainingMs)}
        </Text>
        <View style={{ marginTop: spacing.xxxl, width: "100%" }}>
          <HardButton
            testID="focus-stop"
            label="End focus"
            colors={colors}
            onPress={stopFocus}
            variant="danger"
          />
        </View>
      </View>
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
