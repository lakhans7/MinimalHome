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

export function HardButton({
  label,
  onPress,
  colors,
  variant = "primary",
  testID,
  small,
  disabled,
}: {
  label: string;
  onPress: () => void;
  colors: Palette;
  variant?: "primary" | "outline" | "danger";
  testID?: string;
  small?: boolean;
  disabled?: boolean;
}) {
  const isPrimary = variant === "primary";
  const isDanger = variant === "danger";
  return (
    <Pressable
      testID={testID}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        {
          paddingVertical: small ? spacing.sm : spacing.md,
          paddingHorizontal: spacing.lg,
          borderWidth: 2,
          borderColor: isDanger ? colors.error : colors.borderStrong,
          backgroundColor: disabled
            ? colors.surfaceSecondary
            : pressed
            ? isPrimary
              ? colors.surface
              : colors.borderStrong
            : isPrimary
            ? colors.brandPrimary
            : "transparent",
          opacity: disabled ? 0.5 : 1,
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

export function BrutalToggle({
  value,
  onChange,
  colors,
  testID,
  disabled,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  colors: Palette;
  testID?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      testID={testID}
      onPress={() => !disabled && onChange(!value)}
      hitSlop={12}
      style={{
        width: 28,
        height: 28,
        borderWidth: 2,
        borderColor: colors.borderStrong,
        backgroundColor: value ? colors.borderStrong : "transparent",
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.35 : 1,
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

/**
 * DialPicker — three duration options arranged on a brutalist circular dial.
 * Tap a slot to select. Center shows the active value.
 */
export function DialPicker({
  options,
  value,
  onChange,
  colors,
  size = 240,
  testIDPrefix = "dial",
}: {
  options: number[]; // 3 values, e.g. [30, 60, 90]
  value: number;
  onChange: (v: number) => void;
  colors: Palette;
  size?: number;
  testIDPrefix?: string;
}) {
  const r = size / 2;
  const slotSize = 64;

  // Position the three options around the circle: top, bottom-right, bottom-left.
  const angles = [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6];
  const ringR = r - slotSize / 2 - 4;

  return (
    <View
      testID={`${testIDPrefix}-root`}
      style={{
        width: size,
        height: size,
        alignSelf: "center",
        position: "relative",
      }}
    >
      {/* Ring */}
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: colors.borderStrong,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: slotSize / 2,
          top: slotSize / 2,
          width: size - slotSize,
          height: size - slotSize,
          borderRadius: (size - slotSize) / 2,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        }}
      />
      {/* Center readout */}
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        }}
        pointerEvents="none"
      >
        <Text
          testID={`${testIDPrefix}-value`}
          style={{
            fontFamily: fonts.display,
            fontSize: 64,
            fontWeight: "800",
            color: colors.onSurface,
            letterSpacing: -2,
          }}
        >
          {value}
        </Text>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 3,
            color: colors.muted,
            marginTop: -4,
          }}
        >
          MIN
        </Text>
      </View>

      {/* Slots */}
      {options.map((opt, i) => {
        const a = angles[i] ?? 0;
        const cx = r + ringR * Math.cos(a) - slotSize / 2;
        const cy = r + ringR * Math.sin(a) - slotSize / 2;
        const active = value === opt;
        return (
          <Pressable
            key={opt}
            testID={`${testIDPrefix}-opt-${opt}`}
            onPress={() => onChange(opt)}
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              width: slotSize,
              height: slotSize,
              borderRadius: slotSize / 2,
              borderWidth: 2,
              borderColor: colors.borderStrong,
              backgroundColor: active ? colors.brandPrimary : colors.surface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: fontSize.xl,
                fontWeight: "800",
                color: active ? colors.onBrandPrimary : colors.onSurface,
              }}
            >
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatCard({
  label,
  value,
  colors,
  testID,
}: {
  label: string;
  value: string;
  colors: Palette;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      style={{
        flex: 1,
        borderWidth: 2,
        borderColor: colors.borderStrong,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.md,
        backgroundColor: "transparent",
      }}
    >
      <Text
        style={{
          fontFamily: fonts.mono,
          fontSize: 10,
          letterSpacing: 2,
          color: colors.muted,
          marginBottom: 4,
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: fonts.display,
          fontSize: fontSize.xl,
          fontWeight: "800",
          color: colors.onSurface,
          letterSpacing: -0.5,
        }}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </View>
  );
}
