# GitHub and Remotes: Kolaborasi dan Sinkronisasi Repositori

## 1. Perbedaan Git vs GitHub

Pemula sering menyamakan Git dengan GitHub, padahal keduanya memiliki peran yang sangat berbeda:

| Aspek                | Git                                         | GitHub                                                                 |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------- |
| **Jenis**            | Command-line tool / DVCS lokal              | Platform hosting & kolaborasi berbasis cloud                           |
| **Lokasi Eksekusi**  | Berjalan di komputer lokal Anda             | Berjalan di server GitHub (web & API)                                  |
| **Koneksi Internet** | Tidak wajib untuk commit, branch, diff, log | Wajib untuk push, pull, PR, dan fitur web                              |
| **Fitur Utama**      | Versioning, branching, merging, history     | Pull Requests, Code Review, Issues, Actions (CI/CD), Branch Protection |
| **Alternatif**       | Mercurial, Jujutsu (jj)                     | GitLab, Bitbucket, Codeberg, Gitea                                     |

Ringkasnya: **Git** mengelola riwayat kode di mesin Anda, sedangkan **GitHub** menyediakan repositori remote bersama dan alur kerja kolaborasi tim di atas Git.

---

## 2. Anatomi Remote: `origin`, `upstream`, dan Tracking Branches

**Remote** adalah alias (nama pendek) yang merujuk ke URL repositori Git lain di jaringan.

- **`origin`**: nama konvensi default untuk remote utama milik Anda (otomatis dibuat saat `git clone`).
- **`upstream`**: nama konvensi untuk repositori asli/induk ketika Anda bekerja dari hasil **fork** (biasanya pada proyek open-source).
- **Remote-tracking branch (`origin/main`)**: pointer _read-only_ di repositori lokal yang mencatat posisi terakhir branch `main` di remote `origin` saat terakhir kali Anda berkomunikasi dengan server.

```text
Local Repository (Mesin Anda)               Remote Repository (GitHub)
-----------------------------               --------------------------
main         --> [C3] (kerja lokal)
origin/main  --> [C2] (snapshot terakhir)   main --> [C2]
```

Saat Anda membuat commit baru secara lokal (`C3`), `main` maju ke `C3`, sementara `origin/main` tetap di `C2` sampai Anda melakukan `git push`.

---

## 3. Autentikasi Aman: SSH Key (`ed25519`) vs HTTPS PAT

GitHub tidak lagi mendukung password akun biasa untuk operasi Git via terminal. Pilih salah satu metode autentikasi aman berikut:

| Kriteria                       | SSH Key (`ed25519`)                                          | HTTPS + Personal Access Token (PAT)                           |
| ------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------- |
| **Format URL Remote**          | `git@github.com:user/repo.git`                               | `https://github.com/user/repo.git`                            |
| **Kenyamanan Harian**          | Sangat nyaman (tanpa token berulang via `ssh-agent`)         | Praktis jika dibantu credential manager / GitHub CLI          |
| **Keamanan & Kontrol**         | Kriptografi asimetris; private key tidak pernah keluar mesin | Fine-grained PAT mendukung pembatasan per-repo & masa berlaku |
| **Firewall / Jaringan Kantor** | Port 22 kadang diblokir (bisa fallback ke port 443)          | Hampir selalu lolos firewall karena memakai port 443          |

### Setup Cepat SSH Key (`ed25519`)

```bash
# 1. Buat pasangan kunci SSH baru dengan algoritma ed25519
ssh-keygen -t ed25519 -C "email.anda@example.com"

# 2. Jalankan ssh-agent dan daftarkan private key
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# 3. Salin public key (lalu tempel di GitHub -> Settings -> SSH and GPG keys)
cat ~/.ssh/id_ed25519.pub

# 4. Uji koneksi ke GitHub
ssh -T git@github.com
```

---

## 4. Alur Kerja Harian dengan Remote

### Clone dan Manajemen Remote

```bash
# Menyalin repositori remote ke lokal (otomatis mengatur remote 'origin')
git clone git@github.com:username/project-name.git

# Melihat daftar remote beserta URL fetch dan push
git remote -v

# Menambahkan remote pada repositori lokal yang baru di-init
git remote add origin git@github.com:username/project-name.git

# Mengubah URL remote (misal dari HTTPS ke SSH)
git remote set-url origin git@github.com:username/project-name.git
```

### Perbedaan `git fetch` vs `git pull`

Ini adalah salah satu konsep paling penting dalam bekerja dengan remote:

- **`git fetch`**: mengunduh commit dan ref terbaru dari remote ke remote-tracking branch (`origin/main`), **tanpa menyentuh** Working Directory atau local branch Anda. Sangat aman untuk meninjau perubahan tim terlebih dahulu.
- **`git pull`**: pada dasarnya adalah `git fetch` diikuti langsung oleh `git merge` (atau `git rebase` jika dikonfigurasi) ke branch lokal aktif Anda.

