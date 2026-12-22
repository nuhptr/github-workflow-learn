# Pull Requests dan Code Reviews

Pull Request (PR) adalah mekanisme kolaborasi utama di GitHub untuk mengusulkan perubahan kode, mendiskusikan keputusan desain, menjalankan verifikasi otomatis (CI), dan memastikan kualitas kode sebelum masuk ke branch utama (`main`). PR yang baik bukan sekadar "minta di-merge", melainkan dokumentasi hidup tentang **mengapa** dan **bagaimana** suatu perubahan dibuat.

---

## 1. Lifecycle Pull Request

Sebuah Pull Request melewati tahapan terstruktur dari pembuatan branch lokal hingga integrasi ke `main`:

```text
[1. Branch dari main]
        |
        v
[2. Commit terstruktur & Push ke remote]
        |
        v
[3. Buka Draft PR / Open PR] ----+
        |                        |
        v                        | (Perbaikan diminta /
[4. CI Checks & Code Review]     |  CI gagal -> push commit baru)
        |                        |
        +------------------------+
        | (CI hijau & Approved)
        v
[5. Merge ke main]
        |
        v
[6. Verifikasi & Tag rilis (jika perlu)]
```

### Penjelasan Setiap Tahap

1. **Branch dari `main`**: Buat branch berumur pendek sesuai tujuan (`feature/user-export`, `fix/token-refresh`, `docs/api-guide`).
2. **Push ke Remote**: Unggah commit lokal dengan `git push -u origin feature/user-export`.
3. **Draft PR vs Open PR**:
   - Gunakan **Draft PR** jika pekerjaan masih berjalan (_Work in Progress_), tetapi Anda ingin memicu CI atau meminta masukan arsitektur sejak dini.
   - Ubah ke **Ready for Review (Open PR)** hanya ketika kode sudah selesai, lolos test lokal, dan deskripsi PR sudah lengkap.
4. **CI Checks & Code Review**: _Pipeline_ otomatis menjalankan linter, type-check, unit test, dan build, sementara _reviewer_ memeriksa logika, keamanan, serta keterbacaan kode.
5. **Approve & Merge**: Setelah semua komentar penting diselesaikan dan persetujuan diperoleh, perubahan digabungkan ke `main`.

---

## 2. Struktur Deskripsi PR Profesional

Reviewer tidak membaca pikiran penulis kode. Deskripsi PR yang terstruktur memangkas waktu review hingga setengahnya dan menjadi referensi berharga saat _debugging_ di masa depan.

Gunakan 4 bagian inti berikut:

```markdown
## Summary / Context

Menambahkan dukungan ekspor laporan transaksi ke format CSV pada halaman dashboard agar tim finance tidak perlu menyalin data secara manual.
Menyelesaikan issue #142.

## Key Changes

- Menambahkan helper `formatTransactionsToCsv` di `src/utils/csv-exporter.ts` dengan escaping karakter koma dan kutip ganda.
- Menambahkan tombol "Export CSV" pada `TransactionToolbar` yang hanya aktif saat data tersedia.
- Menambahkan unit test untuk karakter spesial, dataset kosong, dan format tanggal ISO.

## Verification / Test Plan

- [x] `bun test` — seluruh 18 unit test lulus.
- [x] `bun run build` — build produksi bersih tanpa warning.
- [x] Uji manual di browser: mengunduh 500 baris transaksi dan membuka hasilnya di Excel serta Google Sheets.

## Notes / Risks

- Ekspor saat ini berjalan di sisi klien; untuk dataset > 50.000 baris di masa depan perlu dipindahkan ke endpoint streaming server.
- Tidak ada perubahan skema database atau breaking change API.
```

---

## 3. Etika Code Review dan Label Prioritas

Code review bertujuan menjaga kualitas sistem dan berbagi pengetahuan—bukan mengkritik pribadi penulisnya. Gunakan nada objektif, fokus pada kode, dan **selalu beri label prioritas yang eksplisit** agar penulis tahu mana yang wajib diperbaiki sebelum merge dan mana yang opsional.

### Konvensi Label Prioritas

| Label              | Makna                                                                                     | Dampak terhadap Merge                                                               |
| ------------------ | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **`[Blocker]`**    | Bug nyata, celah keamanan, kehilangan data, pelanggaran arsitektur, atau test gagal       | **Wajib** diperbaiki sebelum PR dapat di-approve/merge                              |
| **`[Suggestion]`** | Peningkatan keterbacaan, performa, abstraksi, atau penanganan _edge case_ yang lebih baik | Sangat disarankan didiskusikan; bisa dikerjakan sekarang atau dijadikan _follow-up_ |
| **`[Nit]`**        | Hal kecil bersifat kosmetik (penamaan minor, typo komentar, urutan import)                | **Opsional**; tidak boleh menghambat proses merge                                   |

### Contoh Komentar Review yang Konstruktif

**Kurang baik (ambigu dan menyerang):**

> "Kenapa pakai regex aneh begini? Ganti saja, susah dibaca."

**Konstruktif (jelas, objektif, dan solutif):**

