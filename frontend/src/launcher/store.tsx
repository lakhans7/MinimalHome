import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";
import { AppEntry, DEFAULT_PRESETS } from "./presets";
import { palette, Palette, ThemeMode } from "./theme";

const STORAGE_KEY = "minimal-launcher/state/v1";

type Settings = {
  themeMode: "system" | "light" | "dark";
  focusEnabled: boolean;
  focusStartHour: number; // 0-23
  focusEndHour: number; // 0-23
};

export type Reminder = {
  id: string;
  text: string;
  createdAt: number;
};

type PersistedState = {
  apps: AppEntry[];
  settings: Settings;
  reminders: Reminder[];
};

const DEFAULT_STATE: PersistedState = {
  apps: DEFAULT_PRESETS,
  settings: {
    themeMode: "dark",
    focusEnabled: false,
    focusStartHour: 9,
    focusEndHour: 18,
  },
  reminders: [],
};

type LauncherContextValue = {
  hydrated: boolean;
  apps: AppEntry[];
  settings: Settings;
  themeMode: ThemeMode;
  colors: Palette;
  focusActiveNow: boolean;
  visibleApps: AppEntry[];
  reminders: Reminder[];
  toggleApp: (id: string) => void;
  addCustomApp: (name: string, scheme: string) => void;
  removeApp: (id: string) => void;
  toggleEssential: (id: string) => void;
  setThemeMode: (mode: Settings["themeMode"]) => void;
  setFocusEnabled: (val: boolean) => void;
  setFocusHours: (start: number, end: number) => void;
  addReminder: (text: string) => void;
  removeReminder: (id: string) => void;
  clearReminders: () => void;
  resetAll: () => void;
};

const LauncherContext = createContext<LauncherContextValue | null>(null);

function isFocusActive(
  now: Date,
  enabled: boolean,
  start: number,
  end: number
): boolean {
  if (!enabled) return false;
  const h = now.getHours();
  if (start === end) return false;
  if (start < end) return h >= start && h < end;
  // overnight window e.g. 22-6
  return h >= start || h < end;
}

export function LauncherProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState(new Date());

  // hydrate
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedState;
          // Merge presets that didn't exist previously, preserve user toggles.
          const existingIds = new Set(parsed.apps.map((a) => a.id));
          const merged: AppEntry[] = [
            ...parsed.apps,
            ...DEFAULT_PRESETS.filter((p) => !existingIds.has(p.id)),
          ];
          setState({
            apps: merged,
            settings: { ...DEFAULT_STATE.settings, ...parsed.settings },
            reminders: parsed.reminders ?? [],
          });
        }
      } catch {
        // ignore — start with defaults
      }
      setHydrated(true);
    })();
  }, []);

  // persist on every change once hydrated
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  // tick every 20 seconds for clock + focus window
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(id);
  }, []);

  const themeMode: ThemeMode = useMemo(() => {
    if (state.settings.themeMode === "system") {
      return system === "light" ? "light" : "dark";
    }
    return state.settings.themeMode;
  }, [state.settings.themeMode, system]);

  const colors = palette[themeMode];

  const focusActiveNow = isFocusActive(
    now,
    state.settings.focusEnabled,
    state.settings.focusStartHour,
    state.settings.focusEndHour
  );

  const visibleApps = useMemo(() => {
    const enabled = state.apps.filter((a) => a.enabled);
    if (focusActiveNow) return enabled.filter((a) => a.essential);
    return enabled;
  }, [state.apps, focusActiveNow]);

  const toggleApp = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      apps: s.apps.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled } : a
      ),
    }));
  }, []);

  const toggleEssential = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      apps: s.apps.map((a) =>
        a.id === id ? { ...a, essential: !a.essential } : a
      ),
    }));
  }, []);

  const addCustomApp = useCallback((name: string, scheme: string) => {
    setState((s) => ({
      ...s,
      apps: [
        ...s.apps,
        {
          id: `custom-${Date.now()}`,
          name: name.trim(),
          scheme: scheme.trim(),
          fallback: scheme.trim(),
          enabled: true,
          essential: false,
          custom: true,
        },
      ],
    }));
  }, []);

  const removeApp = useCallback((id: string) => {
    setState((s) => ({ ...s, apps: s.apps.filter((a) => a.id !== id) }));
  }, []);

  const setThemeMode = useCallback((mode: Settings["themeMode"]) => {
    setState((s) => ({ ...s, settings: { ...s.settings, themeMode: mode } }));
  }, []);

  const setFocusEnabled = useCallback((val: boolean) => {
    setState((s) => ({ ...s, settings: { ...s.settings, focusEnabled: val } }));
  }, []);

  const setFocusHours = useCallback((start: number, end: number) => {
    setState((s) => ({
      ...s,
      settings: { ...s.settings, focusStartHour: start, focusEndHour: end },
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState(DEFAULT_STATE);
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

  const clearReminders = useCallback(() => {
    setState((s) => ({ ...s, reminders: [] }));
  }, []);

  const value: LauncherContextValue = {
    hydrated,
    apps: state.apps,
    settings: state.settings,
    themeMode,
    colors,
    focusActiveNow,
    visibleApps,
    reminders: state.reminders,
    toggleApp,
    addCustomApp,
    removeApp,
    toggleEssential,
    setThemeMode,
    setFocusEnabled,
    setFocusHours,
    addReminder,
    removeReminder,
    clearReminders,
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
