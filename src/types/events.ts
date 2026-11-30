import {
  FileScanResult,
  LanguageCategory,
  LanguageStats,
  ScanReport,
  ScanStatistics,
  ScanStatus,
} from "./scan";

export const EVENT_SCAN_STARTED = "scan:started";
export const EVENT_SCAN_PROGRESS = "scan:progress";
export const EVENT_SCAN_FILE_STARTED = "scan:file-started";
export const EVENT_SCAN_FILE_COMPLETED = "scan:file-completed";
export const EVENT_SCAN_FILE_FAILED = "scan:file-failed";
export const EVENT_SCAN_STATISTICS_UPDATED = "scan:statistics-updated";
export const EVENT_SCAN_PAUSED = "scan:paused";
export const EVENT_SCAN_RESUMED = "scan:resumed";
export const EVENT_SCAN_COMPLETED = "scan:completed";
export const EVENT_SCAN_CANCELLED = "scan:cancelled";
export const EVENT_SCAN_ERROR = "scan:error";

export interface ScanStartedPayload {
  sessionId: string;
  projectName: string;
  projectRootPath: string;
  totalFiles: number;
  startedAt: string;
}

export interface ScanProgressPayload {
  sessionId: string;
  status: ScanStatus;
  totalFiles: number;
  scannedFiles: number;
  inProgressFiles: number;
  remainingFiles: number;
  successfulFiles: number;
  failedFiles: number;
  skippedFiles: number;
  percentage: number;
  elapsedMs: number;
}

export interface ScanFileStartedPayload {
  sessionId: string;
  name: string;
  relativePath: string;
  language: string | null;
  category: LanguageCategory;
}

export interface ScanFilesBatchPayload {
  sessionId: string;
  files: FileScanResult[];
}

export interface ScanStatisticsUpdatedPayload {
  sessionId: string;
  statistics: ScanStatistics;
  languages: LanguageStats[];
}

export interface ScanStateChangedPayload {
  sessionId: string;
  status: ScanStatus;
  elapsedMs: number;
}

export interface ScanFinishedPayload {
  sessionId: string;
  report: ScanReport;
}

export interface ScanErrorPayload {
  sessionId: string;
  message: string;
}
