import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrutalToggle, Divider, SectionLabel } from "@/src/launcher/components";
import { useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";

export default function AllowedApps() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, apps, toggleApp, maxAllowedApps } = useLauncher();
  const [error, setError] = useState<string | null>(null);

  const enabledCount = apps.filter((a) => a.enabled).length;

  const onToggle = (id: string) => {
    setError(null);
    const result = toggleApp(id);
    if (!result.ok && result.reason) setError(result.reason);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.lg,
            borderBottomColor: colors.borderStrong,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <Pressable
          testID="manage-back"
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
          Allowed{"\n"}apps
        </Text>
        <Text
          testID="manage-count"
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 2,
            color: enabledCount >= maxAllowedApps ? colors.error : colors.muted,
            marginTop: spacing.sm,
            fontWeight: "700",
          }}
        >
          {enabledCount} / {maxAllowedApps} SELECTED
        </Text>
        {error ? (
          <Text
            testID="manage-error"
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 1.5,
              color: colors.error,
              marginTop: spacing.sm,
              fontWeight: "700",
            }}
          >
            {error}
          </Text>
        ) : null}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.xl,
          paddingBottom: insets.bottom + spacing.xxxl,
        }}
      >
        <SectionLabel colors={colors}>Installed apps</SectionLabel>
        <View>
          {apps.map((a, i) => {
            const atCap = !a.enabled && enabledCount >= maxAllowedApps;
            return (
              <View key={a.id}>
                {i !== 0 ? <Divider colors={colors} /> : null}
                <View style={styles.row} testID={`preset-row-${a.id}`}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: fonts.display,
                        fontSize: fontSize.xl,
                        fontWeight: "800",
                        color: atCap ? colors.muted : colors.onSurface,
                        textTransform: "lowercase",
                      }}
                    >
                      {a.name}
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.mono,
                        fontSize: fontSize.sm,
                        letterSpacing: 1.5,
                        color: colors.muted,
                        marginTop: 2,
                      }}
                    >
                      opened {a.openCount}× · {a.scheme}
                    </Text>
                  </View>
                  <BrutalToggle
                    testID={`preset-toggle-${a.id}`}
                    value={a.enabled}
                    onChange={() => onToggle(a.id)}
                    colors={colors}
                    disabled={atCap}
                  />
                </View>
              </View>
            );
          })}
        </View>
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
    paddingVertical: spacing.md,
  },
});
