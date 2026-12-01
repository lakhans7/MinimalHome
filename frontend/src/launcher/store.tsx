import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AppState, useColorScheme } from "react-native";

import {
  consumePendingBreakState,
  hasOverlayPermission,
  isBreakOverlaySupported,
  startNativeBreak,
  stopNativeBreak,
} from "@/src/utils/break-overlay";
import {
  AppEntry,
  DEFAULT_PRESETS,
  ESSENTIAL_IDS,
  isEssential,
  MAX_ALLOWED_APPS,
} from "./presets";
import { palette, Palette, ThemeMode } from "./theme";

const STORAGE_KEY = "minimal-launcher/state/v2";

type Settings = {
  themeMode: "system" | "light" | "dark";
};

type ActiveSession = {
  startedAt: number; // epoch ms
  durationMs: number;
} | null;

export type Reminder = {
  id: string;
  text: string;
  createdAt: number;
};

type Stats = {
  focusTotalMs: number;
  breakTotalMs: number;
  screenTimeMs: number;
  pickups: number;
  lastResetAt: number; // epoch ms — when stats were last cleared
};

type PersistedState = {
  apps: AppEntry[];
  settings: Settings;
  reminders: Reminder[];
  stats: Stats;
  activeFocus: ActiveSession;
  activeBreak: ActiveSession;
  // Duration of the most recent break, so "restart" can reuse it.
  lastBreakMinutes: number;
  // True the moment a break timer runs out — drives the "break over" popup.
  breakExpired: boolean;
};

const DEFAULT_STATE: PersistedState = {
  apps: DEFAULT_PRESETS,
  settings: { themeMode: "dark" },
  reminders: [],
  stats: {
    focusTotalMs: 0,
    breakTotalMs: 0,
    screenTimeMs: 0,
    pickups: 0,
    lastResetAt: Date.now(),
  },
  activeFocus: null,
  activeBreak: null,
  lastBreakMinutes: 5,
  breakExpired: false,
};

type LauncherContextValue = {
  hydrated: boolean;
  apps: AppEntry[];
  enabledApps: AppEntry[];
  settings: Settings;
  themeMode: ThemeMode;
  colors: Palette;
  reminders: Reminder[];
  stats: Stats;
  activeFocus: ActiveSession;
  activeBreak: ActiveSession;
  focusRemainingMs: number;
  breakRemainingMs: number;
  lastBreakMinutes: number;
  breakExpired: boolean;
  // Whether Fokus may currently draw over other apps. When false we fall back
  // to the in-app break-over modal instead of the native overlay.
  overlayGranted: boolean;
  maxAllowedApps: number;
  selectedCount: number;
  toggleApp: (id: string) => { ok: boolean; reason?: string };
  incrementOpenCount: (id: string) => void;
  setThemeMode: (mode: Settings["themeMode"]) => void;
  startFocus: (minutes: number) => void;
  stopFocus: () => void;
  startBreak: (minutes: number) => void;
  stopBreak: () => void;
  restartBreak: () => void;
  extendBreak: (minutes: number) => void;
  dismissBreakExpiry: () => void;
  addReminder: (text: string) => void;
  removeReminder: (id: string) => void;
  resetStats: () => void;
  resetAll: () => void;
};

const LauncherContext = createContext<LauncherContextValue | null>(null);

