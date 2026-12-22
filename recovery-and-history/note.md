# Pemulihan dan Manajemen Riwayat (Recovery & History)

Kesalahan saat bekerja dengan Git—seperti salah pesan commit, commit di branch yang keliru, atau tidak sengaja menghapus perubahan—adalah hal biasa dalam rekayasa perangkat lunak. Kekuatan Git terletak pada koleksi alat pemulihan dan manipulasi riwayatnya yang presisi, selama kita memahami **mana perintah yang aman di shared branch** dan **mana yang hanya boleh dipakai di branch lokal**.

---

## 1. Memperbaiki Commit Terakhir dengan `git commit --amend`

Gunakan `--amend` untuk mengubah pesan commit terakhir atau menyertakan file yang tertinggal tanpa membuat commit baru seperti "lupa add file".

```bash
# 1. Hanya mengubah pesan commit terakhir
git commit --amend -m "feat(auth): validate session expiration"

# 2. Menambahkan file tertinggal ke commit terakhir tanpa mengubah pesan
git add src/auth/validator.ts
git commit --amend --no-edit
```

> **Penting:** `--amend` sebenarnya **mengganti commit lama dengan commit baru** yang memiliki hash SHA-1 berbeda. Gunakan **hanya pada commit lokal yang belum di-push** ke shared branch.

---

## 2. Menyimpan Pekerjaan Sementara dengan `git stash`

Saat sedang mengedit fitur namun tiba-tiba harus berpindah branch untuk menangani _hotfix_, `git stash` menyimpan perubahan yang belum di-commit ke dalam tumpukan (_stack_) sementara dan mengembalikan working directory menjadi bersih.

```text
Working Directory (kotor)
        |
        |  git stash push -m "wip: filter tanggal"
        v
+--------------------------------------------+
|  STASH STACK (LIFO - Last In, First Out)   |
+--------------------------------------------+
|  stash@{0}: wip: filter tanggal   <-- Pop  |
|  stash@{1}: wip: eksperimen layout         |
+--------------------------------------------+
        |
        |  git stash pop   (terapkan & hapus dari stack)
        |  git stash apply (terapkan & simpan di stack)
        v
Working Directory (perubahan kembali)
```

### Perintah Esensial `git stash`

```bash
# Simpan perubahan tracked files dengan pesan deskriptif
git stash push -m "wip: validasi form checkout"

# Sertakan juga untracked files (file baru yang belum pernah di-git add)
git stash push -u -m "wip: tambah utilitas format tanggal"

# Lihat daftar semua stash yang tersimpan
git stash list

# Terapkan stash terbaru lalu hapus dari stack
git stash pop

# Terapkan stash tertentu tanpa menghapusnya dari stack
git stash apply stash@{1}

# Hapus stash tertentu yang sudah tidak dibutuhkan
git stash drop stash@{0}
```

---

## 3. `git reset` vs `git revert`

Keduanya digunakan untuk membatalkan commit, tetapi mekanisme dan tingkat keamanannya sangat berbeda.

### Visualisasi Pergerakan Pointer `HEAD`

```text
KONDISI AWAL:
C1 --- C2 --- C3 (HEAD -> main)

----------------------------------------------------
1. git reset --hard C2  (Menghapus C3 dari riwayat!)
----------------------------------------------------
C1 --- C2 (HEAD -> main)       [C3 tidak lagi dirujuk branch]

----------------------------------------------------
2. git revert C3        (Membuat commit pembalik C4!)
----------------------------------------------------
C1 --- C2 --- C3 --- C4 (HEAD -> main)
                      ^-- C4 berisi kebalikan perubahan C3
```

### Perbandingan Mode `git reset` dan `git revert`

