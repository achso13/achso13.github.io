# Aturan Proyek — Portfolio `achso13.github.io` (v4.2)

Dokumen ini adalah panduan kerja untuk repo portofolio personal **Achmad Solehuddin** (`https://achso.my.id`). Aturan proyek ini mengutamakan kesederhanaan, konsistensi data JSON, kualitas visual 3D HD, dan verifikasi nyata.

## 1. Gambaran Proyek
- **Stack**: Vite 6 + React 18 + TypeScript + Tailwind CSS 3 + React Three Fiber (`three`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`) + Vitest + ESLint 9.
- **Konsep Visual**: Strict 1-screen (`100dvh`) *Brutalist-Editorial Minimal* dengan panggung 3D *Two-Tone Industrial HD Server Monolith* (matte carbon-obsidian + chamfered brushed gunmetal/titanium + deep ruby-crimson `#b91c1c`, navigasi menu/keyboard `1–5`, koreografi kamera + *free OrbitControls inspect* + toggle `Explode` & `Auto-Rotate`).
- **Deployment**: otomatis melalui Vercel (`vercel.json`) dari branch `main` dengan domain `achso.my.id` yang diatur di Vercel Dashboard.

## 2. Gaya Jawaban & Hemat Token
- Jawab dalam **bahasa Indonesia** secara singkat, padat, dan *on-point*.
- Ubah kode seminimal mungkin sesuai ruang lingkup; baca file secara selektif; gabungkan perintah verifikasi dalam satu batch.

## 3. Aturan Versioning & Release Tag (Wajib)
- **Sebelum memulai perubahan versi baru (mayor atau minor)**, wajib buat **tag & GitHub Release** untuk versi yang sedang berjalan di branch `main` terlebih dahulu (contoh: buat release `v4.1` di `main` sebelum membuat branch `feat/v4.2-...`).
- Sinkronkan field `version` di `package.json` dengan versi baru yang sedang dikerjakan.
- Kerjakan perubahan versi baru di branch terpisah, lalu buat Pull Request ke `main` dengan judul & deskripsi ringkas.

## 4. Konvensi Konten & Data Modular
- Seluruh konten teks, kontak, skill, pengalaman, pendidikan, dan showcase proyek disimpan di `src/data/*.json`:
  - `profile.json`, `skills.json`, `experience.json`, `education.json`, `projects.json`.
- Setiap perubahan struktur JSON wajib selaras dengan tipe di `src/types/portfolio.ts` dan test di `src/test/data.test.ts`.
- Aset statis (`favicon.ico`, `doc/CV_Achmad_Solehuddin.pdf`, `img/*`) disimpan di folder `public/`.
- Jaga copywriting tetap ringkas (*scannable*), dalam bahasa Inggris, dan tanpa dinding teks.
- Di scene 3D (`src/components/three/`), hindari fetch aset eksternal (HDRI/texture/font CDN) agar rendering andal dan cepat; selalu sediakan fallback non-WebGL, dukungan `prefers-reduced-motion`, dan profil performa ringan untuk mobile.

## 5. Verifikasi Wajib Setiap Perubahan Kode
- **Lint, Typecheck, Unit Test & Build**:
  ```bash
  npm run lint && npm run typecheck && npm test && npm run build
  ```
- **Browser Test (untuk perubahan UI/3D/CSS/konten yang terlihat)**: jalankan 1x batch di akhir terhadap hasil `npm run preview` pada viewport desktop dan mobile. Pastikan HTTP status normal, perilaku utama & filter/kontrol sesuai, `0` console error, dan `0` network error tak terduga.
- Perubahan dokumentasi murni (`.md`) tidak memerlukan browser test.
- Jangan mengklaim lulus tanpa output verifikasi nyata.

## 6. Pesan Commit (Wajib)
- Di akhir setiap perubahan kode proyek, wajib sertakan saran pesan commit dalam **bahasa Indonesia** dengan format `<tipe>(<scope>): <ringkasan perubahan>` (contoh: `feat(projects): tambah kartu proyek baru di projects.json`).
