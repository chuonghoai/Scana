export type NodeKind = "file" | "directory";

export interface FileTreeNode {
  id: string;
  name: string;
  relativePath: string;
  kind: NodeKind;
  sizeBytes: number;
  extension: string | null;
  isHidden: boolean;
  isSymlink: boolean;
  defaultSelected: boolean;
  hasChildren: boolean;
  childrenLoaded: boolean;
  children: FileTreeNode[];
  accessError: string | null;
}

export interface ProjectValidationResult {
  valid: boolean;
  normalizedPath: string;
  canonicalPath: string;
  projectName: string;
  errorMessage: string | null;
}

export interface ProjectTreePayload {
  validation: ProjectValidationResult;
  root: FileTreeNode;
  initialNodeCount: number;
}

export interface SelectionRulesPayload {
  rootSelected: boolean;
  overrides: Record<string, boolean>;
  defaultExcludeDirectories: string[];
  defaultIncludeDirectories: string[];
}
