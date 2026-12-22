/**
 * Represents the captured exit status and text streams from a Git command execution.
 */
export interface CommandExecutionResult {
  readonly exitCode: number;
  readonly standardOutput: string;
  readonly standardError: string;
}

/**
 * Defines a port for executing Git commands without coupling scenarios to a concrete runtime.
 */
export interface CommandExecutor {
  /**
   * Executes Git with an explicit argument array inside the specified working directory.
   */
  executeGit(commandArguments: readonly string[], workingDirectory: string): CommandExecutionResult;
}

/**
 * Defines a narrow output port for writing formatted scenario progress and reports.
 */
export interface ScenarioOutputWriter {
  /**
   * Writes a single line of text to the configured output destination.
   */
  writeLine(message: string): void;
}

/**
 * Holds validated runtime settings used to initialize isolated Git sandbox repositories.
 */
export interface SandboxConfiguration {
  readonly sandboxBaseDirectory: string;
  readonly authorName: string;
  readonly authorEmail: string;
  readonly defaultBranch: string;
}

/**
 * Summarizes the outcome and observable Git evidence produced by a completed scenario.
 */
export interface ScenarioRunReport {
  readonly scenarioName: string;
  readonly succeeded: boolean;
  readonly summaryLines: readonly string[];
}

/**
 * Defines a pluggable Git workflow laboratory scenario executed inside a disposable repository.
 */
export interface GitScenario {
  readonly name: string;
  readonly description: string;

  /**
   * Runs the scenario steps inside the given disposable repository directory and returns a report.
   */
  run(repositoryPath: string): ScenarioRunReport;
}

/**
 * Represents the outcome of validating a commit message or branch name against workflow rules.
 */
export interface ValidationResult {
  readonly isValid: boolean;
  readonly reason: string;
}
