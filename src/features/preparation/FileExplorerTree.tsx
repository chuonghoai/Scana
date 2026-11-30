import * as React from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  Link2,
  Loader2,
  MinusCircle,
  Search,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TriCheckbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  countSelectedStats,
  getNodeCheckState,
} from "@/core/selection-engine/SelectionEngine";
import {
  buildNodeIndex,
  deriveFolderRuntimeStatuses,
  flattenTree,
} from "@/core/tree/treeUtils";
import { useScanStore } from "@/stores/useScanStore";
import { cn } from "@/utils/cn";
import { formatBytes, formatNumber } from "@/utils/format";

export interface FileExplorerTreeProps {
  compact?: boolean;
  readOnlyCheckboxes?: boolean;
  onRequestStartScan?: () => void;
}

export const FileExplorerTree: React.FC<FileExplorerTreeProps> = ({
  compact = false,
  readOnlyCheckboxes = false,
  onRequestStartScan,
}) => {
  const treeRoot = useScanStore((s) => s.treeRoot);
  const selection = useScanStore((s) => s.selection);
  const expandedPaths = useScanStore((s) => s.expandedPaths);
  const loadingDirs = useScanStore((s) => s.loadingDirs);
  const searchQuery = useScanStore((s) => s.searchQuery);
  const session = useScanStore((s) => s.session);

  const setSearchQuery = useScanStore((s) => s.setSearchQuery);
  const toggleExpandFolder = useScanStore((s) => s.toggleExpandFolder);
  const expandFolder = useScanStore((s) => s.expandFolder);
  const collapseFolder = useScanStore((s) => s.collapseFolder);
  const toggleNodeCheck = useScanStore((s) => s.toggleNodeCheck);
  const selectAll = useScanStore((s) => s.selectAll);
  const deselectAll = useScanStore((s) => s.deselectAll);

  const [focusedPath, setFocusedPath] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  const rows = React.useMemo(
    () => flattenTree(treeRoot, expandedPaths, searchQuery),
    [treeRoot, expandedPaths, searchQuery],
  );

  const { parentByPath } = React.useMemo(
    () => buildNodeIndex(treeRoot),
    [treeRoot],
  );

  const selectionSummary = React.useMemo(
    () => countSelectedStats(treeRoot, selection),
    [treeRoot, selection],
  );

  const isScanFinished =
    session?.status === "completed" ||
    session?.status === "cancelled" ||
    session?.status === "failed";

  const folderRuntimeStatuses = React.useMemo(() => {
    if (!session) return {};
    return deriveFolderRuntimeStatuses(
      treeRoot,
      session.fileStatusMap,
      session.currentFile?.relativePath ?? null,
      Boolean(isScanFinished),
    );
  }, [session, treeRoot, isScanFinished]);

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => (compact ? 28 : 32),
    overscan: 16,
  });

  // Keep focused index valid when filtering/collapsing
  const focusedIndex = React.useMemo(() => {
    if (rows.length === 0) return -1;
    if (!focusedPath) return 0;
    const idx = rows.findIndex((r) => r.node.relativePath === focusedPath);
    return idx >= 0 ? idx : 0;
  }, [rows, focusedPath]);

  const focusRowAt = React.useCallback(
    (index: number) => {
      if (index < 0 || index >= rows.length) return;
      const target = rows[index];
      setFocusedPath(target.node.relativePath);
      rowVirtualizer.scrollToIndex(index, { align: "auto" });
    },
    [rows, rowVirtualizer],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const activeTag = (e.target as HTMLElement | null)?.tagName;
    if (
      activeTag === "INPUT" ||
      activeTag === "TEXTAREA" ||
      activeTag === "SELECT"
    ) {
      return;
    }

    if (e.ctrlKey && e.key === "Enter") {
      e.preventDefault();
      if (!readOnlyCheckboxes && onRequestStartScan) {
        onRequestStartScan();
      }
      return;
    }

    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
      e.preventDefault();
      if (!readOnlyCheckboxes) deselectAll();
      return;
    }

    if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === "a") {
      e.preventDefault();
      if (!readOnlyCheckboxes) selectAll();
      return;
    }

    if (rows.length === 0) return;

    const currentIdx = focusedIndex >= 0 ? focusedIndex : 0;
    const currentRow = rows[currentIdx];

    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault();
        focusRowAt(Math.min(rows.length - 1, currentIdx + 1));
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        focusRowAt(Math.max(0, currentIdx - 1));
        break;
      }
      case "Home": {
        e.preventDefault();
        focusRowAt(0);
        break;
      }
      case "End": {
        e.preventDefault();
        focusRowAt(rows.length - 1);
        break;
      }
      case "ArrowRight": {
        e.preventDefault();
        if (!currentRow) return;
        if (currentRow.node.kind === "directory") {
          if (!currentRow.isExpanded && currentRow.node.hasChildren) {
            void expandFolder(currentRow.node.relativePath);
          } else if (
            currentRow.isExpanded &&
            currentIdx + 1 < rows.length &&
            rows[currentIdx + 1].parentPath === currentRow.node.relativePath
          ) {
            focusRowAt(currentIdx + 1);
          }
        }
        break;
      }
      case "ArrowLeft": {
        e.preventDefault();
        if (!currentRow) return;
        if (currentRow.node.kind === "directory" && currentRow.isExpanded) {
          collapseFolder(currentRow.node.relativePath);
        } else {
          const parent = parentByPath.get(currentRow.node.relativePath);
          if (parent && parent.relativePath !== "") {
            const pIdx = rows.findIndex(
              (r) => r.node.relativePath === parent.relativePath,
            );
            if (pIdx >= 0) focusRowAt(pIdx);
          }
        }
        break;
      }
      case " ":
      case "Enter": {
        e.preventDefault();
        if (!readOnlyCheckboxes && currentRow) {
          toggleNodeCheck(currentRow.node);
        }
        break;
      }
      default:
        break;
    }
  };

  if (!treeRoot) return null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      {/* Search & Bulk Actions */}
      <div className="shrink-0 space-y-2 border-b border-border px-3 py-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter files or folders..."
            aria-label="Filter files or folders"
            className="h-8 pl-8 pr-7 text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            {!readOnlyCheckboxes ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={selectAll}
                  className="h-6 px-2 text-[11px]"
                  title="Select all (Ctrl+A)"
                >
                  Select All
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={deselectAll}
                  className="h-6 px-2 text-[11px]"
                  title="Deselect all (Ctrl+Shift+A)"
                >
                  Deselect
                </Button>
              </>
            ) : (
              <Badge variant="muted" className="text-[10px]">
                Read-only view
              </Badge>
            )}
          </div>

          <span className="tabular-nums text-muted-foreground">
            {formatNumber(selectionSummary.selectedFiles)}
            {selectionSummary.hasLazySelectedFolders ? "+" : ""} files selected
          </span>
        </div>
      </div>

      {/* Virtualized Explorer List */}
      <div
        ref={scrollRef}
        role="tree"
        aria-label="Project file explorer"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative flex-1 min-h-0 overflow-y-auto px-1.5 py-1.5 focus:outline-none"
      >
        {rows.length === 0 ? (
          <div className="flex h-32 items-center justify-center px-4 text-center text-xs text-muted-foreground">
            {searchQuery
              ? `No files or folders match "${searchQuery}".`
              : "This directory is empty."}
          </div>
        ) : (
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index];
              const { node, depth, isExpanded } = row;
              const isFocused = focusedPath === node.relativePath;
              const checkState = getNodeCheckState(node, selection);
              const isDir = node.kind === "directory";
              const isLoadingDir = loadingDirs.has(node.relativePath);

              const fileStatus =
                !isDir && session
                  ? session.currentFile?.relativePath === node.relativePath &&
                    session.status === "running"
                    ? "scanning"
                    : session.fileStatusMap[node.relativePath]
                  : undefined;

              const folderStatus = isDir
                ? folderRuntimeStatuses[node.relativePath]
                : undefined;

              return (
                <div
                  key={node.relativePath}
                  role="treeitem"
                  aria-selected={isFocused}
                  aria-expanded={isDir ? isExpanded : undefined}
                  data-path={node.relativePath}
                  onClick={() => {
                    setFocusedPath(node.relativePath);
                    scrollRef.current?.focus({ preventScroll: true });
                    if (isDir && node.hasChildren) {
                      void toggleExpandFolder(node.relativePath);
                    }
                  }}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                    paddingLeft: `${depth * 14 + 6}px`,
                  }}
                  className={cn(
                    "group flex items-center gap-1.5 rounded-md pr-2 text-xs select-none transition-colors cursor-pointer",
                    isFocused
                      ? "bg-primary/14 text-foreground ring-1 ring-inset ring-primary/60"
                      : "hover:bg-surface-elevated/80 text-foreground/90",
                    fileStatus === "scanning" && "bg-primary/12 text-primary",
                    fileStatus === "completed" && "text-foreground/75",
                    fileStatus === "skipped" && "opacity-60",
                    fileStatus === "failed" && "bg-destructive/10 text-destructive",
                  )}
                >
                  {/* Expand / Collapse Chevron */}
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={
                      isDir
                        ? isExpanded
                          ? `Collapse ${node.name}`
                          : `Expand ${node.name}`
                        : undefined
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      setFocusedPath(node.relativePath);
                      if (isDir && node.hasChildren) {
                        void toggleExpandFolder(node.relativePath);
                      }
                    }}
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded hover:bg-muted",
                      (!isDir || !node.hasChildren) && "invisible",
                    )}
                  >
                    {isLoadingDir ? (
                      <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                    ) : isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </button>

                  {/* Tri-state Checkbox */}
                  <TriCheckbox
                    state={checkState}
                    disabled={readOnlyCheckboxes}
                    ariaLabel={`Select ${node.name}`}
                    onToggle={() => {
                      setFocusedPath(node.relativePath);
                      toggleNodeCheck(node);
                    }}
                  />

                  {/* Icon */}
                  {isDir ? (
                    isExpanded ? (
                      <FolderOpen className="h-3.5 w-3.5 shrink-0 text-primary/85" />
                    ) : (
                      <Folder className="h-3.5 w-3.5 shrink-0 text-primary/75" />
                    )
                  ) : (
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  )}

                  {/* Name */}
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      node.isHidden && "opacity-75",
                    )}
                    title={node.relativePath}
                  >
                    {node.name}
                  </span>

                  {/* Symlink / Error / Runtime Badges */}
                  {node.isSymlink && (
                    <span title="Symbolic link / reparse point">
                      <Link2 className="h-3 w-3 shrink-0 text-muted-foreground" />
                    </span>
                  )}

                  {node.accessError && (
                    <span title={node.accessError}>
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-destructive" />
                    </span>
                  )}

                  {!compact && !isDir && !fileStatus && (
                    <span className="hidden shrink-0 text-[10px] tabular-nums text-muted-foreground group-hover:inline">
                      {formatBytes(node.sizeBytes)}
                    </span>
                  )}

                  {/* File runtime scan status */}
                  {fileStatus === "scanning" && (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
                  )}
                  {fileStatus === "completed" && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                  )}
                  {fileStatus === "failed" && (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-destructive" />
                  )}
                  {fileStatus === "skipped" && (
                    <MinusCircle className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  )}

                  {/* Folder runtime scan status */}
                  {isDir && folderStatus === "in-progress" && (
                    <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-primary" title="In progress" />
                  )}
                  {isDir && folderStatus === "completed" && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                  )}
                  {isDir && folderStatus === "completed-with-errors" && (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-warning" />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Keyboard Hints Footer in Preparation */}
      {!compact && (
        <div className="shrink-0 border-t border-border bg-surface-elevated/40 px-3 py-1.5 text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            <kbd className="rounded border border-border bg-background px-1 font-mono-code text-[10px]">
              ↑↓
            </kbd>{" "}
            Navigate
          </span>
          <span>
            <kbd className="rounded border border-border bg-background px-1 font-mono-code text-[10px]">
              ←→
            </kbd>{" "}
            Expand/Collapse
          </span>
          <span>
            <kbd className="rounded border border-border bg-background px-1 font-mono-code text-[10px]">
              Space
            </kbd>{" "}
            Toggle
          </span>
          <span>
            <kbd className="rounded border border-border bg-background px-1 font-mono-code text-[10px]">
              Ctrl+Enter
            </kbd>{" "}
            Scan
          </span>
        </div>
      )}
    </div>
  );
};
