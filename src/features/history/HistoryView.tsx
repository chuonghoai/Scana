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
            Scan History
          </h1>
          <p className="text-xs text-muted-foreground">
            Local historical scan sessions stored in your Scana application data
            directory.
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
          Refresh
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
            No scan history yet
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Run a project scan from the Workspace tab to inspect reports and
            replay scan sessions here.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-surface-elevated text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Project</th>
                <th className="px-4 py-2.5 text-left font-medium">Scan Date</th>
                <th className="px-4 py-2.5 text-right font-medium">Duration</th>
                <th className="px-4 py-2.5 text-right font-medium">Files</th>
                <th className="px-4 py-2.5 text-right font-medium">
                  Code Lines
                </th>
                <th className="px-4 py-2.5 text-left font-medium">Status</th>
                <th className="px-4 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {historyList.map((item) => (
                <tr
                  key={item.sessionId}
                  className="hover:bg-surface-elevated/50"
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
                      {item.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          void openHistoryReport(item.sessionId, "report")
                        }
                        className="h-7 px-2.5 text-[11px]"
                      >
                        <FileCode2 className="h-3 w-3" />
                        Report
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          void openHistoryReport(item.sessionId, "replay")
                        }
                        className="h-7 px-2.5 text-[11px]"
                      >
                        <PlayCircle className="h-3 w-3" />
                        Replay View
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${item.projectName} history`}
                        onClick={() => setPendingDeleteId(item.sessionId)}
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

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Scan History?</DialogTitle>
            <DialogDescription>
              This permanently removes the saved local report and session data
              from Scana history. Your project source files are never affected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDeleteId(null)}
            >
              Cancel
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
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
