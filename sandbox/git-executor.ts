import type {
  CommandExecutionResult,
  CommandExecutor,
  SandboxConfiguration,
  ScenarioOutputWriter,
} from "./contracts";

const utf8Decoder = new TextDecoder();

/**
 * Executes Git subprocesses via Bun.spawnSync using explicit argument arrays without shell parsing.
 */
export class BunGitExecutor implements CommandExecutor {
  /**
   * Runs a Git command inside the specified working directory and captures stdout, stderr, and exit code.
   */
  public executeGit(
    commandArguments: readonly string[],
    workingDirectory: string,
  ): CommandExecutionResult {
    const processResult = Bun.spawnSync(["git", ...commandArguments], {
      cwd: workingDirectory,
      stdout: "pipe",
      stderr: "pipe",
    });

    return {
      exitCode: processResult.exitCode ?? 1,
      standardOutput: utf8Decoder.decode(processResult.stdout).trim(),
      standardError: utf8Decoder.decode(processResult.stderr).trim(),
    };
  }
}

/**
 * Writes scenario reports and CLI feedback directly to standard output.
 */
export class ConsoleOutputWriter implements ScenarioOutputWriter {
  /**
   * Prints a single formatted message line to the terminal.
   */
  public writeLine(message: string): void {
    console.log(message);
  }
}

/**
 * Executes a Git command and throws a descriptive error if the process exits with a non-zero status.
 */
export function runGitCommandOrThrow(
  executor: CommandExecutor,
  commandArguments: readonly string[],
  workingDirectory: string,
): CommandExecutionResult {
  const executionResult = executor.executeGit(commandArguments, workingDirectory);

  if (executionResult.exitCode !== 0) {
    const diagnosticMessage =
      executionResult.standardError || executionResult.standardOutput || "Unknown Git error";

    throw new Error(`Git command failed (git ${commandArguments.join(" ")}): ${diagnosticMessage}`);
  }

  return executionResult;
}

/**
 * Initializes a disposable Git repository with the configured default branch and local commit identity.
 */
export function initializeConfiguredRepository(
  executor: CommandExecutor,
  repositoryPath: string,
  configuration: SandboxConfiguration,
): void {
  runGitCommandOrThrow(executor, ["init", "-b", configuration.defaultBranch], repositoryPath);
  runGitCommandOrThrow(executor, ["config", "user.name", configuration.authorName], repositoryPath);
  runGitCommandOrThrow(
    executor,
    ["config", "user.email", configuration.authorEmail],
    repositoryPath,
  );
}
