# Basics and Setup: Fondasi Git dan Konfigurasi Awal

## 1. Apa itu Git dan Mengapa VCS Penting?

**Version Control System (VCS)** adalah sistem yang merekam setiap perubahan pada kumpulan file dari waktu ke waktu sehingga kita dapat meninjau riwayat, membandingkan versi, kembali ke kondisi sebelumnya, dan berkolaborasi tanpa saling menimpa pekerjaan.

**Git** adalah Distributed Version Control System (DVCS) yang dirancang untuk kecepatan, integritas data, dan dukungan penuh terhadap alur kerja non-linear (banyak branch paralel). Tanpa VCS, proyek perangkat lunak cepat terjebak pada anti-pattern klasik seperti `final_v2_revisi_fix_beneran.zip`.

Manfaat utama Git dalam rekayasa perangkat lunak modern:

- **Jejak audit lengkap**: setiap baris kode memiliki catatan siapa yang mengubah, kapan diubah, dan alasan perubahannya.
- **Keamanan eksperimen**: membuat fitur baru atau refactor besar dapat dilakukan di branch terisolasi tanpa merusak kode produksi.
- **Pemulihan cepat**: jika sebuah rilis memunculkan bug kritis, kita dapat mengidentifikasi commit penyebabnya dan melakukan rollback secara deterministik.
- **Kolaborasi paralel**: banyak engineer dapat bekerja pada repositori yang sama secara bersamaan, bahkan saat offline.

---

## 2. Distributed VCS (Git) vs Centralized VCS (SVN)

Pada **Centralized VCS** (seperti Subversion/SVN), hanya ada satu server pusat yang menyimpan seluruh riwayat versi. Klien hanya mengunduh salinan kerja terbaru (_working copy_). Sebaliknya, pada **Distributed VCS** (Git), setiap developer memiliki salinan penuh repositori beserta seluruh riwayat commit di mesin lokalnya.

```text
Centralized VCS (SVN)                 Distributed VCS (Git)

    +---------------+                     +---------------+
    | Central Server|                     | Remote Repo   |
    | (Full History)|                     | (Full History)|
    +-------+-------+                     +-------+-------+
            |                                     |
     +------+------+                       +------+------+
     |             |                       |             |
+----+----+   +----+----+             +----+----+   +----+----+
| Dev A   |   | Dev B   |             | Dev A   |   | Dev B   |
| (Files) |   | (Files) |             | (Full   |   | (Full   |
+---------+   +---------+             | History)|   | History)|
                                      +---------+   +---------+
```

| Aspek                       | Centralized VCS (SVN)                          | Distributed VCS (Git)                                               |
| --------------------------- | ---------------------------------------------- | ------------------------------------------------------------------- |
| **Lokasi Riwayat**          | Tersimpan penuh hanya di server pusat          | Setiap clone menyimpan riwayat lengkap di lokal                     |
| **Kerja Offline**           | Sangat terbatas; commit butuh koneksi server   | Penuh; commit, branch, diff, log berjalan 100% lokal                |
| **Kecepatan Operasi**       | Bergantung pada latensi jaringan               | Sangat cepat karena hampir semua operasi lokal                      |
| **Single Point of Failure** | Jika server rusak tanpa backup, riwayat hilang | Setiap mesin developer berfungsi sebagai full backup                |
| **Branching & Merging**     | Berat (menyalin direktori di server)           | Sangat ringan (pointer 41-byte ke commit hash)                      |
| **Integritas Data**         | Tidak berbasis hash kriptografis menyeluruh    | Setiap objek di-hash (SHA-1/SHA-256); koruptasi langsung terdeteksi |

---

## 3. Snapshot Model vs Delta Model

Banyak VCS tradisional menyimpan perubahan sebagai daftar **delta** (selisih berbasis file dari versi awal). Git menggunakan pendekatan berbeda: **Snapshot Model**.

Setiap kali Anda melakukan `commit`, Git mengambil potret (_snapshot_) seluruh struktur file proyek pada saat itu. Agar efisien, file yang tidak berubah tidak disimpan ulang—Git hanya menyimpan referensi (_pointer_) ke blob file sebelumnya yang identik.

```text
Delta Model (VCS Tradisional):
  File A  --> [v1] --> [+delta1] --> [+delta2] --> [+delta3]
  File B  --> [v1] ----------------> [+delta1]
  File C  --> [v1] --> [+delta1] ----------------> [+delta2]
  (Untuk merekonstruksi v4, sistem harus menerapkan delta satu per satu)

Snapshot Model (Git):
  Commit 1:  [File A v1]   [File B v1]   [File C v1]
  Commit 2:  [File A v2]   (link B v1)   [File C v2]
  Commit 3:  (link A v2)   [File B v2]   (link C v2)
  Commit 4:  [File A v3]   (link B v2)   [File C v3]
  (Setiap commit adalah potret utuh yang siap dibuka seketika)
```

Karena sifat snapshot berbasis konten ini, berpindah branch atau memeriksa kondisi proyek pada commit berbulan-bulan lalu berlangsung dalam hitungan milidetik.

---

## 4. Instalasi Git dan Verifikasi

### macOS (Homebrew)

