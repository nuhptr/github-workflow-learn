# Commits and Tracking: Siklus Perubahan dan Riwayat Kode

## 1. Arsitektur Three Trees

Memahami Git menjadi jauh lebih mudah ketika kita melihatnya sebagai tiga area utama (_Three Trees_) tempat file dan perubahan berpindah:

1. **Working Directory (Working Tree)**: direktori proyek di disk tempat Anda menulis dan mengedit kode sehari-hari.
2. **Staging Area (Index)**: area persiapan sementara tempat Anda memilih perubahan mana saja yang akan dimasukkan ke commit berikutnya.
3. **Local Repository (`.git/` / HEAD)**: database commit permanen yang menyimpan seluruh snapshot sejarah proyek.

```text
+-------------------+    git add <file>     +-------------------+    git commit     +-------------------+
| Working Directory | --------------------> |   Staging Area    | ----------------> | Local Repository  |
|  (Edit files)     |                       |     (Index)       |                   |   (.git / HEAD)   |
+-------------------+ <-------------------- +-------------------+ <---------------- +-------------------+
                       git restore <file>                          git restore --staged <file>
```

Mengapa Staging Area ada? Staging Area memungkinkan Anda membuat **atomic commit**—jika Anda mengedit 5 file untuk 2 tujuan berbeda (misalnya 3 file untuk fitur baru dan 2 file untuk perbaikan bug), Anda bisa men-stage dan men-commit masing-masing kelompok perubahan secara terpisah.

---

## 2. Lifecycle Status File

Setiap file di dalam Working Directory berada pada salah satu dari empat status berikut:

```mermaid
flowchart LR
    Untracked["Untracked"] -->|"git add"| Staged["Staged"]
    Unmodified["Unmodified"] -->|"Edit file"| Modified["Modified"]
    Modified -->|"git add"| Staged
    Staged -->|"git commit"| Unmodified
    Unmodified -->|"git rm"| Untracked
```

| Status         | Arti                                                                              | Contoh Situasi                                             |
| -------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Untracked**  | File baru yang belum pernah dikenal Git                                           | Baru membuat `src/auth.ts` dan belum menjalankan `git add` |
| **Unmodified** | File sudah terlacak dan isinya identik dengan commit `HEAD` terakhir              | Kondisi bersih setelah `git clone` atau `git commit`       |
| **Modified**   | File terlacak yang sudah diubah di Working Directory, namun belum di-stage        | Baru mengedit `src/auth.ts` tanpa menjalankan `git add`    |
| **Staged**     | Perubahan sudah ditandai masuk ke Staging Area, siap direkam di commit berikutnya | Sudah menjalankan `git add src/auth.ts`                    |

---

## 3. Perintah Inti Pelacakan dan Commit

### Inisialisasi dan Cek Status

```bash
# Membuat repositori Git baru di direktori aktif
git init

# Melihat status Working Directory dan Staging Area
git status

# Versi ringkas (sangat berguna saat banyak file berubah)
git status -s
```

### Memilih Perubahan ke Staging Area (`git add`)

```bash
# Stage satu file spesifik
git add src/auth.ts

# Stage seluruh perubahan di direktori aktif dan subdirektorinya
git add .

# Interactive patch staging: memilih perubahan per blok baris (hunk)
# Sangat ideal untuk memisahkan dua concern berbeda di dalam satu file
git add -p src/auth.ts
```

### Membandingkan Perubahan (`git diff`)

```bash
# Membandingkan Working Directory vs Staging Area (perubahan yang BELUM di-stage)
git diff

# Membandingkan Staging Area vs Commit terakhir HEAD (perubahan yang SUDAH di-stage)
git diff --staged
# Alias yang setara: git diff --cached

# Ringkasan file yang berubah beserta jumlah baris ditambah/dihapus
git diff --stat
```

### Merekam Snapshot (`git commit`)

```bash
# Commit dengan pesan satu baris
git commit -m "feat(auth): add password strength validation"

# Membuka editor default untuk menulis subject + body pesan commit yang panjang
git commit
```

### Menjelajahi Riwayat (`git log`)

```bash
# Riwayat ringkas satu baris per commit
git log --oneline

# Riwayat dengan daftar file yang berubah per commit
git log --stat

# Visualisasi graf branch dan merge di terminal
git log --oneline --graph --all --decorate

# Membatasi 5 commit terakhir saja
git log -n 5 --oneline
```

---

## 4. Mengelola `.gitignore`

File `.gitignore` memberi tahu Git file atau pola path mana yang harus diabaikan agar tidak ikut ter-track (seperti dependensi, hasil build, cache OS, dan file rahasia).

Contoh pola `.gitignore` yang umum di proyek modern:

