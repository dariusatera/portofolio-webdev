# VOID FOLIO — Portofolio Firmas Ferdiansya

Website portofolio pribadi bertema gelap (hitam monokrom, gaya HUD) untuk Firmas Ferdiansya, Web Developer. Isi situs tersedia dalam dua bahasa: Indonesia dan Inggris.

- Situs live: https://portofolio-webdev-eight.vercel.app/
- Repo: https://github.com/dariusatera/portofolio-webdev

## Fitur utama

- **Hero** dengan visual black hole berbasis canvas (`BlackHoleVisual`) — partikel disk akresi bereaksi terhadap gerakan pointer dan scroll.
- **Galeri proyek** dengan modal detail: ringkasan masalah & solusi, stack, lapisan arsitektur, tautan repo, serta galeri screenshot yang bisa diganti lewat thumbnail.
- **StackPaper**, **About**, dan **Contact** (termasuk HUD kucing interaktif `GhostCatHud`), kursor kustom, dan animasi Motion.
- **Dua bahasa** (ID/EN) lewat tombol di hero, tersimpan saat runtime.
- **Studio proyek lokal** untuk menambah/mengubah proyek tanpa menyentuh kode secara manual (detail di bawah).

## Teknologi

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- Motion (animasi) dan lucide-react (ikon)

Situs ini sepenuhnya statis: tidak ada backend, database, maupun panggilan API eksternal. Karena itu **tidak ada environment variable / API key yang dibutuhkan** untuk menjalankan atau men-deploy situs.

## Jalankan di lokal

Butuh Node.js 20.19 atau lebih baru.

```bash
npm install
npm run dev
```

Situs terbuka di `http://localhost:3000`. Server dev hanya bind ke `127.0.0.1` (localhost) — lihat bagian Keamanan.

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Build produksi ke folder `dist/` |
| `npm run preview` | Jalankan hasil build secara lokal |
| `npm run lint` | Cek tipe TypeScript (`tsc --noEmit`) |
| `npx tsx --test src/utils/portfolioLogic.test.ts` | Jalankan tes unit |

## Studio proyek (tambah dan ubah proyek)

Studio hanya tersedia di lokal. Di domain publik (Vercel) studio terkunci dan tidak tampil di halaman utama.

Cara membuka di lokal:

- Tambah proyek: `http://localhost:3000/#/admin` atau `http://localhost:3000/admin`
- Ubah proyek yang sudah ada: `http://localhost:3000/#/admin/<id-proyek>`
- Jalur cadangan: `http://localhost:3000/#/local-studio`

Saat menyimpan di lokal, studio menulis data ke:

- `src/data/customProjects.ts` untuk data proyek
- `public/assets/projects/` untuk gambar sampul dan galeri screenshot

Fitur studio:

- **Sampul**: pilih satu gambar, lalu atur potongannya di editor (geser gambar, atur zoom, putar 90°, reset). Hasil potongan berasio 16:10.
- **Galeri screenshot**: pilih beberapa gambar sekaligus (maks. 8). Setiap gambar masuk editor potong satu per satu sebelum ditambahkan ke galeri. Di galeri ada tombol untuk menjadikan gambar sebagai sampul atau menghapusnya.
- Galeri screenshot tampil di modal detail proyek pada situs utama. Klik thumbnail untuk berpindah gambar.

Proyek bawaan yang diubah disimpan sebagai entri baru dengan id yang sama, sehingga menggantikan proyek bawaan di tampilan. Daftar proyek bawaan ada di `src/data/portfolioData.ts`.

## Struktur folder

```
src/
  components/   Komponen halaman (Hero + BlackHoleVisual, Work, StackPaper,
                About, Contact/GhostCatHud, Studio, ImageCropDialog, dll.)
  data/         Data portofolio, teks dua bahasa, dan proyek tambahan
  types/        Tipe TypeScript
  utils/        Logika portofolio dan studio (+ tes)
public/assets/  Foto profil dan gambar proyek
vite.config.ts  Konfigurasi Vite + endpoint studio lokal (dev saja)
vercel.json     Konfigurasi build, rewrite, dan header keamanan untuk Vercel
.github/        Dependabot + workflow CI (lint, tes, build, audit)
```

## Foto profil

Foto profil ada di `public/assets/portrait-firmas.webp` dan dipakai di bagian "Tentang Saya". Foto tampil hitam putih dan tidak ada tombol ganti foto di halaman utama. Untuk mengganti foto, timpa file `public/assets/portrait-firmas.webp` dengan foto baru (format WebP), lalu commit dan push.

## Keamanan

Repo ini **publik** — semua file yang ter-commit dapat dilihat dan diunduh siapa saja, dan folder `public/` ikut ter-deploy ke situs live. Karena itu berlaku aturan berikut:

- **Jangan pernah commit secret.** `.gitignore` mengabaikan `.env`, `.env.*`, `*.local`, dan file sertifikat/kunci (`*.pem`, `*.key`, `*.p12`, `*.pfx`). File-file itu tidak akan ter-push walaupun ada di komputer lokal.
- Situs tidak butuh secret apa pun: tidak ada API key, token, atau environment variable di repo maupun di Vercel. Dependensi backend/AI yang dulu ikut dari template AI Studio (`@google/genai`, `express`, `dotenv`) sudah dihapus karena tidak dipakai; artefak AI Studio lain (folder `public/assets/aistudio/`, `metadata.json`, `.env.example`, `bun.lock`) juga sudah dibersihkan dari HEAD repo.
- **Studio lokal hanya berjalan di dev server lokal.** Endpoint penulisan file studio (`POST /__local-studio/projects` di `vite.config.ts`) memakai plugin `apply: 'serve'` sehingga tidak ikut ke build produksi/Vercel, dan `npm run dev` bind ke `127.0.0.1` saja — bukan `0.0.0.0` — sehingga tidak bisa diakses dari jaringan lain.
- **Header keamanan produksi** dipasang lewat `vercel.json`: Content-Security-Policy (script hanya dari domain sendiri, font hanya Google Fonts, `object-src 'none'`, `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` (camera/microphone/geolocation mati), dan `Strict-Transport-Security`.
- **Dependabot** (`.github/dependabot.yml`) membuka PR pembaruan dependensi npm dan GitHub Actions setiap minggu.
- **CI** (`.github/workflows/ci.yml`) berjalan pada setiap push ke `main` dan pull request: `npm ci`, lint TypeScript, tes unit, build produksi, dan `npm audit --audit-level=high`.

Jika suatu saat secret terlanjur ter-commit: **revoke/rotate secret itu terlebih dahulu**, baru bersihkan historinya (menghapus file dari commit terbaru saja tidak cukup — secret tetap ada di commit lama).

Pengaturan berikut hanya bisa diaktifkan pemilik repo dari GitHub (tidak bisa lewat `git push`), sekali saja di **Settings → Code security and analysis**:

- [ ] Dependabot alerts
- [ ] Dependabot security updates
- [ ] Secret scanning
- [ ] Push protection (blokir push yang berisi secret)

## Deploy ke Vercel

Repo sudah terhubung ke Vercel. Setiap push ke branch `main` otomatis deploy ulang.

Untuk update:

```bash
npm run lint && npm run build   # cek dulu sebelum commit
git add -A
git commit -m "update konten"
git push
```

Tidak ada environment variable yang dibutuhkan. Build memakai `npm run build` dengan output `dist/`. Satu-satunya lockfile adalah `package-lock.json` (npm), sesuai `vercel.json` dan CI.

## Tes

```bash
npx tsx --test src/utils/portfolioLogic.test.ts
```
