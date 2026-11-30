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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useScanStore } from "@/stores/useScanStore";
import type { FileScanResult } from "@/types/scan";
import { cn } from "@/utils/cn";
import { formatBytes, formatDurationMs, formatNumber } from "@/utils/format";

export const ScanningPanel: React.FC = () => {
  const session = useScanStore((s) => s.session);
  const pauseScanning = useScanStore((s) => s.pauseScanning);
  const resumeScanning = useScanStore((s) => s.resumeScanning);
  const cancelScanning = useScanStore((s) => s.cancelScanning);
  const viewCurrentSessionReport = useScanStore(
    (s) => s.viewCurrentSessionReport,
  );

  const [reportExpanded, setReportExpanded] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<FileScanResult | null>(
    null,
  );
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

  if (!session) return null;

  const isRunning = session.status === "running";
  const isPaused = session.status === "paused";
  const isActive = (isRunning || isPaused) && !session.isReadOnlyReplay;
  const topLangs = session.languages.slice(0, 8);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-4 overflow-hidden">
      {/* Header Bar */}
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
                ? `History Replay · ${session.status.toUpperCase()}`
                : session.status.toUpperCase()}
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
                  Pause
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  onClick={() => void resumeScanning()}
                >
                  <Play className="h-3.5 w-3.5" />
                  Resume
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => void cancelScanning()}
              >
                <Square className="h-3.5 w-3.5" />
                Cancel
              </Button>
            </div>
          )}

          {!isActive && session.report && (
            <Button
              type="button"
              size="sm"
              onClick={viewCurrentSessionReport}
            >
              Open Full Report
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Progress Overview */}
      <Card className="shrink-0">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Scan Progress ({formatNumber(session.scannedFiles)} /{" "}
              {formatNumber(session.totalFiles)} files)
            </span>
            <span className="font-mono-code font-semibold tabular-nums text-primary">
              {session.percentage.toFixed(1)}%
            </span>
          </div>

          <Progress value={session.percentage} />

          <div className="grid grid-cols-3 gap-2 pt-1 sm:grid-cols-6">
            <StatPill label="Total" value={session.totalFiles} />
            <StatPill label="Scanned" value={session.scannedFiles} />
            <StatPill label="In Progress" value={session.inProgressFiles} tone="primary" />
            <StatPill label="Pending" value={session.remainingFiles} />
            <StatPill label="Successful" value={session.successfulFiles} tone="success" />
            <StatPill
              label="Failed / Skipped"
              value={session.failedFiles + session.skippedFiles}
              tone={session.failedFiles > 0 ? "destructive" : "muted"}
            />
          </div>

          {/* Current File */}
          <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface-elevated/70 px-3 py-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              {isRunning ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
              ) : (
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              )}
              <span className="shrink-0 font-medium text-muted-foreground">
                Current File:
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
                    ? "Paused"
                    : session.status === "completed"
                      ? "Completed"
                      : session.status === "cancelled"
                        ? "Cancelled"
                        : "Initializing..."}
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

      {/* Main Split: Scanned Files History + Realtime Report Panel */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Scanned File History (Virtualized) */}
        <Card
          className={cn(
            "flex min-h-0 flex-col overflow-hidden",
            reportExpanded ? "lg:col-span-5" : "lg:col-span-7",
          )}
        >
          <CardHeader className="flex-row items-center justify-between py-2.5">
            <CardTitle>Scanned Files History</CardTitle>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {formatNumber(fileList.length)} recorded
            </span>
          </CardHeader>
          <div
            ref={historyScrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-2 py-1.5"
          >
            {fileList.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-xs text-muted-foreground">
                Waiting for analyzed files...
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
                      onClick={() => setSelectedFile(item)}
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
                        <span className="w-16 text-right font-mono-code text-[11px] tabular-nums text-muted-foreground">
                          {formatNumber(item.codeLines)} loc
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Realtime Report Panel */}
        <Card
          className={cn(
            "flex min-h-0 flex-col overflow-hidden",
            reportExpanded ? "lg:col-span-7" : "lg:col-span-5",
          )}
        >
          <CardHeader className="flex-row items-center justify-between py-2.5">
            <CardTitle>Realtime Report</CardTitle>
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
                  Collapse
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Expand
                </>
              )}
            </Button>
          </CardHeader>

          <CardContent className="flex-1 min-h-0 overflow-y-auto space-y-4 p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <MetricBox
                label="Code Lines"
                value={session.statistics.totalCodeLines}
                accent="primary"
              />
              <MetricBox
                label="Total Lines"
                value={session.statistics.totalLines}
              />
              <MetricBox
                label="Comment Lines"
                value={session.statistics.totalCommentLines}
              />
              <MetricBox
                label="Blank Lines"
                value={session.statistics.totalBlankLines}
              />
            </div>

            {reportExpanded && topLangs.length > 0 && (
              <div className="h-44 w-full rounded-md border border-border bg-background/50 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topLangs}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis type="number" tick={{ fontSize: 10 }} />
                    <YAxis
                      type="category"
                      dataKey="language"
                      width={82}
                      tick={{ fontSize: 11 }}
                    />
                    <RechartsTooltip />
                    <Bar dataKey="codeLines" name="Code Lines" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Detected Languages</span>
                <span className="tabular-nums">
                  {session.languages.length} languages
                </span>
              </div>

              {session.languages.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Language breakdown appears as files complete.
                </p>
              ) : (
                <div className="overflow-hidden rounded-md border border-border">
                  <table className="w-full text-xs">
                    <thead className="bg-surface-elevated text-muted-foreground">
                      <tr>
                        <th className="px-2.5 py-1.5 text-left font-medium">
                          Language
                        </th>
                        <th className="px-2 py-1.5 text-right font-medium">
                          Files
                        </th>
                        <th className="px-2 py-1.5 text-right font-medium">
                          Code
                        </th>
                        {reportExpanded && (
                          <>
                            <th className="px-2 py-1.5 text-right font-medium">
                              Comments
                            </th>
                            <th className="px-2.5 py-1.5 text-right font-medium">
                              Total
                            </th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {(reportExpanded
                        ? session.languages
                        : session.languages.slice(0, 8)
                      ).map((lang) => (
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
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* File Detail Modal */}
      <Dialog
        open={selectedFile !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedFile(null);
        }}
      >
        <DialogContent>
          {selectedFile && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedFile.name}</DialogTitle>
                <DialogDescription className="font-mono-code break-all">
                  {selectedFile.relativePath}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <DetailRow label="Status" value={selectedFile.status} />
                <DetailRow
                  label="Language"
                  value={selectedFile.language ?? "Unsupported"}
                />
                <DetailRow label="Category" value={selectedFile.category} />
                <DetailRow
                  label="File Size"
                  value={formatBytes(selectedFile.sizeBytes)}
                />
                <DetailRow
                  label="Code Lines"
                  value={formatNumber(selectedFile.codeLines)}
                />
                <DetailRow
                  label="Comment Lines"
                  value={formatNumber(selectedFile.commentLines)}
                />
                <DetailRow
                  label="Blank Lines"
                  value={formatNumber(selectedFile.blankLines)}
                />
                <DetailRow
                  label="Total Lines"
                  value={formatNumber(selectedFile.totalLines)}
                />
              </div>

              {selectedFile.errorMessage && (
                <div className="mt-3 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                  <p className="font-semibold">
                    {selectedFile.errorType ?? "Error"}
                  </p>
                  <p className="mt-1">{selectedFile.errorMessage}</p>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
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

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-surface-elevated/50 px-3 py-2">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-medium text-foreground">{value}</div>
    </div>
  );
}
