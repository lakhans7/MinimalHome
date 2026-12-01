import { NativeModules, Platform } from "react-native";

/**
 * Bridge to the native BreakOverlay module (Android only). It keeps the break
 * countdown alive while Fokus is backgrounded and, when the break ends, draws a
 * "Break over" card on top of whatever app the user is in.
 *
 * Everything is a graceful no-op on platforms / builds without the module
 * (web, Expo Go), so the JS-side timer + in-app modal remain the fallback.
 */
type BreakOverlayNative = {
  hasOverlayPermission(): Promise<boolean>;
  requestOverlayPermission(): void;
  startBreak(endAtMillis: number, minutes: number): void;
  stopBreak(): void;
  consumePendingBreakState(): Promise<PendingBreakState | null>;
  openCamera(): Promise<boolean>;
};

export type PendingBreakState = {
  cleared: boolean;
  expiredOnly: boolean;
  startedAt: number;
  durationMs: number;
  minutes: number;
};

const native: BreakOverlayNative | undefined =
  Platform.OS === "android"
    ? (NativeModules.BreakOverlay as BreakOverlayNative | undefined)
    : undefined;

export const isBreakOverlaySupported = !!native;

export async function hasOverlayPermission(): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.hasOverlayPermission();
  } catch {
    return false;
  }
}

export function requestOverlayPermission(): void {
  native?.requestOverlayPermission();
}

export function startNativeBreak(endAtMillis: number, minutes: number): void {
  native?.startBreak(endAtMillis, minutes);
}

export function stopNativeBreak(): void {
  native?.stopBreak();
}

export async function consumePendingBreakState(): Promise<PendingBreakState | null> {
  if (!native) return null;
  try {
    return await native.consumePendingBreakState();
  } catch {
    return null;
  }
}

export async function openNativeCamera(): Promise<boolean> {
  if (!native?.openCamera) return false;
  try {
    return !!(await native.openCamera());
  } catch {
    return false;
  }
}
