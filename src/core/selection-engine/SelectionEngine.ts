import type { FileTreeNode, SelectionRulesPayload } from "@/types/tree";

export type CheckState = "checked" | "unchecked" | "indeterminate";

export interface SelectionState {
  rootSelected: boolean;
  overrides: Record<string, boolean>;
  defaultExcludeDirectories: string[];
  defaultIncludeDirectories: string[];
}

export function createSelectionState(
  excludeDirs: string[],
  includeDirs: string[],
  initialRules?: SelectionRulesPayload,
): SelectionState {
  if (initialRules) {
    return {
      rootSelected: initialRules.rootSelected,
      overrides: { ...initialRules.overrides },
      defaultExcludeDirectories: [...initialRules.defaultExcludeDirectories],
      defaultIncludeDirectories: [...initialRules.defaultIncludeDirectories],
    };
  }
  return {
    rootSelected: true,
    overrides: {},
    defaultExcludeDirectories: [...excludeDirs],
    defaultIncludeDirectories: [...includeDirs],
  };
}

function isExcludedByDefault(
  segment: string,
  excludeDirs: string[],
  includeDirs: string[],
): boolean {
  const lower = segment.toLowerCase();
  if (includeDirs.some((d) => d.trim().toLowerCase() === lower)) {
    return false;
  }
  return excludeDirs.some((d) => d.trim().toLowerCase() === lower);
}

/**
 * Evaluates the effective inherited boolean state of a path BEFORE considering
 * whether loaded children introduce partial/indeterminate state.
 */
export function resolveEffectiveSelected(
  relativePath: string,
  state: SelectionState,
): boolean {
  const norm = relativePath.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (norm === "") {
    return state.overrides[""] ?? state.rootSelected;
  }

  let currentBool = state.overrides[""] ?? state.rootSelected;
  let overriddenAtOrAbove = Object.prototype.hasOwnProperty.call(
    state.overrides,
    "",
  );
  let accum = "";

  for (const segment of norm.split("/")) {
    accum = accum ? `${accum}/${segment}` : segment;
    if (Object.prototype.hasOwnProperty.call(state.overrides, accum)) {
      currentBool = state.overrides[accum];
      overriddenAtOrAbove = true;
    } else if (
      !overriddenAtOrAbove &&
      isExcludedByDefault(
        segment,
        state.defaultExcludeDirectories,
        state.defaultIncludeDirectories,
      )
    ) {
      currentBool = false;
    }
  }

  return currentBool;
}