```text
Kondisi Awal:
  Remote (origin):  A --- B --- C --- D   (main)
  Local:            A --- B               (main, origin/main)

Setelah 'git fetch origin':
  Local:            A --- B               (main)
                           \
                            C --- D       (origin/main)
  (Working Directory tetap aman di B; Anda bisa cek 'git diff main origin/main')

Setelah 'git pull origin main' (fetch + merge):
  Local:            A --- B --- C --- D   (main, origin/main)
  (Branch lokal 'main' langsung digabungkan hingga D)
```

### Mengirim Perubahan (`git push`)

```bash
# Push pertama kali dari branch baru sekaligus mengatur upstream tracking (-u)
git push -u origin feature/login-form

# Push berikutnya di branch yang sama cukup mengetik:
git push
```

Flag `-u` (`--set-upstream`) mengikat branch lokal `feature/login-form` dengan `origin/feature/login-form`, sehingga `git status`, `git pull`, dan `git push` otomatis mengetahui pasangannya.

---

## 5. Fork & Sync Workflow untuk Kontribusi Open-Source

Saat berkontribusi ke repositori open-source yang tidak memberi Anda izin push langsung, gunakan alur **Fork & Sync**:

```mermaid
flowchart LR
    Upstream["Upstream Repo (Org Asli)"] -->|"1. Fork di GitHub"| Origin["Origin Repo (Akun Anda)"]
    Origin -->|"2. git clone"| Local["Local Repo"]
    Upstream -->|"3. git fetch upstream"| Local
    Local -->|"4. git push origin feature/x"| Origin
    Origin -->|"5. Open Pull Request"| Upstream
```

Langkah perintah di terminal:

```bash
# 1. Clone fork milik Anda sendiri
git clone git@github.com:username-anda/open-source-repo.git
cd open-source-repo

# 2. Daftarkan repositori asli sebagai 'upstream'
git remote add upstream git@github.com:org-asli/open-source-repo.git
git remote -v

# 3. Sinkronkan branch 'main' lokal dengan 'upstream/main' sebelum mulai fitur baru
git switch main
git fetch upstream
git merge upstream/main
git push origin main

# 4. Buat branch fitur, commit, lalu push ke 'origin' (fork Anda)
git switch -c fix/typo-readme
# ... edit & commit ...
git push -u origin fix/typo-readme
# Lalu buka Pull Request di GitHub dari fork Anda -> upstream/main
```

---

## 6. Branch Protection Rules di GitHub

Untuk menjaga branch `main` selalu stabil dan siap rilis di proyek tim maupun produksi, aktifkan **Branch Protection Rules** (atau _Repository Rulesets_) di GitHub (`Settings -> Branches / Rules`):

- **Require a pull request before merging**: melarang `git push` langsung ke `main`; semua perubahan wajib lewat PR.
- **Require approvals**: mewajibkan minimal 1–2 persetujuan _code review_ dari anggota tim.
- **Require status checks to pass**: memastikan CI (unit test, linter, typecheck, build) lulus sebelum tombol Merge aktif.
- **Block force pushes & deletions**: mencegah siapa pun menulis ulang riwayat `main` atau menghapus branch utama secara tidak sengaja.
- **Require conversation resolution**: semua komentar review pada PR harus diselesaikan sebelum merge.

---

## 7. Jebakan Umum (Common Pitfalls)

1. **Menjalankan `git push --force` di branch bersama (`main` atau branch kolaborasi)**
   Force push menimpa riwayat di remote dan bisa menghapus commit rekan tim. Jika memang terpaksa melakukan force push di branch fitur pribadi setelah rebase, selalu gunakan `git push --force-with-lease` yang gagal secara aman bila ada commit baru di remote yang belum Anda fetch.
2. **Error `rejected (non-fast-forward)` saat `git push`**
   Ini terjadi karena remote memiliki commit baru yang belum ada di lokal Anda. Jangan langsung force push—lakukan `git fetch` lalu `git pull --rebase` (atau `git pull`), selesaikan konflik jika ada, baru `git push` ulang.
3. **Menyalin URL HTTPS padahal sudah menyiapkan SSH Key**
   Akibatnya Git tetap meminta username/token saat push. Periksa dengan `git remote -v` dan pastikan URL diawali `git@github.com:` jika ingin menggunakan SSH.
4. **Lupa menyinkronkan `main` dengan `upstream` sebelum membuat branch baru**
   Membuat branch fitur dari `main` yang sudah tertinggal jauh dari `upstream/main` akan menghasilkan merge conflict yang tidak perlu saat membuka Pull Request.
5. **Menganggap `git fetch` langsung memperbarui file di editor**
   `git fetch` hanya memperbarui `origin/<branch>`. Anda tetap perlu melakukan `git merge origin/main` atau `git pull` agar perubahan masuk ke Working Directory.
