import { describe, expect, test } from "bun:test";
import { validateBranchName, validateConventionalCommitMessage } from "./validators";

describe("validateConventionalCommitMessage", () => {
  test("accepts standard Conventional Commit messages", () => {
    const validMessages = [
      "feat: add disposable sandbox runner",
      "fix(auth): prevent token expiration race",
      "docs(readme): clarify workflow commands",
      "refactor!: replace legacy shell wrapper",
      "chore(ci): pin bun test runner version",
    ];

    for (const commitMessage of validMessages) {
      const validationResult = validateConventionalCommitMessage(commitMessage);
      expect(validationResult.isValid).toBe(true);
    }
  });

  test("rejects malformed or non-compliant commit messages", () => {
    const invalidMessages = [
      "",
      "   ",
      "update readme",
      "feature: unsupported commit type",
      "feat: Uppercase description start",
      "fix: trailing period not allowed.",
      "docs(BadScope): uppercase scope rejected",
    ];

    for (const commitMessage of invalidMessages) {
      const validationResult = validateConventionalCommitMessage(commitMessage);
      expect(validationResult.isValid).toBe(false);
    }
  });
});

describe("validateBranchName", () => {
  test("accepts main and Simplified Git-Flow kebab-case branches", () => {
    const validBranchNames = [
      "main",
      "feature/user-onboarding",
      "fix/login-redirect",
      "hotfix/null-payload-guard",
      "docs/workflow-handbook",
      "chore/dependency-audit",
      "release/v1-0-0",
    ];

    for (const branchName of validBranchNames) {
      const validationResult = validateBranchName(branchName);
      expect(validationResult.isValid).toBe(true);
    }
  });

  test("rejects unsupported prefixes and non-kebab-case branch names", () => {
    const invalidBranchNames = [
      "",
      "develop",
      "dev",
      "feature/UpperCase",
      "feature/under_score",
      "bugfix/wrong-prefix",
      "hotfix/-leading-hyphen",
      "docs/spaces not allowed",
    ];

    for (const branchName of invalidBranchNames) {
      const validationResult = validateBranchName(branchName);
      expect(validationResult.isValid).toBe(false);
    }
  });
});