| Perintah                               | Riwayat Commit       | Staging Area (Index)      | Working Directory             | Aman di Shared Branch?   |
| -------------------------------------- | -------------------- | ------------------------- | ----------------------------- | ------------------------ |
| `git reset --soft HEAD~1`              | Mundur 1 commit      | Tetap menyimpan perubahan | Tetap menyimpan perubahan     | Tidak (mengubah riwayat) |
| `git reset --mixed HEAD~1` _(default)_ | Mundur 1 commit      | Dikosongkan (_unstaged_)  | Tetap menyimpan perubahan     | Tidak (mengubah riwayat) |
| `git reset --hard HEAD~1`              | Mundur 1 commit      | Dikosongkan               | **Dihapus permanen**          | Tidak (berbahaya!)       |
| `git revert <hash>`                    | Menambah commit baru | Bersih                    | Perubahan commit lama dibalik | **Ya (selalu aman)**     |

**Aturan praktis:**

- Commit **masih lokal** dan ingin dibatalkan/diperbaiki -> gunakan `git reset --soft` atau `--mixed`.
- Commit **sudah di-push** ke `main` atau branch bersama -> **selalu gunakan `git revert`**.

---

## 4. Menyalin Commit Spesifik dengan `git cherry-pick`

`git cherry-pick <hash>` mengambil perubahan dari satu commit tertentu di branch lain lalu menerapkannya sebagai commit baru di branch aktif.

```text
Kasus nyata: Bug diperbaiki di feature/checkout (C4),
perlu segera dibawa ke main tanpa menggabungkan C3 dan C5.

C1 --- C2 (main)
         \
          C3 --- C4 (fix: hitung pajak) --- C5 (feature/checkout)

PERINTAH:
$ git switch main
$ git cherry-pick C4

HASIL:
C1 --- C2 --- C4' (main)
         \
          C3 --- C4 --- C5 (feature/checkout)
```

Jika terjadi konflik saat _cherry-pick_, selesaikan file lalu jalankan `git cherry-pick --continue` (atau `git cherry-pick --abort` untuk membatalkan).

---

## 5. `git rebase` dan Interactive Rebase

`git rebase` memindahkan basis (_base_) sebuah branch ke commit terbaru dari branch target agar riwayat menjadi linear.

```text
SEBELUM REBASE:
C1 --- C2 --- C3 (main)
         \
          C4 --- C5 (feature/profile)

PERINTAH:
$ git switch feature/profile
$ git rebase main

SESUDAH REBASE:
C1 --- C2 --- C3 (main)
                \
                 C4' --- C5' (feature/profile)
```

### Interactive Rebase (`git rebase -i`)

Digunakan untuk merapikan riwayat commit lokal sebelum membuka Pull Request:

```bash
# Merapikan 4 commit terakhir
git rebase -i HEAD~4
```

Editor akan menampilkan daftar aksi yang bisa dipilih untuk tiap commit:

| Aksi           | Fungsi                                                           |
| -------------- | ---------------------------------------------------------------- |
| `pick` (`p`)   | Pertahankan commit apa adanya                                    |
| `reword` (`r`) | Pertahankan perubahan, ubah pesan commit                         |
| `squash` (`s`) | Gabungkan commit ke commit sebelumnya dan edit pesan gabungan    |
| `fixup` (`f`)  | Gabungkan commit ke commit sebelumnya dan buang pesan commit ini |
| `drop` (`d`)   | Hapus commit beserta perubahannya                                |

### The Golden Rule of Rebasing

> **Jangan pernah melakukan `git rebase` pada commit yang sudah di-push ke branch bersama (seperti `main` atau branch yang sedang dipakai rekan tim).**

Rebase menulis ulang hash commit. Jika orang lain sudah menarik commit lama tersebut, riwayat mereka akan bertabrakan dengan riwayat baru Anda dan memicu duplikasi commit atau konflik massal. Untuk branch fitur pribadi yang hanya Anda kerjakan sendiri dan perlu di-update setelah rebase, gunakan `git push --force-with-lease` (jauh lebih aman daripada `--force` karena menolak menimpa jika ada commit remote tak terduga).

---

## 6. Jaring Pengaman dengan `git reflog`

