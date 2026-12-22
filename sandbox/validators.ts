import type { ValidationResult } from "./contracts";

const ALLOWED_COMMIT_TYPES = "feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert";

const CONVENTIONAL_COMMIT_PATTERN = new RegExp(
  `^(${ALLOWED_COMMIT_TYPES})(\\([a-z0-9-]+\\))?(!)?: (.+)$`,
);

const SIMPLIFIED_GIT_FLOW_BRANCH_PATTERN =
  /^(feature|fix|hotfix|docs|chore|release)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Validates a commit subject line against Conventional Commits v1.0.0 formatting rules.
 */
export function validateConventionalCommitMessage(commitMessage: string): ValidationResult {
  const trimmedMessage = commitMessage.trim();

  if (trimmedMessage.length === 0) {
    return {
      isValid: false,
      reason: "Commit message must not be empty.",
    };
  }

  const subjectLine = trimmedMessage.split("\n")[0] ?? "";
  const matchResult = CONVENTIONAL_COMMIT_PATTERN.exec(subjectLine);

  if (!matchResult) {
    return {
      isValid: false,
      reason:
        "Commit subject must match <type>[optional (scope)][optional !]: <description> using an allowed Conventional Commit type.",
    };
  }

  const descriptionText = matchResult[4] ?? "";

  if (!/^[a-z]/.test(descriptionText)) {
    return {
      isValid: false,
      reason: "Commit description must begin with a lowercase imperative verb.",
    };
  }

  if (descriptionText.endsWith(".")) {
    return {
      isValid: false,
      reason: "Commit description must not end with a trailing period.",
    };
  }

  return {
    isValid: true,
    reason: "Valid Conventional Commit v1.0.0 message.",
  };
}

/**
 * Validates a Git branch name against the Simplified Git-Flow naming convention.
 */
export function validateBranchName(branchName: string): ValidationResult {
  const trimmedBranchName = branchName.trim();

  if (trimmedBranchName === "main") {
    return {
      isValid: true,
      reason: "Valid primary release branch name.",
    };
  }

  if (SIMPLIFIED_GIT_FLOW_BRANCH_PATTERN.test(trimmedBranchName)) {
    return {
      isValid: true,
      reason: "Valid Simplified Git-Flow short-lived branch name.",
    };
  }

  return {
    isValid: false,
    reason:
      'Branch name must be "main" or match (feature|fix|hotfix|docs|chore|release)/<kebab-case>.',
  };
}
