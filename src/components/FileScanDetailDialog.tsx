import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DirectoryStats, FileScanResult } from "@/types/scan";
import type { FileTreeNode } from "@/types/tree";
import { formatBytes, formatNumber } from "@/utils/format";
import { categoryLabel, fileScanStatusLabel } from "@/utils/labels";

export interface FileScanDetailTarget {
  node?: FileTreeNode;
  result?: FileScanResult;
  directoryStats?: DirectoryStats;
}

export interface FileScanDetailDialogProps {
  target: FileScanDetailTarget | null;
  onClose: () => void;
}

export const FileScanDetailDialog: React.FC<FileScanDetailDialogProps> = ({
  target,
  onClose,
}) => {
  const result = target?.result;
  const node = target?.node;
  const dirStats = target?.directoryStats;

  const titleName = result?.name ?? node?.name ?? "";
  const relativePath = result?.relativePath ?? node?.relativePath ?? "";
  const sizeBytes = result?.sizeBytes ?? node?.sizeBytes ?? 0;

  return (
    <Dialog
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-xl">
        {target && (
          <>
            <DialogHeader>
              <DialogTitle>{titleName}</DialogTitle>
              <DialogDescription className="font-mono-code break-all">
                {relativePath}
              </DialogDescription>
            </DialogHeader>

            {result ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <DetailRow
                    label="Trạng thái"
                    value={fileScanStatusLabel(result.status)}
                  />
                  <DetailRow
                    label="Ngôn ngữ"
                    value={result.language ?? "Không hỗ trợ"}
                  />
                  <DetailRow
                    label="Phân loại"
                    value={categoryLabel(result.category)}
                  />
                  <DetailRow
                    label="Dung lượng"
                    value={formatBytes(result.sizeBytes)}
                  />
                  <DetailRow
                    label="Dòng mã nguồn (Code)"
                    value={formatNumber(result.codeLines)}
                  />
                  <DetailRow
                    label="Dòng chú thích (Comment)"
                    value={formatNumber(result.commentLines)}
                  />
                  <DetailRow
                    label="Dòng trống (Blank)"
                    value={formatNumber(result.blankLines)}
                  />
                  <DetailRow
                    label="Tổng số dòng"
                    value={formatNumber(result.totalLines)}
                  />
                </div>

                {dirStats && (
                  <div className="rounded-lg border border-border bg-surface-elevated/40 p-3 text-xs">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        Thống kê thư mục chứa tệp
                      </span>
                      <span className="truncate font-mono-code text-[11px] text-muted-foreground">
                        {dirStats.folderPath === "."
                          ? ". (Thư mục gốc)"
                          : dirStats.folderPath}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <MiniMetric
                        label="Số tệp"
                        value={formatNumber(dirStats.files)}
                      />
                      <MiniMetric
                        label="Code"
                        value={formatNumber(dirStats.codeLines)}
                      />
                      <MiniMetric
                        label="Chú thích"
                        value={formatNumber(dirStats.commentLines)}
                      />
                      <MiniMetric
                        label="Tổng dòng"
                        value={formatNumber(dirStats.totalLines)}
                      />
                    </div>
                  </div>
                )}

                {result.errorMessage && (
                  <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                    <p className="font-semibold">
                      {result.errorType ?? "Lỗi xử lý tệp"}
                    </p>
                    <p className="mt-1">{result.errorMessage}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <DetailRow label="Tên tệp" value={titleName} />
                  <DetailRow
                    label="Dung lượng"
                    value={formatBytes(sizeBytes)}
                  />
                  <DetailRow
                    label="Phần mở rộng"
                    value={node?.extension ? `.${node.extension}` : "Không có"}
                  />
                  <DetailRow
                    label="Trạng thái quét"
                    value="Chưa được quét / Không nằm trong vùng chọn"
                  />
                </div>
                <div className="rounded-md border border-border bg-surface-elevated/50 p-3 text-muted-foreground">
                  Tệp này không nằm trong danh sách được chọn quét ở phiên hiện
                  tại hoặc đang chờ xử lý.
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-surface-elevated/50 px-3 py-2">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-medium text-foreground">{value}</div>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-border bg-background/60 px-2 py-1.5">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="font-mono-code font-semibold tabular-nums text-foreground">
        {value}
      </div>
    </div>
  );
}
