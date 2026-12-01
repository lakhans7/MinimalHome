import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getQuoteOfTheDay } from "@/src/launcher/quotes";
import { useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";
import { fetchWeather, Weather } from "@/src/utils/weather";

function format2(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function LockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, themeMode } = useLauncher();
  const now = useClock();
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchWeather().then((w) => {
      if (mounted) setWeather(w);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const timeStr = `${format2(now.getHours())}:${format2(now.getMinutes())}`;
  const dateStr = useMemo(
    () =>
      now
        .toLocaleDateString(undefined, {
          weekday: "long",
          day: "2-digit",
          month: "long",
        })
        .toUpperCase(),
    [now]
  );
  const quote = useMemo(() => getQuoteOfTheDay(now), [now]);

  return (
    <View
      testID="lock-screen"
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        paddingTop: insets.top + spacing.lg,
        paddingBottom: insets.bottom + spacing.xl,
        paddingHorizontal: spacing.xl,
      }}
    >
      <StatusBar style={themeMode === "dark" ? "light" : "dark"} />

      {/* Top bar */}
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
          LOCK MODE
        </Text>
        <Pressable testID="lock-exit" onPress={() => router.back()} hitSlop={12}>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.onSurface,
              fontWeight: "700",
            }}
          >
            EXIT ↑
          </Text>
        </Pressable>
      </View>

      {/* Clock + date + weather */}
      <View style={{ marginTop: spacing.xxxl, alignItems: "center" }}>
        <Text
          testID="lock-time"
          style={{
            fontFamily: fonts.display,
            fontSize: 112,
            lineHeight: 112,
            fontWeight: "800",
            color: colors.onSurface,
            letterSpacing: -4,
          }}
        >
          {timeStr}
        </Text>
        <Text
          testID="lock-date"
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 3,
            color: colors.muted,
            marginTop: spacing.sm,
          }}
        >
          {dateStr}
        </Text>
        {weather ? (
          <Text
            testID="lock-weather"
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 3,
              color: colors.muted,
              marginTop: spacing.sm,
            }}
          >
            {weather.tempC}°C · {weather.label.toUpperCase()}
          </Text>
        ) : null}
      </View>

      {/* Daily mindful quote */}
      <View style={styles.quoteWrap}>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 2,
            color: colors.muted,
            marginBottom: spacing.md,
          }}
        >
          TODAY
        </Text>
        <Text
          testID="lock-quote"
          style={{
            fontFamily: fonts.display,
            fontSize: fontSize.xxl,
            lineHeight: fontSize.xxl + 8,
            fontWeight: "800",
            color: colors.onSurface,
            letterSpacing: -0.5,
          }}
        >
          {quote}
        </Text>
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
  quoteWrap: {
    flex: 1,
    justifyContent: "flex-end",
  },
});
