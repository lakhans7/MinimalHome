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

import { DialPicker, HardButton } from "@/src/launcher/components";
import { formatCountdown, useLauncher } from "@/src/launcher/store";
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
      /* */
    }
  }
  try {
    await Linking.openSettings();
  } catch {
    /* */
  }
}

async function openData() {
  if (Platform.OS === "android") {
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
        /* */
      }
    }
  }
  try {
    await Linking.openSettings();
  } catch {
    /* */
  }
}

async function openDndSettings() {
  if (Platform.OS === "android") {
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.ZEN_MODE_PRIORITY_SETTINGS
      );
      return;
    } catch {
      try {
        await IntentLauncher.startActivityAsync(
          IntentLauncher.ActivityAction.SOUND_SETTINGS
        );
        return;
      } catch {
        /* */
      }
    }
  }
  try {
    await Linking.openSettings();
  } catch {
    /* */
  }
}

type LockMode = "default" | "dial" | "active";

export default function LockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    colors,
    reminders,
    addReminder,
    removeReminder,
    activeFocus,
    focusRemainingMs,
    startFocus,
    stopFocus,
  } = useLauncher();
  const now = useClock();
  const [draft, setDraft] = useState("");
  const [dialValue, setDialValue] = useState<number>(30);

  const mode: LockMode = activeFocus ? "active" : "default";
  const [showDial, setShowDial] = useState(false);
  const effectiveMode: LockMode =
    mode === "active" ? "active" : showDial ? "dial" : "default";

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
            {effectiveMode === "active"
              ? "FOCUS ACTIVE"
              : effectiveMode === "dial"
              ? "SET FOCUS"
              : "LOCK MODE"}
          </Text>
          <Pressable
            testID="lock-exit"
            onPress={() =>
              effectiveMode === "dial" ? setShowDial(false) : router.back()
            }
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
              {effectiveMode === "dial" ? "CANCEL" : "EXIT ↑"}
            </Text>
          </Pressable>
        </View>

        {/* === ACTIVE FOCUS === */}
        {effectiveMode === "active" ? (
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
            <Text
              style={{
                fontFamily: fonts.mono,
                fontSize: fontSize.sm,
                letterSpacing: 3,
                color: colors.muted,
                marginTop: spacing.sm,
              }}
            >
              {dateStr} · {timeStr}
            </Text>
            <View style={{ marginTop: spacing.xxxl, width: "100%" }}>
              <HardButton
                testID="focus-stop"
                label="End focus"
                colors={colors}
                onPress={stopFocus}
                variant="danger"
              />
              <View style={{ height: spacing.md }} />
              <Pressable testID="focus-dnd" onPress={openDndSettings} hitSlop={8}>
                <Text
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: fontSize.sm,
                    letterSpacing: 2,
                    color: colors.muted,
                    textAlign: "center",
                  }}
                >
                  TAP TO TOGGLE OS DO-NOT-DISTURB →
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* === DIAL === */}
        {effectiveMode === "dial" ? (
          <View style={{ flex: 1, justifyContent: "center" }}>
            <DialPicker
              testIDPrefix="focus-dial"
              options={[30, 60, 90]}
              value={dialValue}
              onChange={setDialValue}
              colors={colors}
            />
            <View style={{ height: spacing.xxxl }} />
            <HardButton
              testID="focus-start"
              label={`Start focus · ${dialValue} min`}
              colors={colors}
              onPress={() => {
                startFocus(dialValue);
                setShowDial(false);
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
              MAX 90 MIN. TIMER KEEPS RUNNING IN BACKGROUND.
            </Text>
          </View>
        ) : null}

        {/* === DEFAULT LOCK === */}
        {effectiveMode === "default" ? (
          <>
            <View style={{ marginTop: spacing.xl, alignItems: "center" }}>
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
            </View>

            {/* Focus entry CTA */}
            <View style={{ marginTop: spacing.xl }}>
              <HardButton
                testID="open-focus-dial"
                label="Focus mode"
                colors={colors}
                onPress={() => setShowDial(true)}
              />
            </View>

            {/* Control panel */}
            <View style={{ marginTop: spacing.lg }}>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: fontSize.sm,
                  letterSpacing: 2,
                  color: colors.muted,
                  marginBottom: spacing.sm,
                }}
              >
                CONTROL PANEL
              </Text>
              <View style={{ flexDirection: "row", gap: spacing.md }}>
                <Pressable
                  testID="ctrl-wifi"
                  onPress={openWifi}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.md,
                    paddingHorizontal: spacing.lg,
                    borderWidth: 2,
                    borderColor: colors.borderStrong,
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
                    01
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.display,
                      fontSize: fontSize.xl,
                      fontWeight: "800",
                      color: colors.onSurface,
                      marginTop: 2,
                    }}
                  >
                    Wi-Fi
                  </Text>
                </Pressable>
                <Pressable
                  testID="ctrl-data"
                  onPress={openData}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.md,
                    paddingHorizontal: spacing.lg,
                    borderWidth: 2,
                    borderColor: colors.borderStrong,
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
                    02
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.display,
                      fontSize: fontSize.xl,
                      fontWeight: "800",
                      color: colors.onSurface,
                      marginTop: 2,
                    }}
                  >
                    Data
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Notifications */}
            <View style={{ marginTop: spacing.lg, flex: 1 }}>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: fontSize.sm,
                  letterSpacing: 2,
                  color: colors.muted,
                  marginBottom: spacing.sm,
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
                      paddingVertical: spacing.sm,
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
                      paddingVertical: spacing.sm,
                    }}
                  >
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        backgroundColor: colors.onSurface,
                        marginTop: 7,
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
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  borderTopWidth: 2,
                  borderColor: colors.borderStrong,
                  paddingTop: spacing.sm,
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
          </>
        ) : null}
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
