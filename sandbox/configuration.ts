import { isAbsolute, relative, resolve } from "node:path";
import type { SandboxConfiguration } from "./contracts";

const DEFAULT_SANDBOX_BASE_DIRECTORY = ".sandbox";
const DEFAULT_AUTHOR_NAME = "Workflow Learner";
const DEFAULT_AUTHOR_EMAIL = "learner@example.com";
const DEFAULT_BRANCH_NAME = "main";
const SAFE_FOLDER_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;

function readNonEmptySetting(
  environmentSource: Record<string, string | undefined>,
  variableName: string,
  fallbackValue: string,
): string {
  const rawValue = environmentSource[variableName]?.trim();

  return rawValue && rawValue.length > 0 ? rawValue : fallbackValue;
}

/**
 * Loads sandbox runtime configuration from environment variables with schema-aligned defaults.
 */
export function loadSandboxConfiguration(
  environmentSource: Record<string, string | undefined> = process.env,
): SandboxConfiguration {
  return {
    sandboxBaseDirectory: readNonEmptySetting(
      environmentSource,
      "SANDBOX_BASE_DIR",
      DEFAULT_SANDBOX_BASE_DIRECTORY,
    ),
    authorName: readNonEmptySetting(environmentSource, "GIT_AUTHOR_NAME", DEFAULT_AUTHOR_NAME),
    authorEmail: readNonEmptySetting(environmentSource, "GIT_AUTHOR_EMAIL", DEFAULT_AUTHOR_EMAIL),
    defaultBranch: readNonEmptySetting(environmentSource, "DEFAULT_BRANCH", DEFAULT_BRANCH_NAME),
  };
}

/**
 * Resolves a disposable workspace path and rejects any traversal outside the sandbox base directory.
 */
export function resolveConfinedWorkspacePath(
  baseDirectory: string,
  scenarioFolderName: string,
): string {
  const trimmedFolderName = scenarioFolderName.trim();

  if (!SAFE_FOLDER_NAME_PATTERN.test(trimmedFolderName) || trimmedFolderName.includes("..")) {
    throw new Error(`Unsafe sandbox folder name rejected: "${scenarioFolderName}"`);
  }

  const resolvedBaseDirectory = resolve(baseDirectory);
  const candidateWorkspacePath = resolve(resolvedBaseDirectory, trimmedFolderName);
  const relativeWorkspacePath = relative(resolvedBaseDirectory, candidateWorkspacePath);

  if (
    relativeWorkspacePath.length === 0 ||
    relativeWorkspacePath.startsWith("..") ||
    isAbsolute(relativeWorkspacePath)
  ) {
    throw new Error(
      `Resolved workspace path escapes sandbox base directory: "${scenarioFolderName}"`,
    );
  }

  return candidateWorkspacePath;
}
