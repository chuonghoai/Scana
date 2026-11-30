import * as React from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  AlertTriangle,
  FolderOpen,
  Play,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hasAnySelectedContent } from "@/core/selection-engine/SelectionEngine";
import { FileExplorerTree } from "@/features/preparation/FileExplorerTree";
import { PreparationEmptyState } from "@/features/preparation/PreparationEmptyState";
import { ReportPanel } from "@/features/report/ReportPanel";
import { ScanningPanel } from "@/features/scanning/ScanningPanel";
import { useScanStore } from "@/stores/useScanStore";
import { cn } from "@/utils/cn";

export const ProjectWorkspace: React.FC = () => {
  const workspacePhase = useScanStore((s) => s.workspacePhase);
  const projectRoot = useScanStore((s) => s.projectRoot);
  const projectName = useScanStore((s) => s.projectName);
  const treeRoot = useScanStore((s) => s.treeRoot);
  const selection = useScanStore((s) => s.selection);
  const projectError = useScanStore((s) => s.projectError);
  const session = useScanStore((s) => s.session);

  const selectProjectFolder = useScanStore((s) => s.selectProjectFolder);
  const startScanning = useScanStore((s) => s.startScanning);

  if (!projectRoot || !treeRoot) {
    return <PreparationEmptyState />;
  }

  const isPreparation = workspacePhase === "preparation";
  const canStartScan =
    isPreparation && hasAnySelectedContent(treeRoot, selection);
  const readOnlyCheckboxes = !isPreparation || Boolean(session?.isReadOnlyReplay);

  const handleChangeFolder = async () => {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: "Select Project Folder (Non-C: Drive)",
      });
      if (typeof selected === "string" && selected.length > 0) {
        await selectProjectFolder(selected);
      }
    } catch (err) {
      console.error("Folder picker failed:", err);
    }
  };

  return (
    <LayoutGroup id="scana-workspace">
      <div
        className={cn(
          "flex h-full min-h-0 w-full overflow-hidden",
          isPreparation
            ? "items-stretch justify-center bg-background p-4"
            : "flex-row bg-background",
        )}
      >
        {/* Persistent FileExplorerTree container — NEVER unmounts between Preparation -> Scanning -> Report */}
        <motion.aside
          layout
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className={cn(
            "flex min-h-0 flex-col overflow-hidden bg-surface",
            isPreparation
              ? "w-full max-w-5xl rounded-xl border border-border shadow-sm"
              : "w-[330px] shrink-0 border-r border-border",
          )}
        >
          {/* Explorer Header */}
          <div className="shrink-0 border-b border-border bg-surface-elevated/50 px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <FolderOpen className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate text-sm font-semibold text-foreground">
                  {projectName}
                </span>
                <Badge variant="muted" className="shrink-0 text-[10px]">
                  <ShieldCheck className="h-3 w-3 text-success" />
                  Read-Only
                </Badge>
              </div>
              {isPreparation && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleChangeFolder()}
                  className="h-7 shrink-0 text-xs"
                >
                  Change Folder
                </Button>
              )}
            </div>
            <p
              className="mt-1 truncate font-mono-code text-[11px] text-muted-foreground"
              title={projectRoot}
            >
              {projectRoot}
            </p>
          </div>

          {isPreparation && projectError && (
            <div
              role="alert"
              className="mx-3 mt-2.5 flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{projectError}</span>
            </div>
          )}

          {/* Mounted Tree */}
          <div className="flex-1 min-h-0">
            <FileExplorerTree
              compact={!isPreparation}
              readOnlyCheckboxes={readOnlyCheckboxes}
              onRequestStartScan={() => {
                if (canStartScan) void startScanning();
              }}
            />
          </div>

          {/* Preparation Start Scanning Footer */}
          {isPreparation && (
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-surface-elevated/60 px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Default ignored folders (e.g.{" "}
                <code className="font-mono-code">node_modules</code>,{" "}
                <code className="font-mono-code">.git</code>) can still be
                checked manually if needed.
              </p>
              <Button
                type="button"
                size="default"
                disabled={!canStartScan}
                onClick={() => void startScanning()}
                className="shrink-0"
              >
                <Play className="h-4 w-4" />
                Start Scanning
              </Button>
            </div>
          )}
        </motion.aside>

        {/* Right Main Content Pane during Scanning & Report */}
        {!isPreparation && (
          <div className="flex-1 min-w-0 min-h-0 overflow-hidden">
            <AnimatePresence mode="wait">
              {workspacePhase === "scanning" ? (
                <motion.div
                  key="scanning-pane"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="h-full min-h-0"
                >
                  <ScanningPanel />
                </motion.div>
              ) : (
                <motion.div
                  key="report-pane"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="h-full min-h-0"
                >
                  <ReportPanel />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </LayoutGroup>
  );
};
