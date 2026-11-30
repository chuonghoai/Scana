import { create } from "zustand";
import {
  createSelectionState,
  deselectAllNodes,
  hasAnySelectedContent,
  selectAllNodes,
  toggleNodeSelection,
  toSelectionRulesPayload,
  type SelectionState,
} from "@/core/selection-engine/SelectionEngine";
import {
  buildNodeIndex,
  insertDirectoryChildren,
  type FileRuntimeState,
} from "@/core/tree/treeUtils";
import { tauriApi } from "@/services/tauriApi";
import { useSettingsStore } from "@/stores/useSettingsStore";
import type {
  ScanFileStartedPayload,
  ScanProgressPayload,
  ScanStartedPayload,
  ScanStatisticsUpdatedPayload,
} from "@/types/events";
import type {
  FileScanResult,
  LanguageStats,
  ScanHistorySummary,
  ScanReport,
  ScanStatistics,
  ScanStatus,
} from "@/types/scan";
import type { FileTreeNode } from "@/types/tree";
import { isRestrictedCDrivePath } from "@/utils/pathGuard";

export type AppRoute = "workspace" | "history" | "settings";
export type WorkspacePhase = "preparation" | "scanning" | "report";

export interface ActiveScanSession {
  sessionId: string;
  projectName: string;
  projectRootPath: string;
  status: ScanStatus;
  startedAt: string;
  completedAt: string | null;
  elapsedMs: number;
  lastResumeTimestampMs: number | null;
  totalFiles: number;
  scannedFiles: number;
  inProgressFiles: number;
  remainingFiles: number;
  successfulFiles: number;
  failedFiles: number;
  skippedFiles: number;
  percentage: number;
  currentFile: ScanFileStartedPayload | null;
  fileResults: FileScanResult[];
  fileStatusMap: Record<string, FileRuntimeState>;
  statistics: ScanStatistics;
  languages: LanguageStats[];
  report: ScanReport | null;
  errorMessage: string | null;
  isReadOnlyReplay: boolean;
}

const EMPTY_STATS: ScanStatistics = {
  totalFiles: 0,
  scannedFiles: 0,
  successfulFiles: 0,
  failedFiles: 0,
  skippedFiles: 0,
  totalLines: 0,
  totalCodeLines: 0,
  totalCommentLines: 0,
  totalBlankLines: 0,
  totalRecognizedSourceFiles: 0,
  totalUnsupportedFiles: 0,
  totalDocumentationLines: 0,
};

function buildFallbackTreeFromReport(report: ScanReport): FileTreeNode {
  const root: FileTreeNode = {
    id: "__root__",
    name: report.projectName,
    relativePath: "",
    kind: "directory",
    sizeBytes: 0,
    extension: null,
    isHidden: false,
    isSymlink: false,
    defaultSelected: true,
    hasChildren: true,
    childrenLoaded: true,
    children: [],
    accessError: null,
  };

  const dirMap = new Map<string, FileTreeNode>();
  dirMap.set("", root);

  const ensureDir = (dirPath: string): FileTreeNode => {
    if (dirMap.has(dirPath)) return dirMap.get(dirPath)!;
    const parts = dirPath.split("/");
    const name = parts[parts.length - 1];
    const parentPath = parts.slice(0, -1).join("/");
    const parent = ensureDir(parentPath);
    const node: FileTreeNode = {
      id: dirPath,
      name,
      relativePath: dirPath,
      kind: "directory",
      sizeBytes: 0,
      extension: null,
      isHidden: name.startsWith("."),
      isSymlink: false,
      defaultSelected: true,
      hasChildren: true,
      childrenLoaded: true,
      children: [],
      accessError: null,
    };
    parent.children.push(node);
    dirMap.set(dirPath, node);
    return node;
  };

  for (const file of report.files) {
    const parent = ensureDir(file.parentDir);
    const extIdx = file.name.lastIndexOf(".");
    parent.children.push({
      id: file.relativePath,
      name: file.name,
      relativePath: file.relativePath,
      kind: "file",
      sizeBytes: file.sizeBytes,
      extension: extIdx > 0 ? file.name.slice(extIdx + 1).toLowerCase() : null,
      isHidden: file.name.startsWith("."),
      isSymlink: false,
      defaultSelected: true,
      hasChildren: false,
      childrenLoaded: true,
      children: [],
      accessError: file.errorMessage,
    });
  }

  return root;
}

interface ScanStoreState {
  route: AppRoute;
  workspacePhase: WorkspacePhase;

  projectRoot: string | null;
  projectName: string;
  treeRoot: FileTreeNode | null;
  loadingProject: boolean;
  projectError: string | null;

