import * as React from "react";
import { Plus, RotateCcw, Save, ShieldAlert, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useScanStore } from "@/stores/useScanStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import type { AppConfig, ThemeMode } from "@/types/config";

export const SettingsView: React.FC = () => {
  const config = useSettingsStore((s) => s.config);
  const saving = useSettingsStore((s) => s.saving);
  const error = useSettingsStore((s) => s.error);
  const saveSettings = useSettingsStore((s) => s.saveSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);
  const syncSelectionRulesFromConfig = useScanStore(
    (s) => s.syncSelectionRulesFromConfig,
  );

  const [draft, setDraft] = React.useState<AppConfig>(config);
  const [savedBanner, setSavedBanner] = React.useState<string | null>(null);

  React.useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleSave = async () => {
    setSavedBanner(null);
    const ok = await saveSettings(draft);
    if (ok) {
      syncSelectionRulesFromConfig();
      setSavedBanner("Đã lưu cấu hình JSON cục bộ thành công.");
    }
  };

  const handleReset = async () => {
    setSavedBanner(null);
    const ok = await resetSettings();
    if (ok) {
      syncSelectionRulesFromConfig();
      setSavedBanner("Đã khôi phục cấu hình về mặc định.");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-6 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Cài đặt</h1>
          <p className="text-xs text-muted-foreground">
            Lưu dưới dạng tệp JSON có quản lý phiên bản (schema v{draft.version}
            ) trong thư mục cấu hình Scana — không lưu vào dự án được phân tích.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleReset()}
            disabled={saving}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Khôi phục mặc định
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void handleSave()}
            disabled={saving}
          >
            <Save className="h-3.5 w-3.5" />
            Lưu cài đặt
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
        >
          {error}
        </div>
      )}

      {savedBanner && (
        <div className="rounded-lg border border-success/40 bg-success/10 px-4 py-2.5 text-xs text-success">
          {savedBanner}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* A. Quy tắc Include mặc định */}
        <TagListCard
          title="A. Quy tắc Bao gồm Mặc định (Include)"
          description="Danh sách thư mục ưu tiên được chọn mặc định (có thể ghi đè danh sách loại trừ; không giới hạn hệ thống chỉ quét các thư mục này)."
          items={draft.includeDirectories}
          placeholder="Thêm tên thư mục (vd: packages)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, includeDirectories: items }))
          }
        />

        {/* B. Quy tắc Exclude mặc định */}
        <TagListCard
          title="B. Quy tắc Loại trừ Mặc định (Exclude)"
          description="Các thư mục mặc định bỏ tích khi chuẩn bị quét. Bạn vẫn có thể tích chọn thủ công trên cây thư mục."
          items={draft.excludeDirectories}
          placeholder="Thêm tên thư mục (vd: .turbo)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, excludeDirectories: items }))
          }
        />

        {/* C. Quy tắc phần mở rộng */}
        <TagListCard
          title="C1. Phần mở rộng Cho phép (Tùy chọn)"
          description="Để trống để hỗ trợ tất cả ngôn ngữ. Nếu nhập, chỉ phân tích các tệp có phần mở rộng trong danh sách này."
          items={draft.includeExtensions}
          placeholder="Thêm phần mở rộng (vd: ts, rs)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, includeExtensions: items }))
          }
        />

        <TagListCard
          title="C2. Phần mở rộng Loại trừ"
          description="Các phần mở rộng tệp sẽ luôn được bỏ qua trong quá trình quét."
          items={draft.excludeExtensions}
          placeholder="Thêm phần mở rộng (vd: lock, min.js)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, excludeExtensions: items }))
          }
        />

        {/* D. Tùy chọn quét */}
        <Card>
          <CardHeader>
            <CardTitle>D. Tùy chọn Quét</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <OptionSwitchRow
              label="Quét song song (Parallel Scanning)"
              description="Sử dụng đa luồng Rayon để phân tích nhiều tệp đồng thời, tăng tốc với dự án lớn."
              checked={draft.scanOptions.parallelScanning}
              onCheckedChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  scanOptions: { ...d.scanOptions, parallelScanning: v },
                }))
              }
            />
            <OptionSwitchRow
              label="Bỏ qua tệp nhị phân (Ignore Binary Files)"
              description="Tự động bỏ qua tệp thực thi, hình ảnh, video, tài liệu Office/PDF và tệp chứa byte NUL."
              checked={draft.scanOptions.ignoreBinaryFiles}
              onCheckedChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  scanOptions: { ...d.scanOptions, ignoreBinaryFiles: v },
                }))
              }
            />
            <OptionSwitchRow
              label="Bỏ qua tệp/thư mục ẩn"
              description="Ẩn và bỏ qua các tệp/thư mục có tiền tố dấu chấm hoặc thuộc tính ẩn của Windows."
              checked={draft.scanOptions.ignoreHiddenFiles}
              onCheckedChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  scanOptions: { ...d.scanOptions, ignoreHiddenFiles: v },
                }))
              }
            />
            <OptionSwitchRow
              label="Theo liên kết tượng trưng (Follow Symlinks)"
              description="Duyệt thư mục qua symlink kèm kiểm tra chống vòng lặp và chặn ổ C:. Mặc định tắt để đảm bảo an toàn."
              checked={draft.scanOptions.followSymlinks}
              warning={draft.scanOptions.followSymlinks}
              onCheckedChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  scanOptions: { ...d.scanOptions, followSymlinks: v },
                }))
              }
            />

            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <p className="font-medium text-foreground">
                  Dung lượng tệp tối đa (MB)
                </p>
                <p className="text-muted-foreground">
                  Các tệp lớn hơn ngưỡng này sẽ được bỏ qua an toàn.
                </p>
              </div>
              <Input
                type="number"
                min={1}
                max={500}
                value={draft.scanOptions.maxFileSizeMb}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    scanOptions: {
                      ...d.scanOptions,
                      maxFileSizeMb: Math.max(
                        1,
                        Math.min(500, Number(e.target.value) || 1),
                      ),
                    },
                  }))
                }
                className="w-24 text-right font-mono-code tabular-nums"
              />
            </div>
          </CardContent>
        </Card>

        {/* E. Giao diện */}
        <Card>
          <CardHeader>
            <CardTitle>E. Giao diện (Appearance)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Chế độ hiển thị</p>
                <p className="text-muted-foreground">
                  Chế độ Tối là mặc định; chế độ Sáng được tinh chỉnh dịu mắt để
                  đọc báo cáo lâu dài.
                </p>
              </div>
              <div className="w-44">
                <Select
                  value={draft.appearance.theme}
                  onValueChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      appearance: {
                        ...d.appearance,
                        theme: val as ThemeMode,
                      },
                    }))
                  }
                >
                  <SelectTrigger aria-label="Chủ đề giao diện">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dark">Chế độ Tối (Dark)</SelectItem>
                    <SelectItem value="light">Chế độ Sáng (Light)</SelectItem>
                    <SelectItem value="system">Theo hệ thống</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

function TagListCard({
  title,
  description,
  items,
  placeholder,
  onChange,
}: {
  title: string;
  description: string;
  items: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  const [inputValue, setInputValue] = React.useState("");

  const addItem = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (!items.some((x) => x.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...items, trimmed]);
    }
    setInputValue("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addItem();
              }
            }}
            placeholder={placeholder}
            className="h-8 text-xs"
          />
          <Button type="button" size="sm" variant="secondary" onClick={addItem}>
            <Plus className="h-3.5 w-3.5" />
            Thêm
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {items.length === 0 ? (
            <span className="text-xs text-muted-foreground">
              Chưa cấu hình mục nào
            </span>
          ) : (
            items.map((item) => (
              <Badge
                key={item}
                variant="default"
                className="gap-1 pr-1 font-mono-code"
              >
                <span>{item}</span>
                <button
                  type="button"
                  aria-label={`Xóa ${item}`}
                  onClick={() => onChange(items.filter((x) => x !== item))}
                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function OptionSwitchRow({
  label,
  description,
  checked,
  warning,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  warning?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <span>{label}</span>
          {warning && <ShieldAlert className="h-3.5 w-3.5 text-warning" />}
        </div>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
