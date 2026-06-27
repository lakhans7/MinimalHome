import * as IntentLauncher from "expo-intent-launcher";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";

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

async function openWifi() {
  if (Platform.OS === "android") {
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.WIFI_SETTINGS
      );
      return;
    } catch {
      /* fall through */
    }
  }
  // iOS / fallback
  try {
    await Linking.openSettings();
  } catch {
    /* ignore */
  }
}

async function openData() {
  if (Platform.OS === "android") {
    // Try Data Usage Settings; if unavailable, fall back to Wireless Settings.
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.DATA_USAGE_SETTINGS
      );
      return;
    } catch {
      try {
        await IntentLauncher.startActivityAsync(
          IntentLauncher.ActivityAction.WIRELESS_SETTINGS
        );
        return;
      } catch {
        /* fall through */
      }
    }
  }
  try {
    await Linking.openSettings();
  } catch {
    /* ignore */
  }
}

export default function LockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, reminders, addReminder, removeReminder } = useLauncher();
  const now = useClock();
  const [draft, setDraft] = useState("");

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

  const onAdd = () => {
    if (!draft.trim()) return;
    addReminder(draft);
    setDraft("");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.surface }}
    >
      <View
        testID="lock-screen"
        style={{
          flex: 1,
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
          paddingHorizontal: spacing.xl,
        }}
      >
        <StatusBar style={colors.surface === "#000000" ? "light" : "dark"} />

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
          <Pressable
            testID="lock-exit"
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
              EXIT ↑
            </Text>
          </Pressable>
        </View>

        {/* Giant clock */}
        <View style={{ marginTop: spacing.xxxl, alignItems: "center" }}>
          <Text
            testID="lock-time"
            style={{
              fontFamily: fonts.display,
              fontSize: 128,
              lineHeight: 128,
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
        </View>

        {/* Control panel: Wi-Fi + Data */}
        <View style={{ marginTop: spacing.xxl }}>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.muted,
              marginBottom: spacing.md,
            }}
          >
            CONTROL PANEL
          </Text>
          <View style={{ flexDirection: "row", gap: spacing.md }}>
            <Pressable
              testID="ctrl-wifi"
              onPress={openWifi}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: spacing.lg,
                paddingHorizontal: spacing.lg,
                borderWidth: 2,
                borderColor: colors.borderStrong,
                backgroundColor: pressed
                  ? colors.brandPrimary
                  : "transparent",
              })}
            >
              {({ pressed }) => (
                <>
                  <Text
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: fontSize.sm,
                      letterSpacing: 2,
                      color: pressed ? colors.onBrandPrimary : colors.muted,
                    }}
                  >
                    01
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.display,
                      fontSize: fontSize.xxl,
                      fontWeight: "800",
                      color: pressed
                        ? colors.onBrandPrimary
                        : colors.onSurface,
                      marginTop: 2,
                    }}
                  >
                    Wi-Fi
                  </Text>
                </>
              )}
            </Pressable>
            <Pressable
              testID="ctrl-data"
              onPress={openData}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: spacing.lg,
                paddingHorizontal: spacing.lg,
                borderWidth: 2,
                borderColor: colors.borderStrong,
                backgroundColor: pressed
                  ? colors.brandPrimary
                  : "transparent",
              })}
            >
              {({ pressed }) => (
                <>
                  <Text
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: fontSize.sm,
                      letterSpacing: 2,
                      color: pressed ? colors.onBrandPrimary : colors.muted,
                    }}
                  >
                    02
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.display,
                      fontSize: fontSize.xxl,
                      fontWeight: "800",
                      color: pressed
                        ? colors.onBrandPrimary
                        : colors.onSurface,
                      marginTop: 2,
                    }}
                  >
                    Data
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </View>

        {/* Notifications / Reminders */}
        <View style={{ marginTop: spacing.xxl, flex: 1 }}>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 2,
              color: colors.muted,
              marginBottom: spacing.md,
            }}
          >
            NOTIFICATIONS ({reminders.length})
          </Text>

          <FlatList
            testID="lock-reminders"
            data={reminders}
            keyExtractor={(r) => r.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text
                testID="lock-reminders-empty"
                style={{
                  fontFamily: fonts.mono,
                  fontSize: fontSize.sm,
                  letterSpacing: 1.5,
                  color: colors.muted,
                  paddingVertical: spacing.md,
                }}
              >
                NO NOTIFICATIONS. ADD ONE BELOW.
              </Text>
            }
            renderItem={({ item }) => (
              <View
                testID={`reminder-row-${item.id}`}
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderColor: colors.border,
                  paddingVertical: spacing.md,
                }}
              >
                <View
                  style={{
                    width: 8,
                    height: 8,
                    backgroundColor: colors.onSurface,
                    marginTop: 8,
                    marginRight: spacing.md,
                  }}
                />
                <Text
                  style={{
                    flex: 1,
                    fontFamily: fonts.display,
                    fontSize: fontSize.lg,
                    color: colors.onSurface,
                    fontWeight: "600",
                  }}
                >
                  {item.text}
                </Text>
                <Pressable
                  testID={`reminder-delete-${item.id}`}
                  onPress={() => removeReminder(item.id)}
                  hitSlop={10}
                >
                  <Text
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: fontSize.sm,
                      letterSpacing: 2,
                      color: colors.muted,
                      fontWeight: "700",
                    }}
                  >
                    ✕
                  </Text>
                </Pressable>
              </View>
            )}
          />

          {/* Add reminder */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              borderTopWidth: 2,
              borderColor: colors.borderStrong,
              paddingTop: spacing.md,
              marginTop: spacing.sm,
            }}
          >
            <TextInput
              testID="reminder-input"
              value={draft}
              onChangeText={setDraft}
              placeholder="TYPE A NOTE…"
              placeholderTextColor={colors.muted}
              onSubmitEditing={onAdd}
              returnKeyType="done"
              style={{
                flex: 1,
                fontFamily: fonts.mono,
                color: colors.onSurface,
                fontSize: fontSize.lg,
                paddingVertical: spacing.sm,
              }}
            />
            <Pressable
              testID="reminder-add"
              onPress={onAdd}
              style={{
                marginLeft: spacing.md,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.sm,
                backgroundColor: colors.brandPrimary,
                borderWidth: 2,
                borderColor: colors.borderStrong,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.display,
                  fontWeight: "800",
                  fontSize: fontSize.base,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: colors.onBrandPrimary,
                }}
              >
                ADD
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
