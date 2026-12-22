# Security and Governance

Menjaga kualitas kode pada repositori yang dikerjakan bersama tidak bisa hanya mengandalkan disiplin manual. GitHub menyediakan lapisan tata kelola (_governance_) dan keamanan berlapis agar aturan review, identitas pembuat _commit_, kebersihan dependensi, dan pencegahan kebocoran rahasia ditegakkan secara otomatis oleh platform.

---

## 1. Repository Rulesets vs. Legacy Branch Protection Rules

**Repository Rulesets** adalah penerus modern dari _Branch Protection Rules_ klasik. Berbeda dengan aturan lama yang hanya menerapkan satu aturan pertama yang cocok (_first-match_), Rulesets dirancang agar dapat ditumpuk (_layered_), diuji terlebih dahulu tanpa mengganggu tim, serta melindungi **branch** maupun **tag** sekaligus.

### Alur Evaluasi Layered Rulesets

```mermaid
flowchart TD
  A["Push / Merge Event ke main atau tag v*"] --> B["Evaluasi Semua Active Rulesets yang Cocok"]
  B --> C["Gabungkan Persyaratan (Union / Paling Ketat Menang)"]
  C --> D{"Pengguna Masuk Bypass List?"}
  D -- "Ya" --> E["Aksi Diizinkan (Tercatat di Audit Log)"]
  D -- "Tidak" --> F{"Semua Rule Terpenuhi?"}
  F -- "Ya" --> G["Push / Merge Berhasil"]
  F -- "Tidak" --> H["Ditolak oleh GitHub"]
```

### Tabel Perbandingan

| Fitur                             | Legacy Branch Protection Rules                                | Repository Rulesets (Modern)                                                                                       |
| --------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Layering (Penumpukan aturan)**  | Tidak mendukung; hanya aturan paling spesifik yang berlaku    | Mendukung banyak ruleset aktif sekaligus; aturan yang paling ketat digabungkan                                     |
| **Evaluate Mode (Dry-run)**       | Tidak ada; aturan langsung memblokir begitu diaktifkan        | Tersedia status **Evaluate** untuk memantau potensi pelanggaran di _Rule Insights_ sebelum diberlakukan (_Active_) |
| **Bypass Lists**                  | Kasar (biasanya hanya _Allow admins_ atau daftar terbatas)    | Sangat granular: bisa diatur per Role, Team, GitHub App, bahkan dibatasi hanya untuk _Pull Request_ tertentu       |
| **Cakupan target**                | Terpisah (branch protection sendiri, tag protection terpisah) | Terpadu untuk branch (`~DEFAULT_BRANCH`, `release/*`) dan tag (`v*`) dengan pola _include/exclude_                 |
| **Transparansi bagi kontributor** | Hanya admin yang bisa melihat detail aturan                   | Kontributor biasa dapat melihat aturan yang berlaku pada branch agar tahu syarat merge                             |

### Dua Aturan Krusial di Rulesets

1. **Require signed commits**
   Memastikan setiap _commit_ yang masuk ke branch terlindungi memiliki tanda tangan kriptografis yang terverifikasi oleh GitHub (_Verified badge_). Ini mencegah pemalsuan identitas (_spoofing_) karena `git config user.name` dan `user.email` pada dasarnya bebas diisi siapa saja.
2. **Require status checks to pass before merging (+ Require branches to be up to date)**
   Mengharuskan _job_ CI tertentu (misalnya `lint`, `test`, `build`) berstatus hijau sebelum PR dapat di-merge. Mengaktifkan opsi **strict / up-to-date** memaksa branch PR selalu disinkronkan dengan _commit_ terbaru di `main` terlebih dahulu, sehingga mencegah _semantic conflict_ di mana PR lolos test terhadap `main` versi lama tetapi merusak build saat digabungkan.

---

## 2. `.github/CODEOWNERS`

File `.github/CODEOWNERS` memetakan kepemilikan direktori atau file tertentu ke individu maupun tim. Ketika sebuah Pull Request menyentuh file yang terdaftar, GitHub otomatis menugaskan pemiliknya sebagai _reviewer_. Jika dipadukan dengan aturan **Require review from Code Owners** pada Rulesets, PR tidak bisa di-merge sebelum disetujui pemilik area terkait.

### Sintaks Pola Path & Aturan Prioritas

Prinsip terpenting dalam `CODEOWNERS` adalah **aturan terakhir yang cocok menang (last matching pattern wins)** — persis seperti `.gitignore`. Oleh karena itu, letakkan aturan paling umum di bagian atas dan aturan paling spesifik di bagian bawah.

