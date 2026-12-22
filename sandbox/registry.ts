import type { CommandExecutor, GitScenario, SandboxConfiguration } from "./contracts";
import { createBranchConflictScenario } from "./scenarios/branch-conflict-scenario";
import { createHistoryRecoveryScenario } from "./scenarios/history-recovery-scenario";
import { createTrackingScenario } from "./scenarios/tracking-scenario";

/**
 * Maintains an open/closed collection of runnable Git workflow laboratory scenarios.
 */
export class ScenarioRegistry {
  private readonly registeredScenarios = new Map<string, GitScenario>();

  /**
   * Registers a scenario by its unique name, rejecting duplicate registrations.
   */
  public register(scenario: GitScenario): void {
    if (this.registeredScenarios.has(scenario.name)) {
      throw new Error(`Scenario "${scenario.name}" is already registered.`);
    }

    this.registeredScenarios.set(scenario.name, scenario);
  }

  /**
   * Returns all registered scenarios in registration order.
   */
  public listScenarios(): readonly GitScenario[] {
    return Array.from(this.registeredScenarios.values());
  }

  /**
   * Looks up a registered scenario by its exact name.
   */
  public findByName(scenarioName: string): GitScenario | undefined {
    return this.registeredScenarios.get(scenarioName);
  }
}

/**
 * Builds the default scenario registry preloaded with all core Git sandbox scenarios.
 */
export function createDefaultScenarioRegistry(
  executor: CommandExecutor,
  configuration: SandboxConfiguration,
): ScenarioRegistry {
  const registry = new ScenarioRegistry();

  registry.register(createTrackingScenario(executor, configuration));
  registry.register(createBranchConflictScenario(executor, configuration));
  registry.register(createHistoryRecoveryScenario(executor, configuration));

  return registry;
}