  selection: SelectionState;
  expandedPaths: Set<string>;
  loadingDirs: Set<string>;
  searchQuery: string;

  session: ActiveScanSession | null;
  historyList: ScanHistorySummary[];
  loadingHistory: boolean;
  historyError: string | null;

  setRoute: (route: AppRoute) => void;
  setSearchQuery: (q: string) => void;
  clearProjectError: () => void;

  selectProjectFolder: (path: string) => Promise<boolean>;
  toggleExpandFolder: (relativePath: string) => Promise<void>;
  expandFolder: (relativePath: string) => Promise<void>;
  collapseFolder: (relativePath: string) => void;
  collapseAllFolders: () => void;
  toggleNodeCheck: (node: FileTreeNode) => void;
  selectAll: () => void;
  deselectAll: () => void;
  syncSelectionRulesFromConfig: () => void;

  startScanning: () => Promise<boolean>;
  pauseScanning: () => Promise<void>;
  resumeScanning: () => Promise<void>;
  cancelScanning: () => Promise<void>;
  scanAgain: () => Promise<boolean>;
  resetToNewScan: () => Promise<void>;
  viewCurrentSessionScanning: () => void;
  viewCurrentSessionReport: () => void;

  // Event handlers
  handleScanStarted: (payload: ScanStartedPayload) => void;
  handleScanProgress: (payload: ScanProgressPayload) => void;
  handleScanFileStarted: (payload: ScanFileStartedPayload) => void;
  handleScanFilesBatch: (sessionId: string, files: FileScanResult[]) => void;
  handleScanStatisticsUpdated: (payload: ScanStatisticsUpdatedPayload) => void;
  handleScanPaused: (sessionId: string, elapsedMs: number) => void;
  handleScanResumed: (sessionId: string, elapsedMs: number) => void;
  handleScanFinished: (report: ScanReport, finalStatus: "completed" | "cancelled") => void;
  handleScanError: (sessionId: string, message: string) => void;

  // History
  fetchHistory: () => Promise<void>;
  openHistoryReport: (sessionId: string, mode: "report" | "replay") => Promise<void>;
  deleteHistoryItem: (sessionId: string) => Promise<void>;
}

