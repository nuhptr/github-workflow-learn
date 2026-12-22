import { mkdirSync, rmSync } from "node:fs";
import { loadSandboxConfiguration, resolveConfinedWorkspacePath } from "./configuration";
import type { GitScenario, SandboxConfiguration, ScenarioOutputWriter } from "./contracts";
import { BunGitExecutor, ConsoleOutputWriter } from "./git-executor";
import { createDefaultScenarioRegistry } from "./registry";
import { validateBranchName, validateConventionalCommitMessage } from "./validators";

function executeScenarioInDisposableWorkspace(
  scenario: GitScenario,
  configuration: SandboxConfiguration,
  outputWriter: ScenarioOutputWriter,
): void {
  const uniqueFolderName = `${scenario.name}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const workspacePath = resolveConfinedWorkspacePath(
    configuration.sandboxBaseDirectory,
    uniqueFolderName,
  );

  mkdirSync(workspacePath, { recursive: true });

  try {
    const report = scenario.run(workspacePath);
    outputWriter.writeLine(`\n[${report.scenarioName}] succeeded=${String(report.succeeded)}`);
    for (const summaryLine of report.summaryLines) {
      outputWriter.writeLine(`  ${summaryLine}`);
    }
  } finally {
    rmSync(workspacePath, { recursive: true, force: true });
  }
}

/**
 * Runs the Git sandbox CLI command parser and dispatches to scenarios or validators.
 */
export function runSandboxCli(
  commandLineArguments: readonly string[],
  outputWriter: ScenarioOutputWriter = new ConsoleOutputWriter(),
): number {
  const configuration = loadSandboxConfiguration();
  const registry = createDefaultScenarioRegistry(new BunGitExecutor(), configuration);
  const subcommand = commandLineArguments[0] ?? "list";

  if (subcommand === "list") {
    for (const scenario of registry.listScenarios()) {
      outputWriter.writeLine(`${scenario.name}: ${scenario.description}`);
    }
    return 0;
  }

  if (subcommand === "run") {
    const targetName = commandLineArguments[1] ?? "";
    const scenario = registry.findByName(targetName);
    if (!scenario) {
      outputWriter.writeLine(`Unknown scenario "${targetName}". Run "list" to see options.`);
      return 1;
    }
    executeScenarioInDisposableWorkspace(scenario, configuration, outputWriter);
    return 0;
  }

  if (subcommand === "run-all") {
    for (const scenario of registry.listScenarios()) {
      executeScenarioInDisposableWorkspace(scenario, configuration, outputWriter);
    }
    return 0;
  }

  if (subcommand === "validate-commit") {
    const validationResult = validateConventionalCommitMessage(
      commandLineArguments.slice(1).join(" "),
    );
    outputWriter.writeLine(validationResult.reason);
    return validationResult.isValid ? 0 : 1;
  }

  if (subcommand === "validate-branch") {
    const validationResult = validateBranchName(commandLineArguments[1] ?? "");
    outputWriter.writeLine(validationResult.reason);
    return validationResult.isValid ? 0 : 1;
  }

  outputWriter.writeLine(
    "Usage: bun run sandbox/index.ts <list|run <name>|run-all|validate-commit <message>|validate-branch <name>>",
  );
  return 1;
}

if (import.meta.main) {
  process.exitCode = runSandboxCli(process.argv.slice(2));
}
