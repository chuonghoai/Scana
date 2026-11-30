import * as React from "react";
import { AppShell } from "@/app/AppShell";
import { TooltipProvider } from "@/components/ui/tooltip";
import { tauriApi } from "@/services/tauriApi";
import { useScanStore } from "@/stores/useScanStore";
import { applyThemeToDom, useSettingsStore } from "@/stores/useSettingsStore";

export function App() {
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const theme = useSettingsStore((s) => s.config.appearance.theme);

  React.useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  React.useEffect(() => {
    applyThemeToDom(theme);
    if (theme !== "system" || typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeToDom("system");
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, [theme]);

  React.useEffect(() => {
    let cleanup: (() => void) | null = null;
    let mounted = true;

    const bindEvents = async () => {
      try {
        const unlisten = await tauriApi.subscribeScanEvents({
          onStarted: (p) => useScanStore.getState().handleScanStarted(p),
          onProgress: (p) => useScanStore.getState().handleScanProgress(p),
          onFileStarted: (p) =>
            useScanStore.getState().handleScanFileStarted(p),
          onFileCompleted: (p) =>
            useScanStore.getState().handleScanFilesBatch(p.sessionId, p.files),
          onFileFailed: (p) =>
            useScanStore.getState().handleScanFilesBatch(p.sessionId, p.files),
          onStatisticsUpdated: (p) =>
            useScanStore.getState().handleScanStatisticsUpdated(p),
          onPaused: (p) =>
            useScanStore.getState().handleScanPaused(p.sessionId, p.elapsedMs),
          onResumed: (p) =>
            useScanStore.getState().handleScanResumed(p.sessionId, p.elapsedMs),
          onCompleted: (p) =>
            useScanStore.getState().handleScanFinished(p.report, "completed"),
          onCancelled: (p) =>
            useScanStore.getState().handleScanFinished(p.report, "cancelled"),
          onError: (p) =>
            useScanStore.getState().handleScanError(p.sessionId, p.message),
        });
        if (mounted) {
          cleanup = unlisten;
        } else {
          unlisten();
        }
      } catch {
        // Non-Tauri environment (e.g. unit tests)
      }
    };

    void bindEvents();
    return () => {
      mounted = false;
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <TooltipProvider delayDuration={250}>
      <AppShell />
    </TooltipProvider>
  );
}

export default App;
