# Releases and Issues

Pengelolaan perubahan perangkat lunak yang matang tidak berhenti pada _commit_ dan _push_. Di lingkungan kolaborasi profesional, setiap perubahan perlu memiliki **jejak konteks** (mengapa perubahan dibuat), **proses review yang terstruktur**, serta **rilis versi yang terukur**. Ekosistem GitHub menyatukan seluruh siklus ini melalui **Issues**, **Pull Requests**, strategi **Branching**, dan **GitHub Releases**.

---

## 1. Siklus Kolaborasi: Issue → Branch → Pull Request → Release

Siklus kerja yang sehat memastikan tidak ada baris kode yang masuk ke `main` tanpa alasan yang jelas, verifikasi otomatis, dan catatan rilis yang bisa diaudit.

```mermaid
flowchart LR
  A["Issue (Laporan Bug / Fitur)"] --> B["Branch Baru dari main"]
  B --> C["Commit Perubahan + Test"]
  C --> D["Pull Request + Closing Keyword"]
  D --> E["Code Review & CI Checks"]
  E --> F["Merge ke main (Issue Auto-Closed)"]
  F --> G["Tag SemVer (vX.Y.Z)"]
  G --> H["GitHub Release + Auto Changelog"]
```

Visualisasi alur _commit_ dan _release_ secara ringkas:

```text
main       ●─────────●─────────────────● (tag: v1.1.0) ──▶ GitHub Release
            \       /                 /
feature/auth ●──●──●  (PR #14)       /
                                    /
fix/timeout            ●──● (PR #19)
```

---

## 2. GitHub Issue Forms Berbasis YAML

Template Issue tradisional berbasis Markdown sering kali diabaikan atau diisi tidak lengkap oleh pelapor. **GitHub Issue Forms** menggantinya dengan formulir terstruktur berbasis YAML di direktori `.github/ISSUE_TEMPLATE/`. Dengan Issue Forms, repositori dapat memaksa kelengkapan data (_required fields_) sejak laporan dibuat.

### Struktur Direktori

```text
.github/
└── ISSUE_TEMPLATE/
    ├── config.yml          # Konfigurasi pemilih template (blank issues & contact links)
    ├── bug_report.yml      # Form terstruktur untuk laporan bug
    └── feature_request.yml # Form terstruktur untuk usulan fitur
```

### Elemen Utama Issue Forms

| Tipe Elemen (`type`) | Fungsi Utama                                                       | Contoh Penggunaan                                        |
| -------------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| `markdown`           | Menampilkan teks instruksi statis (tidak menjadi input)            | Panduan sebelum mengisi laporan atau peringatan keamanan |
| `input`              | Kolom teks satu baris                                              | Versi aplikasi, OS, atau link reproduksi                 |
| `textarea`           | Kolom teks multi-baris (bisa diberi `render` syntax highlighting)  | Langkah reproduksi, _stack trace_, atau _log error_      |
| `dropdown`           | Pilihan daftar nilai tetap (`options`, mendukung `multiple: true`) | Tingkat keparahan (_severity_), modul terdampak, browser |
| `checkboxes`         | Daftar centang persetujuan atau verifikasi prasyarat               | Konfirmasi sudah mencari _duplicate issue_               |

Setiap elemen input mendukung blok `validations` (misalnya `required: true`) agar tombol **Submit new issue** tetap nonaktif sampai informasi krusial terisi.

### Contoh `.github/ISSUE_TEMPLATE/bug_report.yml`

```yaml
name: Bug Report
description: Laporkan perilaku aplikasi yang tidak sesuai ekspektasi.
title: "[Bug]: "
labels: ["bug", "triage"]
body:
  - type: markdown
    attributes:
      value: |
        Terima kasih telah meluangkan waktu untuk melaporkan bug. Pastikan laporan dilengkapi langkah reproduksi yang jelas.

  - type: input
    id: version
    attributes:
      label: Versi Aplikasi
      description: Versi rilis atau commit SHA saat bug ditemukan.
      placeholder: "v1.2.0"
    validations:
      required: true

  - type: dropdown
    id: severity
    attributes:
      label: Tingkat Keparahan
      options:
        - Low
        - Medium
        - High
        - Critical
    validations:
      required: true

  - type: textarea
    id: reproduction
    attributes:
      label: Langkah Reproduksi
      description: Tuliskan urutan langkah untuk memunculkan bug secara konsisten.
      placeholder: |
        1. Jalankan perintah ...
        2. Kirim request ke endpoint ...
        3. Lihat pesan error ...
    validations:
      required: true

  - type: textarea
    id: logs
    attributes:
      label: Log Error
      render: shell

  - type: checkboxes
    id: checklist
    attributes:
      label: Verifikasi Awal
      options:
        - label: Saya sudah memeriksa issue terbuka agar tidak terjadi duplikasi.
          required: true
```

### Contoh `.github/ISSUE_TEMPLATE/config.yml`