```gitignore
# Dependensi
node_modules/
vendor/

# Build outputs
dist/
build/
.next/

# Environment & rahasia (jangan pernah commit kredensial!)
.env
.env.local
.env.*.local
*.pem

# File sistem operasi & editor
.DS_Store
Thumbs.db
.vscode/
.idea/

# Log & file sementara
*.log
tmp/
```

### Menghapus File yang Terlanjur Ter-track

Menambahkan pola ke `.gitignore` **tidak otomatis** menghentikan pelacakan file yang sudah terlanjur di-commit sebelumnya. Anda harus menghapusnya dari Staging Area/Index tanpa menghapus file fisiknya di disk:

```bash
# Menghapus file dari tracking Git, tetapi file tetap ada di lokal
git rm --cached .env.local

# Untuk folder yang terlanjur ter-track (misal: dist/)
git rm -r --cached dist/

# Rekam penghapusan dari tracking ke dalam commit
git commit -m "chore: stop tracking local env and build artifacts"
```

---

## 5. Standar Conventional Commits v1.0.0

Pesan commit yang baik menjelaskan **mengapa** dan **apa** yang berubah dengan format terstruktur agar mudah dibaca manusia maupun diproses oleh otomatisasi (seperti changelog generator dan semantic versioning).

Format standar **Conventional Commits v1.0.0**:

```text
<type>[optional scope][optional !]: <description>

[optional body]

[optional footer(s)]
```

Aturan penulisan subject: gunakan kalimat imperatif (_add_, _fix_, _remove_), huruf kecil, ringkas (idealnya <= 72 karakter), dan tanpa tanda titik di akhir.

| Type           | Tujuan Penggunaan                                         | Contoh                                              |
| -------------- | --------------------------------------------------------- | --------------------------------------------------- |
| `feat`         | Menambahkan fitur baru (memicu bump **MINOR** di SemVer)  | `feat(cart): support promo code discount`           |
| `fix`          | Memperbaiki bug (memicu bump **PATCH** di SemVer)         | `fix(api): handle null user profile response`       |
| `docs`         | Perubahan dokumentasi saja                                | `docs: update local setup instructions`             |
| `refactor`     | Restrukturisasi kode tanpa mengubah perilaku eksternal    | `refactor(auth): extract token verification helper` |
| `test`         | Menambah atau memperbaiki unit/integration test           | `test(orders): cover empty cart checkout case`      |
| `perf`         | Peningkatan performa                                      | `perf(query): add composite index on orders table`  |
| `chore`        | Maintenance, dependency update, tooling, atau konfigurasi | `chore: configure prettier ignore rules`            |
| `ci` / `build` | Perubahan pipeline CI/CD atau sistem build                | `ci: run typecheck on pull requests`                |

### Menandai Breaking Changes (`!`)

Jika perubahan memutus kompatibilitas mundur (memicu bump **MAJOR** di SemVer), tambahkan `!` setelah type/scope dan/atau sertakan footer `BREAKING CHANGE:`:

```text
feat(api)!: rename user_id response field to userId

BREAKING CHANGE: clients reading `user_id` from GET /v1/profile must migrate to `userId`.
```

---

## 6. Jebakan Umum (Common Pitfalls)

1. **Kebiasaan asal menjalankan `git add .` tanpa memeriksa `git status`**
   Perintah `git add .` bisa tanpa sengaja memasukkan file `.env`, file debug sementara, atau perubahan yang belum selesai. Biasakan selalu menjalankan `git status` dan `git diff --staged` sebelum `git commit`.
2. **Satu commit raksasa berisi puluhan perubahan tidak terkait**
   Commit seperti `"update banyak file"` menyulitkan code review, `git bisect`, dan `git revert`. Pecah perubahan menjadi commit kecil yang atomik; gunakan `git add -p` bila satu file memiliki dua perubahan berbeda.
3. **Mengira `.gitignore` menghapus rahasia dari riwayat Git**
   Jika file `.env` atau API key sempat ter-commit dan ter-push, `git rm --cached` hanya menghapusnya dari commit _terbaru_—isi rahasia tetap ada di commit lama! Segera **rotate/revoke** kredensial tersebut dan bersihkan riwayat jika diperlukan.
4. **Salah membaca output kosong dari `git diff`**
   Jika Anda sudah menjalankan `git add`, perintah `git diff` biasa tidak akan menampilkan apa pun karena Working Directory kini sama dengan Staging Area. Gunakan `git diff --staged` untuk meninjau perubahan yang siap di-commit.
5. **Pesan commit tidak deskriptif (`"fix"`, `"wip"`, `"asdf"`)**
   Enam bulan kemudian, pesan seperti itu tidak memberi konteks apa pun saat debugging insiden produksi. Terapkan Conventional Commits sejak commit pertama.
