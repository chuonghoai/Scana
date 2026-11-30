import type {
  FileScanStatus,
  LanguageCategory,
  ScanStatus,
} from "@/types/scan";

export function scanStatusLabel(status: ScanStatus): string {
  switch (status) {
    case "running":
      return "Đang quét";
    case "paused":
      return "Tạm dừng";
    case "completed":
      return "Hoàn tất";
    case "cancelled":
      return "Đã hủy";
    case "failed":
      return "Thất bại";
  }
}

export function fileScanStatusLabel(status: FileScanStatus): string {
  switch (status) {
    case "completed":
      return "Hoàn tất";
    case "failed":
      return "Thất bại";
    case "skipped":
      return "Bỏ qua";
  }
}

export function categoryLabel(category: LanguageCategory): string {
  switch (category) {
    case "sourceCode":
      return "Mã nguồn";
    case "configuration":
      return "Cấu hình";
    case "documentation":
      return "Tài liệu";
    case "unsupported":
      return "Không hỗ trợ";
  }
}
