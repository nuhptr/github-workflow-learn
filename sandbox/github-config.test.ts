import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const repositoryRootPath = resolve(import.meta.dir, "..");

const requiredGithubFiles = [
  "workflows/ci.yml",
  "CODEOWNERS",
  "dependabot.yml",
  "release.yml",
  "pull_request_template.md",
  "ISSUE_TEMPLATE/bug_report.yml",
  "ISSUE_TEMPLATE/feature_request.yml",
  "ISSUE_TEMPLATE/config.yml",
] as const;

/**
 * Resolves the absolute filesystem path for a file inside the repository `.github/` directory.
 */
function resolveGithubConfigPath(relativeConfigPath: string): string {
  return resolve(repositoryRootPath, ".github", relativeConfigPath);
}

/**
 * Reads a `.github/` configuration file as UTF-8 text for assertion checks.
 */
function readGithubConfigFile(relativeConfigPath: string): string {
  return readFileSync(resolveGithubConfigPath(relativeConfigPath), "utf8");
}

describe("GitHub repository governance and workflow configuration", () => {
  test("contains all required .github workflow, template, and governance files", () => {
    for (const relativeConfigPath of requiredGithubFiles) {
      const fullConfigPath = resolveGithubConfigPath(relativeConfigPath);
      expect(existsSync(fullConfigPath)).toBe(true);
    }
  });

  test("enforces least-privilege permissions, concurrency, and verification steps in CI", () => {
    const workflowContent = readGithubConfigFile("workflows/ci.yml");

    expect(workflowContent).toContain("contents: read");
    expect(workflowContent).toContain("concurrency:");
    expect(workflowContent).toContain("cancel-in-progress: true");
    expect(workflowContent).toContain("bun test");
    expect(workflowContent).toContain("bun run typecheck");
    expect(workflowContent).toContain("bun run format:check");
  });

  test("defines changelog categories in release.yml", () => {
    const releaseConfigContent = readGithubConfigFile("release.yml");

    expect(releaseConfigContent).toContain("changelog:");
    expect(releaseConfigContent).toContain("categories:");
  });

  test("configures version 2 GitHub Actions monitoring in dependabot.yml", () => {
    const dependabotConfigContent = readGithubConfigFile("dependabot.yml");

    expect(dependabotConfigContent).toContain("version: 2");
    expect(dependabotConfigContent).toContain("github-actions");
  });
});