Setiap kali `HEAD` berpindah—baik lewat `commit`, `reset`, `rebase`, maupun `switch`—Git mencatatnya di **Reference Log (`reflog`)** secara lokal selama minimal 30–90 hari. Artinya, commit yang "hilang" akibat `git reset --hard` atau branch yang tidak sengaja terhapus hampir selalu masih bisa diselamatkan!

```bash
# Lihat riwayat perpindahan HEAD
git reflog

# Contoh output:
# a1b2c3d HEAD@{0}: reset: moving to HEAD~2
# f9e8d7c HEAD@{1}: commit: feat(cart): apply promo code
# 4d5e6f7 HEAD@{2}: commit: feat(cart): add promo input

# Pulihkan ke kondisi sebelum salah reset
git reset --hard f9e8d7c

# Atau buat branch baru untuk menyelamatkan commit tersebut
git switch -c recovery/promo-code f9e8d7c
```

---

## 7. Melacak Bug dengan `git bisect` dan Penandaan Rilis dengan `git tag`

### A. `git bisect` (Binary Search Pencari Bug)

Ketika sebuah bug baru disadari muncul hari ini tetapi terakhir kali diketahui berjalan normal 200 commit lalu, `git bisect` menggunakan _binary search_ ($O(\log n)$) sehingga hanya butuh sekitar 8 langkah untuk menemukan commit persis penyebab regresi.

```bash
# Mulai sesi bisect
git bisect start

# Tandai commit saat ini bermasalah (bad)
git bisect bad

# Tandai commit lama yang diketahui normal (good)
git bisect good v1.2.0

# Git akan otomatis checkout commit di tengah.
# Uji aplikasi/jalankan test, lalu beri tahu Git:
git bisect good   # jika di commit ini bug belum muncul
# atau
git bisect bad    # jika di commit ini bug sudah muncul

# Ulangi hingga Git menampilkan hash commit pertama penyebab bug.
# Setelah selesai, kembalikan HEAD ke posisi semula:
git bisect reset
```

### B. `git tag` dan Semantic Versioning

Tag menandai titik rilis tertentu di riwayat (umumnya pada `main`) menggunakan **Semantic Versioning (`vMAJOR.MINOR.PATCH`)**:

- `MAJOR`: perubahan tidak kompatibel (_breaking changes_).
- `MINOR`: penambahan fitur baru yang tetap _backward-compatible_.
- `PATCH`: perbaikan bug yang _backward-compatible_.

```bash
# Buat annotated tag (direkomendasikan untuk rilis karena menyimpan metadata & pesan)
git tag -a v1.4.0 -m "Release v1.4.0"

# Lihat daftar tag
git tag -l

# Push tag spesifik ke remote
git push origin v1.4.0
```

---

## 8. Jebakan Umum (Common Pitfalls)

- **Menggunakan `git reset --hard` Tanpa Menyadari File Belum Di-commit**: `git reflog` hanya bisa memulihkan perubahan yang **pernah di-commit** (atau di-stash). Perubahan di working directory yang belum pernah di-commit akan hilang permanen saat `--hard` dijalankan.
- **Menjalankan `git push --force` ke `main`**: Dapat menghapus pekerjaan seluruh tim. Selalu aktifkan _Branch Protection Rules_ di GitHub dan gunakan `--force-with-lease` hanya di branch pribadi.
- **Lupa Isi Stash yang Menumpuk**: Menyimpan puluhan stash tanpa pesan (`git stash` polos) membuat Anda lupa konteksnya berminggu-minggu kemudian. Biasakan selalu memberi pesan dengan `git stash push -m "..."`.
- **Rebase di Atas Shared Branch**: Mengubah hash commit yang sudah dipakai rekan tim menyebabkan graf riwayat ganda dan konflik yang membingungkan.
- **Mengira `git revert` Menghapus Rahasia (Secret/API Key)**: `git revert` hanya menambah commit baru; secret lama tetap tersimpan di commit sebelumnya. Jika rahasia terlanjur di-push, segera **revoke/rotasi kredensial** tersebut terlebih dahulu.
