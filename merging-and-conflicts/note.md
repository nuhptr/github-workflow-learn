# Merging dan Penyelesaian Konflik (Merging & Conflicts)

Penggabungan (_merging_) adalah inti dari kolaborasi paralel di Git. Setiap kali sebuah fitur selesai dikerjakan di _feature branch_, perubahan tersebut perlu diintegrasikan kembali ke branch utama (`main`). Memahami cara kerja mekanisme merge secara internal membantu tim menjaga riwayat commit tetap bersih sekaligus menyelesaikan _merge conflict_ dengan tenang dan sistematis.

---

## 1. Fast-Forward Merge vs Three-Way Merge Commit

Git memilih strategi merge secara otomatis berdasarkan struktur graf commit di antara branch target dan branch sumber.

### A. Fast-Forward Merge

Terjadi ketika branch target (`main`) **belum memiliki commit baru** sejak branch fitur (`feature/login`) bercabang. Git tidak perlu membuat commit baru; ia cukup menggeser pointer `main` maju ke commit terakhir milik `feature/login`.

```text
SEBELUM MERGE (main tidak bergerak sejak C2):

C1 --- C2 (main)
         \
          C3 --- C4 (feature/login)

PERINTAH:
$ git switch main
$ git merge feature/login

SESUDAH FAST-FORWARD MERGE:

C1 --- C2 --- C3 --- C4 (main, feature/login)
```

### B. Three-Way Merge Commit

Terjadi ketika kedua branch sudah **berkembang secara paralel** (divergen). Karena `main` memiliki commit baru (`C5`) yang tidak ada di `feature/login`, Git membandingkan tiga titik (_three-way_): **common ancestor** (`C2`), ujung `main` (`C5`), dan ujung `feature/login` (`C4`). Hasilnya digabung ke dalam satu **merge commit** baru (`M1`) yang memiliki dua _parent_.

```text
SEBELUM MERGE (kedua branch sudah divergen):

          C5 (main)
         /
C1 --- C2
         \
          C3 --- C4 (feature/login)

PERINTAH:
$ git switch main
$ git merge feature/login

SESUDAH THREE-WAY MERGE:

          C5 ----------\
         /              \
C1 --- C2                M1 (main)
         \              /
          C3 --- C4 ---/  (feature/login)
```

### Perbandingan Strategi Merge

| Aspek              | Fast-Forward Merge                                       | Three-Way Merge Commit                                  |
| ------------------ | -------------------------------------------------------- | ------------------------------------------------------- |
| **Syarat**         | Branch target belum memiliki commit baru                 | Kedua branch sudah divergen                             |
| **Commit Baru**    | Tidak ada (hanya memindahkan pointer)                    | Membuat 1 merge commit dengan 2 parent                  |
| **Bentuk Riwayat** | Linear dan datar                                         | Mempertahankan jejak percabangan asli                   |
| **Opsi Paksa**     | `git merge --ff-only <branch>` (gagal jika tidak linear) | `git merge --no-ff <branch>` (selalu buat merge commit) |
| **Kelebihan**      | Log mudah dibaca secara kronologis                       | Jelas terlihat kapan suatu fitur digabungkan            |

> **Tip:** Jika ingin memaksa pembuatan merge commit meskipun kondisinya bisa _fast-forward_ (misalnya untuk menandai batas rilis fitur), gunakan `git merge --no-ff feature/login`.

---

## 2. Mengapa Merge Conflict Terjadi?

Git sangat cerdas dalam menggabungkan perubahan di file yang berbeda, bahkan di baris yang berbeda pada file yang sama. _Merge conflict_ **hanya terjadi** ketika Git tidak dapat memutuskan secara otomatis perubahan mana yang benar.

Dua skenario paling umum penyebab konflik:

1. **Perubahan Paralel pada Baris yang Sama (Modify vs Modify)**
   Dua branch memodifikasi baris kode yang persis sama (atau saling berdekatan) pada file yang sama dengan isi berbeda.
2. **Hapus vs Ubah (Delete vs Modify)**
   Satu branch menghapus sebuah file, sementara branch lain justru memodifikasi isi file tersebut.

```mermaid
flowchart TD
    A["Common Ancestor (C2)<br/>timeout = 3000"] --> B["Branch main (C5)<br/>timeout = 5000"]
    A --> C["Branch feature/retry (C4)<br/>timeout = 10000"]
    B --> D{"git merge feature/retry"}
    C --> D
    D --> E["CONFLICT: Baris sama diubah berbeda.<br/>Git meminta keputusan manusia."]
```

---

## 3. Membaca Conflict Markers

Saat konflik terjadi, Git menghentikan proses merge sementara dan menandai file yang bermasalah dengan tiga simbol pembatas (_conflict markers_):

- `<<<<<<< HEAD`: Awal blok perubahan dari branch yang sedang aktif saat ini (target merge).
- `=======`: Garis pemisah antara versi lokal (`HEAD`) dan versi masuk (_incoming_).
- `>>>>>>> <branch-name>`: Akhir blok perubahan dari branch yang sedang digabungkan.

### Contoh Nyata Conflict pada File Konfigurasi

Misalkan `src/config/http.ts` mengalami konflik saat menggabungkan `feature/retry-policy` ke `main`:

```ts
export const httpConfig = {
  baseUrl: "https://api.example.com",
<<<<<<< HEAD
  timeoutMs: 5000,
  maxRetries: 2,
=======
  timeoutMs: 10000,
  maxRetries: 5,
  backoffMs: 500,
>>>>>>> feature/retry-policy
};
```

