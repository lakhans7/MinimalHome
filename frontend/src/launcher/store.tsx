import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, AppStateStatus, useColorScheme } from "react-native";
import { AppEntry, DEFAULT_PRESETS, MAX_ALLOWED_APPS } from "./presets";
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
  maxAllowedApps: number;
  toggleApp: (id: string) => { ok: boolean; reason?: string };
  incrementOpenCount: (id: string) => void;
  setThemeMode: (mode: Settings["themeMode"]) => void;
  startFocus: (minutes: number) => void;
  stopFocus: () => void;
  startBreak: (minutes: number) => void;
  stopBreak: () => void;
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
          ];
          setState({
            apps: merged,
            settings: { ...DEFAULT_STATE.settings, ...(parsed.settings ?? {}) },
            reminders: parsed.reminders ?? [],
            stats: { ...DEFAULT_STATE.stats, ...(parsed.stats ?? {}) },
            activeFocus: parsed.activeFocus ?? null,
            activeBreak: parsed.activeBreak ?? null,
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
    const b = state.activeBreak;
    if (b && now - b.startedAt >= b.durationMs) {
      setState((s) =>
        s.activeBreak
          ? {
              ...s,
              activeBreak: null,
              stats: {
                ...s.stats,
                breakTotalMs: s.stats.breakTotalMs + s.activeBreak.durationMs,
              },
            }
          : s
      );
    }
  }, [now, hydrated, state.activeFocus, state.activeBreak]);

  // Screen-time + pickup tracking via AppState transitions
  const foregroundSinceRef = useRef<number | null>(Date.now());
  const lastAppStateRef = useRef<AppStateStatus>(AppState.currentState);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      const prev = lastAppStateRef.current;
      const t = Date.now();
      // Going to background: accumulate screen time
      if (prev === "active" && next !== "active") {
        if (foregroundSinceRef.current) {
          const delta = t - foregroundSinceRef.current;
          foregroundSinceRef.current = null;
          if (delta > 0 && delta < 1000 * 60 * 60 * 6) {
            // ignore implausibly long sessions (sleep / clock jumps)
            setState((s) => ({
              ...s,
              stats: { ...s.stats, screenTimeMs: s.stats.screenTimeMs + delta },
            }));
          }
        }
      }
      // Coming to foreground: start clock + increment pickup
      if (prev !== "active" && next === "active") {
        foregroundSinceRef.current = t;
        setState((s) => ({
          ...s,
          stats: { ...s.stats, pickups: s.stats.pickups + 1 },
        }));
      }
      lastAppStateRef.current = next;
    });
    return () => sub.remove();
  }, []);

  // Derived values
  const themeMode: ThemeMode = useMemo(() => {
    if (state.settings.themeMode === "system") {
      return system === "light" ? "light" : "dark";
    }
    return state.settings.themeMode;
  }, [state.settings.themeMode, system]);

  const colors = palette[themeMode];

  const enabledApps = useMemo(
    () => state.apps.filter((a) => a.enabled),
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
      let result: { ok: boolean; reason?: string } = { ok: true };
      setState((s) => {
        const target = s.apps.find((a) => a.id === id);
        if (!target) return s;
        if (!target.enabled) {
          const currentEnabled = s.apps.filter((a) => a.enabled).length;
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
            a.id === id ? { ...a, enabled: !a.enabled } : a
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
    setState((s) => ({
      ...s,
      activeBreak: null, // focus supersedes break
      activeFocus: {
        startedAt: Date.now(),
        durationMs: minutes * 60_000,
      },
    }));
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
    setState((s) => ({
      ...s,
      activeFocus: null,
      activeBreak: {
        startedAt: Date.now(),
        durationMs: minutes * 60_000,
      },
    }));
  }, []);

  const stopBreak = useCallback(() => {
    setState((s) => {
      if (!s.activeBreak) return s;
      const elapsed = Date.now() - s.activeBreak.startedAt;
      return {
        ...s,
        activeBreak: null,
        stats: {
          ...s.stats,
          breakTotalMs: s.stats.breakTotalMs + Math.max(0, elapsed),
        },
      };
    });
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
    maxAllowedApps: MAX_ALLOWED_APPS,
    toggleApp,
    incrementOpenCount,
    setThemeMode,
    startFocus,
    stopFocus,
    startBreak,
    stopBreak,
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
