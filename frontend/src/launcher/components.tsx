import React, { useMemo, useRef } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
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

const WHEEL_ITEM_HEIGHT = 56;
const WHEEL_VISIBLE = 5; // odd number — keeps the selection centered

/**
 * WheelPicker — a vertical, scrollable "roller" for choosing a duration in
 * minutes. The value sitting inside the center band is the selected one;
 * scroll (or tap a row) to change it. Snaps to each item.
 */
export function WheelPicker({
  min = 5,
  max = 120,
  step = 5,
  value,
  onChange,
  colors,
  testIDPrefix = "wheel",
}: {
  min?: number;
  max?: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
  colors: Palette;
  testIDPrefix?: string;
}) {
  const items = useMemo(() => {
    const arr: number[] = [];
    for (let v = min; v <= max; v += step) arr.push(v);
    return arr;
  }, [min, max, step]);

  const scrollRef = useRef<ScrollView>(null);
  const padding = (WHEEL_ITEM_HEIGHT * (WHEEL_VISIBLE - 1)) / 2;
  const selectedIndex = Math.max(0, items.indexOf(value));

  // Position the wheel on the current value at first mount.
  React.useEffect(() => {
    const id = setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: selectedIndex * WHEEL_ITEM_HEIGHT,
        animated: false,
      });
    }, 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.min(
      items.length - 1,
      Math.max(0, Math.round(y / WHEEL_ITEM_HEIGHT))
    );
    const next = items[idx];
    if (next !== value) onChange(next);
  };

  return (
    <View
      testID={`${testIDPrefix}-root`}
      style={{ height: WHEEL_ITEM_HEIGHT * WHEEL_VISIBLE, alignSelf: "stretch" }}
    >
      {/* Center selection band */}
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: padding,
          height: WHEEL_ITEM_HEIGHT,
          borderTopWidth: 2,
          borderBottomWidth: 2,
          borderColor: colors.borderStrong,
          pointerEvents: "none",
        }}
      />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={WHEEL_ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={settle}
        onScrollEndDrag={settle}
        contentContainerStyle={{ paddingVertical: padding }}
      >
        {items.map((opt) => {
          const active = opt === value;
          return (
            <Pressable
              key={opt}
              testID={`${testIDPrefix}-opt-${opt}`}
              onPress={() => {
                onChange(opt);
                scrollRef.current?.scrollTo({
                  y: items.indexOf(opt) * WHEEL_ITEM_HEIGHT,
                  animated: true,
                });
              }}
              style={{
                height: WHEEL_ITEM_HEIGHT,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.display,
                  fontSize: active ? 44 : 26,
                  fontWeight: "800",
                  letterSpacing: -1,
                  color: active ? colors.onSurface : colors.muted,
                  opacity: active ? 1 : 0.45,
                }}
              >
                {opt}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {/* MIN unit label, pinned next to the selection band */}
      <Text
        style={{
          position: "absolute",
          right: spacing.lg,
          top: padding + WHEEL_ITEM_HEIGHT / 2 - 8,
          fontFamily: fonts.mono,
          fontSize: fontSize.sm,
          letterSpacing: 3,
          color: colors.muted,
          pointerEvents: "none",
        }}
      >
        MIN
      </Text>
    </View>
  );
}

/**
 * StatInline — a single compact stat (value over a tiny label) used to lay
 * the dashboard out as one borderless row. Minimal, no boxes.
 */
export function StatInline({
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
    <View testID={testID} style={{ flex: 1, alignItems: "center" }}>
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
      <Text
        style={{
          fontFamily: fonts.mono,
          fontSize: 10,
          letterSpacing: 1,
          color: colors.muted,
          marginTop: 2,
          textAlign: "center",
        }}
        numberOfLines={2}
      >
        {label}
      </Text>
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
