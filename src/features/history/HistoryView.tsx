import * as React from "react";
import {
  Clock,
  FileCode2,
  FolderGit2,
  History as HistoryIcon,
  PlayCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useScanStore } from "@/stores/useScanStore";
import { formatDateTime, formatDurationMs, formatNumber } from "@/utils/format";
import { scanStatusLabel } from "@/utils/labels";

export const HistoryView: React.FC = () => {
  const historyList = useScanStore((s) => s.historyList);
  const loadingHistory = useScanStore((s) => s.loadingHistory);
  const historyError = useScanStore((s) => s.historyError);
  const fetchHistory = useScanStore((s) => s.fetchHistory);
  const openHistoryReport = useScanStore((s) => s.openHistoryReport);
  const deleteHistoryItem = useScanStore((s) => s.deleteHistoryItem);

  const [pendingDeleteId, setPendingDeleteId] = React.useState<string | null>(
    null,
  );

  React.useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-6 overflow-y-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-foreground">
            Lịch sử quét
          </h1>
          <p className="text-xs text-muted-foreground">
            Các phiên quét được lưu cục bộ trong thư mục dữ liệu ứng dụng Scana.
            Bấm vào bất kỳ dòng nào để mở báo cáo chi tiết.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void fetchHistory()}
          disabled={loadingHistory}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loadingHistory ? "animate-spin" : ""}`}
          />
          Làm mới
        </Button>
      </div>

      {historyError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
        >
          {historyError}
        </div>
      )}

      {historyList.length === 0 && !loadingHistory ? (
        <Card className="flex flex-col items-center justify-center gap-2 p-12 text-center">
          <HistoryIcon className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">
            Chưa có lịch sử quét nào
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Hãy thực hiện quét một dự án từ mục Quét mới để xem lại báo cáo và
            tiến trình các lần quét tại đây.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-surface-elevated text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Dự án</th>
                <th className="px-4 py-2.5 text-left font-medium">
                  Thời điểm quét
                </th>
                <th className="px-4 py-2.5 text-right font-medium">
                  Thời lượng
                </th>
                <th className="px-4 py-2.5 text-right font-medium">Số tệp</th>
                <th className="px-4 py-2.5 text-right font-medium">
                  Dòng Code
                </th>
                <th className="px-4 py-2.5 text-left font-medium">
                  Trạng thái
                </th>
                <th className="px-4 py-2.5 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {historyList.map((item) => (
                <tr
                  key={item.sessionId}
                  onClick={() =>
                    void openHistoryReport(item.sessionId, "report")
                  }
                  className="cursor-pointer transition-colors hover:bg-surface-elevated/70"
                  title="Bấm để xem báo cáo quét"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{item.projectName}</span>
                    </div>
                    <div className="mt-0.5 font-mono-code text-[11px] text-muted-foreground">
                      {item.projectRootPath}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDateTime(item.startedAt)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-code tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      {formatDurationMs(item.durationMs)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono-code tabular-nums">
                    {formatNumber(item.totalFiles)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-code font-semibold tabular-nums text-primary">
                    {formatNumber(item.totalCodeLines)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        item.status === "completed"
                          ? "success"
                          : item.status === "cancelled"
                            ? "warning"
                            : "destructive"
                      }
                    >
                      {scanStatusLabel(item.status)}
                    </Badge>
                  </td>
                  <td
                    className="px-4 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          void openHistoryReport(item.sessionId, "report");
                        }}
                        className="h-7 px-2.5 text-[11px]"
                      >
                        <FileCode2 className="h-3 w-3" />
                        Báo cáo
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          void openHistoryReport(item.sessionId, "replay");
                        }}
                        className="h-7 px-2.5 text-[11px]"
                      >
                        <PlayCircle className="h-3 w-3" />
                        Xem lại quét
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Xóa lịch sử ${item.projectName}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDeleteId(item.sessionId);
                        }}
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Hộp thoại xác nhận xóa */}
      <Dialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa lịch sử quét này?</DialogTitle>
            <DialogDescription>
              Thao tác này sẽ xóa vĩnh viễn báo cáo và dữ liệu phiên quét đã
              lưu khỏi Scana. Mã nguồn dự án gốc không bị ảnh hưởng.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDeleteId(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (pendingDeleteId) {
                  void deleteHistoryItem(pendingDeleteId);
                }
                setPendingDeleteId(null);
              }}
            >
              Xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