export function LauncherProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [overlayGranted, setOverlayGranted] = useState(false);

  // Track the "display over other apps" permission, refreshing whenever Fokus
  // returns to the foreground (the user may grant/revoke it from Settings).
  useEffect(() => {
    if (!isBreakOverlaySupported) return;
    const refresh = () => hasOverlayPermission().then(setOverlayGranted);
    refresh();
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") refresh();
    });
    return () => sub.remove();
  }, []);

  // Hydrate from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          // Merge in any new preset apps released after first install
          const existingIds = new Set((parsed.apps ?? []).map((a) => a.id));
          const merged: AppEntry[] = [
            ...(parsed.apps ?? []),
            ...DEFAULT_PRESETS.filter((p) => !existingIds.has(p.id)),
          ].map((a, i) => {
            const preset = DEFAULT_PRESETS.find((p) => p.id === a.id);
            // Backfill packageName from current presets so upgrades pick up
            // the reliable Android launch path.
            const withPkg =
              !a.packageName && preset?.packageName
                ? { ...a, packageName: preset.packageName }
                : a;
            // Backfill selection order for apps enabled before this field
            // existed, so their home order stays stable after upgrade.
            return withPkg.enabled &&
              !isEssential(withPkg.id) &&
              withPkg.selectedAt == null
              ? { ...withPkg, selectedAt: i + 1 }
              : withPkg;
          });
          setState({
            apps: merged,
            settings: { ...DEFAULT_STATE.settings, ...(parsed.settings ?? {}) },
            reminders: parsed.reminders ?? [],
            stats: { ...DEFAULT_STATE.stats, ...(parsed.stats ?? {}) },
            activeFocus: parsed.activeFocus ?? null,
            activeBreak: parsed.activeBreak ?? null,
            lastBreakMinutes:
              parsed.lastBreakMinutes ?? DEFAULT_STATE.lastBreakMinutes,
            breakExpired: false,
          });
        }
      } catch {
        /* fall back to defaults */
      }
      setHydrated(true);
    })();
  }, []);

  // Persist on every change
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  // Tick clock every second so countdowns + dashboards update live
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Auto-expire active focus / break sessions, accumulating their durations
  // into the stats totals.
  useEffect(() => {
    if (!hydrated) return;
    const f = state.activeFocus;
    if (f && now - f.startedAt >= f.durationMs) {
      setState((s) =>
        s.activeFocus
          ? {
              ...s,
              activeFocus: null,
              stats: {
                ...s.stats,
                focusTotalMs: s.stats.focusTotalMs + s.activeFocus.durationMs,
              },
            }
          : s
      );
    }
    // When the native overlay is available it owns break expiry (it runs even
    // while Fokus is backgrounded and draws over other apps); JS only reconciles
    // the result. On web / Expo Go we fall back to this in-app expiry.
    if (!isBreakOverlaySupported) {
      const b = state.activeBreak;
      if (b && now - b.startedAt >= b.durationMs) {
        setState((s) =>
          s.activeBreak
            ? {
                ...s,
                activeBreak: null,
                breakExpired: true,
                stats: {
                  ...s.stats,
                  breakTotalMs: s.stats.breakTotalMs + s.activeBreak.durationMs,
                },
              }
            : s
        );
      }
    }
  }, [now, hydrated, state.activeFocus, state.activeBreak]);

  // Reconcile break state produced by the native overlay (restart / extend /
  // done taken while in another app). Polled while a break is in play and on
  // every return to the foreground.
  const reconcileFromNative = useCallback(async () => {
    const pending = await consumePendingBreakState();
    if (!pending) return;
    setState((s) => {
      const finishedMs = s.activeBreak?.durationMs ?? 0;
      if (pending.cleared) {
        return {
          ...s,
          activeBreak: null,
          breakExpired: false,
          stats: {
            ...s.stats,
            breakTotalMs: s.stats.breakTotalMs + finishedMs,
          },
        };
      }
      if (pending.expiredOnly) {
        return {
          ...s,
          activeBreak: null,
          breakExpired: true,
          lastBreakMinutes: pending.minutes,
          stats: {
            ...s.stats,
            breakTotalMs: s.stats.breakTotalMs + finishedMs,
          },
        };
      }
      // Restarted / extended natively — adopt the new active break.
      return {
        ...s,
        activeFocus: null,
        breakExpired: false,
        lastBreakMinutes: pending.minutes,
        activeBreak: {
          startedAt: pending.startedAt,
          durationMs: pending.durationMs,
        },
        stats: {
          ...s.stats,
          breakTotalMs: s.stats.breakTotalMs + finishedMs,
        },
      };
    });
  }, []);

  useEffect(() => {
    if (!isBreakOverlaySupported) return;
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") reconcileFromNative();
    });
    return () => sub.remove();
  }, [reconcileFromNative]);

  useEffect(() => {
    if (!isBreakOverlaySupported) return;
    if (!state.activeBreak && !state.breakExpired) return;
    const id = setInterval(reconcileFromNative, 1500);
    return () => clearInterval(id);
  }, [reconcileFromNative, state.activeBreak, state.breakExpired]);

  // Derived values
  const themeMode: ThemeMode = useMemo(() => {
    if (state.settings.themeMode === "system") {
      return system === "light" ? "light" : "dark";
    }
    return state.settings.themeMode;
  }, [state.settings.themeMode, system]);

  const colors = palette[themeMode];

  // Home list = the 4 pinned essentials (always, in fixed order) followed by
  // the user-selected apps in the order they were enabled.
  const enabledApps = useMemo(() => {
    const byId = new Map(state.apps.map((a) => [a.id, a]));
    const pinned = ESSENTIAL_IDS.map((id) => byId.get(id)).filter(
      (a): a is AppEntry => !!a
    );
    const selected = state.apps
      .filter((a) => a.enabled && !isEssential(a.id))
      .sort((x, y) => (x.selectedAt ?? 0) - (y.selectedAt ?? 0));
    return [...pinned, ...selected];
  }, [state.apps]);

  // Count of user-selected (non-essential) apps — what the cap applies to.
  const selectedCount = useMemo(
    () => state.apps.filter((a) => a.enabled && !isEssential(a.id)).length,
    [state.apps]
  );

  const focusRemainingMs = state.activeFocus
    ? Math.max(0, state.activeFocus.durationMs - (now - state.activeFocus.startedAt))
    : 0;
  const breakRemainingMs = state.activeBreak
    ? Math.max(0, state.activeBreak.durationMs - (now - state.activeBreak.startedAt))
    : 0;

  // Actions
  const toggleApp = useCallback(
    (id: string): { ok: boolean; reason?: string } => {
      if (isEssential(id)) {
        return { ok: false, reason: "ESSENTIAL APP — ALWAYS ON." };
      }
      let result: { ok: boolean; reason?: string } = { ok: true };
      setState((s) => {
        const target = s.apps.find((a) => a.id === id);
        if (!target) return s;
        if (!target.enabled) {
          const currentEnabled = s.apps.filter(
            (a) => a.enabled && !isEssential(a.id)
          ).length;
          if (currentEnabled >= MAX_ALLOWED_APPS) {
            result = {
              ok: false,
              reason: `MAX ${MAX_ALLOWED_APPS} APPS ALLOWED. DESELECT ONE FIRST.`,
            };
            return s;
          }
        }
        return {
          ...s,
          apps: s.apps.map((a) =>
            a.id === id
              ? {
                  ...a,
                  enabled: !a.enabled,
                  selectedAt: !a.enabled ? Date.now() : undefined,
                }
              : a
          ),
        };
      });
      return result;
    },
    []
  );

  const incrementOpenCount = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      apps: s.apps.map((a) =>
        a.id === id ? { ...a, openCount: a.openCount + 1 } : a
      ),
    }));
  }, []);

  const setThemeMode = useCallback((mode: Settings["themeMode"]) => {
    setState((s) => ({ ...s, settings: { ...s.settings, themeMode: mode } }));
  }, []);

  const startFocus = useCallback((minutes: number) => {
    stopNativeBreak(); // focus supersedes any running break
    setState((s) => {
      // Fold in whatever time was already spent on a superseded break —
      // otherwise navigating straight from an active break into Focus and
      // starting a session silently drops that elapsed time from
      // breakTotalMs (stopBreak() accounts for it; this path didn't).
      const elapsedBreak = s.activeBreak ? Date.now() - s.activeBreak.startedAt : 0;
      return {
        ...s,
        activeBreak: null, // focus supersedes break
        breakExpired: false,
        activeFocus: {
          startedAt: Date.now(),
          durationMs: minutes * 60_000,
        },
        stats: {
          ...s.stats,
          breakTotalMs: s.stats.breakTotalMs + Math.max(0, elapsedBreak),
        },
      };
    });
  }, []);

  const stopFocus = useCallback(() => {
    setState((s) => {
      if (!s.activeFocus) return s;
      const elapsed = Date.now() - s.activeFocus.startedAt;
      return {
        ...s,
        activeFocus: null,
        stats: {
          ...s.stats,
          focusTotalMs: s.stats.focusTotalMs + Math.max(0, elapsed),
        },
      };
    });
  }, []);

  const startBreak = useCallback((minutes: number) => {
    const startedAt = Date.now();
    const durationMs = minutes * 60_000;
    startNativeBreak(startedAt + durationMs, minutes);
    setState((s) => {
      // See startFocus's comment — same gap, mirrored: a break started while
      // a focus session is still running must fold its elapsed time into
      // focusTotalMs before discarding it.
      const elapsedFocus = s.activeFocus ? Date.now() - s.activeFocus.startedAt : 0;
      return {
        ...s,
        activeFocus: null,
        breakExpired: false,
        lastBreakMinutes: minutes,
        activeBreak: { startedAt, durationMs },
        stats: {
          ...s.stats,
          focusTotalMs: s.stats.focusTotalMs + Math.max(0, elapsedFocus),
        },
      };
    });
  }, []);

  const stopBreak = useCallback(() => {
    stopNativeBreak();
    setState((s) => {
      if (!s.activeBreak) return s;
      const elapsed = Date.now() - s.activeBreak.startedAt;
      return {
        ...s,
        activeBreak: null,
        breakExpired: false,
        stats: {
          ...s.stats,
          breakTotalMs: s.stats.breakTotalMs + Math.max(0, elapsed),
        },
      };
    });
  }, []);

  // Start a fresh break with the same duration as the last one.
  const restartBreak = useCallback(() => {
    setState((s) => {
      const startedAt = Date.now();
      const durationMs = s.lastBreakMinutes * 60_000;
      startNativeBreak(startedAt + durationMs, s.lastBreakMinutes);
      return {
        ...s,
        activeFocus: null,
        breakExpired: false,
        activeBreak: { startedAt, durationMs },
      };
    });
  }, []);

  // Add more minutes and run another break.
  const extendBreak = useCallback((minutes: number) => {
    const startedAt = Date.now();
    const durationMs = minutes * 60_000;
    startNativeBreak(startedAt + durationMs, minutes);
    setState((s) => ({
      ...s,
      activeFocus: null,
      breakExpired: false,
      lastBreakMinutes: minutes,
      activeBreak: { startedAt, durationMs },
    }));
  }, []);

  const dismissBreakExpiry = useCallback(() => {
    setState((s) => (s.breakExpired ? { ...s, breakExpired: false } : s));
  }, []);

  const addReminder = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((s) => ({
      ...s,
      reminders: [
        { id: `rem-${Date.now()}`, text: trimmed, createdAt: Date.now() },
        ...s.reminders,
      ],
    }));
  }, []);

  const removeReminder = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      reminders: s.reminders.filter((r) => r.id !== id),
    }));
  }, []);

  const resetStats = useCallback(() => {
    setState((s) => ({
      ...s,
      stats: {
        focusTotalMs: 0,
        breakTotalMs: 0,
        screenTimeMs: 0,
        pickups: 0,
        lastResetAt: Date.now(),
      },
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  const value: LauncherContextValue = {
    hydrated,
    apps: state.apps,
    enabledApps,
    settings: state.settings,
    themeMode,
    colors,
    reminders: state.reminders,
    stats: state.stats,
    activeFocus: state.activeFocus,
    activeBreak: state.activeBreak,
    focusRemainingMs,
    breakRemainingMs,
    lastBreakMinutes: state.lastBreakMinutes,
    breakExpired: state.breakExpired,
    overlayGranted,
    maxAllowedApps: MAX_ALLOWED_APPS,
    selectedCount,
    toggleApp,
    incrementOpenCount,
    setThemeMode,
    startFocus,
    stopFocus,
    startBreak,
    stopBreak,
    restartBreak,
    extendBreak,
    dismissBreakExpiry,
    addReminder,
    removeReminder,
    resetStats,
    resetAll,
  };

  return (
    <LauncherContext.Provider value={value}>
      {children}
    </LauncherContext.Provider>
  );
}

export function useLauncher() {
  const ctx = useContext(LauncherContext);
  if (!ctx) throw new Error("useLauncher must be used within LauncherProvider");
  return ctx;
}

// helpers
export function formatDurationShort(ms: number): string {
  if (ms <= 0) return "0m";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00";
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}
