import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppShell } from "@/app/AppShell";
import { createSelectionState } from "@/core/selection-engine/SelectionEngine";
import { tauriApi } from "@/services/tauriApi";
import { useScanStore } from "@/stores/useScanStore";
import { DEFAULT_APP_CONFIG, useSettingsStore } from "@/stores/useSettingsStore";
import type { ScanReport } from "@/types/scan";

const sampleReport: ScanReport = {
  sessionId: "sess-hist-1",
  projectName: "demo-hist",
  projectRootPath: "D:\\Projects\\demo-hist",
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
    totalFiles: 2,
    scannedFiles: 2,
    successfulFiles: 2,
    failedFiles: 0,
    skippedFiles: 0,
    totalLines: 100,
    totalCodeLines: 80,
    totalCommentLines: 10,
    totalBlankLines: 10,
    totalRecognizedSourceFiles: 2,
    totalUnsupportedFiles: 0,
    totalDocumentationLines: 0,
  },
  languages: [
    {
      language: "Dart",
      category: "sourceCode",
      files: 1,
      codeLines: 50,
      commentLines: 5,
      blankLines: 5,
      totalLines: 60,
    },
    {
      language: "Kotlin",
      category: "sourceCode",
      files: 1,
      codeLines: 30,
      commentLines: 5,
      blankLines: 5,
      totalLines: 40,
    },
  ],
  directories: [
    {
      folderPath: ".",
      files: 2,
      codeLines: 80,
      commentLines: 10,
      blankLines: 10,
      totalLines: 100,
    },
    {
      folderPath: "src",
      files: 2,
      codeLines: 80,
      commentLines: 10,
      blankLines: 10,
      totalLines: 100,
    },
  ],
  largestFiles: [],
  files: [
    {
      name: "main.dart",
      relativePath: "src/main.dart",
      parentDir: "src",
      language: "Dart",
      category: "sourceCode",
      status: "completed",
      sizeBytes: 512,
      codeLines: 50,
      commentLines: 5,
      blankLines: 5,
      totalLines: 60,
      errorType: null,
      errorMessage: null,
    },
  ],
  errors: [],
};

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
    loadScanHistoryDetail: vi.fn(),
    loadProjectTree: vi.fn(),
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
    Element.prototype.getBoundingClientRect = () =>
      ({
        width: 400,
        height: 480,
        top: 0,
        left: 0,
        bottom: 480,
        right: 400,
        x: 0,
        y: 0,
        toJSON: () => {},
      }) as DOMRect;
  });

  beforeEach(() => {
    vi.mocked(tauriApi.listScanHistory).mockResolvedValue([]);
    vi.mocked(tauriApi.loadScanHistoryDetail).mockResolvedValue(sampleReport);
    vi.mocked(tauriApi.loadProjectTree).mockRejectedValue(
      new Error("use fallback tree"),
    );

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

  it("renders Vietnamese Preparation UI, switches Light/Dark theme, and navigates History/Settings", async () => {
    render(<AppShell />);

    expect(
      screen.getByRole("button", { name: /Chọn Thư Mục Dự Án/i }),
    ).toBeInTheDocument();

    // Theme switching
    const themeBtn = screen.getByRole("button", {
      name: /Chuyển sang Chế độ Sáng/i,
    });
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains("light")).toBe(true);

    // Navigate to History & Settings
    fireEvent.click(screen.getByRole("button", { name: /Lịch sử quét/i }));
    expect(
      await screen.findByText(/Chưa có lịch sử quét nào/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Cài đặt$/i }));
    expect(
      screen.getByText(/Quy tắc Bao gồm Mặc định/i),
    ).toBeInTheDocument();
  });

  it("opens report when clicking anywhere on a Scan History row and opens file modal from tree", async () => {
    const user = userEvent.setup();
    vi.mocked(tauriApi.listScanHistory).mockResolvedValue([
      {
        sessionId: "sess-hist-1",
        projectName: "demo-hist",
        projectRootPath: "D:\\Projects\\demo-hist",
        startedAt: "2026-11-30T10:00:00Z",
        completedAt: "2026-11-30T10:00:02Z",
        durationMs: 2000,
        totalFiles: 2,
        totalCodeLines: 80,
        status: "completed",
      },
    ]);

    render(<AppShell />);

    await user.click(screen.getByRole("button", { name: /Lịch sử quét/i }));
    const projectCell = await screen.findByText("demo-hist");
    // Click directly on the table row (not the Replay button)
    await user.click(projectCell);

    expect(
      await screen.findByRole("button", { name: /Xuất JSON/i }),
    ).toBeInTheDocument();

    // Check normalized percentages in Ngôn ngữ tab
    await user.click(screen.getByRole("tab", { name: /Ngôn ngữ/i }));
    expect(await screen.findByText("60.0%")).toBeInTheDocument();
    expect(screen.getByText("40.0%")).toBeInTheDocument();
    expect(screen.getByText("100.0%")).toBeInTheDocument();

    // Click file in left tree -> opens FileScanDetailDialog modal
    const fileItem = screen.getByText("main.dart");
    await user.click(fileItem);
    expect(
      await screen.findByText(/Thống kê thư mục chứa tệp/i),
    ).toBeInTheDocument();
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

    act(() => {
      useScanStore
        .getState()
        .handleScanFinished(
          { ...sampleReport, sessionId: "sess-live" },
          "completed",
        );
    });

    expect(
      await screen.findByRole("button", { name: /Xuất JSON/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Quét lại/i }),
    ).toBeInTheDocument();
  });
});
