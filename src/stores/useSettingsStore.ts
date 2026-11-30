import { create } from "zustand";
import { tauriApi } from "@/services/tauriApi";
import type { AppConfig, ThemeMode } from "@/types/config";

export const DEFAULT_APP_CONFIG: AppConfig = {
  version: 1,
  includeDirectories: [
    "src",
    "app",
    "lib",
    "components",
    "pages",
    "services",
    "controllers",
    "models",
    "routes",
    "tests",
    "test",
    "scripts",
    "config",
    "docs",
  ],
  excludeDirectories: [
    "node_modules",
    ".git",
    ".svn",
    ".idea",
    ".vscode",
    "build",
    "dist",
    "target",
    ".dart_tool",
    ".next",
    ".nuxt",
    "coverage",
    "vendor",
    "__pycache__",
    ".venv",
    "venv",
    "bin",
    "obj",
  ],
  includeExtensions: [],
  excludeExtensions: [],
  scanOptions: {
    followSymlinks: false,
    maxFileSizeMb: 10,
    parallelScanning: true,
    ignoreHiddenFiles: false,
    ignoreBinaryFiles: true,
  },
  appearance: {
    theme: "dark",
  },
};

export function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  try {
    localStorage.setItem("scana-theme", theme);
  } catch {
    // ignore storage restriction
  }
  if (theme === "system") {
    const prefersDark =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.classList.toggle("dark", prefersDark);
    root.classList.toggle("light", !prefersDark);
  } else {
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
  }
}

interface SettingsStoreState {
  config: AppConfig;
  loaded: boolean;
  saving: boolean;
  error: string | null;
  loadSettings: () => Promise<void>;
  saveSettings: (next: AppConfig) => Promise<boolean>;
  resetSettings: () => Promise<boolean>;
  setTheme: (theme: ThemeMode) => Promise<void>;
}

export const useSettingsStore = create<SettingsStoreState>((set, get) => ({
  config: DEFAULT_APP_CONFIG,
  loaded: false,
  saving: false,
  error: null,

  loadSettings: async () => {
    try {
      const config = await tauriApi.getSettings();
      applyThemeToDom(config.appearance.theme);
      set({ config, loaded: true, error: null });
    } catch (err) {
      set({
        loaded: true,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },

  saveSettings: async (next) => {
    set({ saving: true, error: null });
    try {
      const saved = await tauriApi.updateSettings(next);
      applyThemeToDom(saved.appearance.theme);
      set({ config: saved, saving: false, error: null });
      return true;
    } catch (err) {
      set({
        saving: false,
        error: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  },

  resetSettings: async () => {
    set({ saving: true, error: null });
    try {
      const reset = await tauriApi.resetSettings();
      applyThemeToDom(reset.appearance.theme);
      set({ config: reset, saving: false, error: null });
      return true;
    } catch (err) {
      set({
        saving: false,
        error: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  },

  setTheme: async (theme) => {
    const current = get().config;
    const optimistic: AppConfig = {
      ...current,
      appearance: { ...current.appearance, theme },
    };
    applyThemeToDom(theme);
    set({ config: optimistic });
    try {
      const saved = await tauriApi.updateSettings(optimistic);
      set({ config: saved, error: null });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : String(err) });
    }
  },
}));
