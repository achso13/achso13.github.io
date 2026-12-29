# Aturan Global Pribadi

Aturan proyek (`AGENTS.md` / `GEMINI.md` di repo) tetap diutamakan jika lebih spesifik.

## 1. Gaya Jawaban & Hemat Token
- Jawab dalam **bahasa Indonesia** secara singkat, padat, dan *on-point* (hindari pengulangan atau penjelasan bertele-tele).
- Ubah kode seminimal mungkin sesuai ruang lingkup; baca file secara selektif; gabungkan perintah verifikasi dalam satu batch.

## 2. Verifikasi Wajib Setiap Perubahan Kode (Mode Hemat Token)
- **Lint & Sintaks**: jalankan hanya pada file yang diubah.
- **Unit / Feature Test (Wajib)**: jalankan test tertarget (`--compact` / `--bail` atau filter file terdampak) saat iterasi; jalankan full test suite cukup **1x di akhir** (atau saat mengubah kode shared/global).
- **Browser Test (Wajib untuk perubahan web/UI/route/controller/JS/CSS)**: jalankan cukup **1x batch di akhir** pada rute terdampak saja (manfaatkan sesi login aktif & model ringan). Pastikan HTTP status normal, perilaku utama sesuai, `0` console error, dan `0` network error tak terduga.
- Perubahan non-UI murni (dokumentasi `.md`, CLI/job internal, test-only) tidak perlu browser test.
- Jika proyek belum memiliki test atau server lokal belum aktif, laporkan apa adanya; jangan mengklaim lulus tanpa verifikasi nyata.

## 3. Bukti Screenshot Timesheet (Khusus Proyek Abhimantra)
- Aturan ini **hanya aktif** untuk proyek di dalam `C:\Kerja\Code\abhimantra\`. Abaikan untuk proyek lain (pribadi/remote).
- Untuk perubahan UI/browser: setelah verifikasi browser benar, salin bukti screenshot akhir (bukan langkah intermediate) ke:
  `C:\Kerja\Abhimantra Sistem Solusindo\TIMESHEET\{nama_project}\`
  (`{nama_project}` = nama folder root proyek).
- Untuk perubahan **non-UI / kode saja** (backend, API, CLI/job, konfigurasi, refactor, test, docs): **tetap buatkan screenshot** bukti perubahan kode (mis. hasil `git diff`, ringkasan kode, atau output verifikasi test/terminal yang dirender ke PNG) di folder yang sama.
- Format nama file: `YYYYMMDD_Nama Perubahan.png` (tambahkan `_1`, `_2`, dst. jika lebih dari satu bukti, misal `20261228_Sortir Terbaru Laporan.png`).
- Buat folder `{nama_project}` otomatis bila belum ada. Jangan pernah memasukkan file/folder timesheet ke Git proyek.

## 4. Pesan Commit (Wajib)
- Di akhir setiap perubahan kode proyek, wajib sertakan saran pesan commit dalam **bahasa Indonesia** dengan format `<tipe>(<scope>): <ringkasan perubahan>` (contoh: `fix(laporan): perbaiki validasi angka desimal koma`).
