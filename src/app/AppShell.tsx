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
      {/* Thanh điều hướng Desktop */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <ScanaLogo className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-tight">Scana</span>
            <Badge variant="muted" className="hidden sm:inline-flex text-[10px]">
              Phân tích cục bộ
            </Badge>
          </div>

          <nav className="flex items-center gap-1" aria-label="Điều hướng chính">
            <NavTabButton
              active={route === "workspace" && !projectRoot}
              onClick={handleNewScanClick}
              icon={<FolderPlus className="h-3.5 w-3.5" />}
              label="Quét mới"
            />
            {projectRoot && (
              <NavTabButton
                active={route === "workspace"}
                onClick={() => setRoute("workspace")}
                icon={<LayoutGrid className="h-3.5 w-3.5" />}
                label="Không gian làm việc"
              />
            )}
            <NavTabButton
              active={route === "history"}
              onClick={() => setRoute("history")}
              icon={<History className="h-3.5 w-3.5" />}
              label="Lịch sử quét"
            />
            <NavTabButton
              active={route === "settings"}
              onClick={() => setRoute("settings")}
              icon={<Settings className="h-3.5 w-3.5" />}
              label="Cài đặt"
            />
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {isScanActive && (
            <Badge variant="primary" className="animate-pulse">
              Đang quét {session?.percentage.toFixed(0)}%
            </Badge>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={
              isDarkEffective
                ? "Chuyển sang Chế độ Sáng"
                : "Chuyển sang Chế độ Tối"
            }
            onClick={() => void setTheme(isDarkEffective ? "light" : "dark")}
            title={
              isDarkEffective
                ? "Chuyển sang Chế độ Sáng"
                : "Chuyển sang Chế độ Tối"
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

      {/* Nội dung chính */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {route === "workspace" && <ProjectWorkspace />}
        {route === "history" && <HistoryView />}
        {route === "settings" && <SettingsView />}
      </main>

      {/* Hộp thoại xác nhận rời khỏi phiên quét đang chạy */}
      <Dialog
        open={confirmNewScanOpen}
        onOpenChange={setConfirmNewScanOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hủy phiên quét đang chạy và quét dự án mới?</DialogTitle>
            <DialogDescription>
              Tiến trình quét hiện tại đang chạy. Rời khỏi ngay sẽ dừng quét an
              toàn và lưu các kết quả đã phân tích vào Lịch sử quét.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmNewScanOpen(false)}
            >
              Tiếp tục quét
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setConfirmNewScanOpen(false);
                void resetToNewScan();
              }}
            >
              Hủy quét &amp; Làm mới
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
