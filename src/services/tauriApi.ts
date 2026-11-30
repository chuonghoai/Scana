import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type { AppConfig } from "@/types/config";
import type {
  ScanErrorPayload,
  ScanFileStartedPayload,
  ScanFilesBatchPayload,
  ScanFinishedPayload,
  ScanProgressPayload,
  ScanStartedPayload,
  ScanStateChangedPayload,
  ScanStatisticsUpdatedPayload,
} from "@/types/events";
import {
  EVENT_SCAN_CANCELLED,
  EVENT_SCAN_COMPLETED,
  EVENT_SCAN_ERROR,
  EVENT_SCAN_FILE_COMPLETED,
  EVENT_SCAN_FILE_FAILED,
  EVENT_SCAN_FILE_STARTED,
  EVENT_SCAN_PAUSED,
  EVENT_SCAN_PROGRESS,
  EVENT_SCAN_RESUMED,
  EVENT_SCAN_STARTED,
  EVENT_SCAN_STATISTICS_UPDATED,
} from "@/types/events";
import type { ScanHistorySummary, ScanReport } from "@/types/scan";
import type {
  FileTreeNode,
  ProjectTreePayload,
  ProjectValidationResult,
  SelectionRulesPayload,
} from "@/types/tree";

export const tauriApi = {
  validateProjectPath(path: string): Promise<ProjectValidationResult> {
    return invoke("validate_project_path", { path });
  },

  loadProjectTree(path: string): Promise<ProjectTreePayload> {
    return invoke("load_project_tree", { path });
  },

  loadDirectoryChildren(
    rootPath: string,
    relativePath: string,
  ): Promise<FileTreeNode[]> {
    return invoke("load_directory_children_cmd", { rootPath, relativePath });
  },

  startScan(
    projectRootPath: string,
    selectionRules: SelectionRulesPayload,
  ): Promise<string> {
    return invoke("start_scan", { projectRootPath, selectionRules });
  },

  pauseScan(sessionId: string): Promise<boolean> {
    return invoke("pause_scan", { sessionId });
  },

  resumeScan(sessionId: string): Promise<boolean> {
    return invoke("resume_scan", { sessionId });
  },

  cancelScan(sessionId: string): Promise<boolean> {
    return invoke("cancel_scan", { sessionId });
  },

  getScanReport(sessionId: string): Promise<ScanReport> {
    return invoke("get_scan_report", { sessionId });
  },

  exportReportJson(sessionId: string, outputPath: string): Promise<void> {
    return invoke("export_report_json", { sessionId, outputPath });
  },

  exportReportExcel(sessionId: string, outputPath: string): Promise<void> {
    return invoke("export_report_excel", { sessionId, outputPath });
  },

  exportReportMarkdown(sessionId: string, outputPath: string): Promise<void> {
    return invoke("export_report_markdown", { sessionId, outputPath });
  },

  listScanHistory(): Promise<ScanHistorySummary[]> {
    return invoke("list_scan_history");
  },

  loadScanHistoryDetail(sessionId: string): Promise<ScanReport> {
    return invoke("load_scan_history_detail", { sessionId });
  },

  deleteScanHistory(sessionId: string): Promise<void> {
    return invoke("delete_scan_history", { sessionId });
  },

  getSettings(): Promise<AppConfig> {
    return invoke("get_settings");
  },

  updateSettings(config: AppConfig): Promise<AppConfig> {
    return invoke("update_settings", { config });
  },

  resetSettings(): Promise<AppConfig> {
    return invoke("reset_settings");
  },

  async subscribeScanEvents(handlers: {
    onStarted?: (payload: ScanStartedPayload) => void;
    onProgress?: (payload: ScanProgressPayload) => void;
    onFileStarted?: (payload: ScanFileStartedPayload) => void;
    onFileCompleted?: (payload: ScanFilesBatchPayload) => void;
    onFileFailed?: (payload: ScanFilesBatchPayload) => void;
    onStatisticsUpdated?: (payload: ScanStatisticsUpdatedPayload) => void;
    onPaused?: (payload: ScanStateChangedPayload) => void;
    onResumed?: (payload: ScanStateChangedPayload) => void;
    onCompleted?: (payload: ScanFinishedPayload) => void;
    onCancelled?: (payload: ScanFinishedPayload) => void;
    onError?: (payload: ScanErrorPayload) => void;
  }): Promise<() => void> {
    const unlisteners: UnlistenFn[] = [];
    const reg = async <T,>(
      eventName: string,
      cb?: (payload: T) => void,
    ): Promise<void> => {
      if (!cb) return;
      const fn = await listen<T>(eventName, (event) => cb(event.payload));
      unlisteners.push(fn);
    };

    await Promise.all([
      reg(EVENT_SCAN_STARTED, handlers.onStarted),
      reg(EVENT_SCAN_PROGRESS, handlers.onProgress),
      reg(EVENT_SCAN_FILE_STARTED, handlers.onFileStarted),
      reg(EVENT_SCAN_FILE_COMPLETED, handlers.onFileCompleted),
      reg(EVENT_SCAN_FILE_FAILED, handlers.onFileFailed),
      reg(EVENT_SCAN_STATISTICS_UPDATED, handlers.onStatisticsUpdated),
      reg(EVENT_SCAN_PAUSED, handlers.onPaused),
      reg(EVENT_SCAN_RESUMED, handlers.onResumed),
      reg(EVENT_SCAN_COMPLETED, handlers.onCompleted),
      reg(EVENT_SCAN_CANCELLED, handlers.onCancelled),
      reg(EVENT_SCAN_ERROR, handlers.onError),
    ]);

    return () => {
      for (const unlisten of unlisteners) {
        unlisten();
      }
    };
  },
};
