/**
 * Frontend guard mirroring Rust's drive C: restriction.
 * Note: Rust Core performs canonical/symlink resolution as the authoritative check.
 */
export function isRestrictedCDrivePath(rawPath: string): boolean {
  const trimmed = rawPath.trim();
  if (!trimmed) return false;
  const stripped = trimmed
    .replace(/^\\\\\?\\/, "")
    .replace(/^\\\?\?\\/, "")
    .replace(/^\/\/\?\//, "");
  return /^[cC]:/.test(stripped);
}
