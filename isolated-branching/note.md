# Isolated Branching: Pointer, HEAD, dan Simplified Git-Flow

## 1. Bagaimana Branch Bekerja Secara Internal

Di banyak VCS lama, membuat branch berarti menyalin seluruh isi folder proyek ke direktori baru—lambat dan boros disk. Di Git, **branch hanyalah sebuah file teks kecil berukuran 41 byte** (40 karakter commit hash SHA-1 + 1 karakter newline) yang bertindak sebagai **lightweight movable pointer** ke sebuah commit.

Selain branch, Git memiliki pointer khusus bernama **`HEAD`** yang menunjukkan di mana posisi Anda bekerja saat ini. Secara normal, `HEAD` menunjuk ke nama branch aktif (bukan langsung ke commit), dan branch itulah yang menunjuk ke commit terakhirnya.

```text
Kondisi awal di branch 'main':
  [C1] <--- [C2] <--- [C3]
                        ^
                      main
                        ^
                      HEAD

Setelah 'git switch -c feature/search' dan membuat 1 commit baru (C4):
  [C1] <--- [C2] <--- [C3] <--- [C4]
                        ^         ^
                      main   feature/search
                                  ^
                                HEAD

Jika pindah balik ke 'main' ('git switch main') dan membuat commit C5:
                        +--- [C4]  (feature/search)
                       /
  [C1] <--- [C2] <--- [C3] <--- [C5]  (main) <-- HEAD
```

Perhatikan bahwa `C3` tetap menjadi _common ancestor_ (leluhur bersama), sedangkan `feature/search` dan `main` kini bergerak independen tanpa saling mengganggu.

---

## 2. Membuat, Berpindah, Rename, dan Menghapus Branch

Sejak Git 2.23, perintah modern **`git switch`** direkomendasikan menggantikan `git checkout` untuk operasi branch karena maknanya lebih jelas dan tidak ambigu (tidak tercampur dengan restore file).

| Kebutuhan                             | Perintah Modern                         | Catatan                                                    |
| ------------------------------------- | --------------------------------------- | ---------------------------------------------------------- |
| Membuat branch baru & langsung pindah | `git switch -c feature/auth`            | Setara dengan `git checkout -b feature/auth`               |
| Berpindah ke branch yang sudah ada    | `git switch main`                       | Gagal aman jika ada perubahan bentrok di Working Directory |
| Berpindah ke branch sebelumnya        | `git switch -`                          | Shortcut cepat bolak-balik dua branch terakhir             |
| Melihat semua branch (lokal + remote) | `git branch -a`                         | Tambah `-v` untuk melihat commit terakhir tiap branch      |
| Mengganti nama branch aktif           | `git branch -m nama-baru`               | Untuk branch lain: `git branch -m lama baru`               |
| Menghapus branch lokal (aman)         | `git branch -d feature/auth`            | Menolak hapus jika branch belum ter-merge                  |
| Menghapus branch lokal (paksa)        | `git branch -D feature/experimen`       | Memaksa hapus meski belum ter-merge (hati-hati!)           |
| Menghapus branch di remote            | `git push origin --delete feature/auth` | Menghapus pointer branch di server GitHub                  |

Contoh urutan kerja lengkap:

```bash
# Pastikan mulai dari 'main' yang mutakhir
git switch main
git pull origin main

# Buat branch terisolasi untuk fitur baru
git switch -c feature/user-settings

# Cek daftar seluruh branch dan posisi HEAD (*)
git branch -a -v
```

---

## 3. Detached `HEAD` State

**Detached `HEAD`** terjadi ketika `HEAD` menunjuk **langsung ke sebuah commit hash** (atau tag / remote-tracking branch seperti `origin/main`), alih-alih menunjuk ke nama branch lokal.

```text
Normal HEAD:                          Detached HEAD:
  [C1] <--- [C2] <--- [C3]              [C1] <--- [C2] <--- [C3]
                        ^                           ^         ^
                      main                        HEAD      main
                        ^
                      HEAD
```

### Penyebab Umum Detached `HEAD`

- Menjalankan `git checkout <commit-hash>` atau `git switch --detach <commit-hash>` untuk menginspeksi kode lama.
- Menjalankan `git checkout v1.0.0` (berpindah ke tag).
- Menjalankan `git checkout origin/main` tanpa membuat branch lokal.

### Cara Menyelamatkan Commit dari Detached `HEAD`

Membaca kode dalam kondisi detached `HEAD` sepenuhnya aman. Namun, jika Anda terlanjur membuat commit baru (`C4`) saat detached `HEAD`, commit tersebut tidak dimiliki oleh branch mana pun—jika Anda langsung berpindah ke `main`, `C4` menjadi _orphaned_ dan suatu saat bisa dihapus oleh garbage collector Git.

