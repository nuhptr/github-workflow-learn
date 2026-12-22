# Visualisasi Riwayat dan Git GUI Tools

Menguasai Git di Command Line Interface (CLI) adalah fondasi penting setiap software engineer. Namun, produktivitas tertinggi justru tercapai ketika kita memadukan **kecepatan dan presisi CLI** dengan **kejelasan visual dari alat grafis (GUI/TUI)** untuk membaca graf branch yang kompleks, meninjau diff berdampingan, dan memilih perubahan per baris.

---

## 1. Visualisasi Graf Commit Langsung di Terminal

Perintah `git log` standar menampilkan output yang panjang dan kurang informatif secara struktural. Dengan kombinasi beberapa flag, terminal Anda dapat menampilkan graf percabangan yang ringkas dan mudah dipindai.

```bash
git log --graph --oneline --all --decorate
```

### Makna Setiap Flag

- `--graph`: Menggambar garis ASCII percabangan dan penggabungan antar commit.
- `--oneline`: Meringkas tiap commit menjadi satu baris (hash pendek + subjek pesan).
- `--all`: Menampilkan seluruh branch dan tag, bukan hanya branch aktif.
- `--decorate`: Menampilkan label pointer seperti `(HEAD -> main, origin/main, tag: v1.0.0)`.

### Contoh Output Graf di Terminal

```text
*   7f3a1c2 (HEAD -> main, origin/main) Merge pull request #18 from team/feature/search
|\
| * 4b9d2e1 (feature/search) feat(search): add debounce to query input
| * 9c1e5a8 feat(search): implement filter endpoint client
|/
* 2a8f4b0 (tag: v1.1.0) fix(auth): refresh expired cookie on middleware
* 1d0c9e4 feat(dashboard): render monthly revenue chart
```

### Membuat Git Alias `git lg`

Agar tidak perlu mengetik flag panjang berulang kali, daftarkan alias global dengan pewarnaan dan stempel waktu relatif:

```bash
git config --global alias.lg "log --graph --all --decorate --pretty=format:'%C(yellow)%h%C(reset) - %C(green)(%ar)%C(reset) %s %C(dim white)- %an%C(reset)%C(auto)%d%C(reset)'"
```

Setelah konfigurasi tersimpan, cukup jalankan:

```bash
git lg
# atau batasi 15 commit terakhir
git lg -n 15
```

---

## 2. Perbandingan Ekosistem GUI & TUI Git Modern

Setiap alat visual memiliki fokus yang berbeda. Pilih yang paling menyatu dengan alur kerja harian Anda.

| Alat                                             | Tipe                | Kelebihan Utama                                                                                        | Kekurangan                                                                             | Kapan Paling Cocok Dipakai                                                               |
| ------------------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **VS Code Source Control + Git Graph / GitLens** | Terintegrasi di IDE | Tanpa pindah aplikasi, inline blame, visualisasi graf commit & 3-way merge editor bawaan               | Membutuhkan ekstensi tambahan untuk graf penuh; bisa terasa berat di repo sangat besar | Pengembangan harian; review diff dan staging per baris langsung sambil coding            |
| **GitHub Desktop**                               | Desktop GUI         | Antarmuka sangat sederhana, integrasi mulus dengan PR & akun GitHub, bebas konflik konfigurasi         | Fitur lanjutan (interactive rebase kompleks, reflog detail) terbatas                   | Pemula yang belajar alur branch/PR atau ingin workflow cepat tanpa kompleksitas          |
| **GitKraken**                                    | Desktop GUI         | Graf multi-branch sangat jelas, drag-and-drop rebase/cherry-pick, visual merge conflict tool kuat      | Aplikasi berat (Electron); fitur private repo & tim berbayar                           | Proyek besar dengan banyak branch paralel yang butuh navigasi visual intensif            |
| **LazyGit**                                      | Terminal UI (TUI)   | Sangat cepat, navigasi penuh via keyboard, mendukung interactive rebase, staging per baris, dan reflog | Ada kurva belajar singkat untuk menghafal _keybinding_                                 | Engineer yang betah di terminal (Vim/Neovim/Tmux) namun ingin kecepatan interaksi visual |

---

## 3. Kapan Memakai GUI vs CLI?

Tidak ada aturan bahwa engineer senior harus 100% memakai CLI. Pendekatan terbaik adalah **hybrid workflow**: gunakan alat yang paling minim risiko kesalahan untuk tugas yang sedang dihadapi.

