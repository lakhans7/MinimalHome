import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { fonts, fontSize, Palette, spacing } from "./theme";

// Hard mechanical button — sharp rectangle, heavy border, color flip on press.
export function HardButton({
  label,
  onPress,
  colors,
  variant = "primary",
  testID,
  small,
}: {
  label: string;
  onPress: () => void;
  colors: Palette;
  variant?: "primary" | "outline" | "danger";
  testID?: string;
  small?: boolean;
}) {
  const isPrimary = variant === "primary";
  const isDanger = variant === "danger";
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        {
          paddingVertical: small ? spacing.sm : spacing.md,
          paddingHorizontal: spacing.lg,
          borderWidth: 2,
          borderColor: isDanger ? colors.error : colors.borderStrong,
          backgroundColor: pressed
            ? isPrimary
              ? colors.surface
              : colors.borderStrong
            : isPrimary
            ? colors.brandPrimary
            : "transparent",
        },
      ]}
    >
      {({ pressed }) => (
        <Text
          style={{
            fontFamily: fonts.display,
            fontWeight: "800",
            fontSize: small ? fontSize.base : fontSize.lg,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            color: pressed
              ? isPrimary
                ? colors.onSurface
                : colors.onBrandPrimary
              : isDanger
              ? colors.error
              : isPrimary
              ? colors.onBrandPrimary
              : colors.onSurface,
            textAlign: "center",
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

// Brutalist square toggle — filled square = ON, hollow = OFF.
export function BrutalToggle({
  value,
  onChange,
  colors,
  testID,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  colors: Palette;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      onPress={() => onChange(!value)}
      hitSlop={12}
      style={{
        width: 28,
        height: 28,
        borderWidth: 2,
        borderColor: colors.borderStrong,
        backgroundColor: value ? colors.borderStrong : "transparent",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {value ? (
        <View
          style={{
            width: 10,
            height: 10,
            backgroundColor: colors.surface,
          }}
        />
      ) : null}
    </Pressable>
  );
}

export function Divider({
  colors,
  thick,
}: {
  colors: Palette;
  thick?: boolean;
}) {
  return (
    <View
      style={{
        height: thick ? 2 : StyleSheet.hairlineWidth,
        backgroundColor: colors.borderStrong,
        opacity: thick ? 1 : 0.4,
      }}
    />
  );
}

export function MonoInput({
  colors,
  style,
  ...rest
}: TextInputProps & { colors: Palette }) {
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      style={[
        {
          fontFamily: fonts.mono,
          color: colors.onSurface,
          fontSize: fontSize.lg,
          paddingVertical: spacing.sm,
          borderBottomWidth: 2,
          borderColor: colors.borderStrong,
        },
        style,
      ]}
      {...rest}
    />
  );
}

export function SectionLabel({
  children,
  colors,
}: {
  children: React.ReactNode;
  colors: Palette;
}) {
  return (
    <Text
      style={{
        fontFamily: fonts.mono,
        fontSize: fontSize.sm,
        letterSpacing: 2,
        textTransform: "uppercase",
        color: colors.muted,
        marginBottom: spacing.md,
      }}
    >
      {children}
    </Text>
  );
}