export const useScanStore = create<ScanStoreState>((set, get) => {
  const initialCfg = useSettingsStore.getState().config;

  return {
    route: "workspace",
    workspacePhase: "preparation",

    projectRoot: null,
    projectName: "",
    treeRoot: null,
    loadingProject: false,
    projectError: null,

    selection: createSelectionState(
      initialCfg.excludeDirectories,
      initialCfg.includeDirectories,
    ),
    expandedPaths: new Set<string>(),
    loadingDirs: new Set<string>(),
    searchQuery: "",

    session: null,
    historyList: [],
    loadingHistory: false,
    historyError: null,

    setRoute: (route) => set({ route }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    clearProjectError: () => set({ projectError: null }),

    syncSelectionRulesFromConfig: () => {
      const cfg = useSettingsStore.getState().config;
      set((state) => ({
        selection: {
          ...state.selection,
          defaultExcludeDirectories: [...cfg.excludeDirectories],
          defaultIncludeDirectories: [...cfg.includeDirectories],
        },
      }));
    },

    selectProjectFolder: async (rawPath) => {
      if (!rawPath.trim()) {
        set({ projectError: "Vui lòng chọn một thư mục dự án hợp lệ." });
        return false;
      }

      if (isRestrictedCDrivePath(rawPath)) {
        set({
          projectError:
            "Không được phép chọn thư mục trên ổ đĩa C:. Vui lòng chọn dự án ở ổ đĩa khác (ví dụ: D:\\ hoặc E:\\).",
        });
        return false;
      }

      set({ loadingProject: true, projectError: null });
      try {
        const validation = await tauriApi.validateProjectPath(rawPath);
        if (!validation.valid) {
          set({
            loadingProject: false,
            projectError: validation.errorMessage ?? "Thư mục dự án không hợp lệ.",
          });
          return false;
        }

        const payload = await tauriApi.loadProjectTree(validation.normalizedPath);
        const cfg = useSettingsStore.getState().config;

        // Expand top-level directories that are selected by default for quick orientation
        const initialExpanded = new Set<string>();
        for (const child of payload.root.children) {
          if (child.kind === "directory" && child.defaultSelected && child.childrenLoaded) {
            initialExpanded.add(child.relativePath);
          }
        }

        set({
          route: "workspace",
          workspacePhase: "preparation",
          projectRoot: payload.validation.normalizedPath,
          projectName: payload.validation.projectName,
          treeRoot: payload.root,
          loadingProject: false,
          projectError: null,
          selection: createSelectionState(
            cfg.excludeDirectories,
            cfg.includeDirectories,
          ),
          expandedPaths: initialExpanded,
          loadingDirs: new Set(),
          searchQuery: "",
          session: null,
        });
        return true;
      } catch (err) {
        set({
          loadingProject: false,
          projectError: err instanceof Error ? err.message : String(err),
        });
        return false;
      }
    },

    expandFolder: async (relativePath) => {
      const { projectRoot, treeRoot, expandedPaths, loadingDirs } = get();
      if (!treeRoot || !projectRoot || relativePath === "") return;

      const { byPath } = buildNodeIndex(treeRoot);
      const node = byPath.get(relativePath);
      if (!node || node.kind !== "directory") return;

      const nextExpanded = new Set(expandedPaths);
      nextExpanded.add(relativePath);
      set({ expandedPaths: nextExpanded });

      if (!node.childrenLoaded && node.hasChildren && !loadingDirs.has(relativePath)) {
        const nextLoading = new Set(loadingDirs);
        nextLoading.add(relativePath);
        set({ loadingDirs: nextLoading });

        try {
          const children = await tauriApi.loadDirectoryChildren(
            projectRoot,
            relativePath,
          );
          set((state) => {
            const updatedLoading = new Set(state.loadingDirs);
            updatedLoading.delete(relativePath);
            return {
              loadingDirs: updatedLoading,
              treeRoot: state.treeRoot
                ? insertDirectoryChildren(state.treeRoot, relativePath, children)
                : null,
            };
          });
        } catch {
          set((state) => {
            const updatedLoading = new Set(state.loadingDirs);
            updatedLoading.delete(relativePath);
            return { loadingDirs: updatedLoading };
          });
        }
      }
    },

    collapseFolder: (relativePath) => {
      set((state) => {
        const next = new Set(state.expandedPaths);
        next.delete(relativePath);
        return { expandedPaths: next };
      });
    },

    collapseAllFolders: () => {
      set({ expandedPaths: new Set<string>() });
    },

    toggleExpandFolder: async (relativePath) => {
      const { expandedPaths, expandFolder, collapseFolder } = get();
      if (expandedPaths.has(relativePath)) {
        collapseFolder(relativePath);
      } else {
        await expandFolder(relativePath);
      }
    },

    toggleNodeCheck: (node) => {
      set((state) => {
        const { parentByPath } = buildNodeIndex(state.treeRoot);
        return {
          selection: toggleNodeSelection(node, state.selection, parentByPath),
        };
      });
    },

    selectAll: () => {
      set((state) => ({ selection: selectAllNodes(state.selection) }));
    },

    deselectAll: () => {
      set((state) => ({ selection: deselectAllNodes(state.selection) }));
    },

    startScanning: async () => {
      const { projectRoot, projectName, treeRoot, selection } = get();
      if (!projectRoot || !treeRoot) {
        set({ projectError: "Vui lòng chọn thư mục dự án trước khi quét." });
        return false;
      }

      if (isRestrictedCDrivePath(projectRoot)) {
        set({
          projectError:
            "Không được phép quét thư mục nằm trên ổ đĩa C:. Vui lòng chọn thư mục ở ổ đĩa khác.",
        });
        return false;
      }

      if (!hasAnySelectedContent(treeRoot, selection)) {
        set({
          projectError: "Hãy chọn ít nhất một tệp hoặc thư mục trước khi bắt đầu quét.",
        });
        return false;
      }

      set({ projectError: null });
      try {
        const payload = toSelectionRulesPayload(selection);
        const sessionId = await tauriApi.startScan(projectRoot, payload);
        const nowIso = new Date().toISOString();

        set({
          route: "workspace",
          workspacePhase: "scanning",
          session: {
            sessionId,
            projectName,
            projectRootPath: projectRoot,
            status: "running",
            startedAt: nowIso,
            completedAt: null,
            elapsedMs: 0,
            lastResumeTimestampMs: Date.now(),
            totalFiles: 0,
            scannedFiles: 0,
            inProgressFiles: 0,
            remainingFiles: 0,
            successfulFiles: 0,
            failedFiles: 0,
            skippedFiles: 0,
            percentage: 0,
            currentFile: null,
            fileResults: [],
            fileStatusMap: {},
            statistics: { ...EMPTY_STATS },
            languages: [],
            report: null,
            errorMessage: null,
            isReadOnlyReplay: false,
          },
        });
        return true;
      } catch (err) {
        set({
          projectError: err instanceof Error ? err.message : String(err),
        });
        return false;
      }
    },

    pauseScanning: async () => {
      const { session } = get();
      if (!session || session.status !== "running") return;
      await tauriApi.pauseScan(session.sessionId);
    },

    resumeScanning: async () => {
      const { session } = get();
      if (!session || session.status !== "paused") return;
      await tauriApi.resumeScan(session.sessionId);
    },

    cancelScanning: async () => {
      const { session } = get();
      if (!session) return;
      if (session.status === "running" || session.status === "paused") {
        await tauriApi.cancelScan(session.sessionId);
      }
    },

    scanAgain: async () => {
      return get().startScanning();
    },

    resetToNewScan: async () => {
      const { session } = get();
      if (session && (session.status === "running" || session.status === "paused")) {
        await tauriApi.cancelScan(session.sessionId);
      }
      const cfg = useSettingsStore.getState().config;
      set({
        route: "workspace",
        workspacePhase: "preparation",
        projectRoot: null,
        projectName: "",
        treeRoot: null,
        projectError: null,
        selection: createSelectionState(
          cfg.excludeDirectories,
          cfg.includeDirectories,
        ),
        expandedPaths: new Set(),
        loadingDirs: new Set(),
        searchQuery: "",
        session: null,
      });
    },

    viewCurrentSessionScanning: () => {
      const { session } = get();
      if (!session) return;
      set({ route: "workspace", workspacePhase: "scanning" });
    },

    viewCurrentSessionReport: () => {
      const { session } = get();
      if (!session || !session.report) return;
      set({ route: "workspace", workspacePhase: "report" });
    },

    handleScanStarted: (payload) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== payload.sessionId) {
          return state;
        }
        return {
          session: {
            ...state.session,
            projectName: payload.projectName,
            projectRootPath: payload.projectRootPath,
            totalFiles: payload.totalFiles,
            remainingFiles: payload.totalFiles,
            startedAt: payload.startedAt,
            status: "running",
          },
        };
      });
    },

    handleScanProgress: (payload) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== payload.sessionId) {
          return state;
        }
        return {
          session: {
            ...state.session,
            status: payload.status,
            totalFiles: payload.totalFiles,
            scannedFiles: payload.scannedFiles,
            inProgressFiles: payload.inProgressFiles,
            remainingFiles: payload.remainingFiles,
            successfulFiles: payload.successfulFiles,
            failedFiles: payload.failedFiles,
            skippedFiles: payload.skippedFiles,
            percentage: payload.percentage,
            elapsedMs: payload.elapsedMs,
            lastResumeTimestampMs:
              payload.status === "running" ? Date.now() : null,
          },
        };
      });
    },

    handleScanFileStarted: (payload) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== payload.sessionId) {
          return state;
        }
        const nextStatusMap = { ...state.session.fileStatusMap };
        if (!nextStatusMap[payload.relativePath]) {
          nextStatusMap[payload.relativePath] = "scanning";
        }
        return {
          session: {
            ...state.session,
            currentFile: payload,
            fileStatusMap: nextStatusMap,
          },
        };
      });
    },

    handleScanFilesBatch: (sessionId, files) => {
      if (files.length === 0) return;
      set((state) => {
        if (!state.session || state.session.sessionId !== sessionId) {
          return state;
        }
        const nextStatusMap = { ...state.session.fileStatusMap };
        for (const f of files) {
          nextStatusMap[f.relativePath] = f.status;
        }
        // Prepend newest completed files for live feed while keeping deterministic array
        const combined = [...files.reverse(), ...state.session.fileResults];
        return {
          session: {
            ...state.session,
            fileResults: combined,
            fileStatusMap: nextStatusMap,
          },
        };
      });
    },

    handleScanStatisticsUpdated: (payload) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== payload.sessionId) {
          return state;
        }
        return {
          session: {
            ...state.session,
            statistics: payload.statistics,
            languages: payload.languages,
          },
        };
      });
    },

    handleScanPaused: (sessionId, elapsedMs) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== sessionId) {
          return state;
        }
        return {
          session: {
            ...state.session,
            status: "paused",
            elapsedMs,
            lastResumeTimestampMs: null,
          },
        };
      });
    },

    handleScanResumed: (sessionId, elapsedMs) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== sessionId) {
          return state;
        }
        return {
          session: {
            ...state.session,
            status: "running",
            elapsedMs,
            lastResumeTimestampMs: Date.now(),
          },
        };
      });
    },

    handleScanFinished: (report, finalStatus) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== report.sessionId) {
          return state;
        }
        const finalMap: Record<string, FileRuntimeState> = {
          ...state.session.fileStatusMap,
        };
        for (const f of report.files) {
          finalMap[f.relativePath] = f.status;
        }
        return {
          workspacePhase:
            finalStatus === "completed" ? "report" : state.workspacePhase,
          session: {
            ...state.session,
            status: report.status,
            completedAt: report.completedAt,
            elapsedMs: report.durationMs,
            lastResumeTimestampMs: null,
            totalFiles: report.statistics.totalFiles,
            scannedFiles: report.statistics.scannedFiles,
            inProgressFiles: 0,
            remainingFiles: Math.max(
              0,
              report.statistics.totalFiles - report.statistics.scannedFiles,
            ),
            successfulFiles: report.statistics.successfulFiles,
            failedFiles: report.statistics.failedFiles,
            skippedFiles: report.statistics.skippedFiles,
            percentage:
              report.statistics.totalFiles === 0
                ? 100
                : Math.min(
                    100,
                    (report.statistics.scannedFiles /
                      report.statistics.totalFiles) *
                      100,
                  ),
            currentFile: null,
            fileResults: [...report.files].reverse(),
            fileStatusMap: finalMap,
            statistics: report.statistics,
            languages: report.languages,
            report,
          },
        };
      });
      void get().fetchHistory();
    },

    handleScanError: (sessionId, message) => {
      set((state) => {
        if (!state.session || state.session.sessionId !== sessionId) {
          return state;
        }
        return {
          session: {
            ...state.session,
            errorMessage: message,
          },
        };
      });
    },

    fetchHistory: async () => {
      set({ loadingHistory: true, historyError: null });
      try {
        const list = await tauriApi.listScanHistory();
        set({ historyList: list, loadingHistory: false });
      } catch (err) {
        set({
          loadingHistory: false,
          historyError: err instanceof Error ? err.message : String(err),
        });
      }
    },

    openHistoryReport: async (sessionId, mode) => {
      set({ loadingHistory: true, historyError: null });
      try {
        const report = await tauriApi.loadScanHistoryDetail(sessionId);
        let treeRoot: FileTreeNode | null = null;
        try {
          const payload = await tauriApi.loadProjectTree(report.projectRootPath);
          treeRoot = payload.root;
        } catch {
          treeRoot = buildFallbackTreeFromReport(report);
        }

        const expanded = new Set<string>();
        for (const child of treeRoot.children) {
          if (child.kind === "directory") {
            expanded.add(child.relativePath);
          }
        }

        const fileStatusMap: Record<string, FileRuntimeState> = {};
        for (const f of report.files) {
          fileStatusMap[f.relativePath] = f.status;
        }

        const cfg = useSettingsStore.getState().config;

        set({
          route: "workspace",
          workspacePhase: mode === "replay" ? "scanning" : "report",
          projectRoot: report.projectRootPath,
          projectName: report.projectName,
          treeRoot,
          selection: createSelectionState(
            cfg.excludeDirectories,
            cfg.includeDirectories,
            report.selectionRules,
          ),
          expandedPaths: expanded,
          loadingHistory: false,
          session: {
            sessionId: report.sessionId,
            projectName: report.projectName,
            projectRootPath: report.projectRootPath,
            status: report.status,
            startedAt: report.startedAt,
            completedAt: report.completedAt,
            elapsedMs: report.durationMs,
            lastResumeTimestampMs: null,
            totalFiles: report.statistics.totalFiles,
            scannedFiles: report.statistics.scannedFiles,
            inProgressFiles: 0,
            remainingFiles: Math.max(
              0,
              report.statistics.totalFiles - report.statistics.scannedFiles,
            ),
            successfulFiles: report.statistics.successfulFiles,
            failedFiles: report.statistics.failedFiles,
            skippedFiles: report.statistics.skippedFiles,
            percentage:
              report.statistics.totalFiles === 0
                ? 100
                : Math.min(
                    100,
                    (report.statistics.scannedFiles /
                      report.statistics.totalFiles) *
                      100,
                  ),
            currentFile: null,
            fileResults: [...report.files].reverse(),
            fileStatusMap,
            statistics: report.statistics,
            languages: report.languages,
            report,
            errorMessage: null,
            isReadOnlyReplay: true,
          },
        });
      } catch (err) {
        set({
          loadingHistory: false,
          historyError: err instanceof Error ? err.message : String(err),
        });
      }
    },

    deleteHistoryItem: async (sessionId) => {
      try {
        await tauriApi.deleteScanHistory(sessionId);
        set((state) => ({
          historyList: state.historyList.filter(
            (item) => item.sessionId !== sessionId,
          ),
        }));
      } catch (err) {
        set({
          historyError: err instanceof Error ? err.message : String(err),
        });
      }
    },
  };
});
