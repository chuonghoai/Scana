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
      setSavedBanner("Settings saved to local JSON configuration.");
    }
  };

  const handleReset = async () => {
    setSavedBanner(null);
    const ok = await resetSettings();
    if (ok) {
      syncSelectionRulesFromConfig();
      setSavedBanner("Settings restored to defaults.");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-6 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Settings</h1>
          <p className="text-xs text-muted-foreground">
            Stored locally as versioned JSON (schema v{draft.version}) in your
            Scana app config directory — never inside scanned repositories.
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
            Reset Defaults
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void handleSave()}
            disabled={saving}
          >
            <Save className="h-3.5 w-3.5" />
            Save Settings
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
        {/* A. Default Include Rules */}
        <TagListCard
          title="A. Default Include Rules"
          description="Priority folders selected by default (can override default exclude entries; does not restrict scanning to only these folders)."
          items={draft.includeDirectories}
          placeholder="Add folder name (e.g. packages)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, includeDirectories: items }))
          }
        />

        {/* B. Default Exclude Rules */}
        <TagListCard
          title="B. Default Exclude Rules"
          description="Folders unchecked by default during project preparation. You can still check any of them manually in the tree."
          items={draft.excludeDirectories}
          placeholder="Add folder name (e.g. .turbo)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, excludeDirectories: items }))
          }
        />

        {/* C. Extension Rules */}
        <TagListCard
          title="C1. Include Extensions (Optional Allowlist)"
          description="Leave empty to allow all supported languages. When non-empty, only files with these extensions are analyzed."
          items={draft.includeExtensions}
          placeholder="Add extension (e.g. ts, rs)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, includeExtensions: items }))
          }
        />

        <TagListCard
          title="C2. Exclude Extensions"
          description="File extensions that should always be skipped during scanning."
          items={draft.excludeExtensions}
          placeholder="Add extension (e.g. lock, min.js)"
          onChange={(items) =>
            setDraft((d) => ({ ...d, excludeExtensions: items }))
          }
        />

        {/* D. Scan Options */}
        <Card>
          <CardHeader>
            <CardTitle>D. Scan Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <OptionSwitchRow
              label="Parallel Scanning"
              description="Use multi-threaded Rayon workers to analyze selected files concurrently."
              checked={draft.scanOptions.parallelScanning}
              onCheckedChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  scanOptions: { ...d.scanOptions, parallelScanning: v },
                }))
              }
            />
            <OptionSwitchRow
              label="Ignore Binary Files"
              description="Skip executables, media, archives, PDFs, Office docs, and files containing binary NUL bytes."
              checked={draft.scanOptions.ignoreBinaryFiles}
              onCheckedChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  scanOptions: { ...d.scanOptions, ignoreBinaryFiles: v },
                }))
              }
            />
            <OptionSwitchRow
              label="Ignore Hidden Files"
              description="Omit dotfiles and Windows hidden entries from tree enumeration and scanning."
              checked={draft.scanOptions.ignoreHiddenFiles}
              onCheckedChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  scanOptions: { ...d.scanOptions, ignoreHiddenFiles: v },
                }))
              }
            />
            <OptionSwitchRow
              label="Follow Symbolic Links"
              description="Traverse symlinked folders with cycle detection and drive C: guard. Disabled by default for safety."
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
                  Maximum File Size (MB)
                </p>
                <p className="text-muted-foreground">
                  Files larger than this threshold are safely skipped.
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

        {/* E. Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>E. Appearance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Application Theme</p>
                <p className="text-muted-foreground">
                  Dark Mode is enabled by default for high-contrast code metrics.
                </p>
              </div>
              <div className="w-40">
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
                  <SelectTrigger aria-label="Theme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dark">Dark Mode</SelectItem>
                    <SelectItem value="light">Light Mode</SelectItem>
                    <SelectItem value="system">System Theme</SelectItem>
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
            Add
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {items.length === 0 ? (
            <span className="text-xs text-muted-foreground">None configured</span>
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
                  aria-label={`Remove ${item}`}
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
          {warning && (
            <ShieldAlert className="h-3.5 w-3.5 text-warning" />
          )}
        </div>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
