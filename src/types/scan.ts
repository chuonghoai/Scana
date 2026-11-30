import { SelectionRulesPayload } from "./tree";

export type ScanStatus =
  | "running"
  | "paused"
  | "completed"
  | "cancelled"
  | "failed";

export type LanguageCategory =
  | "sourceCode"
  | "configuration"
  | "documentation"
  | "unsupported";

export type FileScanStatus = "completed" | "failed" | "skipped";

export interface FileScanResult {
  name: string;
  relativePath: string;
  parentDir: string;
  language: string | null;
  category: LanguageCategory;
  status: FileScanStatus;
  sizeBytes: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalLines: number;
  errorType: string | null;
  errorMessage: string | null;
}

export interface LanguageStats {
  language: string;
  category: LanguageCategory;
  files: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalLines: number;
}

export interface DirectoryStats {
  folderPath: string;
  files: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalLines: number;
}

export interface LargestFileEntry {
  name: string;
  relativePath: string;
  language: string;
  category: LanguageCategory;
  codeLines: number;
  totalLines: number;
  sizeBytes: number;
}

export interface ScanErrorEntry {
  relativePath: string;
  errorType: string;
  reason: string;
}

export interface ScanStatistics {
  totalFiles: number;
  scannedFiles: number;
  successfulFiles: number;
  failedFiles: number;
  skippedFiles: number;
  totalLines: number;
  totalCodeLines: number;
  totalCommentLines: number;
  totalBlankLines: number;
  totalRecognizedSourceFiles: number;
  totalUnsupportedFiles: number;
  totalDocumentationLines: number;
}

export interface ScanReport {
  sessionId: string;
  projectName: string;
  projectRootPath: string;
  status: ScanStatus;
  startedAt: string;
  completedAt: string | null;
  durationMs: number;
  selectionRules: SelectionRulesPayload;
  statistics: ScanStatistics;
  languages: LanguageStats[];
  directories: DirectoryStats[];
  largestFiles: LargestFileEntry[];
  files: FileScanResult[];
  errors: ScanErrorEntry[];
}

export interface ScanHistorySummary {
  sessionId: string;
  projectName: string;
  projectRootPath: string;
  startedAt: string;
  completedAt: string | null;
  durationMs: number;
  totalFiles: number;
  totalCodeLines: number;
  status: ScanStatus;
}
