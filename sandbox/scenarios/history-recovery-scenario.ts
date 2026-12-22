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
 * Creates a laboratory scenario demonstrating git stash, git revert, and git cherry-pick recovery.
 */
export function createHistoryRecoveryScenario(
  executor: CommandExecutor,
  configuration: SandboxConfiguration,
): GitScenario {
  return {
    name: "history-recovery",
    description: "Practice stash push/pop, safe commit revert, and hotfix cherry-pick onto main.",
    run(repositoryPath: string): ScenarioRunReport {
      initializeConfiguredRepository(executor, repositoryPath, configuration);

      const serviceFilePath = join(repositoryPath, "service.txt");

      writeFileSync(serviceFilePath, "timeout_seconds=30\n", "utf8");
      runGitCommandOrThrow(executor, ["add", "service.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "feat: define baseline service timeout"],
        repositoryPath,
      );

      writeFileSync(serviceFilePath, "timeout_seconds=30\nhealth_check=enabled\n", "utf8");
      runGitCommandOrThrow(executor, ["stash", "push", "-m", "health-check-draft"], repositoryPath);
      runGitCommandOrThrow(executor, ["stash", "pop"], repositoryPath);
      runGitCommandOrThrow(executor, ["add", "service.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "feat: enable service health check"],
        repositoryPath,
      );

      writeFileSync(serviceFilePath, "timeout_seconds=0\nhealth_check=enabled\n", "utf8");
      runGitCommandOrThrow(executor, ["add", "service.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "fix: set zero timeout regression"],
        repositoryPath,
      );
      runGitCommandOrThrow(executor, ["revert", "--no-edit", "HEAD"], repositoryPath);

      runGitCommandOrThrow(executor, ["switch", "-c", "hotfix/null-guard"], repositoryPath);
      const guardFilePath = join(repositoryPath, "guard.txt");
      writeFileSync(guardFilePath, "reject_null_payload=true\n", "utf8");
      runGitCommandOrThrow(executor, ["add", "guard.txt"], repositoryPath);
      runGitCommandOrThrow(
        executor,
        ["commit", "-m", "fix: guard against null payload"],
        repositoryPath,
      );

      const hotfixCommitHash = runGitCommandOrThrow(
        executor,
        ["rev-parse", "HEAD"],
        repositoryPath,
      ).standardOutput;

      runGitCommandOrThrow(executor, ["switch", configuration.defaultBranch], repositoryPath);
      runGitCommandOrThrow(executor, ["cherry-pick", hotfixCommitHash], repositoryPath);

      const finalHistory = runGitCommandOrThrow(executor, ["log", "--oneline"], repositoryPath);

      return {
        scenarioName: "history-recovery",
        succeeded: true,
        summaryLines: [
          `Cherry-picked hotfix commit: ${hotfixCommitHash.slice(0, 7)}`,
          "Final history:",
          ...finalHistory.standardOutput.split("\n"),
        ],
      };
    },
  };
}