Cara menyelamatkannya sangat sederhana—buat branch baru di posisi saat ini sebelum berpindah:

```bash
# Opsi A: Anda masih berada di detached HEAD dengan commit baru
git switch -c fix/rescue-detached-work

# Opsi B: Anda sudah terlanjur pindah ke 'main' dan kehilangan jejak commit
git reflog                     # Cari hash commit yang tadi dibuat (misal: a1b2c3d)
git switch -c fix/rescue a1b2c3d
```

---

## 4. Simplified Git-Flow

Git-Flow klasik memakai dua branch jangka panjang (`main` dan `develop`), yang sering menimbulkan overhead merge berlebih pada tim modern dengan CI/CD cepat. **Simplified Git-Flow** menyederhanakannya menjadi **satu long-lived branch (`main`)** ditambah **short-lived branches** sesuai tujuan pekerjaan.

```mermaid
flowchart LR
    Main1["main (v1.0.0)"] --> Feat["feature/payment-api"]
    Main1 --> Fix["hotfix/login-crash"]
    Fix -->|"PR & Merge"| Main2["main (v1.0.1)"]
    Feat -->|"PR & Merge"| Main3["main (v1.1.0)"]
```

### Konvensi Penamaan Branch (lowercase kebab-case)

| Prefix Branch     | Tujuan                                                       | Contoh                     |
| ----------------- | ------------------------------------------------------------ | -------------------------- |
| `main`            | Satu-satunya long-lived branch; selalu bersih dan siap rilis | `main`                     |
| `feature/<nama>`  | Pengembangan fitur, modul, atau peningkatan baru             | `feature/oauth-login`      |
| `fix/<nama>`      | Perbaikan bug rutin non-darurat                              | `fix/pagination-offset`    |
| `hotfix/<nama>`   | Perbaikan bug kritis/mendesak di produksi                    | `hotfix/checkout-timeout`  |
| `docs/<nama>`     | Pembaruan dokumentasi atau panduan                           | `docs/api-endpoints`       |
| `chore/<nama>`    | Maintenance, dependency, linting, konfigurasi                | `chore/upgrade-typescript` |
| `release/<versi>` | _(Opsional)_ Stabilisasi akhir sebelum tagging rilis         | `release/v1.2.0`           |

### Prinsip Eksekusi Simplified Git-Flow

1. **Selalu branch dari `main` terbaru**: jangan menumpuk branch fitur baru di atas branch fitur lain yang belum disetujui kecuali benar-benar bergantung.
2. **Selesaikan lewat Pull Request**: setiap short-lived branch digabung kembali ke `main` melalui PR dengan review dan CI checks yang lulus.
3. **Umur branch singkat**: semakin lama branch hidup terpisah dari `main`, semakin besar risiko _merge conflict_. Pecah fitur besar menjadi PR kecil yang inkremental.
4. **Tag rilis dengan SemVer**: tandai milestone di `main` menggunakan tag Semantic Versioning (`v1.0.0`, `v1.1.0`, `v1.1.1`).

---

## 5. Jebakan Umum (Common Pitfalls)

1. **Lupa pindah dari `main` sebelum mulai coding fitur baru**
   Jika Anda belum sempat commit, cukup jalankan `git switch -c feature/nama-fitur`—perubahan di Working Directory akan ikut terbawa ke branch baru. Jika sudah terlanjur commit di `main`, buat branch baru dari posisi sekarang (`git branch feature/nama-fitur`), lalu kembalikan `main` ke commit sebelumnya (`git reset --hard origin/main`).
2. **Membuat branch baru dari branch fitur lain tanpa sadar**
   Akibatnya PR branch kedua membawa seluruh commit dari branch pertama dan menjadi kotor saat review. Selalu verifikasi posisi aktif dengan `git branch --show-current` atau pindah ke `main` terlebih dahulu sebelum `git switch -c`.
3. **Berpindah branch saat ada perubahan belum di-commit yang bentrok**
   Git akan menolak `git switch` agar pekerjaan Anda tidak tertimpa. Simpan sementara perubahan menggunakan `git stash push -m "wip"` atau selesaikan commit terlebih dahulu sebelum berpindah branch.
4. **Salah menggunakan `git branch -D` tanpa memastikan status merge**
   Flag `-D` (huruf besar) memaksa penghapusan branch beserta referensi commit yang belum pernah digabungkan. Selalu biasakan memakai `-d` (huruf kecil) terlebih dahulu sebagai pengaman.
5. **Panik saat melihat pesan `You are in 'detached HEAD' state`**
   Detached `HEAD` bukan error fatal. Jika Anda hanya melihat-lihat kode lama, cukup kembali dengan `git switch main`. Jika Anda membuat commit yang ingin disimpan, buat branch baru dengan `git switch -c <nama-branch>`.