File `config.yml` mengontrol tampilan halaman _template chooser_ di GitHub:

```yaml
blank_issues_enabled: false
contact_links:
  - name: Diskusi & Pertanyaan Umum
    url: https://github.com/<owner>/<repo>/discussions
    about: Gunakan Discussions untuk pertanyaan yang bukan bug atau usulan fitur.
```

Menyetel `blank_issues_enabled: false` mencegah pengguna membuat Issue kosong tanpa mengikuti formulir yang disediakan.

---

## 3. Linking Pull Request ke Issue dengan Closing Keywords

Menghubungkan Pull Request (PR) ke Issue memastikan keterlacakan dua arah: reviewer langsung memahami latar belakang masalah, dan Issue otomatis tertutup ketika PR di-merge ke _default branch_ (`main`).

### Kata Kunci yang Didukung GitHub

| Kata Kunci | Variasi yang Sah                  | Efek Saat PR di-Merge ke Default Branch |
| ---------- | --------------------------------- | --------------------------------------- |
| `Closes`   | `close`, `closes`, `closed`       | Menutup Issue terkait secara otomatis   |
| `Fixes`    | `fix`, `fixes`, `fixed`           | Menutup Issue terkait secara otomatis   |
| `Resolves` | `resolve`, `resolves`, `resolved` | Menutup Issue terkait secara otomatis   |

### Contoh Penggunaan di Deskripsi PR atau Commit Message

```markdown
## Summary

Menambahkan timeout pada HTTP client agar request tidak menggantung saat upstream lambat.

Fixes #34
Closes #12
Resolves org-lain/service-api#56
```

**Catatan perilaku penting:**

- **Setiap Issue butuh kata kuncinya sendiri**: Tulis `Closes #12, Closes #13`. Menulis `Closes #12, #13` hanya akan menutup `#12`, sedangkan `#13` hanya dianggap referensi biasa.
- **Hanya aktif saat merge ke default branch**: Jika PR di-merge ke branch lain (misalnya `release/v1.0.0`), Issue tidak akan tertutup otomatis sampai commit tersebut masuk ke `main`.
- **Cross-repository linking**: Gunakan format `Fixes owner/repo#nomor` jika PR dan Issue berada di repositori berbeda dalam organisasi yang sama.

---

## 4. Perbandingan GitHub Flow vs. Simplified Git-Flow

Memilih strategi _branching_ harus menyesuaikan ritme rilis tim, jumlah lingkungan (_environment_), dan kebutuhan stabilisasi sebelum rilis.

### Visualisasi Alur Branching

```text
[GitHub Flow] — Continuous Deployment langsung dari main
main          ●───────●───────────────●──────────────▶ (deploy setiap merge)
               \     /                 \
feature/login   ●───●                   ●───● fix/ui

[Simplified Git-Flow] — Single main + branch tujuan spesifik + optional release/tag
main          ●───────●───────────────●────────● (tag: v1.1.0) ──▶ Release
               \     /                 \      /
feature/auth    ●───●                   ●────● release/v1.1.0 (stabilisasi opsional)
                                               \
hotfix/crash                                    ●──▶ merge ke main (tag: v1.1.1)
```

### Tabel Perbandingan

| Dimensi                    | GitHub Flow                                                                    | Simplified Git-Flow                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| **Branch jangka panjang**  | Hanya `main`                                                                   | Hanya `main` (tanpa branch `develop` permanen)                                                                                |
| **Konvensi nama branch**   | Bebas / deskriptif (`add-auth`, `fix-navbar`)                                  | Terstruktur berdasarkan tujuan (`feature/*`, `fix/*`, `hotfix/*`, `docs/*`, `chore/*`, `release/*`)                           |
| **Ritme rilis**            | Continuous Deployment (setiap merge ke `main` langsung _deploy_)               | Berbasis milestone/versi menggunakan SemVer tag (`vX.Y.Z`) dan opsional `release/*`                                           |
| **Penanganan bug darurat** | Branch biasa dari `main`, PR cepat, deploy ulang                               | Branch khusus `hotfix/<nama>` dari `main`, rilis patch (`vX.Y.PATCH`)                                                         |
| **Cocok digunakan saat**   | Web app / SaaS dengan pipeline CD otomatis penuh dan satu versi produksi aktif | Library, CLI, API berversi, aplikasi mobile, atau tim yang butuh kontrol rilis bertahap tanpa beban overhead branch `develop` |
| **Kelebihan utama**        | Sangat sederhana, minim konflik integrasi                                      | Tetap ramping (satu `main`), namun rapi untuk audit rilis, changelog, dan hotfix                                              |

---

## 5. Semantic Versioning, GitHub Releases, dan `.github/release.yml`

### Semantic Versioning (`vMAJOR.MINOR.PATCH`)

Semantic Versioning (SemVer) memberi kontrak yang jelas kepada pengguna mengenai dampak setiap pembaruan:

