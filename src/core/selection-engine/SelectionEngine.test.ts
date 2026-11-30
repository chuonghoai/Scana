import { describe, expect, it } from "vitest";
import {
  createSelectionState,
  deselectAllNodes,
  getNodeCheckState,
  selectAllNodes,
  toggleNodeSelection,
} from "@/core/selection-engine/SelectionEngine";
import type { FileTreeNode } from "@/types/tree";

function makeDemoTree(): FileTreeNode {
  return {
    id: "__root__",
    name: "demo",
    relativePath: "",
    kind: "directory",
    sizeBytes: 0,
    extension: null,
    isHidden: false,
    isSymlink: false,
    defaultSelected: true,
    hasChildren: true,
    childrenLoaded: true,
    accessError: null,
    children: [
      {
        id: "src",
        name: "src",
        relativePath: "src",
        kind: "directory",
        sizeBytes: 0,
        extension: null,
        isHidden: false,
        isSymlink: false,
        defaultSelected: true,
        hasChildren: true,
        childrenLoaded: true,
        accessError: null,
        children: [
          {
            id: "src/a.ts",
            name: "a.ts",
            relativePath: "src/a.ts",
            kind: "file",
            sizeBytes: 100,
            extension: "ts",
            isHidden: false,
            isSymlink: false,
            defaultSelected: true,
            hasChildren: false,
            childrenLoaded: true,
            accessError: null,
            children: [],
          },
          {
            id: "src/b.ts",
            name: "b.ts",
            relativePath: "src/b.ts",
            kind: "file",
            sizeBytes: 100,
            extension: "ts",
            isHidden: false,
            isSymlink: false,
            defaultSelected: true,
            hasChildren: false,
            childrenLoaded: true,
            accessError: null,
            children: [],
          },
        ],
      },
      {
        id: "node_modules",
        name: "node_modules",
        relativePath: "node_modules",
        kind: "directory",
        sizeBytes: 0,
        extension: null,
        isHidden: false,
        isSymlink: false,
        defaultSelected: false,
        hasChildren: true,
        childrenLoaded: true,
        accessError: null,
        children: [
          {
            id: "node_modules/pkg.js",
            name: "pkg.js",
            relativePath: "node_modules/pkg.js",
            kind: "file",
            sizeBytes: 50,
            extension: "js",
            isHidden: false,
            isSymlink: false,
            defaultSelected: false,
            hasChildren: false,
            childrenLoaded: true,
            accessError: null,
            children: [],
          },
        ],
      },
    ],
  };
}

describe("SelectionEngine", () => {
  it("applies default include/exclude rules and propagates indeterminate state", () => {
    const root = makeDemoTree();
    const src = root.children[0];
    const fileA = src.children[0];
    const fileB = src.children[1];
    const nodeModules = root.children[1];

    let state = createSelectionState(["node_modules"], ["src"]);

    expect(getNodeCheckState(src, state)).toBe("checked");
    expect(getNodeCheckState(fileA, state)).toBe("checked");
    expect(getNodeCheckState(nodeModules, state)).toBe("unchecked");
    expect(getNodeCheckState(root, state)).toBe("indeterminate");

    // Unchecking one child keeps sibling checked and turns parent indeterminate
    state = toggleNodeSelection(fileA, state);
    expect(getNodeCheckState(fileA, state)).toBe("unchecked");
    expect(getNodeCheckState(fileB, state)).toBe("checked");
    expect(getNodeCheckState(src, state)).toBe("indeterminate");

    // Re-checking parent restores all children
    state = toggleNodeSelection(src, state);
    expect(getNodeCheckState(src, state)).toBe("checked");
    expect(getNodeCheckState(fileA, state)).toBe("checked");
    expect(getNodeCheckState(fileB, state)).toBe("checked");

    // Unchecking parent unchecks all children
    state = toggleNodeSelection(src, state);
    expect(getNodeCheckState(src, state)).toBe("unchecked");
    expect(getNodeCheckState(fileA, state)).toBe("unchecked");
    expect(getNodeCheckState(fileB, state)).toBe("unchecked");
  });

  it("allows opting into excluded folders and supports selectAll / deselectAll", () => {
    const root = makeDemoTree();
    const nodeModules = root.children[1];
    const pkgJs = nodeModules.children[0];

    let state = createSelectionState(["node_modules"], ["src"]);
    expect(getNodeCheckState(nodeModules, state)).toBe("unchecked");

    // User explicitly opts into node_modules/pkg.js
    state = toggleNodeSelection(pkgJs, state);
    expect(getNodeCheckState(pkgJs, state)).toBe("checked");
    expect(getNodeCheckState(nodeModules, state)).toBe("checked");

    state = selectAllNodes(state);
    expect(getNodeCheckState(root, state)).toBe("checked");

    state = deselectAllNodes(state);
    expect(getNodeCheckState(root, state)).toBe("unchecked");
    expect(getNodeCheckState(pkgJs, state)).toBe("unchecked");
  });
});
