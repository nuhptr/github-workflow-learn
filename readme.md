# GitHub Workflow Learn

Repository pembelajaran terstruktur dan laboratorium hands-on untuk menguasai **Git** dan **GitHub Workflow** secara menyeluruh — mulai dari arsitektur internal `.git`, alur _Three Trees_, kolaborasi remote, branching terisolasi, resolusi _merge conflict_, standar _Pull Request_ & _Code Review_, manipulasi serta pemulihan riwayat commit, manajemen _Issues_ & _Releases_, _Repository Governance_ & _Security_, visualisasi graf, hingga otomasi CI/CD dengan **GitHub Actions**.

Selain catatan belajar terstruktur dengan diagram visual dan tabel perbandingan, repositori ini dilengkapi **Git Sandbox CLI** berbasis **TypeScript + Bun** (`sandbox/`) dengan pendekatan modular **SOLID** (_Ports & Adapters_) untuk menyimulasikan skenario Git nyata secara aman di direktori sementara yang terisolasi.

---

## Peta Belajar & Struktur Repositori

Setiap modul menggunakan penamaan natural (_lowercase kebab-case_) yang tersusun secara alfabetis sekaligus mengikuti urutan progres belajar:

| Modul                                                                    | Fokus Pembelajaran       | Konsep Kunci                                                                                   |
| ------------------------------------------------------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------- |
| [basics-and-setup/note.md](./basics-and-setup/note.md)                   | Fondasi Git & Setup      | Distributed vs. Centralized VCS, snapshot model, `git config`, anatomi `.git/`                 |
| [commits-and-tracking/note.md](./commits-and-tracking/note.md)           | Tracking & Commit        | Three Trees, staging lifecycle, `diff`/`log`, `.gitignore`, Conventional Commits               |
| [github-and-remotes/note.md](./github-and-remotes/note.md)               | Kolaborasi Remote        | `origin` vs. `upstream`, SSH vs. PAT, `fetch` vs. `pull`, fork & branch protection             |
| [isolated-branching/note.md](./isolated-branching/note.md)               | Strategi Branching       | Pointer `HEAD`, `git switch`, detached `HEAD`, Simplified Git-Flow                             |
| [merging-and-conflicts/note.md](./merging-and-conflicts/note.md)         | Merge & Resolusi Konflik | Fast-forward vs. 3-way merge, conflict markers, resolusi bersih, `merge --abort`               |
| [pull-requests-and-reviews/note.md](./pull-requests-and-reviews/note.md) | Pull Request & Review    | Lifecycle PR, standar deskripsi, label `[Blocker]`/`[Suggestion]`/`[Nit]`, strategi merge      |
| [recovery-and-history/note.md](./recovery-and-history/note.md)           | Advanced Git & Pemulihan | `amend`, `stash`, `reset` vs. `revert`, `cherry-pick`, `rebase -i`, `reflog`, `bisect`, `tag`  |
| [releases-and-issues/note.md](./releases-and-issues/note.md)             | Issues & Releases        | YAML Issue Forms, closing keywords, GitHub Flow vs. Simplified Git-Flow, `.github/release.yml` |
| [security-and-governance/note.md](./security-and-governance/note.md)     | Governance & Security    | Repository Rulesets, `CODEOWNERS`, signed commits, Dependabot, Secret Scanning                 |
| [visual-and-gui-tools/note.md](./visual-and-gui-tools/note.md)           | Visualisasi & GUI        | `git log --graph`, alias `git lg`, perbandingan CLI vs. GUI, hunk staging                      |
| [workflow-automation/note.md](./workflow-automation/note.md)             | GitHub Actions CI/CD     | `.github/workflows/*.yml`, least-privilege `permissions`, `concurrency`, matrix, hardening     |

```text
github-workflow-learn/
├── .github/
│   ├── ISSUE_TEMPLATE/            # YAML Issue Forms (bug report, feature request, config)
│   ├── workflows/ci.yml           # Pipeline CI GitHub Actions (least-privilege & concurrency)
│   ├── CODEOWNERS                 # Aturan kepemilikan kode & auto-reviewer
│   ├── dependabot.yml             # Pembaruan dependensi otomatis mingguan
│   ├── pull_request_template.md   # Template Pull Request siap pakai
│   └── release.yml                # Kategori otomatis GitHub Release Notes
├── basics-and-setup/              # 1. Konsep dasar, instalasi & konfigurasi Git
├── commits-and-tracking/          # 2. Three Trees, staging, commit & Conventional Commits
├── github-and-remotes/            # 3. Remote origin/upstream, SSH, fetch, pull & push
├── isolated-branching/            # 4. Pointer branch, HEAD & Simplified Git-Flow
├── merging-and-conflicts/         # 5. Fast-forward, 3-way merge & resolusi konflik
├── pull-requests-and-reviews/     # 6. Standar PR, code review & strategi merge
├── recovery-and-history/          # 7. Stash, reset, revert, cherry-pick, rebase & reflog
├── releases-and-issues/           # 8. Issue Forms, linking PR & auto-generated Releases
├── security-and-governance/       # 9. Repository Rulesets, CODEOWNERS, signed commits & Dependabot
├── visual-and-gui-tools/          # 10. Visual commit graph & perbandingan GUI vs. CLI
├── workflow-automation/           # 11. GitHub Actions CI/CD & pipeline security hardening
├── sandbox/                       # CLI laboratorium Git sandbox (TypeScript + Bun, SOLID)
├── .env.schema                    # Skema environment variable (Varlock)
├── agents.md                      # Panduan arsitektur & standar untuk AI coding agent
└── readme.md
```

---

## Prasyarat

- **Git** (`>= 2.30` direkomendasikan agar mendukung `git switch` dan `init -b main`)
- **Bun** (`>= 1.2`) untuk menjalankan skenario sandbox CLI, pengujian, dan pemeriksaan tipe

Verifikasi instalasi lokal:

```bash
git --version
bun --version
```

---

## Instalasi & Perintah Utama

Install dependensi pengembangan terlebih dahulu:

```bash
bun install
```

### Menjalankan Laboratorium Git Sandbox

Seluruh skenario dijalankan di direktori kerja sementara yang terisolasi (terkonfigurasi di `.env.schema`) dan dibersihkan otomatis setelah selesai, sehingga tidak memengaruhi riwayat Git repositori ini.

```bash
# Menampilkan daftar seluruh skenario sandbox yang tersedia
bun run lab:list

# Menjalankan satu skenario tertentu
bun run lab run tracking
bun run lab run branch-conflict
bun run lab run history-recovery

# Menjalankan seluruh skenario sekaligus
bun run lab:all

# Memvalidasi format pesan Conventional Commits v1.0.0
bun run lab validate-commit "feat(auth): add token rotation"

# Memvalidasi format nama branch Simplified Git-Flow
bun run lab validate-branch "feature/oauth-login"
```

### Pengujian, Formatting & Kualitas Kode

```bash
# Menjalankan seluruh unit test dan integration test
bun test

# Pemeriksaan tipe TypeScript secara ketat
bun run typecheck

# Pemeriksaan dan perbaikan format kode/dokumen via Prettier
bun run format:check
bun run format

# Audit keamanan dependensi
bun run security:audit
```
