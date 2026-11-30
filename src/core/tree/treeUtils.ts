import type { FileScanStatus } from "@/types/scan";
import type { FileTreeNode } from "@/types/tree";

export interface FlatTreeRow {
  node: FileTreeNode;
  depth: number;
  parentPath: string | null;
  isExpanded: boolean;
}

export type FileRuntimeState = "pending" | "scanning" | FileScanStatus;

export type FolderRuntimeState =
  | "idle"
  | "in-progress"
  | "completed"
  | "completed-with-errors";

export function buildNodeIndex(
  root: FileTreeNode | null,
): {
  byPath: Map<string, FileTreeNode>;
  parentByPath: Map<string, FileTreeNode>;
} {
  const byPath = new Map<string, FileTreeNode>();
  const parentByPath = new Map<string, FileTreeNode>();
  if (!root) return { byPath, parentByPath };

  const walk = (node: FileTreeNode, parent: FileTreeNode | null) => {
    byPath.set(node.relativePath, node);
    if (parent) {
      parentByPath.set(node.relativePath, parent);
    }
    for (const child of node.children) {
      walk(child, node);
    }
  };
  walk(root, null);
  return { byPath, parentByPath };
}

export function insertDirectoryChildren(
  root: FileTreeNode,
  targetRelativePath: string,
  children: FileTreeNode[],
): FileTreeNode {
  if (root.relativePath === targetRelativePath) {
    return {
      ...root,
      children,
      childrenLoaded: true,
      hasChildren: children.length > 0,
    };
  }
  const prefix =
    root.relativePath === "" ? "" : `${root.relativePath}/`;
  if (prefix !== "" && !targetRelativePath.startsWith(prefix)) {
    return root;
  }
  return {
    ...root,
    children: root.children.map((child) =>
      insertDirectoryChildren(child, targetRelativePath, children),
    ),
  };
}

export function flattenTree(
  root: FileTreeNode | null,
  expandedPaths: Set<string>,
  searchQuery: string,
): FlatTreeRow[] {
  if (!root) return [];

  const query = searchQuery.trim().toLowerCase();
  if (query.length > 0) {
    const matchedPaths = new Set<string>();
    const collectMatches = (node: FileTreeNode): boolean => {
      const selfMatches =
        node.name.toLowerCase().includes(query) ||
        node.relativePath.toLowerCase().includes(query);
      let childMatches = false;
      for (const child of node.children) {
        if (collectMatches(child)) {
          childMatches = true;
        }
      }
      if (selfMatches || childMatches) {
        matchedPaths.add(node.relativePath);
        return true;
      }
      return false;
    };
    collectMatches(root);

    const rows: FlatTreeRow[] = [];
    const pushFiltered = (
      node: FileTreeNode,
      depth: number,
      parentPath: string | null,
    ) => {
      if (!matchedPaths.has(node.relativePath)) return;
      const isExpanded =
        node.relativePath === "" ||
        expandedPaths.has(node.relativePath) ||
        node.children.some((c) => matchedPaths.has(c.relativePath));
      if (node.relativePath !== "") {
        rows.push({ node, depth, parentPath, isExpanded });
      }
      if (node.kind === "directory" && isExpanded) {
        for (const child of node.children) {
          pushFiltered(
            child,
            node.relativePath === "" ? 0 : depth + 1,
            node.relativePath,
          );
        }
      }
    };
    pushFiltered(root, 0, null);
    return rows;
  }

  const rows: FlatTreeRow[] = [];
  const push = (
    node: FileTreeNode,
    depth: number,
    parentPath: string | null,
  ) => {
    const isExpanded =
      node.relativePath === "" || expandedPaths.has(node.relativePath);
    if (node.relativePath !== "") {
      rows.push({ node, depth, parentPath, isExpanded });
    }
    if (node.kind === "directory" && isExpanded) {
      const childDepth = node.relativePath === "" ? 0 : depth + 1;
      for (const child of node.children) {
        push(child, childDepth, node.relativePath);
      }
    }
  };
  push(root, 0, null);
  return rows;
}

/**
 * Derives live folder status solely from scan progress maps (never alters selection checkboxes).
 */
export function deriveFolderRuntimeStatuses(
  root: FileTreeNode | null,
  fileStatusMap: Record<string, FileRuntimeState>,
  scanningFilePath: string | null,
  isScanFinished: boolean,
): Record<string, FolderRuntimeState> {
  const result: Record<string, FolderRuntimeState> = {};
  if (!root) return result;

  const hasEntries = Object.keys(fileStatusMap).length > 0 || scanningFilePath !== null;
  if (!hasEntries) return result;

  // Group observed statuses by all ancestor directories
  const statsByFolder: Record<
    string,
    { completed: number; failed: number; skipped: number; scanning: number }
  > = {};

  const touchAncestors = (
    relPath: string,
    kind: "completed" | "failed" | "skipped" | "scanning",
  ) => {
    const parts = relPath.split("/");
    parts.pop(); // remove filename
    let accum = "";
    for (const part of parts) {
      accum = accum ? `${accum}/${part}` : part;
      if (!statsByFolder[accum]) {
        statsByFolder[accum] = {
          completed: 0,
          failed: 0,
          skipped: 0,
          scanning: 0,
        };
      }
      statsByFolder[accum][kind] += 1;
    }
  };

  for (const [relPath, status] of Object.entries(fileStatusMap)) {
    if (status === "completed") touchAncestors(relPath, "completed");
    else if (status === "failed") touchAncestors(relPath, "failed");
    else if (status === "skipped") touchAncestors(relPath, "skipped");
    else if (status === "scanning") touchAncestors(relPath, "scanning");
  }

  if (scanningFilePath) {
    touchAncestors(scanningFilePath, "scanning");
  }

  for (const [folder, counts] of Object.entries(statsByFolder)) {
    if (!isScanFinished && counts.scanning > 0) {
      result[folder] = "in-progress";
    } else if (counts.failed > 0) {
      result[folder] = "completed-with-errors";
    } else if (isScanFinished) {
      result[folder] = "completed";
    } else if (counts.completed + counts.skipped > 0) {
      result[folder] = "in-progress";
    }
  }

  return result;
}
