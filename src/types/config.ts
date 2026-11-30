export type ThemeMode = "dark" | "light" | "system";

export interface ScanOptions {
  followSymlinks: boolean;
  maxFileSizeMb: number;
  parallelScanning: boolean;
  ignoreHiddenFiles: boolean;
  ignoreBinaryFiles: boolean;
}

export interface AppearanceConfig {
  theme: ThemeMode;
}

export interface AppConfig {
  version: number;
  includeDirectories: string[];
  excludeDirectories: string[];
  includeExtensions: string[];
  excludeExtensions: string[];
  scanOptions: ScanOptions;
  appearance: AppearanceConfig;
}