function hasMixedDescendantOverrides(
  folderRelPath: string,
  baseSelected: boolean,
  overrides: Record<string, boolean>,
): boolean {
  const prefix = folderRelPath === "" ? "" : `${folderRelPath}/`;
  for (const [path, val] of Object.entries(overrides)) {
    if (path === folderRelPath) continue;
    if (prefix === "" || path.startsWith(prefix)) {
      if (val !== baseSelected) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Computes the tri-state checkbox value ('checked' | 'unchecked' | 'indeterminate')
 * for any node in the tree, supporting arbitrary nesting and lazy-loaded subtrees.
 */
export function getNodeCheckState(
  node: FileTreeNode,
  state: SelectionState,
): CheckState {
  if (node.kind === "file") {
    return resolveEffectiveSelected(node.relativePath, state)
      ? "checked"
      : "unchecked";
  }

  const selfBase = resolveEffectiveSelected(node.relativePath, state);

  if (!node.childrenLoaded || node.children.length === 0) {
    if (hasMixedDescendantOverrides(node.relativePath, selfBase, state.overrides)) {
      return "indeterminate";
    }
    return selfBase ? "checked" : "unchecked";
  }

  let sawChecked = false;
  let sawUnchecked = false;

  for (const child of node.children) {
    const childState = getNodeCheckState(child, state);
    if (childState === "indeterminate") {
      return "indeterminate";
    }
    if (childState === "checked") {
      sawChecked = true;
    } else {
      sawUnchecked = true;
    }
    if (sawChecked && sawUnchecked) {
      return "indeterminate";
    }
  }

  if (sawChecked) return "checked";
  if (sawUnchecked) return "unchecked";
  return selfBase ? "checked" : "unchecked";
}

function stripDescendantOverrides(
  overrides: Record<string, boolean>,
  folderRelPath: string,
): Record<string, boolean> {
  const prefix = folderRelPath === "" ? "" : `${folderRelPath}/`;
  const next: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(overrides)) {
    if (folderRelPath === "") {
      // Clear everything when toggling root
      continue;
    }
    if (k === folderRelPath || k.startsWith(prefix)) {
      continue;
    }
    next[k] = v;
  }
  return next;
}

/**
 * Toggles a file or folder node according to Scana's parent-child rules:
 * - Toggling a folder ON checks all descendants (clears descendant overrides).
 * - Toggling a folder OFF unchecks all descendants (clears descendant overrides).
 * - Toggling a file only updates that file's override, preserving sibling states
 *   and causing parent folders to reflect 'indeterminate' automatically.
 * - If an excluded folder was unchecked and user toggles a single child inside it ON,
 *   the parent folder remains unselected for other children and becomes 'indeterminate'.
 */
export function toggleNodeSelection(
  node: FileTreeNode,
  state: SelectionState,
  parentMap?: Map<string, FileTreeNode>,
): SelectionState {
  const currentCheck = getNodeCheckState(node, state);
  const targetSelected = currentCheck !== "checked";

  if (node.kind === "directory") {
    if (node.relativePath === "") {
      return {
        ...state,
        rootSelected: targetSelected,
        overrides: {},
      };
    }

    const cleaned = stripDescendantOverrides(state.overrides, node.relativePath);
    cleaned[node.relativePath] = targetSelected;
    // Materialize sibling overrides when an ancestor was implicitly checked/excluded?
    // Not needed because resolveEffectiveSelected walks ancestors and deepest override wins!
    // Wait: what if `node` is a folder inside a checked parent, and we uncheck `node`?
    // Siblings remain checked (inheriting parent), `node` has override `false`, and parent computes `indeterminate`.
    void parentMap;
    return {
      ...state,
      overrides: cleaned,
    };
  }

  // File node: only update this file's explicit override
  return {
    ...state,
    overrides: {
      ...state.overrides,
      [node.relativePath]: targetSelected,
    },
  };
}

export function selectAllNodes(state: SelectionState): SelectionState {
  return {
    ...state,
    rootSelected: true,
    overrides: { "": true },
  };
}

export function deselectAllNodes(state: SelectionState): SelectionState {
  return {
    ...state,
    rootSelected: false,
    overrides: { "": false },
  };
}

export function hasAnySelectedContent(
  root: FileTreeNode | null,
  state: SelectionState,
): boolean {
  if (!root) return false;
  return getNodeCheckState(root, state) !== "unchecked";
}

export function countSelectedStats(
  root: FileTreeNode | null,
  state: SelectionState,
): { selectedFiles: number; selectedFolders: number; hasLazySelectedFolders: boolean } {
  if (!root) {
    return { selectedFiles: 0, selectedFolders: 0, hasLazySelectedFolders: false };
  }
  let selectedFiles = 0;
  let selectedFolders = 0;
  let hasLazySelectedFolders = false;

  const visit = (node: FileTreeNode) => {
    const check = getNodeCheckState(node, state);
    if (check === "unchecked") return;

    if (node.kind === "file") {
      selectedFiles += 1;
      return;
    }

    if (node.relativePath !== "") {
      selectedFolders += 1;
    }
    if (!node.childrenLoaded && node.hasChildren) {
      hasLazySelectedFolders = true;
      return;
    }
    for (const child of node.children) {
      visit(child);
    }
  };

  visit(root);
  return { selectedFiles, selectedFolders, hasLazySelectedFolders };
}

export function toSelectionRulesPayload(
  state: SelectionState,
): SelectionRulesPayload {
  return {
    rootSelected: state.rootSelected,
    overrides: { ...state.overrides },
    defaultExcludeDirectories: [...state.defaultExcludeDirectories],
    defaultIncludeDirectories: [...state.defaultIncludeDirectories],
  };
}
