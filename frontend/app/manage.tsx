import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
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
  MonoInput,
  SectionLabel,
} from "@/src/launcher/components";
import { useLauncher } from "@/src/launcher/store";
import { fonts, fontSize, spacing } from "@/src/launcher/theme";

export default function ManageApps() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    colors,
    apps,
    toggleApp,
    toggleEssential,
    addCustomApp,
    removeApp,
  } = useLauncher();

  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const presetApps = apps.filter((a) => !a.custom);
  const customApps = apps.filter((a) => a.custom);

  const onAdd = () => {
    setErr(null);
    if (!name.trim()) {
      setErr("NAME REQUIRED");
      return;
    }
    if (!link.trim()) {
      setErr("LINK REQUIRED");
      return;
    }
    addCustomApp(name, link);
    setName("");
    setLink("");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.surface }}
    >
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
          Manage{"\n"}Apps
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.xl,
          paddingBottom: insets.bottom + spacing.xxxl,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <SectionLabel colors={colors}>Presets</SectionLabel>
        <View>
          {presetApps.map((a, i) => (
            <View key={a.id}>
              {i !== 0 ? <Divider colors={colors} /> : null}
              <View style={styles.row} testID={`preset-row-${a.id}`}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: fonts.display,
                      fontSize: fontSize.xl,
                      fontWeight: "800",
                      color: colors.onSurface,
                      textTransform: "lowercase",
                    }}
                  >
                    {a.name}
                  </Text>
                  <Pressable
                    testID={`preset-essential-${a.id}`}
                    onPress={() => toggleEssential(a.id)}
                    hitSlop={8}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.mono,
                        fontSize: fontSize.sm,
                        letterSpacing: 1.5,
                        color: a.essential ? colors.onSurface : colors.muted,
                        marginTop: 2,
                      }}
                    >
                      {a.essential ? "[ESSENTIAL]" : "[NON-ESSENTIAL]"} · TAP
                    </Text>
                  </Pressable>
                </View>
                <BrutalToggle
                  testID={`preset-toggle-${a.id}`}
                  value={a.enabled}
                  onChange={() => toggleApp(a.id)}
                  colors={colors}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: spacing.xxl }} />
        <Divider colors={colors} thick />
        <View style={{ height: spacing.xl }} />

        <SectionLabel colors={colors}>Custom Entries</SectionLabel>

        {customApps.length === 0 ? (
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              color: colors.muted,
              letterSpacing: 1.5,
              marginBottom: spacing.lg,
            }}
          >
            NO CUSTOM APPS YET.
          </Text>
        ) : (
          customApps.map((a, i) => (
            <View key={a.id}>
              {i !== 0 ? <Divider colors={colors} /> : null}
              <View style={styles.row} testID={`custom-row-${a.id}`}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: fonts.display,
                      fontSize: fontSize.xl,
                      fontWeight: "800",
                      color: colors.onSurface,
                      textTransform: "lowercase",
                    }}
                  >
                    {a.name}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: fontSize.sm,
                      color: colors.muted,
                      marginTop: 2,
                    }}
                    numberOfLines={1}
                  >
                    {a.scheme}
                  </Text>
                </View>
                <Pressable
                  testID={`custom-delete-${a.id}`}
                  onPress={() => removeApp(a.id)}
                  hitSlop={10}
                  style={{
                    paddingHorizontal: spacing.sm,
                    paddingVertical: 4,
                    borderWidth: 2,
                    borderColor: colors.error,
                    marginLeft: spacing.md,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: fontSize.sm,
                      color: colors.error,
                      letterSpacing: 2,
                      fontWeight: "700",
                    }}
                  >
                    DEL
                  </Text>
                </Pressable>
              </View>
            </View>
          ))
        )}

        <View style={{ height: spacing.xl }} />

        <SectionLabel colors={colors}>Add Custom</SectionLabel>
        <MonoInput
          testID="custom-name-input"
          colors={colors}
          placeholder="NAME (e.g. JIRA)"
          value={name}
          onChangeText={setName}
          autoCapitalize="characters"
        />
        <View style={{ height: spacing.lg }} />
        <MonoInput
          testID="custom-link-input"
          colors={colors}
          placeholder="LINK (e.g. https://... or scheme://)"
          value={link}
          onChangeText={setLink}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        {err ? (
          <Text
            testID="custom-error"
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 1.5,
              color: colors.error,
              marginTop: spacing.md,
            }}
          >
            {err}
          </Text>
        ) : null}
        <View style={{ height: spacing.lg }} />
        <HardButton
          testID="custom-add-button"
          label="Add Entry"
          colors={colors}
          onPress={onAdd}
        />
      </ScrollView>
    </KeyboardAvoidingView>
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
