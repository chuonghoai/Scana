import * as React from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCode2,
  Loader2,
  Maximize2,
  Minimize2,
  MinusCircle,
  Pause,
  Play,
  Square,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FileScanDetailDialog,
  type FileScanDetailTarget,
} from "@/components/FileScanDetailDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useScanStore } from "@/stores/useScanStore";
import type { FileScanResult } from "@/types/scan";
import { cn } from "@/utils/cn";
import { formatDurationMs, formatNumber } from "@/utils/format";
import { scanStatusLabel } from "@/utils/labels";
import { computeNormalizedPercentages } from "@/utils/percentages";

export const ScanningPanel: React.FC = () => {
  const session = useScanStore((s) => s.session);
  const pauseScanning = useScanStore((s) => s.pauseScanning);
  const resumeScanning = useScanStore((s) => s.resumeScanning);
  const cancelScanning = useScanStore((s) => s.cancelScanning);
  const viewCurrentSessionReport = useScanStore(
    (s) => s.viewCurrentSessionReport,
  );

  const [reportExpanded, setReportExpanded] = React.useState(false);
  const [selectedTarget, setSelectedTarget] =
    React.useState<FileScanDetailTarget | null>(null);
  const [nowTick, setNowTick] = React.useState(() => Date.now());

  const historyScrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!session || session.status !== "running") return;
    const id = window.setInterval(() => setNowTick(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [session?.status, session?.sessionId]);

  const liveElapsedMs = React.useMemo(() => {
    if (!session) return 0;
    if (
      session.status === "running" &&
      session.lastResumeTimestampMs !== null &&
      !session.isReadOnlyReplay
    ) {
      return Math.max(
        session.elapsedMs,
        session.elapsedMs + (nowTick - session.lastResumeTimestampMs),
      );
    }
    return session.elapsedMs;
  }, [session, nowTick]);

  const fileList = session?.fileResults ?? [];
  const rowVirtualizer = useVirtualizer({
    count: fileList.length,
    getScrollElement: () => historyScrollRef.current,
    estimateSize: () => 40,
    overscan: 14,
  });

  const languages = session?.languages ?? [];
  const languagePercentages = React.useMemo(() => {
    const lineTotals = languages.map((l) => l.totalLines);
    const totalSum = lineTotals.reduce((a, b) => a + b, 0);
    return computeNormalizedPercentages(
      totalSum > 0 ? lineTotals : languages.map((l) => l.files),
    );
  }, [languages]);

  if (!session) return null;

  const isRunning = session.status === "running";
  const isPaused = session.status === "paused";
  const isActive = (isRunning || isPaused) && !session.isReadOnlyReplay;
  const chartLangs = languages.filter((l) => l.codeLines > 0).slice(0, 12);
  const chartHeight = Math.max(200, chartLangs.length * 36 + 32);

  const openFileDetail = (item: FileScanResult) => {
    const dirKey = item.parentDir === "" ? "." : item.parentDir;
    const directoryStats = session.report?.directories.find(
      (d) => d.folderPath === dirKey,
    );
    setSelectedTarget({ result: item, directoryStats });
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-4 overflow-hidden">
      {/* Thanh tiêu đề phiên quét */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-semibold text-foreground">
              {session.projectName}
            </h2>
            <Badge
              variant={
                isRunning
                  ? "primary"
                  : isPaused
                    ? "warning"
                    : session.status === "completed"
                      ? "success"
                      : "destructive"
              }
            >
              {session.isReadOnlyReplay
                ? `Xem lại lịch sử · ${scanStatusLabel(session.status)}`
                : scanStatusLabel(session.status)}
            </Badge>
          </div>
          <p className="mt-0.5 truncate font-mono-code text-xs text-muted-foreground">
            {session.projectRootPath}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 font-mono-code text-xs tabular-nums">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>{formatDurationMs(liveElapsedMs)}</span>
          </div>

          {isActive && (
            <div className="flex items-center gap-2">
              {isRunning ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => void pauseScanning()}
                >
                  <Pause className="h-3.5 w-3.5" />
                  Tạm dừng
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  onClick={() => void resumeScanning()}
                >
                  <Play className="h-3.5 w-3.5" />
                  Tiếp tục
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => void cancelScanning()}
              >
                <Square className="h-3.5 w-3.5" />
                Hủy quét
              </Button>
            </div>
          )}

          {!isActive && session.report && (
            <Button
              type="button"
              size="sm"
              onClick={viewCurrentSessionReport}
            >
              Xem báo cáo đầy đủ
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Tổng quan tiến trình */}
      <Card className="shrink-0">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Tiến trình quét ({formatNumber(session.scannedFiles)} /{" "}
              {formatNumber(session.totalFiles)} tệp)
            </span>
            <span className="font-mono-code font-semibold tabular-nums text-primary">
              {session.percentage.toFixed(1)}%
            </span>
          </div>

          <Progress value={session.percentage} />

          <div className="grid grid-cols-3 gap-2 pt-1 sm:grid-cols-6">
            <StatPill label="Tổng tệp" value={session.totalFiles} />
            <StatPill label="Đã quét" value={session.scannedFiles} />
            <StatPill
              label="Đang quét"
              value={session.inProgressFiles}
              tone="primary"
            />
            <StatPill label="Chưa quét" value={session.remainingFiles} />
            <StatPill
              label="Thành công"
              value={session.successfulFiles}
              tone="success"
            />
            <StatPill
              label="Lỗi / Bỏ qua"
              value={session.failedFiles + session.skippedFiles}
              tone={session.failedFiles > 0 ? "destructive" : "muted"}
            />
          </div>

          {/* Tệp đang xử lý */}
          <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface-elevated/70 px-3 py-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              {isRunning ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
              ) : (
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              )}
              <span className="shrink-0 font-medium text-muted-foreground">
                Tệp hiện tại:
              </span>
              {session.currentFile ? (
                <span
                  className="truncate font-mono-code text-foreground"
                  title={session.currentFile.relativePath}
                >
                  {session.currentFile.relativePath}
                </span>
              ) : (
                <span className="text-muted-foreground">
                  {isPaused
                    ? "Đang tạm dừng"
                    : session.status === "completed"
                      ? "Đã hoàn tất"
                      : session.status === "cancelled"
                        ? "Đã hủy"
                        : "Đang khởi tạo..."}
                </span>
              )}
            </div>
            {session.currentFile?.language && (
              <Badge variant="primary" className="shrink-0">
                {session.currentFile.language}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {session.errorMessage && (
        <div
          role="alert"
          className="shrink-0 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{session.errorMessage}</span>
        </div>
      )}

      {/* Chia 2 cột: Lịch sử tệp đã quét + Báo cáo thời gian thực */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
        <Card
          className={cn(
            "flex min-h-0 flex-col overflow-hidden",
            reportExpanded ? "lg:col-span-5" : "lg:col-span-7",
          )}
        >
          <CardHeader className="flex-row items-center justify-between py-2.5">
            <CardTitle>Lịch sử tệp đã quét</CardTitle>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {formatNumber(fileList.length)} tệp
            </span>
          </CardHeader>
          <div
            ref={historyScrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-2 py-1.5"
          >
            {fileList.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-xs text-muted-foreground">
                Đang chờ kết quả phân tích tệp...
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
                  const item = fileList[virtualRow.index];
                  return (
                    <button
                      type="button"
                      key={`${item.relativePath}-${virtualRow.index}`}
                      onClick={() => openFileDetail(item)}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      className="flex items-center justify-between gap-2 rounded-md px-2.5 text-left text-xs hover:bg-surface-elevated transition-colors cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {item.status === "completed" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                        ) : item.status === "failed" ? (
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-destructive" />
                        ) : (
                          <MinusCircle className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-medium text-foreground">
                            {item.name}
                          </div>
                          <div className="truncate font-mono-code text-[10px] text-muted-foreground">
                            {item.relativePath}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {item.language && (
                          <Badge variant="default" className="text-[10px]">
                            {item.language}
                          </Badge>
                        )}
                        <span className="w-20 text-right font-mono-code text-[11px] tabular-nums text-muted-foreground">
                          {formatNumber(item.codeLines)} dòng
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Panel Báo cáo thời gian thực */}
        <Card
          className={cn(
            "flex min-h-0 flex-col overflow-hidden",
            reportExpanded ? "lg:col-span-7" : "lg:col-span-5",
          )}
        >
          <CardHeader className="flex-row items-center justify-between py-2.5">
            <CardTitle>Báo cáo thời gian thực</CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setReportExpanded((v) => !v)}
              className="h-7 px-2 text-xs"
            >
              {reportExpanded ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  Thu nhỏ
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Mở rộng
                </>
              )}
            </Button>
          </CardHeader>

          <CardContent className="flex-1 min-h-0 overflow-y-auto space-y-4 p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <MetricBox
                label="Dòng mã nguồn (Code)"
                value={session.statistics.totalCodeLines}
                accent="primary"
              />
              <MetricBox
                label="Tổng số dòng"
                value={session.statistics.totalLines}
              />
              <MetricBox
                label="Dòng chú thích"
                value={session.statistics.totalCommentLines}
              />
              <MetricBox
                label="Dòng trống"
                value={session.statistics.totalBlankLines}
              />
            </div>

            {reportExpanded && chartLangs.length > 0 && (
              <div className="max-h-72 overflow-y-auto rounded-md border border-border bg-background/50 p-2">
                <div style={{ width: "100%", height: `${chartHeight}px` }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartLangs}
                      layout="vertical"
                      margin={{ top: 6, right: 20, left: 6, bottom: 6 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="language"
                        width={116}
                        interval={0}
                        tick={{ fontSize: 11 }}
                      />
                      <RechartsTooltip
                        formatter={(val) => [
                          `${formatNumber(Number(val ?? 0))} dòng`,
                          "Mã nguồn",
                        ]}
                      />
                      <Bar
                        dataKey="codeLines"
                        name="Dòng mã nguồn"
                        fill="#3b82f6"
                        barSize={20}
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Ngôn ngữ đã nhận diện</span>
                <span className="tabular-nums">
                  {languages.length} ngôn ngữ
                </span>
              </div>

              {languages.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Thống kê ngôn ngữ sẽ xuất hiện khi các tệp hoàn tất phân tích.
                </p>
              ) : (
                <div className="overflow-hidden rounded-md border border-border">
                  <table className="w-full text-xs">
                    <thead className="bg-surface-elevated text-muted-foreground">
                      <tr>
                        <th className="px-2.5 py-1.5 text-left font-medium">
                          Ngôn ngữ
                        </th>
                        <th className="px-2 py-1.5 text-right font-medium">
                          Tệp
                        </th>
                        <th className="px-2 py-1.5 text-right font-medium">
                          Code
                        </th>
                        <th className="px-2 py-1.5 text-right font-medium">
                          Tỷ lệ
                        </th>
                        {reportExpanded && (
                          <>
                            <th className="px-2 py-1.5 text-right font-medium">
                              Chú thích
                            </th>
                            <th className="px-2.5 py-1.5 text-right font-medium">
                              Tổng
                            </th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {(reportExpanded ? languages : languages.slice(0, 8)).map(
                        (lang, idx) => (
                          <tr key={`${lang.language}-${lang.category}`}>
                            <td className="px-2.5 py-1.5 font-medium text-foreground">
                              {lang.language}
                            </td>
                            <td className="px-2 py-1.5 text-right tabular-nums text-muted-foreground">
                              {formatNumber(lang.files)}
                            </td>
                            <td className="px-2 py-1.5 text-right font-mono-code tabular-nums text-foreground">
                              {formatNumber(lang.codeLines)}
                            </td>
                            <td className="px-2 py-1.5 text-right font-mono-code tabular-nums text-primary">
                              {(languagePercentages[idx] ?? 0).toFixed(1)}%
                            </td>
                            {reportExpanded && (
                              <>
                                <td className="px-2 py-1.5 text-right font-mono-code tabular-nums text-muted-foreground">
                                  {formatNumber(lang.commentLines)}
                                </td>
                                <td className="px-2.5 py-1.5 text-right font-mono-code tabular-nums text-muted-foreground">
                                  {formatNumber(lang.totalLines)}
                                </td>
                              </>
                            )}
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal chi tiết tệp */}
      <FileScanDetailDialog
        target={selectedTarget}
        onClose={() => setSelectedTarget(null)}
      />
    </div>
  );
};

function StatPill({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number;
  tone?: "default" | "primary" | "success" | "destructive" | "muted";
}) {
  return (
    <div className="rounded-md border border-border bg-surface-elevated/60 px-2.5 py-1.5">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "mt-0.5 font-mono-code text-sm font-semibold tabular-nums",
          tone === "primary" && "text-primary",
          tone === "success" && "text-success",
          tone === "destructive" && "text-destructive",
          tone === "muted" && "text-muted-foreground",
        )}
      >
        {formatNumber(value)}
      </div>
    </div>
  );
}

function MetricBox({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "primary";
}) {
  return (
    <div className="rounded-md border border-border bg-surface-elevated/60 p-3">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div
        className={cn(
          "mt-1 font-mono-code text-lg font-semibold tabular-nums",
          accent === "primary" ? "text-primary" : "text-foreground",
        )}
      >
        {formatNumber(value)}
      </div>
    </div>
  );
}