```bash
brew install git
```

### Linux (Ubuntu / Debian APT)

```bash
sudo apt update
sudo apt install -y git
```

### Windows

Gunakan **winget** (disarankan) atau installer resmi **Git for Windows** (yang juga menyertakan Git Bash):

```powershell
winget install --id Git.Git -e --source winget
```

### Verifikasi Instalasi

```bash
git --version
# Contoh output: git version 2.47.1
```

---

## 5. Konfigurasi Awal Git

Git membaca konfigurasi dari tiga tingkat prioritas (dari terendah ke tertinggi):

| Level      | Flag       | Lokasi File      | Cakupan                                     |
| ---------- | ---------- | ---------------- | ------------------------------------------- |
| **System** | `--system` | `/etc/gitconfig` | Semua user di mesin                         |
| **Global** | `--global` | `~/.gitconfig`   | Semua repositori milik user aktif           |
| **Local**  | `--local`  | `.git/config`    | Hanya repositori saat ini (override global) |

Konfigurasi wajib sebelum membuat commit pertama:

```bash
# 1. Identitas author (tercatat permanen di setiap commit)
git config --global user.name "Nama Lengkap Anda"
git config --global user.email "email.anda@example.com"

# 2. Standarisasi nama default branch menjadi 'main'
git config --global init.defaultBranch main

# 3. Atur default editor untuk pesan commit & interactive rebase
git config --global core.editor "code --wait"   # VS Code
# Alternatif terminal: git config --global core.editor "vim"

# 4. (Opsional tapi direkomendasikan) Normalisasi line endings
# macOS / Linux:
git config --global core.autocrlf input
# Windows:
# git config --global core.autocrlf true
```

Memeriksa seluruh konfigurasi aktif beserta sumber filenya:

```bash
git config --list --show-origin
```

---

## 6. Anatomi Folder `.git/`

Saat Anda menjalankan `git init` atau `git clone`, Git membuat direktori tersembunyi `.git/`. Seluruh database repositori tinggal di dalam folder ini—menghapus folder `.git/` berarti menghapus seluruh riwayat versi lokal.

```text
.git/
├── HEAD            # Pointer ke branch aktif saat ini (misal: ref: refs/heads/main)
├── config          # Konfigurasi lokal repositori (remote URL, user override, dll.)
├── index           # File biner Staging Area (daftar snapshot yang siap di-commit)
├── objects/        # Object database Git: blob (isi file), tree (folder), commit, tag
│   ├── info/
│   └── pack/       # Objek terkompresi (packfiles) hasil garbage collection
├── refs/           # Pointer bernama yang mengarah ke commit hash
│   ├── heads/      # Local branches (misal: refs/heads/main)
│   ├── remotes/    # Remote-tracking branches (misal: refs/remotes/origin/main)
│   └── tags/       # Tags rilis (misal: refs/tags/v1.0.0)
├── hooks/          # Script otomatisasi lifecycle (pre-commit, commit-msg, pre-push)
└── logs/           # Riwayat pergerakan HEAD & refs (sumber data 'git reflog')
```

Hubungan internal antar-objek di dalam `.git/objects/`:

```mermaid
flowchart LR
    HEAD["HEAD"] --> Ref["refs/heads/main"]
    Ref --> Commit["Commit Object (metadata + parent)"]
    Commit --> Tree["Tree Object (struktur direktori)"]
    Tree --> Blob1["Blob (isi index.ts)"]
    Tree --> Blob2["Blob (isi readme.md)"]
```

---

## 7. Jebakan Umum (Common Pitfalls)

1. **Email commit tidak cocok dengan akun GitHub**
   Jika `user.email` di konfigurasi Git berbeda dengan email terverifikasi di GitHub, commit tetap masuk tetapi tidak terhubung ke profil atau contribution graph Anda. Pastikan keduanya identik, atau set override per repositori kerja menggunakan `git config --local user.email "kerja@perusahaan.com"`.
2. **Menjalankan `git init` di dalam direktori home (`~`) atau nested repo**
   Membuat `.git/` di folder home membuat seluruh mesin dianggap satu repositori, dan membuat `.git/` di dalam subfolder proyek yang sudah punya `.git/` menciptakan _embedded repository_ yang membingungkan. Selalu periksa dengan `git rev-parse --show-toplevel` sebelum `git init`.
3. **Mengedit file di dalam `.git/objects/` secara manual**
   Objek Git bersifat _immutable_ dan terikat checksum kriptografis. Jangan pernah memodifikasi isi `.git/objects/` secara langsung karena akan merusak integritas repositori.
4. **Lupa flag `--wait` saat mengatur VS Code sebagai `core.editor`**
   Tanpa `--wait`, perintah `code` langsung selesai di latar belakang sehingga Git mengira Anda menutup editor dengan pesan commit kosong dan membatalkan commit.
5. **Perbedaan Line Endings (`CRLF` vs `LF`) lintas OS**
   Tim campuran Windows dan macOS/Linux sering mengalami _phantom diff_ di mana seluruh file terlihat berubah padahal hanya karakter baris baru yang berbeda. Atur `core.autocrlf` dan tambahkan file `.gitattributes` di repositori untuk konsistensi tim.
