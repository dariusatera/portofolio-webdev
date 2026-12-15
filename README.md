# VOID FOLIO — Portofolio Firmas Ferdiansya

Website portofolio pribadi bertema gelap (hitam monokrom, gaya HUD) untuk Firmas Ferdiansya, Web Developer. Isi situs tersedia dalam dua bahasa: Indonesia dan Inggris.

- Situs live: https://portofolio-webdev-eight.vercel.app/
- Repo: https://github.com/dariusatera/portofolio-webdev

## Teknologi

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- Motion (animasi) dan lucide-react (ikon)

## Jalankan di lokal

Butuh Node.js 20.19 atau lebih baru.

```bash
npm install
npm run dev
```

Situs terbuka di `http://localhost:3000`.

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Build produksi ke folder `dist/` |
| `npm run preview` | Jalankan hasil build secara lokal |
| `npm run lint` | Cek tipe TypeScript (`tsc --noEmit`) |

## Studio proyek (tambah dan ubah proyek)

Studio hanya tersedia di lokal. Di domain publik (Vercel) studio terkunci dan tidak tampil di halaman utama.

Cara membuka di lokal:

- Tambah proyek: `http://localhost:3000/#/admin` atau `http://localhost:3000/admin`
- Ubah proyek yang sudah ada: `http://localhost:3000/#/admin/<id-proyek>`
- Jalur cadangan: `http://localhost:3000/#/local-studio`

Saat menyimpan di lokal, studio menulis data ke:

- `src/data/customProjects.ts` untuk data proyek
- `public/assets/projects/` untuk gambar proyek

Proyek bawaan yang diubah disimpan sebagai entri baru dengan id yang sama, sehingga menggantikan proyek bawaan di tampilan. Daftar proyek bawaan ada di `src/data/portfolioData.ts`.

## Struktur folder

```
src/
  components/   Komponen halaman (Hero, Work, About, Contact, Studio, dll.)
  data/         Data portofolio, teks dua bahasa, dan proyek tambahan
  types/        Tipe TypeScript
  utils/        Logika portofolio dan studio (+ tes)
public/assets/  Foto profil dan aset gambar
vite.config.ts  Konfigurasi Vite + endpoint studio lokal
vercel.json     Konfigurasi build dan rewrite untuk Vercel
```

## Foto profil

Foto default ada di `public/assets/portrait-firmas.webp` dan dipakai di bagian "Tentang Saya". Tombol ganti foto dan mode warna berjalan di sisi browser. Tombol reset mengembalikan foto ke foto default.

## Deploy ke Vercel

Repo sudah terhubung ke Vercel. Setiap push ke branch `main` otomatis deploy ulang.

Untuk update:

```bash
git add -A
git commit -m "update konten"
git push
```

Tidak ada environment variable yang dibutuhkan. Build memakai `npm run build` dengan output `dist/`.

## Tes

```bash
npx tsx --test src/utils/portfolioLogic.test.ts
```