```text
# Default owner untuk seluruh repositori (aturan paling umum di atas)
* @org/core-maintainers

# Semua file workflow CI/CD wajib direview tim platform/security
/.github/workflows/ @org/platform-security

# File dokumentasi cukup direview tim docs
*.md @org/docs-team

# Pengecualian spesifik: file arsitektur di docs/ tetap butuh review tech-lead
# Karena berada di bawah *.md, aturan ini menimpa aturan sebelumnya
/docs/architecture.md @tech-lead-username
```

| Pola        | Arti Pencocokan                                                          |
| ----------- | ------------------------------------------------------------------------ |
| `*`         | Semua file di seluruh repositori                                         |
| `*.ts`      | Semua file berekstensi `.ts` di direktori mana pun                       |
| `/scripts/` | Semua file di dalam folder `scripts/` pada root repositori               |
| `docs/*`    | File langsung di dalam `docs/` (tidak mencakup subdirektori di bawahnya) |
| `docs/**`   | Seluruh file di dalam `docs/` beserta seluruh subdirektorinya            |

---

## 3. Signed Commits: SSH Key vs. GPG

Git mendukung penandatanganan _commit_ menggunakan **SSH key** (sejak Git 2.34) selain metode klasik **GPG**. Bagi mayoritas engineer modern, **SSH signing** jauh lebih praktis karena memakai kunci yang sama (atau sejenis) dengan kunci autentikasi `git push` tanpa perlu mengelola _GPG keyring_, _expiration subkey_, dan _pinentry daemon_.

### Tabel Perbandingan

| Aspek                            | SSH Signing                                                                                      | GPG Signing                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| **Setup & pemeliharaan**         | Sangat ringkas; cukup 3 baris `git config` dan upload public key ke GitHub sebagai _Signing Key_ | Lebih kompleks; butuh instalasi `gnupg`, manajemen _keychain_, dan pembaruan masa berlaku kunci |
| **Integrasi macOS / Linux / CI** | Mulus dengan `ssh-agent` bawaan OS                                                               | Sering terkendala `gpg-agent` / `pinentry` pada terminal atau container                         |
| **Model kepercayaan**            | Berbasis verifikasi kunci yang terdaftar di akun GitHub / file `allowed_signers`                 | Mendukung _Web of Trust_ dan tanda tangan terdesentralisasi                                     |
| **Rekomendasi umum**             | Pilihan default terbaik untuk alur kerja GitHub harian                                           | Cocok jika organisasi sudah memiliki infrastruktur PKI/GPG terkelola                            |

### Konfigurasi Signed Commits dengan SSH Key

```bash
# 1. Buat SSH key baru (lewati jika sudah memiliki key ed25519)
ssh-keygen -t ed25519 -C "nama@domain.com"

# 2. Arahkan Git untuk menggunakan format SSH sebagai metode signing
git config --global gpg.format ssh

# 3. Tentukan path public key yang digunakan untuk menandatangani commit
git config --global user.signingkey ~/.ssh/id_ed25519.pub

# 4. Aktifkan penandatanganan otomatis untuk setiap commit (dan tag)
git config --global commit.gpgsign true
git config --global tag.gpgsign true
```

Setelah konfigurasi lokal selesai, buka **GitHub Settings → SSH and GPG keys → New SSH key**, lalu pastikan kolom **Key type** dipilih sebagai **Signing Key** (bukan hanya _Authentication Key_).

Untuk memverifikasi hasil tanda tangan pada riwayat _commit_ lokal:

```bash
git log --show-signature -n 3
```

---

## 4. Dependabot untuk Pembaruan Dependensi Berkala

Dependensi yang usang adalah salah satu sumber kerentanan keamanan paling umum. **Dependabot** memindai _manifest_ paket (seperti `package.json`, `go.mod`, atau `.github/workflows/*.yml`) dan membuka Pull Request secara berkala agar versi dependensi tetap mutakhir.

### Contoh `.github/dependabot.yml`

```yaml
version: 2
updates:
  # Memantau pembaruan versi GitHub Actions di .github/workflows/
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "09:00"
      timezone: "Asia/Jakarta"
    labels:
      - "dependencies"
      - "ci"
    commit-message:
      prefix: "ci"

  # Memantau pembaruan dependensi JavaScript/TypeScript
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
    groups:
      dev-dependencies:
        dependency-type: "development"
```

### Konteks Keamanan `dependabot[bot]` pada GitHub Actions

Pull Request yang dibuka oleh `dependabot[bot]` diperlakukan GitHub secara khusus layaknya PR dari _fork_ eksternal demi mencegah serangan _supply-chain_ dari paket pihak ketiga yang disusupi:

- **`GITHUB_TOKEN` bersifat read-only** pada workflow yang dipicu oleh PR `dependabot[bot]` (kecuali menggunakan _event_ berisiko tinggi seperti `pull_request_target` yang harus dihindari tanpa mitigasi ketat).
- **Secrets repositori biasa tidak diberikan** ke PR Dependabot. Jika workflow memang membutuhkan kredensial khusus (misalnya token _private registry_), kredensial tersebut harus didefinisikan secara terpisah di menu **Settings → Secrets and variables → Dependabot**.

---

## 5. Secret Scanning & Push Protection

Kebocoran API key, token cloud, atau _private key_ ke riwayat Git sangat berbahaya: bahkan jika _commit_ dihapus atau di-_force push_, bot pemindai publik sering kali sudah memanen token tersebut dalam hitungan detik.

**Secret Scanning** mendeteksi pola token yang sudah terlanjur masuk ke repositori, sedangkan **Push Protection** bekerja secara proaktif **sebelum commit menyentuh remote**.

```text
Developer                       GitHub Remote (Push Protection)
   │                                           │
   │── git push origin feature/api ───────────▶│
   │                                           │── Scan diff terhadap pola secret
   │                                           │   (AWS, GitHub PAT, Stripe, dll.)
   │                                           │
   │◀── [REMOTE REJECTED: GH013] ──────────────│  (Diblokir sebelum tersimpan!)
   │    Secret terdeteksi di src/config.ts     │
   │                                           │
   │── Hapus secret + amend/rebase commit ────▶│
   │                                           │── Scan ulang: Bersih
   │◀── Push berhasil diterima ────────────────│
```

Jika _Push Protection_ memblokir push Anda:

1. **Jangan langsung memilih bypass** kecuali benar-benar _false positive_ (contoh: _dummy token_ khusus unit test).
2. Cabut (_revoke_) dan rotasi token tersebut jika ada kemungkinan sudah terekspos di tempat lain.
3. Hapus secret dari _commit_ lokal menggunakan `git commit --amend` (jika di commit terakhir) atau `git rebase -i` (jika terkubur di beberapa commit sebelumnya), lalu simpan nilai rahasia melalui _environment variable_ / _secret manager_.

---

## 6. Referensi Nyata di Repositori Ini

Penerapan standar tata kelola dan pemeliharaan otomatis pada repositori ini dapat dilihat langsung pada:

- `.github/CODEOWNERS` — menetapkan pemilik area repositori untuk penugasan reviewer otomatis pada Pull Request.
- `.github/dependabot.yml` — menjadwalkan pemeriksaan pembaruan otomatis untuk ekosistem yang digunakan (termasuk versi _actions_ pada workflow CI).

---

## 7. Jebakan Umum

1. **Mengunggah SSH key hanya sebagai _Authentication Key_, bukan _Signing Key_**
   Di GitHub, _Authentication Key_ dan _Signing Key_ adalah entri terpisah. Jika Anda belum menambahkan public key yang sama dengan tipe **Signing Key**, _commit_ yang sudah ditandatangani secara lokal tetap berstatus _Unverified_ di GitHub.
2. **Salah urutan aturan di `.github/CODEOWNERS`**
   Menaruh aturan wildcard `* @org/core` di baris paling bawah akan menimpa semua aturan spesifik di atasnya, karena evaluasi `CODEOWNERS` memakai prinsip _aturan terakhir menang_.
3. **Menambahkan tim atau username yang tidak memiliki akses _Write_ di `CODEOWNERS`**
   Jika akun atau tim yang ditulis di `CODEOWNERS` salah ketik atau tidak memiliki izin akses memadai ke repositori, GitHub mengabaikan baris tersebut secara diam-diam dan dapat membuat PR macet saat aturan _Require review from Code Owners_ aktif.
4. **Mengaktifkan _strict status checks_ tanpa mengantisipasi antrean merge**
   Pada repositori dengan lalu lintas PR tinggi, mengaktifkan _Require branches to be up to date_ tanpa **Merge Queue** membuat developer harus berkali-kali menekan _Update branch_ setiap kali PR lain di-merge ke `main`.
5. **Menganggap `git revert` sudah menyelesaikan kebocoran secret**
   `git revert` hanya membuat _commit_ baru yang menghapus baris secret — nilai aslinya tetap tersimpan permanen di riwayat _commit_ lama. Begitu secret terlanjur lolos ke remote, langkah wajib pertama adalah **segera revoke dan rotasi kredensial tersebut**.
6. **Mengabaikan peringatan `dependabot[bot]` terkait secrets**
   Saat workflow CI gagal khusus pada PR Dependabot karena _environment variable_ kosong, jangan serta-merta mengubah trigger ke `pull_request_target` untuk "memperbaikinya". Gunakan _Dependabot Secrets_ secara terbatas atau pisahkan _job_ yang tidak membutuhkan secret agar tetap aman.
