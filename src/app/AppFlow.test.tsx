import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { AppShell } from "@/app/AppShell";
import { createSelectionState } from "@/core/selection-engine/SelectionEngine";
import { useScanStore } from "@/stores/useScanStore";
import { DEFAULT_APP_CONFIG, useSettingsStore } from "@/stores/useSettingsStore";
import type { ScanReport } from "@/types/scan";

vi.mock("@/services/tauriApi", () => ({
  tauriApi: {
    getSettings: vi.fn().mockResolvedValue({
      version: 1,
      includeDirectories: ["src"],
      excludeDirectories: ["node_modules"],
      includeExtensions: [],
      excludeExtensions: [],
      scanOptions: {
        followSymlinks: false,
        maxFileSizeMb: 10,
        parallelScanning: true,
        ignoreHiddenFiles: false,
        ignoreBinaryFiles: true,
      },
      appearance: { theme: "dark" },
    }),
    updateSettings: vi.fn().mockImplementation(async (cfg) => cfg),
    resetSettings: vi.fn().mockImplementation(async () => DEFAULT_APP_CONFIG),
    listScanHistory: vi.fn().mockResolvedValue([]),
    subscribeScanEvents: vi.fn().mockResolvedValue(() => {}),
    cancelScan: vi.fn().mockResolvedValue(true),
  },
}));

describe("AppFlow", () => {
  beforeAll(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("dark"),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      value: 480,
    });
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
      configurable: true,
      value: 480,
    });
  });

  beforeEach(() => {
    useSettingsStore.setState({
      config: DEFAULT_APP_CONFIG,
      loaded: true,
      saving: false,
      error: null,
    });
    useScanStore.setState({
      route: "workspace",
      workspacePhase: "preparation",
      projectRoot: null,
      projectName: "",
      treeRoot: null,
      loadingProject: false,
      projectError: null,
      selection: createSelectionState(["node_modules"], ["src"]),
      expandedPaths: new Set(),
      loadingDirs: new Set(),
      searchQuery: "",
      session: null,
      historyList: [],
    });
  });

  it("renders Preparation empty state, switches Light/Dark theme, and navigates History/Settings", async () => {
    render(<AppShell />);

    expect(
      screen.getByRole("button", { name: /Select Project Folder/i }),
    ).toBeInTheDocument();

    // Theme switching
    const themeBtn = screen.getByRole("button", {
      name: /Switch to Light Mode/i,
    });
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains("light")).toBe(true);

    // Navigate to History & Settings
    fireEvent.click(screen.getByRole("button", { name: /Scan History/i }));
    expect(
      await screen.findByText(/No scan history yet/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Settings$/i }));
    expect(screen.getByText(/Default Include Rules/i)).toBeInTheDocument();
  });

  it("updates Scanning progress and transitions to Report Result on scan completion", async () => {
    useScanStore.setState({
      route: "workspace",
      workspacePhase: "scanning",
      projectRoot: "D:\\Projects\\demo",
      projectName: "demo",
      treeRoot: {
        id: "__root__",
        name: "demo",
        relativePath: "",
        kind: "directory",
        sizeBytes: 0,
        extension: null,
        isHidden: false,
        isSymlink: false,
        defaultSelected: true,
        hasChildren: true,
        childrenLoaded: true,
        accessError: null,
        children: [
          {
            id: "src/main.rs",
            name: "main.rs",
            relativePath: "src/main.rs",
            kind: "file",
            sizeBytes: 120,
            extension: "rs",
            isHidden: false,
            isSymlink: false,
            defaultSelected: true,
            hasChildren: false,
            childrenLoaded: true,
            accessError: null,
            children: [],
          },
        ],
      },
      session: {
        sessionId: "sess-live",
        projectName: "demo",
        projectRootPath: "D:\\Projects\\demo",
        status: "running",
        startedAt: "2026-11-30T10:00:00Z",
        completedAt: null,
        elapsedMs: 1000,
        lastResumeTimestampMs: null,
        totalFiles: 1,
        scannedFiles: 0,
        inProgressFiles: 1,
        remainingFiles: 1,
        successfulFiles: 0,
        failedFiles: 0,
        skippedFiles: 0,
        percentage: 0,
        currentFile: {
          sessionId: "sess-live",
          name: "main.rs",
          relativePath: "src/main.rs",
          language: "Rust",
          category: "sourceCode",
        },
        fileResults: [],
        fileStatusMap: { "src/main.rs": "scanning" },
        statistics: {
          totalFiles: 1,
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
        },
        languages: [],
        report: null,
        errorMessage: null,
        isReadOnlyReplay: false,
      },
    });

    render(<AppShell />);

    expect(screen.getByText("src/main.rs")).toBeInTheDocument();

    act(() => {
      useScanStore.getState().handleScanStatisticsUpdated({
        sessionId: "sess-live",
        statistics: {
          totalFiles: 1,
          scannedFiles: 1,
          successfulFiles: 1,
          failedFiles: 0,
          skippedFiles: 0,
          totalLines: 50,
          totalCodeLines: 40,
          totalCommentLines: 5,
          totalBlankLines: 5,
          totalRecognizedSourceFiles: 1,
          totalUnsupportedFiles: 0,
          totalDocumentationLines: 0,
        },
        languages: [
          {
            language: "Rust",
            category: "sourceCode",
            files: 1,
            codeLines: 40,
            commentLines: 5,
            blankLines: 5,
            totalLines: 50,
          },
        ],
      });
    });

    expect(screen.getAllByText("40").length).toBeGreaterThan(0);

    const finalReport: ScanReport = {
      sessionId: "sess-live",
      projectName: "demo",
      projectRootPath: "D:\\Projects\\demo",
      status: "completed",
      startedAt: "2026-11-30T10:00:00Z",
      completedAt: "2026-11-30T10:00:02Z",
      durationMs: 2000,
      selectionRules: {
        rootSelected: true,
        overrides: {},
        defaultExcludeDirectories: [],
        defaultIncludeDirectories: [],
      },
      statistics: {
        totalFiles: 1,
        scannedFiles: 1,
        successfulFiles: 1,
        failedFiles: 0,
        skippedFiles: 0,
        totalLines: 50,
        totalCodeLines: 40,
        totalCommentLines: 5,
        totalBlankLines: 5,
        totalRecognizedSourceFiles: 1,
        totalUnsupportedFiles: 0,
        totalDocumentationLines: 0,
      },
      languages: [
        {
          language: "Rust",
          category: "sourceCode",
          files: 1,
          codeLines: 40,
          commentLines: 5,
          blankLines: 5,
          totalLines: 50,
        },
      ],
      directories: [
        {
          folderPath: "src",
          files: 1,
          codeLines: 40,
          commentLines: 5,
          blankLines: 5,
          totalLines: 50,
        },
      ],
      largestFiles: [],
      files: [],
      errors: [],
    };

    act(() => {
      useScanStore.getState().handleScanFinished(finalReport, "completed");
    });

    expect(
      await screen.findByRole("button", { name: /Export JSON/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Scan Again/i }),
    ).toBeInTheDocument();
  });
});
