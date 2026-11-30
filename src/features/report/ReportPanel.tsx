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
  LabelList,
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
import { categoryLabel, scanStatusLabel } from "@/utils/labels";
import { computeNormalizedPercentages } from "@/utils/percentages";

const CHART_COLORS = [
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
  "#06b6d4",
  "#ec4899",
  "#6366f1",
  "#14b8a6",
  "#ef4444",
  "#84cc16",
];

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

  // Tính % cho tất cả ngôn ngữ sao cho tổng đúng 100.0%
  const languagePercentageMap = React.useMemo(() => {
    const map = new Map<string, number>();
    if (!report || report.languages.length === 0) return map;
    const lineTotals = report.languages.map((l) => l.totalLines);
    const totalSum = lineTotals.reduce((a, b) => a + b, 0);
    const pcts = computeNormalizedPercentages(
      totalSum > 0 ? lineTotals : report.languages.map((l) => l.files),
    );
    report.languages.forEach((lang, idx) => {
      map.set(`${lang.language}-${lang.category}`, pcts[idx] ?? 0);
    });
    return map;
  }, [report]);

  if (!session || !report) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-sm text-muted-foreground">
        Chưa có báo cáo nào được tải.
      </div>
    );
  }

  const handleExport = async (kind: "json" | "xlsx" | "md") => {
    setExportStatus(null);
    const defaultName = `${report.projectName}-scana-report.${kind}`;
    const filterName =
      kind === "json"
        ? "Báo cáo JSON"
        : kind === "xlsx"
          ? "Tệp Excel"
          : "Báo cáo Markdown";
    try {
      const target = await save({
        defaultPath: defaultName,
        filters: [{ name: filterName, extensions: [kind] }],
      });
      if (!target) return;

      if (kind === "json") {
        await tauriApi.exportReportJson(report.sessionId, target);
      } else if (kind === "xlsx") {
        await tauriApi.exportReportExcel(report.sessionId, target);
      } else {
        await tauriApi.exportReportMarkdown(report.sessionId, target);
      }
      setExportStatus({
        kind: "success",
        text: `Đã xuất báo cáo ${kind.toUpperCase()} thành công tại: ${target}`,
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

  const totalPctSum =
    Math.round(
      filteredLanguages.reduce(
        (acc, l) =>
          acc + (languagePercentageMap.get(`${l.language}-${l.category}`) ?? 0),
        0,
      ) * 10,
    ) / 10;

  // Dữ liệu biểu đồ số dòng code của các ngôn ngữ (kèm % chuẩn hóa)
  const chartLanguages = report.languages
    .filter((l) => l.codeLines > 0)
    .map((l) => ({
      ...l,
      percentage:
        languagePercentageMap.get(`${l.language}-${l.category}`) ?? 0,
      codeLabel: `${formatNumber(l.codeLines)} (${(
        languagePercentageMap.get(`${l.language}-${l.category}`) ?? 0
      ).toFixed(1)}%)`,
    }));

  const barChartHeight = Math.max(260, chartLanguages.length * 40 + 40);

  const lineBreakdownData = [
    {
      name: "Mã nguồn (Code)",
      value: report.statistics.totalCodeLines,
      color: "#3b82f6",
    },
    {
      name: "Chú thích (Comment)",
      value: report.statistics.totalCommentLines,
      color: "#10b981",
    },
    {
      name: "Dòng trống (Blank)",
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
      {/* Thanh hành động báo cáo */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-semibold text-foreground">
              {report.projectName}
            </h2>
            <Badge
              variant={report.status === "completed" ? "success" : "warning"}
            >
              {scanStatusLabel(report.status)}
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
            Xuất JSON
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleExport("xlsx")}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Xuất Excel
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleExport("md")}
          >
            <FileText className="h-3.5 w-3.5" />
            Xuất Markdown
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={viewCurrentSessionScanning}
          >
            <History className="h-3.5 w-3.5" />
            Xem lại quá trình quét
          </Button>
          <Button type="button" size="sm" onClick={() => void scanAgain()}>
            <RotateCcw className="h-3.5 w-3.5" />
            Quét lại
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

      {/* Các tab báo cáo */}
      <Tabs
        defaultValue="overview"
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <TabsList className="w-fit shrink-0">
          <TabsTrigger value="overview">Tổng quan</TabsTrigger>
          <TabsTrigger value="languages">
            Ngôn ngữ ({report.languages.length})
          </TabsTrigger>
          <TabsTrigger value="directories">
            Thư mục ({report.directories.length})
          </TabsTrigger>
          <TabsTrigger value="largest">
            Tệp lớn nhất ({report.largestFiles.length})
          </TabsTrigger>
          <TabsTrigger value="errors">
            Lỗi quét ({report.errors.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab Tổng quan */}
        <TabsContent
          value="overview"
          className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1"
        >
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            <KpiCard
              label="Tổng dòng mã nguồn (Code)"
              value={formatNumber(report.statistics.totalCodeLines)}
              highlight
            />
            <KpiCard
              label="Tổng số dòng"
              value={formatNumber(report.statistics.totalLines)}
            />
            <KpiCard
              label="Dòng chú thích"
              value={formatNumber(report.statistics.totalCommentLines)}
            />
            <KpiCard
              label="Dòng trống"
              value={formatNumber(report.statistics.totalBlankLines)}
            />
            <KpiCard
              label="Tệp nguồn nhận diện"
              value={formatNumber(
                report.statistics.totalRecognizedSourceFiles,
              )}
            />
            <KpiCard
              label="Không hỗ trợ / Bỏ qua"
              value={formatNumber(report.statistics.totalUnsupportedFiles)}
            />
          </div>

          {/* Thông tin chung + Thành phần dòng */}
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
            <Card className="xl:col-span-7">
              <CardHeader className="py-2.5">
                <CardTitle>Thông tin chung</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <dl className="divide-y divide-border text-xs">
                  <InfoRow label="Tên dự án" value={report.projectName} />
                  <InfoRow
                    label="Thư mục gốc"
                    value={report.projectRootPath}
                    mono
                  />
                  <InfoRow
                    label="Bắt đầu quét"
                    value={formatDateTime(report.startedAt)}
                  />
                  <InfoRow
                    label="Hoàn tất lúc"
                    value={formatDateTime(report.completedAt)}
                  />
                  <InfoRow
                    label="Thời gian quét"
                    value={formatDurationMs(report.durationMs)}
                    mono
                  />
                  <InfoRow
                    label="Tổng số / Đã quét"
                    value={`${formatNumber(report.statistics.totalFiles)} / ${formatNumber(report.statistics.scannedFiles)}`}
                    mono
                  />
                  <InfoRow
                    label="Thành công / Lỗi / Bỏ qua"
                    value={`${formatNumber(report.statistics.successfulFiles)} / ${formatNumber(report.statistics.failedFiles)} / ${formatNumber(report.statistics.skippedFiles)}`}
                    mono
                  />
                  <InfoRow
                    label="Dòng tài liệu (Markdown / Docs)"
                    value={formatNumber(
                      report.statistics.totalDocumentationLines,
                    )}
                    mono
                  />
                </dl>
              </CardContent>
            </Card>

            <Card className="xl:col-span-5">
              <CardHeader className="py-2.5">
                <CardTitle>Tỷ lệ thành phần dòng</CardTitle>
              </CardHeader>
              <CardContent className="flex h-64 flex-col items-center justify-center p-3">
                {lineBreakdownData.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    Không có dữ liệu dòng.
                  </span>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height="80%">
                      <PieChart>
                        <Pie
                          data={lineBreakdownData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={44}
                          outerRadius={74}
                          paddingAngle={2}
                        >
                          {lineBreakdownData.map((d) => (
                            <Cell key={d.name} fill={d.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip
                          formatter={(val) =>
                            `${formatNumber(Number(val ?? 0))} dòng`
                          }
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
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

          {/* Đồ thị phân bố số dòng code theo ngôn ngữ — kéo giãn đầy đủ để hiển thị mọi tên ngôn ngữ */}
          <Card>
            <CardHeader className="flex-row items-center justify-between py-2.5">
              <CardTitle>
                Biểu đồ số dòng mã nguồn theo loại tệp ({chartLanguages.length}{" "}
                ngôn ngữ)
              </CardTitle>
              <span className="text-[11px] text-muted-foreground">
                Hiển thị đầy đủ tên ngôn ngữ &amp; tỷ lệ % (tổng 100%)
              </span>
            </CardHeader>
            <CardContent className="p-3">
              {chartLanguages.length === 0 ? (
                <div className="flex h-40 items-center justify-center text-xs text-muted-foreground">
                  Không phát hiện dòng mã nguồn nào.
                </div>
              ) : (
                <div className="max-h-[460px] w-full overflow-y-auto pr-1">
                  <div
                    style={{ width: "100%", height: `${barChartHeight}px` }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartLanguages}
                        layout="vertical"
                        margin={{ top: 8, right: 115, left: 10, bottom: 8 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis
                          type="category"
                          dataKey="language"
                          width={125}
                          interval={0}
                          tick={{ fontSize: 12 }}
                        />
                        <RechartsTooltip
                          formatter={(val, _name, item) => {
                            const pct =
                              (item?.payload as { percentage?: number })
                                ?.percentage ?? 0;
                            return [
                              `${formatNumber(Number(val ?? 0))} dòng (${pct.toFixed(1)}%)`,
                              "Mã nguồn",
                            ];
                          }}
                        />
                        <Bar
                          dataKey="codeLines"
                          name="Dòng mã nguồn"
                          barSize={22}
                          radius={[0, 4, 4, 0]}
                        >
                          {chartLanguages.map((_, i) => (
                            <Cell
                              key={i}
                              fill={CHART_COLORS[i % CHART_COLORS.length]}
                            />
                          ))}
                          <LabelList
                            dataKey="codeLabel"
                            position="right"
                            style={{
                              fontSize: 11,
                              fill: "var(--fg-muted)",
                              fontFamily: "var(--font-mono)",
                            }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Ngôn ngữ */}
        <TabsContent
          value="languages"
          className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1"
        >
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", "Tất cả phân loại"],
                ["sourceCode", "Mã nguồn"],
                ["configuration", "Cấu hình"],
                ["documentation", "Tài liệu"],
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
                  <th className="px-3 py-2.5 text-left font-medium">
                    Ngôn ngữ
                  </th>
                  <th className="px-3 py-2.5 text-left font-medium">
                    Phân loại
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">Số tệp</th>
                  <th className="px-3 py-2.5 text-right font-medium">Code</th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Chú thích
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Dòng trống
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Tổng dòng
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Tỷ lệ (%)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLanguages.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Không có ngôn ngữ nào khớp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filteredLanguages.map((lang) => {
                    const pct =
                      languagePercentageMap.get(
                        `${lang.language}-${lang.category}`,
                      ) ?? 0;
                    return (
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
                            {categoryLabel(lang.category)}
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
                        <td className="px-3 py-2 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full bg-primary"
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                            <span className="w-12 font-mono-code font-semibold tabular-nums text-primary">
                              {pct.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {filteredLanguages.length > 0 && (
                <tfoot className="border-t border-border bg-surface-elevated/60 font-semibold">
                  <tr>
                    <td className="px-3 py-2 text-foreground" colSpan={2}>
                      Tổng cộng ({filteredLanguages.length} ngôn ngữ)
                    </td>
                    <td className="px-3 py-2 text-right font-mono-code tabular-nums">
                      {formatNumber(
                        filteredLanguages.reduce((a, l) => a + l.files, 0),
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-code tabular-nums">
                      {formatNumber(
                        filteredLanguages.reduce((a, l) => a + l.codeLines, 0),
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-code tabular-nums text-muted-foreground">
                      {formatNumber(
                        filteredLanguages.reduce(
                          (a, l) => a + l.commentLines,
                          0,
                        ),
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-code tabular-nums text-muted-foreground">
                      {formatNumber(
                        filteredLanguages.reduce((a, l) => a + l.blankLines, 0),
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-code tabular-nums">
                      {formatNumber(
                        filteredLanguages.reduce((a, l) => a + l.totalLines, 0),
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-code tabular-nums text-primary">
                      {totalPctSum.toFixed(1)}%
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </Card>
        </TabsContent>

        {/* Tab Thư mục */}
        <TabsContent
          value="directories"
          className="flex-1 min-h-0 overflow-y-auto pr-1"
        >
          <Card className="overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-surface-elevated text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium">
                    Đường dẫn thư mục
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">Số tệp</th>
                  <th className="px-3 py-2.5 text-right font-medium">Code</th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Chú thích
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Dòng trống
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Tổng dòng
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
                      Chưa có thống kê theo thư mục.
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

        {/* Tab Tệp lớn nhất */}
        <TabsContent
          value="largest"
          className="flex-1 min-h-0 overflow-y-auto pr-1"
        >
          <Card className="overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-surface-elevated text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium">Tên tệp</th>
                  <th className="px-3 py-2.5 text-left font-medium">
                    Đường dẫn tương đối
                  </th>
                  <th className="px-3 py-2.5 text-left font-medium">
                    Ngôn ngữ
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Dòng Code
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Tổng dòng
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    Dung lượng
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {report.largestFiles.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Không tìm thấy tệp mã nguồn nào được nhận diện.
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

        {/* Tab Lỗi quét */}
        <TabsContent
          value="errors"
          className="flex-1 min-h-0 overflow-y-auto pr-1"
        >
          <Card className="overflow-hidden">
            {report.errors.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 p-10 text-center text-xs text-muted-foreground">
                <p className="font-medium text-foreground">
                  Không có lỗi nào trong quá trình quét
                </p>
                <p>
                  Tất cả tệp được chọn và có quyền truy cập đều đã được phân
                  tích thành công.
                </p>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-surface-elevated text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-medium">
                      Đường dẫn tương đối
                    </th>
                    <th className="px-3 py-2.5 text-left font-medium">
                      Loại lỗi
                    </th>
                    <th className="px-3 py-2.5 text-left font-medium">
                      Nguyên nhân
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
            <span>{node.path === "." ? ". (Thư mục gốc)" : node.name}</span>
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