```mermaid
flowchart LR
    T["Tugas Git"] --> G["Pilih GUI / TUI"]
    T --> C["Pilih CLI"]

    G --> G1["3-Way Merge Conflict Kompleks"]
    G --> G2["Visual Diff Berdampingan"]
    G --> G3["Staging Per Baris / Hunk Cepat"]
    G --> G4["Inspeksi Graf Multi-Branch"]

    C --> C1["Otomasi, Skrip, & CI/CD"]
    C --> C2["Interactive Rebase & Bisect"]
    C --> C3["Operasi Remote / SSH Server"]
    C --> C4["Pencarian Log Mendalam (git log -S)"]
```

### Ringkasan Pemilihan

- **Gunakan GUI / TUI** ketika Anda membutuhkan **konteks visual spasial**: membandingkan perubahan kiri-kanan (_side-by-side diff_), memilih 3 baris spesifik dari 40 baris perubahan untuk di-stage, atau menyelesaikan konflik merge yang menyentuh banyak bagian dalam satu file.
- **Gunakan CLI** ketika Anda membutuhkan **presisi, kecepatan, dan konsistensi**: menjalankan `git bisect`, `git reflog`, `git log -S "namaFungsi"` (mencari kapan suatu string ditambahkan/dihapus), bekerja di server lewat SSH, atau menulis skrip otomasi.

---

## 4. Hunk Staging dan Partial Commits

Sering kali kita tanpa sadar mengerjakan dua hal berbeda di file yang sama—misalnya memperbaiki bug validasi sekaligus merapikan typo di fungsi lain. Menggabungkan keduanya dalam satu commit membuat riwayat sulit dilacak dan sulit di-revert.

Solusinya adalah **Hunk Staging** (men-stage sebagian blok perubahan saja) untuk menghasilkan **atomic commits**.

### A. Cara CLI dengan `git add -p` (Patch Mode)

```bash
git add -p src/services/order.ts
```

Git akan menampilkan setiap blok perubahan (_hunk_) satu per satu dan menanyakan aksi Anda:

```text
Stage this hunk [y,n,q,a,d,s,e,?]?
```

| Tombol | Aksi                                                            |
| ------ | --------------------------------------------------------------- |
| `y`    | Stage hunk ini                                                  |
| `n`    | Jangan stage hunk ini (lewati)                                  |
| `s`    | Pecah (_split_) hunk besar menjadi bagian-bagian lebih kecil    |
| `e`    | Edit hunk secara manual baris demi baris                        |
| `q`    | Keluar dari patch mode (hunk yang sudah dipilih tetap di-stage) |
| `?`    | Tampilkan bantuan semua opsi                                    |

### B. Cara GUI (VS Code / LazyGit)

- **Di VS Code**: Buka file di panel _Source Control_, sorot baris yang diinginkan di tampilan diff, klik kanan lalu pilih **Stage Selected Ranges**.
- **Di LazyGit**: Masuk ke panel _Files_, tekan `Enter` untuk melihat daftar hunk/baris, lalu tekan `Space` pada baris spesifik yang ingin di-stage.

Hasilnya: Anda bisa membuat dua commit terpisah yang bersih (`fix(order): handle zero quantity` dan `docs(order): fix comment typo`) meskipun keduanya berasal dari file yang sama.

---

## 5. Jebakan Umum (Common Pitfalls)

- **Mengandalkan GUI Tanpa Memahami Konsep Dasar Git**: Saat terjadi keadaan _detached HEAD_, rebase macet, atau error autentikasi, pengguna yang hanya menghafal tombol GUI akan kebingungan karena tidak paham perintah apa yang dijalankan di balik layar.
- **Mengklik "Stage All" Secara Refleks**: Tombol `+` (Stage All) di GUI sangat mudah membuat file sementara, `console.log` debugging, atau konfigurasi lokal ikut terbawa ke commit. Selalu tinjau diff setiap file sebelum commit.
- **Mengabaikan Perintah Asli yang Dijalankan GUI**: Banyak GUI (seperti LazyGit dan Git Output di VS Code) memiliki panel log perintah Git. Biasakan membacanya agar Anda tetap paham proses internalnya.
- **Terlalu Banyak Ekstensi Git di IDE**: Mengaktifkan beberapa ekstensi berat secara bersamaan (misal blame, heatmap, auto-fetch agresif) dapat memperlambat editor dan memicu _lock file_ (`.git/index.lock`) bentrok saat menjalankan perintah CLI secara bersamaan.
