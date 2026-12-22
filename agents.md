# agents.md

Project guidance for AI coding agents working in `github-workflow-learn`.

## Project Overview

`github-workflow-learn` is a structured Git and GitHub workflow learning repository paired with a disposable TypeScript + Bun sandbox CLI laboratory (`sandbox/`). Modules are named in natural lowercase kebab-case whose alphabetical order matches the learning progression.

## Workspace Layout

- `basics-and-setup/` — Version control concepts, distributed vs. centralized VCS, Git installation, identity config, `.git/` anatomy
- `commits-and-tracking/` — Three Trees model, staging lifecycle, `diff`/`log`, `.gitignore`, Conventional Commits v1.0.0
- `github-and-remotes/` — Git vs. GitHub, `origin`/`upstream`, SSH vs. PAT, `fetch` vs. `pull`, fork workflow, branch protection
- `isolated-branching/` — Branch pointers & `HEAD`, `switch`, detached `HEAD` recovery, Simplified Git-Flow
- `merging-and-conflicts/` — Fast-forward vs. 3-way merge, conflict markers, systematic conflict resolution, `merge --abort`
- `pull-requests-and-reviews/` — PR lifecycle, PR description standards, `[Blocker]`/`[Suggestion]`/`[Nit]` review etiquette, merge strategies
- `recovery-and-history/` — `amend`, `stash`, `reset` vs. `revert`, `cherry-pick`, interactive `rebase`, `reflog`, `bisect`, SemVer `tag`
- `releases-and-issues/` — Issue Forms, PR closing keywords, GitHub Flow vs. Simplified Git-Flow, SemVer Releases & `.github/release.yml`
- `security-and-governance/` — Repository Rulesets, `CODEOWNERS`, signed commits, Dependabot, Secret Scanning & Push Protection
- `visual-and-gui-tools/` — Terminal commit graph aliases, GUI vs. CLI tradeoffs, visual hunk staging
- `workflow-automation/` — GitHub Actions CI/CD, least-privilege `permissions`, `concurrency`, matrix/caching, security hardening
- `sandbox/` — SOLID modular TypeScript + Bun CLI runner for isolated disposable Git experiments (no MVVM/MVC/MVP)
- `.github/` — CI workflow (`workflows/ci.yml`), `CODEOWNERS`, `dependabot.yml`, `release.yml`, PR template, and YAML Issue Forms
- `.env.schema` — Varlock schema for sandbox environment variables

## Architecture & Coding Standards

1. **No MVVM / MVC / MVP**: Keep `sandbox/` as a flat, modular Ports-and-Adapters TypeScript CLI applying all five **SOLID** principles (SRP, OCP, LSP, ISP, DIP).
2. **Strict File Length (`< 100` lines)**: Every `.ts` source and test file must remain strictly under 100 lines.
3. **Descriptive Identifiers Only**: Never use single-character or abbreviated variable, parameter, or property names (`i`, `e`, `err`, `cmd`, `dir`, `cfg`, `res`, `msg`, etc.).
4. **Use-Case Doc Comments (`/** ... */`)**: Document every exported interface, type, class, method, and function with JSDoc explaining its use-case.
5. **Safe Subprocess & Path Confinement**: Pass explicit argument arrays to `Bun.spawnSync` (no shell interpolation) and enforce strict path confinement within the configured sandbox directory.
6. **Environment Variables via Varlock**: Define all environment variables in `.env.schema`; never read or commit plaintext `.env` files.
7. **Natural Alphabetical Folder Naming**: Never introduce numeric or alphabetical ordering prefixes (`01-`, `a-`).
8. **Documentation Rule**: Keep `readme.md` strictly original without external tutorial/video references.

## Verification Commands

Always run all verification checks before committing:

```bash
bun test
bun run typecheck
bun run format:check
bun run lab:all
bun run security:audit
```