| Komponen | Kapan Dinaikkan                                            | Contoh              |
| -------- | ---------------------------------------------------------- | ------------------- |
| `MAJOR`  | Perubahan yang memutus kompatibilitas (_breaking changes_) | `v1.4.2` → `v2.0.0` |
| `MINOR`  | Penambahan fitur baru yang tetap _backward-compatible_     | `v1.4.2` → `v1.5.0` |
| `PATCH`  | Perbaikan bug (_bug fix_) yang _backward-compatible_       | `v1.4.2` → `v1.4.3` |

### Membuat Tag & Memicu Rilis dari Terminal

```bash
# Pastikan berada di branch main terbaru yang sudah sinkron dengan origin
git checkout main
git pull origin main

# Buat annotated tag sesuai SemVer (disarankan selalu annotated untuk rilis)
git tag -a v1.2.0 -m "Release v1.2.0"

# Push tag spesifik ke remote
git push origin v1.2.0
```

> Gunakan **annotated tag** (`git tag -a`), bukan _lightweight tag_, karena annotated tag menyimpan metadata pembuat, tanggal, pesan, serta mendukung _cryptographic signature_.

### Otomatisasi Release Notes dengan `.github/release.yml`

Ketika Anda menekan tombol **Generate release notes** pada halaman GitHub Releases (atau melalui API/CLI), GitHub membaca konfigurasi `.github/release.yml` untuk mengelompokkan PR yang di-merge berdasarkan **label** dan menyaring _noise_ seperti pembaruan bot atau tugas rutin.

```yaml
changelog:
  exclude:
    labels:
      - ignore-for-release
      - duplicate
      - invalid
    authors:
      - dependabot
      - renovate

  categories:
    - title: Breaking Changes
      labels:
        - breaking-change
    - title: Fitur Baru
      labels:
        - enhancement
        - feature
    - title: Perbaikan Bug
      labels:
        - bug
        - hotfix
    - title: Dokumentasi
      labels:
        - documentation
    - title: Perubahan Lainnya
      labels:
        - "*"
```

**Aturan evaluasi `.github/release.yml`:**

- PR yang masuk ke `exclude.labels` atau dibuat oleh akun di `exclude.authors` tidak akan muncul di _release notes_.
- Kategori dengan `labels: ["*"]` berperan sebagai penampung (_catch-all_) bagi PR yang tidak memiliki label kategori di atasnya.
- Sebuah PR hanya akan muncul di **kategori pertama** yang cocok dengan labelnya, jadi letakkan kategori paling penting (seperti `Breaking Changes`) di urutan paling atas.

---

## 6. Referensi Nyata di Repositori Ini

Konsep pada catatan ini diterapkan langsung pada repositori ini melalui file konfigurasi berikut:

- `.github/ISSUE_TEMPLATE/` — berisi template Issue Forms berbasis YAML (`bug_report.yml`, `feature_request.yml`) dan `config.yml` untuk menjaga kualitas laporan yang masuk.
- `.github/release.yml` — mendefinisikan aturan _exclude_ dan pengelompokan kategori otomatis untuk tombol _Generate release notes_ pada setiap rilis SemVer.

---

## 7. Jebakan Umum

1. **Salah menulis closing keyword untuk banyak Issue sekaligus**
   Menulis `Fixes #10, #11` hanya akan menutup `#10`. Selalu ulangi kata kunci untuk setiap Issue: `Fixes #10, Fixes #11`.
2. **Mengharapkan Issue tertutup saat PR di-merge ke non-default branch**
   GitHub hanya mengeksekusi closing keyword ketika PR masuk ke _default branch_ repositori (`main`). Jika PR di-merge ke branch lain, Issue tetap berstatus _Open_.
3. **Menggunakan lightweight tag alih-alih annotated tag untuk rilis**
   Perintah `git tag v1.0.0` tanpa `-a` tidak mencatat metadata rilis maupun tanda tangan commit/tag. Selalu gunakan `git tag -a v1.0.0 -m "v1.0.0"`.
4. **Menambahkan label ganda tanpa memperhatikan urutan di `.github/release.yml`**
   Jika sebuah PR memiliki label `enhancement` sekaligus `breaking-change`, tetapi kategori `Fitur Baru` berada di atas `Breaking Changes`, PR tersebut akan tersembunyi di bagian fitur biasa alih-alih disorot sebagai _breaking change_.
5. **Mengaktifkan Issue Forms tetapi lupa menyetel `blank_issues_enabled: false`**
   Tanpa pengaturan ini di `config.yml`, pelapor tetap bisa melewati form validasi dengan memilih _Open a blank issue_, sehingga data penting seperti versi aplikasi dan langkah reproduksi sering kosong.
6. **Melakukan `git push --tags` secara membabi buta**
   Perintah `--tags` mendorong _semua_ tag lokal (termasuk tag eksperimen/sementara) ke remote. Biasakan mendorong tag rilis secara eksplisit dengan `git push origin v1.2.0`.
