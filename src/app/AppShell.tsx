import * as React from "react";
import {
  FolderPlus,
  History,
  LayoutGrid,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { ScanaLogo } from "@/components/ScanaLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HistoryView } from "@/features/history/HistoryView";
import { ProjectWorkspace } from "@/features/preparation/ProjectWorkspace";
import { SettingsView } from "@/features/settings/SettingsView";
import { useScanStore } from "@/stores/useScanStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { cn } from "@/utils/cn";

export const AppShell: React.FC = () => {
  const route = useScanStore((s) => s.route);
  const projectRoot = useScanStore((s) => s.projectRoot);
  const session = useScanStore((s) => s.session);
  const setRoute = useScanStore((s) => s.setRoute);
  const resetToNewScan = useScanStore((s) => s.resetToNewScan);

  const theme = useSettingsStore((s) => s.config.appearance.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const [confirmNewScanOpen, setConfirmNewScanOpen] = React.useState(false);

  const isScanActive =
    session?.status === "running" || session?.status === "paused";

  const handleNewScanClick = () => {
    if (isScanActive) {
      setConfirmNewScanOpen(true);
      return;
    }
    void resetToNewScan();
  };

  const isDarkEffective =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground">
      {/* Desktop Top Navigation Bar */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <ScanaLogo className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-tight">Scana</span>
            <Badge variant="muted" className="hidden sm:inline-flex text-[10px]">
              Local Analyzer
            </Badge>
          </div>

          <nav className="flex items-center gap-1" aria-label="Main navigation">
            <NavTabButton
              active={route === "workspace" && !projectRoot}
              onClick={handleNewScanClick}
              icon={<FolderPlus className="h-3.5 w-3.5" />}
              label="New Scan"
            />
            {projectRoot && (
              <NavTabButton
                active={route === "workspace"}
                onClick={() => setRoute("workspace")}
                icon={<LayoutGrid className="h-3.5 w-3.5" />}
                label="Workspace"
              />
            )}
            <NavTabButton
              active={route === "history"}
              onClick={() => setRoute("history")}
              icon={<History className="h-3.5 w-3.5" />}
              label="Scan History"
            />
            <NavTabButton
              active={route === "settings"}
              onClick={() => setRoute("settings")}
              icon={<Settings className="h-3.5 w-3.5" />}
              label="Settings"
            />
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {isScanActive && (
            <Badge variant="primary" className="animate-pulse">
              Scanning {session?.percentage.toFixed(0)}%
            </Badge>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={
              isDarkEffective ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            onClick={() => void setTheme(isDarkEffective ? "light" : "dark")}
            title={
              isDarkEffective ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
          >
            {isDarkEffective ? (
              <Sun className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Moon className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {route === "workspace" && <ProjectWorkspace />}
        {route === "history" && <HistoryView />}
        {route === "settings" && <SettingsView />}
      </main>

      {/* Leave Active Scan Confirmation Dialog */}
      <Dialog
        open={confirmNewScanOpen}
        onOpenChange={setConfirmNewScanOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel active scan and start a new one?</DialogTitle>
            <DialogDescription>
              A scan is currently in progress. Leaving now will safely cancel the
              running scan and keep partial results in Scan History.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmNewScanOpen(false)}
            >
              Stay on Scan
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setConfirmNewScanOpen(false);
                void resetToNewScan();
              }}
            >
              Cancel Scan &amp; Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

function NavTabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
        active
          ? "bg-surface-elevated text-foreground ring-1 ring-border"
          : "text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground",
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
