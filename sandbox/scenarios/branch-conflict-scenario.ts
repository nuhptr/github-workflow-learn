import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type {
  CommandExecutor,
  GitScenario,
  SandboxConfiguration,
  ScenarioRunReport,
} from "../contracts";
import { initializeConfiguredRepository, runGitCommandOrThrow } from "../git-executor";

/**
 * Creates a laboratory scenario that triggers and resolves a real 3-way Git merge conflict.
 */
export function createBranchConflictScenario(
  executor: CommandExecutor,
  configuration: SandboxConfiguration,
): GitScenario {
  return {
    name: "branch-conflict",
    description:
      "Trigger a real merge conflict between two feature branches and resolve it cleanly.",
    run(repositoryPath: string): ScenarioRunReport {
      initializeConfiguredRepository(executor, repositoryPath, configuration);

      const configFilePath = join(repositoryPath, "config.txt");

      writeFileSync(configFilePath, "release_channel=stable\n", "utf8");
      runGitCommandOrThrow(executor, ["add", "config.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "chore: initialize baseline configuration"],
        repositoryPath,
      );

      runGitCommandOrThrow(executor, ["switch", "-c", "feature/alpha"], repositoryPath);
      writeFileSync(configFilePath, "release_channel=alpha-preview\n", "utf8");
      runGitCommandOrThrow(executor, ["add", "config.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "feat: configure alpha preview channel"],
        repositoryPath,
      );

      runGitCommandOrThrow(executor, ["switch", configuration.defaultBranch], repositoryPath);
      runGitCommandOrThrow(executor, ["switch", "-c", "feature/beta"], repositoryPath);
      writeFileSync(configFilePath, "release_channel=beta-preview\n", "utf8");
      runGitCommandOrThrow(executor, ["add", "config.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "feat: configure beta preview channel"],
        repositoryPath,
      );

      runGitCommandOrThrow(executor, ["switch", configuration.defaultBranch], repositoryPath);
      runGitCommandOrThrow(executor, ["merge", "feature/alpha"], repositoryPath);

      const conflictMergeResult = executor.executeGit(["merge", "feature/beta"], repositoryPath);
      const conflictedFileContent = readFileSync(configFilePath, "utf8");
      const conflictMarkerDetected = conflictedFileContent.includes("<<<<<<<");

      if (conflictMergeResult.exitCode === 0 || !conflictMarkerDetected) {
        throw new Error("Expected a merge conflict marker in config.txt, but none was detected.");
      }

      writeFileSync(configFilePath, "release_channel=alpha-and-beta-preview\n", "utf8");
      runGitCommandOrThrow(executor, ["add", "config.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "chore: resolve channel merge conflict"],
        repositoryPath,
      );

      const mergeHistory = runGitCommandOrThrow(
        executor,
        ["log", "--oneline", "--graph"],
        repositoryPath,
      );

      return {
        scenarioName: "branch-conflict",
        succeeded: true,
        summaryLines: [
          "Conflict marker detected: <<<<<<< present in config.txt",
          "Resolved content: release_channel=alpha-and-beta-preview",
          "Merge history:",
          ...mergeHistory.standardOutput.split("\n"),
        ],
      };
    },
  };
}
