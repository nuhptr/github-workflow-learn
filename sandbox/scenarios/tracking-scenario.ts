import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type {
  CommandExecutor,
  GitScenario,
  SandboxConfiguration,
  ScenarioRunReport,
} from "../contracts";
import { initializeConfiguredRepository, runGitCommandOrThrow } from "../git-executor";

/**
 * Creates a laboratory scenario demonstrating file tracking, staging, diff inspection, and commits.
 */
export function createTrackingScenario(
  executor: CommandExecutor,
  configuration: SandboxConfiguration,
): GitScenario {
  return {
    name: "tracking",
    description: "Create, stage, modify, inspect diff, and commit files with Conventional Commits.",
    run(repositoryPath: string): ScenarioRunReport {
      initializeConfiguredRepository(executor, repositoryPath, configuration);

      const notesFilePath = join(repositoryPath, "notes.md");

      writeFileSync(notesFilePath, "# Workflow Notes\n\nInitial draft.\n", "utf8");
      const untrackedStatus = runGitCommandOrThrow(executor, ["status", "--short"], repositoryPath);

      runGitCommandOrThrow(executor, ["add", "notes.md"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "feat: add initial tracking notes"],
        repositoryPath,
      );

      writeFileSync(
        notesFilePath,
        "# Workflow Notes\n\nInitial draft.\nAdded staging and diff checkpoints.\n",
        "utf8",
      );
      const workingTreeDiff = runGitCommandOrThrow(executor, ["diff", "--stat"], repositoryPath);

      runGitCommandOrThrow(executor, ["add", "notes.md"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "docs: record staging and diff checkpoints"],
        repositoryPath,
      );

      const commitHistory = runGitCommandOrThrow(executor, ["log", "--oneline"], repositoryPath);

      return {
        scenarioName: "tracking",
        succeeded: true,
        summaryLines: [
          `Untracked status: ${untrackedStatus.standardOutput}`,
          `Working tree diff: ${workingTreeDiff.standardOutput}`,
          "Commit history:",
          ...commitHistory.standardOutput.split("\n"),
        ],
      };
    },
  };
}
