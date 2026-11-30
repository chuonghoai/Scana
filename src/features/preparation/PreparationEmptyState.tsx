import * as React from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import {
  AlertTriangle,
  FolderOpen,
  HardDrive,
  Loader2,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { ScanaLogo } from "@/components/ScanaLogo";
import { Button } from "@/components/ui/button";
import { useScanStore } from "@/stores/useScanStore";
import { cn } from "@/utils/cn";

export const PreparationEmptyState: React.FC = () => {
  const selectProjectFolder = useScanStore((s) => s.selectProjectFolder);
  const loadingProject = useScanStore((s) => s.loadingProject);
  const projectError = useScanStore((s) => s.projectError);
  const clearProjectError = useScanStore((s) => s.clearProjectError);
  const [isDraggingOver, setIsDraggingOver] = React.useState(false);

  React.useEffect(() => {
    let unlisten: (() => void) | null = null;
    let active = true;

    const setupDrop = async () => {
      try {
        const webview = getCurrentWebview();
        const fn = await webview.onDragDropEvent((event) => {
          if (!active) return;
          if (event.payload.type === "over" || event.payload.type === "enter") {
            setIsDraggingOver(true);
          } else if (event.payload.type === "leave") {
            setIsDraggingOver(false);
          } else if (event.payload.type === "drop") {
            setIsDraggingOver(false);
            const firstPath = event.payload.paths[0];
            if (firstPath) {
              void selectProjectFolder(firstPath);
            }
          }
        });
        if (active) {
          unlisten = fn;
        } else {
          fn();
        }
      } catch {
        // Non-Tauri environment (e.g., Vitest) — safely ignore native webview drag hook
      }
    };

    void setupDrop();
    return () => {
      active = false;
      if (unlisten) unlisten();
    };
  }, [selectProjectFolder]);

  const handleBrowse = async () => {
    clearProjectError();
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
      console.error("Folder dialog failed:", err);
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div
        className={cn(
          "w-full max-w-xl rounded-2xl border bg-surface p-10 text-center shadow-sm transition-all",
          isDraggingOver
            ? "border-primary bg-primary/5 ring-2 ring-primary/30"
            : "border-border",
        )}
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface-elevated">
          <ScanaLogo className="h-11 w-11" />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Scana
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Local project structure &amp; source code analyzer. Select a project
          directory to inspect its file tree, choose folders to analyze, and
          generate accurate code metrics completely offline.
        </p>

        <div className="mt-7 flex flex-col items-center gap-3">
          <Button
            size="lg"
            onClick={handleBrowse}
            disabled={loadingProject}
            className="min-w-[230px]"
          >
            {loadingProject ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading Project Tree...
              </>
            ) : (
              <>
                <FolderOpen className="h-4 w-4" />
                Select Project Folder
              </>
            )}
          </Button>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <UploadCloud className="h-3.5 w-3.5" />
            <span>or drag and drop a project folder anywhere here</span>
          </div>
        </div>

        {projectError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-left text-xs text-destructive"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-0.5">
              <p className="font-semibold">Unable to open folder</p>
              <p className="leading-relaxed opacity-90">{projectError}</p>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-border pt-6 text-left text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <div>
              <p className="font-medium text-foreground">Read-Only Explorer</p>
              <p className="mt-0.5 leading-snug">
                Never modifies, copies, renames, or deletes files in your repository.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">Drive C: Protected</p>
              <p className="mt-0.5 leading-snug">
                Project roots on drive C: are blocked; choose drives like D:\ or E:\.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
