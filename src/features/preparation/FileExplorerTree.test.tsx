import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FileExplorerTree } from "@/features/preparation/FileExplorerTree";
import { createSelectionState } from "@/core/selection-engine/SelectionEngine";
import { useScanStore } from "@/stores/useScanStore";
import type { FileTreeNode } from "@/types/tree";

function createTreeFixture(): FileTreeNode {
  return {
    id: "__root__",
    name: "sample-app",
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
            id: "src/index.ts",
            name: "index.ts",
            relativePath: "src/index.ts",
            kind: "file",
            sizeBytes: 240,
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
        id: "README.md",
        name: "README.md",
        relativePath: "README.md",
        kind: "file",
        sizeBytes: 120,
        extension: "md",
        isHidden: false,
        isSymlink: false,
        defaultSelected: true,
        hasChildren: false,
        childrenLoaded: true,
        accessError: null,
        children: [],
      },
    ],
  };
}

describe("FileExplorerTree", () => {
  beforeAll(() => {
    // Provide viewport geometry so @tanstack/react-virtual renders rows in jsdom
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      value: 480,
    });
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
      configurable: true,
      value: 480,
    });
    Element.prototype.getBoundingClientRect = () =>
      ({
        width: 400,
        height: 480,
        top: 0,
        left: 0,
        bottom: 480,
        right: 400,
        x: 0,
        y: 0,
        toJSON: () => {},
      }) as DOMRect;
  });

  beforeEach(() => {
    useScanStore.setState({
      projectRoot: "D:\\Projects\\sample-app",
      projectName: "sample-app",
      treeRoot: createTreeFixture(),
      selection: createSelectionState(["node_modules"], ["src"]),
      expandedPaths: new Set<string>(["src"]),
      loadingDirs: new Set<string>(),
      searchQuery: "",
      session: null,
    });
  });

  it("supports keyboard navigation, expand/collapse, space/enter toggle, ctrl+a, and ctrl+enter", () => {
    const onStartScan = vi.fn();
    render(<FileExplorerTree onRequestStartScan={onStartScan} />);

    const tree = screen.getByRole("tree");
    expect(screen.getByText("src")).toBeInTheDocument();
    expect(screen.getByText("index.ts")).toBeInTheDocument();
    expect(screen.getByText("README.md")).toBeInTheDocument();

    // Collapse 'src' via ArrowLeft
    fireEvent.keyDown(tree, { key: "ArrowLeft" });
    expect(screen.queryByText("index.ts")).not.toBeInTheDocument();

    // Expand 'src' via ArrowRight
    fireEvent.keyDown(tree, { key: "ArrowRight" });
    expect(screen.getByText("index.ts")).toBeInTheDocument();

    // Navigate down to index.ts and toggle checkbox with Space
    fireEvent.keyDown(tree, { key: "ArrowDown" });
    fireEvent.keyDown(tree, { key: " " });
    const indexCheckbox = screen.getByRole("checkbox", {
      name: "Select index.ts",
    });
    expect(indexCheckbox).toHaveAttribute("aria-checked", "false");

    // Toggle back with Enter
    fireEvent.keyDown(tree, { key: "Enter" });
    expect(indexCheckbox).toHaveAttribute("aria-checked", "true");

    // Ctrl+Shift+A deselects all; Ctrl+A selects all
    fireEvent.keyDown(tree, { key: "a", ctrlKey: true, shiftKey: true });
    expect(
      screen.getByRole("checkbox", { name: "Select README.md" }),
    ).toHaveAttribute("aria-checked", "false");

    fireEvent.keyDown(tree, { key: "a", ctrlKey: true });
    expect(
      screen.getByRole("checkbox", { name: "Select README.md" }),
    ).toHaveAttribute("aria-checked", "true");

    // Home / End navigation
    fireEvent.keyDown(tree, { key: "End" });
    fireEvent.keyDown(tree, { key: "Home" });

    // Ctrl+Enter triggers scan callback
    fireEvent.keyDown(tree, { key: "Enter", ctrlKey: true });
    expect(onStartScan).toHaveBeenCalledTimes(1);
  });

  it("does not trigger tree shortcuts while typing in the search filter input", () => {
    render(<FileExplorerTree />);
    const input = screen.getByLabelText("Filter files or folders");
    fireEvent.keyDown(input, { key: "a", ctrlKey: true, shiftKey: true });
    fireEvent.change(input, { target: { value: "README" } });
    expect(screen.getByText("README.md")).toBeInTheDocument();
    expect(screen.queryByText("index.ts")).not.toBeInTheDocument();
  });
});
