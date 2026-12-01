import React, { useCallback, useEffect, useState } from "react";
import { AppState, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { isDefaultLauncher, requestDefaultLauncher } from "@/src/utils/launcher";
import { HardButton } from "./components";
import { useLauncher } from "./store";
import { fonts, fontSize, spacing } from "./theme";

type GateStatus = "checking" | "blocked" | "ok";

/**
 * LauncherGate — on Android, the app refuses to open until it is set as the
 * device's default home launcher. A full-screen prompt with a one-tap button
 * to the system picker is shown until that's done. On other platforms (web /
 * iOS preview) the gate is a no-op so the UI is still reachable.
 *
 * Note: the optional "display over other apps" permission is intentionally NOT
 * requested here — it triggers a scary system warning that would hurt first-run
 * retention. It's offered later as an opt-in in App Settings instead.
 */
export function LauncherGate({ children }: { children: React.ReactNode }) {
  const { colors } = useLauncher();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<GateStatus>(
    Platform.OS === "android" ? "checking" : "ok"
  );

  const check = useCallback(() => {
    if (Platform.OS !== "android") {
      setStatus("ok");
      return;
    }
    isDefaultLauncher().then((isDefault) => {
      setStatus(isDefault ? "ok" : "blocked");
    });
  }, []);

  useEffect(() => {
    check();
    // Re-check whenever the user comes back (e.g. after the system picker).
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") check();
    });
    return () => sub.remove();
  }, [check]);

  if (status === "ok") return <>{children}</>;

  // While the first check resolves, hold on a blank surface to avoid a flash
  // of the launcher home before the gate appears.
  if (status === "checking") {
    return <View style={{ flex: 1, backgroundColor: colors.surface }} />;
  }

  return (
    <View
      testID="launcher-gate"
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        paddingTop: insets.top + spacing.xxxl,
        paddingBottom: insets.bottom + spacing.xl,
        paddingHorizontal: spacing.xl,
        justifyContent: "space-between",
      }}
    >
      <View>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.sm,
            letterSpacing: 3,
            color: colors.muted,
            fontWeight: "700",
            marginBottom: spacing.lg,
          }}
        >
          ONE MORE STEP
        </Text>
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
          Set Fokus as{"\n"}your home app
        </Text>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: fontSize.base,
            lineHeight: fontSize.base + 8,
            color: colors.muted,
            letterSpacing: 0.5,
            marginTop: spacing.lg,
          }}
        >
          Fokus replaces your home screen to keep you distraction-free. Pick
          it as your default launcher to continue.
        </Text>
      </View>

      <HardButton
        testID="gate-set-default"
        label="Set as default launcher"
        colors={colors}
        onPress={async () => {
          await requestDefaultLauncher();
          check();
        }}
      />
    </View>
  );
}
