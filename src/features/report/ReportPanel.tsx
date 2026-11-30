import * as React from "react";
import { save } from "@tauri-apps/plugin-dialog";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  RotateCcw,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tauriApi } from "@/services/tauriApi";
import { useScanStore } from "@/stores/useScanStore";
import type { DirectoryStats, LanguageCategory } from "@/types/scan";
import { cn } from "@/utils/cn";
import {
  formatBytes,
  formatDateTime,
  formatDurationMs,
  formatNumber,
} from "@/utils/format";

const CHART_COLORS = [
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
  "#06b6d4",
  "#ec4899",
  "#6366f1",
  "#14b8a6",
];

function categoryDisplay(cat: LanguageCategory): string {
  switch (cat) {
    case "sourceCode":
      return "Source Code";
    case "configuration":
      return "Configuration";
    case "documentation":
      return "Documentation";
    default:
      return "Unsupported";
  }
}

interface DirNode {
  path: string;
  name: string;
  stats: DirectoryStats;
  children: DirNode[];
}

function buildDirectoryTree(directories: DirectoryStats[]): DirNode[] {
  const byPath = new Map<string, DirNode>();
  const roots: DirNode[] = [];

  for (const d of directories) {
    const isRoot = d.folderPath === ".";
    const parts = isRoot ? [] : d.folderPath.split("/");
    const name = isRoot ? "." : parts[parts.length - 1];
    byPath.set(d.folderPath, {
      path: d.folderPath,
      name,
      stats: d,
      children: [],
    });
  }

  for (const d of directories) {
    const node = byPath.get(d.folderPath)!;
    if (d.folderPath === ".") {
      roots.push(node);
      continue;
    }
    const idx = d.folderPath.lastIndexOf("/");
    const parentKey = idx >= 0 ? d.folderPath.slice(0, idx) : ".";
    const parent = byPath.get(parentKey);
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export const ReportPanel: React.FC = () => {
  const session = useScanStore((s) => s.session);
  const scanAgain = useScanStore((s) => s.scanAgain);
  const viewCurrentSessionScanning = useScanStore(
    (s) => s.viewCurrentSessionScanning,
  );
  const tauriExportJson = (sessionId: string, out: string) =>
    tauriApi.exportReportJson(sessionId, out);
  const tauriExportExcel = (sessionId: string, out: string) =>
    tauriApi.exportReportExcel(sessionId, out);
  const tauriExportMarkdown = (sessionId: string, out: string) =>
    tauriApi.exportReportMarkdown(sessionId, out);

  const [categoryFilter, setCategoryFilter] = React.useState<
    "all" | LanguageCategory
  >("all");
  const [expandedDirs, setExpandedDirs] = React.useState<Set<string>>(
    () => new Set(["."]),
  );
  const [exportStatus, setExportStatus] = React.useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const report = session?.report ?? null;

  const dirRoots = React.useMemo(
    () => (report ? buildDirectoryTree(report.directories) : []),
    [report],
  );

  if (!session || !report) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-sm text-muted-foreground">
        No report loaded.
      </div>
    );
  }

  const handleExport = async (kind: "json" | "xlsx" | "md") => {
    setExportStatus(null);
    const defaultName = `${report.projectName}-scana-report.${kind}`;
    const filterName =
      kind === "json"
        ? "JSON Report"
        : kind === "xlsx"
          ? "Excel Workbook"
          : "Markdown Report";
    try {
      const target = await save({
        defaultPath: defaultName,
        filters: [{ name: filterName, extensions: [kind] }],
      });
      if (!target) return;

      if (kind === "json") {
        await tauriExportJson(report.sessionId, target);
      } else if (kind === "xlsx") {
        await tauriExportExcel(report.sessionId, target);
      } else {
        await tauriExportMarkdown(report.sessionId, target);
      }
      setExportStatus({
        kind: "success",
        text: `Exported ${kind.toUpperCase()} report to ${target}`,
      });
    } catch (err) {
      setExportStatus({
        kind: "error",
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const filteredLanguages =
    categoryFilter === "all"
      ? report.languages
      : report.languages.filter((l) => l.category === categoryFilter);

  const topChartLanguages = report.languages
    .filter((l) => l.codeLines > 0)
    .slice(0, 8);

  const lineBreakdownData = [
    {
      name: "Code",
      value: report.statistics.totalCodeLines,
      color: "#3b82f6",
    },
    {
      name: "Comments",
      value: report.statistics.totalCommentLines,
      color: "#10b981",
    },
    {
      name: "Blank",
      value: report.statistics.totalBlankLines,
      color: "#64748b",
    },
  ].filter((d) => d.value > 0);

  const toggleDirExpand = (path: string) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-4 overflow-hidden">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-semibold text-foreground">
              {report.projectName}
            </h2>
            <Badge
              variant={
                report.status === "completed" ? "success" : "warning"
              }
            >
              {report.status.toUpperCase()}
            </Badge>
          </div>
          <p className="mt-0.5 truncate font-mono-code text-xs text-muted-foreground">
            {report.projectRootPath}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleExport("json")}
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleExport("xlsx")}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Excel
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleExport("md")}
          >
            <FileText className="h-3.5 w-3.5" />
            Export Markdown
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={viewCurrentSessionScanning}
          >
            <History className="h-3.5 w-3.5" />
            View Scan History
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void scanAgain()}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Scan Again
          </Button>
        </div>
      </div>

      {exportStatus && (
        <div
          className={cn(
            "shrink-0 rounded-lg border px-3 py-2 text-xs",
            exportStatus.kind === "success"
              ? "border-success/40 bg-success/10 text-success"
              : "border-destructive/40 bg-destructive/10 text-destructive",
          )}
        >
          {exportStatus.text}
        </div>
      )}

      {/* Report Tabs */}
      <Tabs
        defaultValue="overview"
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <TabsList className="w-fit shrink-0">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="languages">
            Languages ({report.languages.length})
          </TabsTrigger>
          <TabsTrigger value="directories">
            Directories ({report.directories.length})
          </TabsTrigger>
          <TabsTrigger value="largest">
            Largest Files ({report.largestFiles.length})
          </TabsTrigger>
          <TabsTrigger value="errors">
            Scan Errors ({report.errors.length})
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent
          value="overview"
          className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1"
        >
          {/* Overall Code Statistics KPIs */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
            <KpiCard
              label="Total Code Lines"
              value={formatNumber(report.statistics.totalCodeLines)}
              highlight
            />
            <KpiCard
              label="Total Lines"
              value={formatNumber(report.statistics.totalLines)}
            />
            <KpiCard
              label="Comment Lines"
              value={formatNumber(report.statistics.totalCommentLines)}
            />
            <KpiCard
              label="Blank Lines"
              value={formatNumber(report.statistics.totalBlankLines)}
            />
            <KpiCard
              label="Recognized Source Files"
              value={formatNumber(
                report.statistics.totalRecognizedSourceFiles,
              )}
            />
            <KpiCard
              label="Unsupported / Skipped"
              value={formatNumber(report.statistics.totalUnsupportedFiles)}
            />
          </div>

          {/* General Info + Charts */}
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
            <Card className="xl:col-span-5">
              <CardHeader className="py-2.5">
                <CardTitle>General Information</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <dl className="divide-y divide-border text-xs">
                  <InfoRow label="Project Name" value={report.projectName} />
                  <InfoRow
                    label="Root Path"
                    value={report.projectRootPath}
                    mono
                  />
                  <InfoRow
                    label="Scan Started At"
                    value={formatDateTime(report.startedAt)}
                  />
                  <InfoRow
                    label="Scan Completed At"
                    value={formatDateTime(report.completedAt)}
                  />
                  <InfoRow
                    label="Scanning Duration"
                    value={formatDurationMs(report.durationMs)}
                    mono
                  />
                  <InfoRow
                    label="Total / Scanned Files"
                    value={`${formatNumber(report.statistics.totalFiles)} / ${formatNumber(report.statistics.scannedFiles)}`}
                    mono
                  />
                  <InfoRow
                    label="Successful / Failed / Skipped"
                    value={`${formatNumber(report.statistics.successfulFiles)} / ${formatNumber(report.statistics.failedFiles)} / ${formatNumber(report.statistics.skippedFiles)}`}
                    mono
                  />
                  <InfoRow
                    label="Documentation Lines (Markdown/Docs)"
                    value={formatNumber(
                      report.statistics.totalDocumentationLines,
                    )}
                    mono
                  />
                </dl>
              </CardContent>
            </Card>

            <Card className="xl:col-span-4">
              <CardHeader className="py-2.5">
                <CardTitle>Top Languages (Code Lines)</CardTitle>
              </CardHeader>
              <CardContent className="h-64 p-3">
                {topChartLanguages.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                    No code lines detected.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topChartLanguages}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis type="number" tick={{ fontSize: 10 }} />
                      <YAxis
                        type="category"
                        dataKey="language"
                        width={85}
                        tick={{ fontSize: 11 }}
                      />
                      <RechartsTooltip />
                      <Bar dataKey="codeLines" name="Code Lines" radius={[0, 4, 4, 0]}>
                        {topChartLanguages.map((_, i) => (
                          <Cell
                            key={i}
                            fill={CHART_COLORS[i % CHART_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="xl:col-span-3">
              <CardHeader className="py-2.5">
                <CardTitle>Line Composition</CardTitle>
              </CardHeader>
              <CardContent className="flex h-64 flex-col items-center justify-center p-3">
                {lineBreakdownData.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    No lines recorded.
                  </span>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height="80%">
                      <PieChart>
                        <Pie
                          data={lineBreakdownData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={42}
                          outerRadius={70}
                          paddingAngle={2}
                        >
                          {lineBreakdownData.map((d) => (
                            <Cell key={d.name} fill={d.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex items-center gap-3 text-[11px]">
                      {lineBreakdownData.map((d) => (
                        <span
                          key={d.name}
                          className="inline-flex items-center gap-1.5 text-muted-foreground"
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: d.color }}
                          />
                          {d.name}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Languages Tab */}
        <TabsContent
          value="languages"
          className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1"
        >
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", "All Categories"],
                ["sourceCode", "Source Code"],
                ["configuration", "Configuration"],
                ["documentation", "Documentation"],
              ] as const
            ).map(([val, label]) => (
              <Button
                key={val}
                type="button"
                size="sm"
                variant={categoryFilter === val ? "default" : "outline"}
                onClick={() => setCategoryFilter(val)}
              >
                {label}
              </Button>
            ))}
          </div>

          <Card className="overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-surface-elevated text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium">Language</th>
                  <th className="px-3 py-2.5 text-left font-medium">Category</th>
                  <th className="px-3 py-2.5 text-right font-medium">Files</th>
                  <th className="px-3 py-2.5 text-right font-medium">Code</th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Comments
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">Blank</th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Total Lines
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLanguages.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No languages match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredLanguages.map((lang) => (
                    <tr
                      key={`${lang.language}-${lang.category}`}
                      className="hover:bg-surface-elevated/50"
                    >
                      <td className="px-3 py-2 font-medium text-foreground">
                        {lang.language}
                      </td>
                      <td className="px-3 py-2">
                        <Badge
                          variant={
                            lang.category === "documentation"
                              ? "warning"
                              : lang.category === "configuration"
                                ? "muted"
                                : "primary"
                          }
                        >
                          {categoryDisplay(lang.category)}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right font-mono-code tabular-nums">
                        {formatNumber(lang.files)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono-code font-semibold tabular-nums">
                        {formatNumber(lang.codeLines)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono-code tabular-nums text-muted-foreground">
                        {formatNumber(lang.commentLines)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono-code tabular-nums text-muted-foreground">
                        {formatNumber(lang.blankLines)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono-code tabular-nums">
                        {formatNumber(lang.totalLines)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Directories Tab */}
        <TabsContent
          value="directories"
          className="flex-1 min-h-0 overflow-y-auto pr-1"
        >
          <Card className="overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-surface-elevated text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium">
                    Folder Path
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">Files</th>
                  <th className="px-3 py-2.5 text-right font-medium">Code</th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Comments
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">Blank</th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Total Lines
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dirRoots.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No directory statistics available.
                    </td>
                  </tr>
                ) : (
                  dirRoots.map((node) => (
                    <DirectoryTreeRows
                      key={node.path}
                      node={node}
                      depth={0}
                      expandedDirs={expandedDirs}
                      onToggle={toggleDirExpand}
                    />
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Largest Files Tab */}
        <TabsContent
          value="largest"
          className="flex-1 min-h-0 overflow-y-auto pr-1"
        >
          <Card className="overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-surface-elevated text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium">
                    File Name
                  </th>
                  <th className="px-3 py-2.5 text-left font-medium">
                    Relative Path
                  </th>
                  <th className="px-3 py-2.5 text-left font-medium">
                    Language
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Code Lines
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Total Lines
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {report.largestFiles.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No recognized source files found.
                    </td>
                  </tr>
                ) : (
                  report.largestFiles.map((f) => (
                    <tr
                      key={f.relativePath}
                      className="hover:bg-surface-elevated/50"
                    >
                      <td className="px-3 py-2 font-medium text-foreground">
                        {f.name}
                      </td>
                      <td className="px-3 py-2 font-mono-code text-muted-foreground">
                        {f.relativePath}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant="default">{f.language}</Badge>
                      </td>
                      <td className="px-3 py-2 text-right font-mono-code font-semibold tabular-nums">
                        {formatNumber(f.codeLines)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono-code tabular-nums">
                        {formatNumber(f.totalLines)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                        {formatBytes(f.sizeBytes)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Scan Errors Tab */}
        <TabsContent
          value="errors"
          className="flex-1 min-h-0 overflow-y-auto pr-1"
        >
          <Card className="overflow-hidden">
            {report.errors.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 p-10 text-center text-xs text-muted-foreground">
                <p className="font-medium text-foreground">
                  Zero scan errors recorded
                </p>
                <p>All accessible selected files were processed cleanly.</p>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-surface-elevated text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-medium">
                      Relative Path
                    </th>
                    <th className="px-3 py-2.5 text-left font-medium">
                      Error Type
                    </th>
                    <th className="px-3 py-2.5 text-left font-medium">
                      Reason
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {report.errors.map((err, idx) => (
                    <tr
                      key={`${err.relativePath}-${idx}`}
                      className="hover:bg-surface-elevated/50"
                    >
                      <td className="px-3 py-2 font-mono-code text-foreground">
                        {err.relativePath}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant="destructive">
                          <AlertTriangle className="h-3 w-3" />
                          {err.errorType}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {err.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const DirectoryTreeRows: React.FC<{
  node: DirNode;
  depth: number;
  expandedDirs: Set<string>;
  onToggle: (path: string) => void;
}> = ({ node, depth, expandedDirs, onToggle }) => {
  const isExpanded = expandedDirs.has(node.path);
  const hasChildren = node.children.length > 0;

  return (
    <>
      <tr className="hover:bg-surface-elevated/50">
        <td
          className="px-3 py-2 font-mono-code text-foreground"
          style={{ paddingLeft: `${depth * 16 + 12}px` }}
        >
          <button
            type="button"
            onClick={() => hasChildren && onToggle(node.path)}
            className={cn(
              "inline-flex items-center gap-1.5 text-left",
              hasChildren ? "cursor-pointer" : "cursor-default",
            )}
          >
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              )
            ) : (
              <span className="inline-block w-3.5" />
            )}
            <span>{node.path === "." ? ". (Project Root)" : node.name}</span>
          </button>
        </td>
        <td className="px-3 py-2 text-right font-mono-code tabular-nums">
          {formatNumber(node.stats.files)}
        </td>
        <td className="px-3 py-2 text-right font-mono-code font-semibold tabular-nums">
          {formatNumber(node.stats.codeLines)}
        </td>
        <td className="px-3 py-2 text-right font-mono-code tabular-nums text-muted-foreground">
          {formatNumber(node.stats.commentLines)}
        </td>
        <td className="px-3 py-2 text-right font-mono-code tabular-nums text-muted-foreground">
          {formatNumber(node.stats.blankLines)}
        </td>
        <td className="px-3 py-2 text-right font-mono-code tabular-nums">
          {formatNumber(node.stats.totalLines)}
        </td>
      </tr>
      {hasChildren &&
        isExpanded &&
        node.children.map((child) => (
          <DirectoryTreeRows
            key={child.path}
            node={child}
            depth={depth + 1}
            expandedDirs={expandedDirs}
            onToggle={onToggle}
          />
        ))}
    </>
  );
};

function KpiCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-3.5">
        <div className="text-[11px] text-muted-foreground">{label}</div>
        <div
          className={cn(
            "mt-1 font-mono-code text-xl font-semibold tabular-nums",
            highlight ? "text-primary" : "text-foreground",
          )}
        >
          {value}
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "truncate text-right text-foreground",
          mono && "font-mono-code",
        )}
        title={value}
      >
        {value}
      </dd>
    </div>
  );
}