> `[Blocker]` Di `src/utils/csv-exporter.ts:24`, nilai yang diawali karakter `=`, `+`, `-`, atau `@` belum di-sanitize sehingga rentan terhadap _CSV Formula Injection_ saat dibuka di Excel.
> **Saran perbaikan:** Tambahkan prefix kutip tunggal atau escape sebelum membungkus string dengan tanda kutip ganda.

> `[Suggestion]` Di `src/components/TransactionToolbar.tsx:48`, logika pemetaan kolom bisa diekstrak ke konstanta `CSV_COLUMNS` agar mudah ditambah tanpa mengubah loop utama.

> `[Nit]` Typo kecil pada pesan error di baris 61: `transcation` -> `transaction`.

> **Apresiasi:** Penanganan _empty state_ dan cakupan unit test untuk karakter kutip ganda di PR ini sangat rapi!

---

## 4. Perbandingan 3 Strategi Merge di GitHub

Saat tombol **Merge** ditekan di GitHub, terdapat tiga pilihan strategi dengan dampak berbeda pada graf riwayat commit `main`:

```text
Kondisi PR (feature/search punya 3 commit: C3, C4, C5):

C1 --- C2 (main)
         \
          C3 --- C4 --- C5 (feature/search)
```

### A. Create a Merge Commit

Menyimpan seluruh commit asli dari PR dan menambahkan satu merge commit baru (`M1`) di `main`.

```text
C1 --- C2 ------------ M1 (main)
         \            /
          C3 -- C4 -- C5
```

### B. Squash and Merge

Menggabungkan seluruh commit PR (`C3`, `C4`, `C5`) menjadi **satu commit tunggal** (`S1`) di atas `main`.

```text
C1 --- C2 --- S1 (main)   <-- S1 berisi gabungan perubahan C3+C4+C5
```

### C. Rebase and Merge

Memutar ulang (_replay_) setiap commit PR secara satu per satu langsung di atas ujung `main` tanpa merge commit, menghasilkan hash commit baru (`C3'`, `C4'`, `C5'`).

```text
C1 --- C2 --- C3' --- C4' --- C5' (main)
```

### Tabel Perbandingan Strategi Merge

| Kriteria                    | Create a Merge Commit                                                | Squash and Merge                                                      | Rebase and Merge                                                       |
| --------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Bentuk Riwayat `main`**   | Bercabang (non-linear)                                               | Linear, 1 PR = 1 commit                                               | Linear, semua commit PR tampil                                         |
| **Menjaga Commit Granular** | Ya                                                                   | Tidak (digabung jadi 1)                                               | Ya                                                                     |
| **Kemudahan `git revert`**  | Cukup mudah (revert merge commit dengan `-m 1`)                      | Sangat mudah (cukup revert 1 commit)                                  | Lebih repot jika banyak commit                                         |
| **Kapan Sebaiknya Dipakai** | Ingin jejak penuh setiap branch & merge point (misal release branch) | Branch fitur berisi banyak commit "wip", "fix typo", "address review" | Setiap commit di PR sudah atomic, bersih, dan masing-masing lulus test |

---

## 5. Standardisasi dengan `.github/pull_request_template.md`

Agar setiap anggota tim selalu mengisi informasi penting secara konsisten, buat file `.github/pull_request_template.md` di root repository. GitHub akan otomatis memuat isi file tersebut ke kotak deskripsi setiap kali PR baru dibuka.

```markdown
## Summary / Context

<!-- Jelaskan masalah yang diselesaikan dan tautkan nomor issue terkait (contoh: Closes #123). -->

## Key Changes

-
-

## Verification / Test Plan

- [ ] Unit/integration tests lulus
- [ ] Linter & build berhasil tanpa error
- [ ] Sudah diuji secara manual di environment lokal

## Notes / Risks

<!-- Sebutkan migrasi database, environment variable baru, atau potensi risiko rilis. -->
```

> **Tip:** Jika repository memiliki beberapa jenis PR (fitur, bugfix, rilis), simpan beberapa template di folder `.github/PULL_REQUEST_TEMPLATE/` dan pilih lewat query parameter URL `?template=bugfix.md`.

---

## 6. Jebakan Umum (Common Pitfalls)

- **PR Raksasa (_Mega PR_)**: Mengirim 2.000 baris perubahan dalam satu PR membuat reviewer kelelahan dan cenderung memberi "LGTM" tanpa telaah mendalam. Pecah pekerjaan besar menjadi beberapa PR kecil yang independen.
- **Deskripsi PR Kosong atau Sekadar "Fix bug"**: Memaksa reviewer membaca seluruh diff tanpa tahu latar belakang bisnis maupun cara mengujinya.
- **Mengabaikan Komentar Review Tanpa Penjelasan**: Jika tidak setuju dengan sebuah `[Suggestion]`, balas secara profesional dengan alasan teknisnya—jangan langsung klik _Resolve conversation_.
- **Lupa Menguji Setelah Menyelesaikan Komentar Review**: Perbaikan kecil akibat review sering kali menimbulkan bug baru jika tidak diuji ulang sebelum di-push.
- **Membiarkan PR Menggantung Berminggu-minggu**: PR yang dibiarkan terlalu lama akan tertinggal jauh dari `main`, memicu konflik berulang, dan menghambat kecepatan rilis tim.
