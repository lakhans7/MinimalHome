import React from "react";
import { Modal, Pressable, Text, View } from "react-native";

import { HardButton } from "./components";
import { useLauncher } from "./store";
import { fonts, fontSize, spacing } from "./theme";

const EXTEND_MINUTES = 5;

/**
 * BreakOverModal — a global popup shown the moment a break timer expires,
 * anywhere in the app. Offers to extend, restart, or finish the break.
 *
 * When Fokus has the "display over other apps" permission, the break-over
 * prompt is drawn natively so it can appear over OTHER apps — this in-app modal
 * is then redundant and hidden. It stays as the fallback when that permission
 * isn't granted (or on web / Expo Go), so the prompt still surfaces inside
 * Fokus.
 */
export function BreakOverModal() {
  const {
    colors,
    breakExpired,
    overlayGranted,
    lastBreakMinutes,
    restartBreak,
    extendBreak,
    dismissBreakExpiry,
  } = useLauncher();

  if (overlayGranted) return null;

  return (
    <Modal
      visible={breakExpired}
      transparent
      animationType="fade"
      onRequestClose={dismissBreakExpiry}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.7)",
          alignItems: "center",
          justifyContent: "center",
          padding: spacing.xl,
        }}
      >
        <View
          testID="break-over-modal"
          style={{
            width: "100%",
            maxWidth: 420,
            backgroundColor: colors.surface,
            borderWidth: 2,
            borderColor: colors.borderStrong,
            padding: spacing.xl,
          }}
        >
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
            Break{"\n"}over
          </Text>
          <Text
            style={{
              fontFamily: fonts.mono,
              fontSize: fontSize.sm,
              letterSpacing: 1.5,
              color: colors.muted,
              marginTop: spacing.sm,
              marginBottom: spacing.xl,
            }}
          >
            YOUR {lastBreakMinutes} MIN BREAK HAS ENDED.
          </Text>

          <HardButton
            testID="break-over-restart"
            label={`Restart · ${lastBreakMinutes} min`}
            colors={colors}
            onPress={restartBreak}
          />
          <View style={{ height: spacing.md }} />
          <HardButton
            testID="break-over-extend"
            label={`Extend · +${EXTEND_MINUTES} min`}
            colors={colors}
            variant="outline"
            onPress={() => extendBreak(EXTEND_MINUTES)}
          />
          <Pressable
            testID="break-over-done"
            onPress={dismissBreakExpiry}
            hitSlop={10}
            style={{ marginTop: spacing.lg, alignSelf: "center" }}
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
              DONE
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