Cara membacanya:

- Di branch `main` (`HEAD`), `timeoutMs` diubah menjadi `5000` dan `maxRetries` menjadi `2`.
- Di branch `feature/retry-policy`, `timeoutMs` diubah menjadi `10000`, `maxRetries` menjadi `5`, serta ditambah properti baru `backoffMs`.

Anda sebagai engineer dapat memilih salah satu versi, menggabungkan keduanya, atau menulis ulang logika kompromi yang paling tepat.

---

## 4. Langkah Sistematis Menyelesaikan Konflik

Jangan panik saat melihat pesan `Automatic merge failed; fix conflicts and then commit the result.` Ikuti alur 5 langkah berikut secara berurutan:

```mermaid
flowchart LR
    S1["1. Inspeksi<br/>git status"] --> S2["2. Edit Bersih<br/>Hapus marker & gabung logika"]
    S2 --> S3["3. Verifikasi<br/>Jalankan test & build"]
    S3 --> S4["4. Stage File<br/>git add"]
    S4 --> S5["5. Finalisasi<br/>git commit"]
```

### Langkah 1: Inspeksi File yang Berkonflik

Jalankan `git status` untuk melihat daftar file yang berstatus `both modified` atau `deleted by us/them`.

```bash
git status
# Unmerged paths:
#   both modified:   src/config/http.ts
```

### Langkah 2: Edit File Secara Bersih

Buka file tersebut di editor, tentukan kode final yang benar, dan **pastikan seluruh conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) dihapus total**.

```ts
export const httpConfig = {
  baseUrl: "https://api.example.com",
  timeoutMs: 10000,
  maxRetries: 3,
  backoffMs: 500,
};
```

### Langkah 3: Verifikasi dengan Test dan Build

Sebelum melakukan staging, pastikan tidak ada _syntax error_ atau regresi logika dengan menjalankan _linter_, _type-checker_, dan _unit test_ proyek.

### Langkah 4: Tandai Konflik Selesai dengan `git add`

Memberi tahu Git bahwa konflik pada file tersebut telah diselesaikan:

```bash
git add src/config/http.ts
```

Jika kasusnya adalah _Delete vs Modify_, pilih salah satu:

```bash
# Jika memutuskan tetap memakai file yang dimodifikasi
git add path/to/file.ts

# Jika memutuskan mengikuti penghapusan file
git rm path/to/file.ts
```

### Langkah 5: Selesaikan Merge Commit

Jalankan `git commit` tanpa flag `-m` agar Git otomatis membuka pesan merge commit standar (atau tambahkan catatan konteks jika diperlukan).

```bash
git commit
```

---

## 5. Membatalkan Merge dan Pencegahan Dini

### Membatalkan Merge yang Gagal (`git merge --abort`)

Jika di tengah proses penyelesaian konflik Anda merasa ragu, salah mengedit banyak file, atau ingin berdiskusi dulu dengan rekan tim, kembalikan working directory ke kondisi persis sebelum merge dimulai:

```bash
git merge --abort
```

Perintah ini aman dan mengembalikan pointer serta file yang termodifikasi akibat merge ke keadaan semula.

### Strategi Mencegah Konflik Sejak Dini

Konflik yang besar dan menyakitkan hampir selalu disebabkan oleh cabang yang terlalu lama terisolasi. Terapkan kebiasaan berikut:

1. **Buat Pull Request Kecil dan Fokus**: Semakin kecil cakupan perubahan, semakin kecil peluang menyentuh baris yang sama dengan engineer lain.
2. **Sinkronisasi Berkala dari `main`**: Tarik pembaruan dari `main` ke feature branch setiap 1–2 hari (`git fetch origin && git merge origin/main`) agar konflik diselesaikan sedikit demi sedikit, bukan menumpuk di hari terakhir.
3. **Pisahkan Refactoring dan Fitur Baru**: Jangan melakukan _formatting_ massal atau memindahkan banyak file di dalam PR yang sama dengan implementasi fitur.
4. **Gunakan Formatter Otomatis (Prettier / Biome)**: Konflik akibat perbedaan spasi, tanda kutip, atau _trailing comma_ bisa dihilangkan total dengan standar formatter tim.

---

## 6. Jebakan Umum (Common Pitfalls)

- **Tertinggalnya Conflict Markers di Kode**: Menjalankan `git add .` tanpa memeriksa ulang sering meloloskan baris `<<<<<<< HEAD` ke dalam commit dan merusak build. Selalu cek dengan `git diff --check` sebelum commit.
- **Memilih "Accept Current" atau "Accept Incoming" Secara Buta**: Mengklik tombol cepat di editor tanpa membaca konteks baris sekitar dapat diam-diam menghapus perbaikan bug penting dari rekan tim.
- **Menyelesaikan Konflik Tanpa Menjalankan Test**: Kode yang bersih dari marker belum tentu valid secara sintaks maupun logika bisnis.
- **Menyimpan Feature Branch Terlalu Lama**: Branch berumur berminggu-minggu hampir pasti menghasilkan konflik berlapis yang rawan regresi.
- **Menjalankan `git merge` Saat Working Tree Kotor**: Selalu pastikan `git status` bersih (commit atau `git stash` dulu) sebelum memulai merge agar perubahan lokal tidak bercampur dengan resolusi konflik.
