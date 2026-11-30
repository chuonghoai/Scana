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
        // Môi trường không phải Tauri (ví dụ Vitest)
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
        title: "Chọn thư mục dự án (Không thuộc ổ C:)",
      });
      if (typeof selected === "string" && selected.length > 0) {
        await selectProjectFolder(selected);
      }
    } catch (err) {
      console.error("Mở hộp thoại chọn thư mục thất bại:", err);
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div
        className={cn(
          "w-full max-w-xl rounded-2xl p-10 text-center transition-all",
          isDraggingOver
            ? "border-2 border-dashed border-primary bg-primary/5 ring-2 ring-primary/25"
            : "bg-transparent",
        )}
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-elevated">
          <ScanaLogo className="h-12 w-12" />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Scana
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Công cụ phân tích cấu trúc và thống kê mã nguồn cục bộ. Chọn thư mục
          dự án để duyệt cây thư mục, tùy chỉnh tệp cần phân tích và tạo báo cáo
          chi tiết hoàn toàn ngoại tuyến.
        </p>

        <div className="mt-7 flex flex-col items-center gap-3">
          <Button
            size="lg"
            onClick={handleBrowse}
            disabled={loadingProject}
            className="min-w-[240px]"
          >
            {loadingProject ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang tải cây thư mục...
              </>
            ) : (
              <>
                <FolderOpen className="h-4 w-4" />
                Chọn Thư Mục Dự Án
              </>
            )}
          </Button>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <UploadCloud className="h-3.5 w-3.5" />
            <span>hoặc kéo thả thư mục dự án vào màn hình này</span>
          </div>
        </div>

        {projectError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-left text-xs text-destructive"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-0.5">
              <p className="font-semibold">Không thể mở thư mục</p>
              <p className="leading-relaxed opacity-90">{projectError}</p>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-2 gap-4 pt-6 text-left text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <div>
              <p className="font-medium text-foreground">Chỉ đọc (Read-Only)</p>
              <p className="mt-0.5 leading-snug">
                Không bao giờ chỉnh sửa, sao chép, đổi tên hay xóa tệp trong dự án của bạn.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">Bảo vệ ổ đĩa C:</p>
              <p className="mt-0.5 leading-snug">
                Chặn quét trực tiếp từ ổ C:; vui lòng chọn thư mục ở ổ D:\ hoặc E:\.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
