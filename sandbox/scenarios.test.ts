import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadSandboxConfiguration, resolveConfinedWorkspacePath } from "./configuration";
import { BunGitExecutor } from "./git-executor";
import { createDefaultScenarioRegistry } from "./registry";

describe("ScenarioRegistry integration scenarios", () => {
  test("runs all registered scenarios inside isolated temporary repositories", () => {
    const configuration = loadSandboxConfiguration({
      SANDBOX_BASE_DIR: ".sandbox",
      GIT_AUTHOR_NAME: "Sandbox Tester",
      GIT_AUTHOR_EMAIL: "tester@example.com",
      DEFAULT_BRANCH: "main",
    });
    const executor = new BunGitExecutor();
    const registry = createDefaultScenarioRegistry(executor, configuration);
    const scenarios = registry.listScenarios();

    expect(scenarios.length).toBe(3);

    for (const scenario of scenarios) {
      const temporaryRepositoryPath = mkdtempSync(join(tmpdir(), `git-lab-${scenario.name}-`));

      try {
        const report = scenario.run(temporaryRepositoryPath);

        expect(report.scenarioName).toBe(scenario.name);
        expect(report.succeeded).toBe(true);
        expect(report.summaryLines.length).toBeGreaterThan(0);

        if (scenario.name === "branch-conflict") {
          expect(report.summaryLines.join("\n")).toContain("<<<<<<<");
        }
      } finally {
        rmSync(temporaryRepositoryPath, { recursive: true, force: true });
      }
    }
  });
});

describe("resolveConfinedWorkspacePath security", () => {
  test("resolves safe folder names strictly inside the configured base directory", () => {
    const baseDirectory = resolve(tmpdir(), "git-sandbox-base");
    const confinedPath = resolveConfinedWorkspacePath(baseDirectory, "tracking-run-1");

    expect(confinedPath).toBe(resolve(baseDirectory, "tracking-run-1"));
  });

  test("rejects path traversal and absolute path escape attempts", () => {
    const baseDirectory = resolve(tmpdir(), "git-sandbox-base");
    const unsafeFolderNames = [
      "",
      "..",
      "../outside",
      "nested/escape",
      "/etc/passwd",
      "..\\windows-escape",
    ];

    for (const unsafeFolderName of unsafeFolderNames) {
      expect(() => resolveConfinedWorkspacePath(baseDirectory, unsafeFolderName)).toThrow();
    }
  });
});
