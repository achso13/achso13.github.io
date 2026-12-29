# Aturan Proyek — Portfolio `achso13.github.io` (v4.0)

Dokumen ini adalah panduan kerja untuk repo portofolio personal **Achmad Solehuddin** (`https://achso.my.id`). Aturan proyek ini mengutamakan kesederhanaan, konsistensi data JSON, dan verifikasi nyata.

## 1. Gambaran Proyek
- **Stack**: Vite 6 + React 18 + TypeScript + Tailwind CSS 3 + React Three Fiber (`three`, `@react-three/drei`) + Vitest + ESLint 9.
- **Konsep Visual**: *Interactive 3D Fullstack System Core* dengan palet obsidian `#171717`, surface gelap transparan, dan aksen crimson `#b91c1c`.
- **Deployment**: otomatis melalui GitHub Actions (`.github/workflows/deploy.yml`) ke GitHub Pages dengan domain `achso.my.id` (`public/CNAME`).

## 2. Gaya Jawaban & Hemat Token
- Jawab dalam **bahasa Indonesia** secara singkat, padat, dan *on-point*.
- Ubah kode seminimal mungkin sesuai ruang lingkup; baca file secara selektif; gabungkan perintah verifikasi dalam satu batch.

## 3. Konvensi Konten & Data Modular
- Seluruh konten teks, kontak, skill, pengalaman, pendidikan, dan showcase proyek disimpan di `src/data/*.json`:
  - `profile.json`, `skills.json`, `experience.json`, `education.json`, `projects.json`.
- Setiap perubahan struktur JSON wajib selaras dengan tipe di `src/types/portfolio.ts` dan test di `src/test/data.test.ts`.
- Aset statis (`CNAME`, `favicon.ico`, `doc/CV_Achmad_Solehuddin.pdf`, `img/*`) disimpan di folder `public/`.
- Jaga copywriting tetap ringkas (*scannable*), dalam bahasa Inggris, dan tanpa dinding teks.
- Di scene 3D (`src/components/three/`), hindari fetch aset eksternal (HDRI/texture/font CDN) agar rendering andal dan cepat; selalu sediakan fallback non-WebGL dan dukungan `prefers-reduced-motion`.

## 4. Verifikasi Wajib Setiap Perubahan Kode
- **Lint, Typecheck, Unit Test & Build**:
  ```bash
  npm run lint && npm run typecheck && npm test && npm run build
  ```
- **Browser Test (untuk perubahan UI/3D/CSS/konten yang terlihat)**: jalankan 1x batch di akhir terhadap hasil `npm run preview` pada viewport desktop dan mobile. Pastikan HTTP status normal, perilaku utama & filter/modal sesuai, `0` console error, dan `0` network error tak terduga.
- Perubahan dokumentasi murni (`.md`) tidak memerlukan browser test.
- Jangan mengklaim lulus tanpa output verifikasi nyata.

## 5. Pesan Commit (Wajib)
- Di akhir setiap perubahan kode proyek, wajib sertakan saran pesan commit dalam **bahasa Indonesia** dengan format `<tipe>(<scope>): <ringkasan perubahan>` (contoh: `feat(projects): tambah kartu proyek baru di projects.json`).
