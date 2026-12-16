import type { WebProject } from '../types/portfolio';

export const CUSTOM_PROJECTS: WebProject[] = [
  {
    "id": "studi-independen-web",
    "indexLabel": "01",
    "title": "Animeku",
    "category": "fullstack",
    "categoryLabel": "Full-Stack",
    "year": "2025",
    "role": "Full-Stack Web & Desain UI",
    "summary": "Sebuah website streaming anime",
    "problem": "Pencatatan dan pengelolaan data proyek Studi Independen membutuhkan alur input yang rapi, minim kesalahan entri, serta tampilan yang mudah dipakai di desktop maupun layar ponsel.",
    "solution": "Saya menyusun skema tabel relasional di SQL, membuat wireframe interaksi di Figma sebelum menulis kode, lalu menghubungkan logika aplikasi dengan komponen antarmuka HTML, CSS, dan JavaScript.",
    "stack": [
      "HTML & CSS",
      "JavaScript",
      "SQL Database",
      "Figma"
    ],
    "layers": [
      {
        "layer": "01 · Interface",
        "tech": "HTML & CSS",
        "detail": "Full-Stack Web & Desain UI"
      },
      {
        "layer": "02 · Core Flow",
        "tech": "JavaScript",
        "detail": "Sebuah website streaming anime"
      },
      {
        "layer": "03 · Delivery",
        "tech": "SQL Database",
        "detail": "Full-Stack · 2025"
      }
    ],
    "repoLabel": "Tautan Proyek",
    "repoUrl": "https://github.com/dariusatera/Website-Streaming-Animeku",
    "imageUrl": "/assets/projects/studi-independen-web.webp",
    "galleryUrls": [
      "/assets/projects/studi-independen-web-shot-1.webp",
      "/assets/projects/studi-independen-web-shot-2.webp",
      "/assets/projects/studi-independen-web-shot-3.webp",
      "/assets/projects/studi-independen-web-shot-4.webp",
      "/assets/projects/studi-independen-web-shot-5.webp",
      "/assets/projects/studi-independen-web-shot-6.webp",
      "/assets/projects/studi-independen-web-shot-7.webp"
    ],
    "isCustom": true
  },
  {
    "id": "custom-1797413709044",
    "indexLabel": "02",
    "title": "Monitoring Gizi Anak",
    "category": "fullstack",
    "categoryLabel": "Full-Stack",
    "year": "2026",
    "role": "Front End",
    "summary": "Aplikasi web pendampingan posyandu untuk memantau tumbuh kembang balita, mencatat konsumsi harian, menganalisis kecukupan gizi (AKG), memberi rekomendasi menu, dan menyajikan dashboard agregat kader — dengan kalkulasi Z-score antropometri mengacu standar WHO/Kemenkes (Permenkes No. 2/2020).",
    "problem": "Data referensi besar (1146 bahan TKPI, 729 standar WHO) harus dimuat konsisten → seeder idempoten (upsert per nama).\nPerhitungan Z-score 3 indeks (BB/U, TB/U, BB/TB) dengan umur bulan-penuh dan koreksi posisi ±0,7 cm → layanan ZScoreService terpisah.\nTiga peran (orang tua, kader, admin) dengan hak akses berbeda → RBAC + policy (IDOR → 403).\nRekomendasi menu hanya dari resep terverifikasi dengan empat makro lengkap → filterWajib() + ResepVerifikasiSeeder.\nLayanan ML opsional dan tidak selalu tersedia → fallback lokal bila ML_ENABLED=false.\nPostgreSQL + UUID → hindari latestOfMany/ofMany, query + group di PHP.\nTampilan tanpa framework SPA → Blade + vanilla JS per halaman, dibangun Vite.",
    "solution": "Backend REST API Laravel (/api/v1) dengan envelope respons seragam {success,data,message} / {error_code}.\nFrontend server-rendered Blade yang memanggil API via window.NutriApi (fetch wrapper).\nAuth berbasis token Sanctum (opaque, 24 jam).\nAset frontend dibundle Vite (npm run build), dev dengan HMR.\nDashboard kader agregat wilayah; dashboard orang tua per anak.\nGrafik pertumbuhan dengan Chart.js memakai garis acuan WHO/Kemenkes.",
    "stack": [
      "PHP 8.4",
      "Laravel 13",
      "PostgreSQL 14+",
      "Laravel Sanctum",
      "Blade",
      "Vite 8",
      "JavaScript",
      "Chart.js 4",
      "Python 3.13",
      "FastAPI",
      "scikit-learn 1.9.1",
      "Resend PHP",
      "PHPUnit 12",
      "Laravel Pint",
      "Docker"
    ],
    "layers": [
      {
        "layer": "01 · Interface",
        "tech": "PHP 8.4",
        "detail": "Front End"
      },
      {
        "layer": "02 · Core Flow",
        "tech": "Laravel 13",
        "detail": "Aplikasi web pendampingan posyandu untuk memantau tumbuh kembang balita,"
      },
      {
        "layer": "03 · Delivery",
        "tech": "PostgreSQL 14+",
        "detail": "Full-Stack · 2026"
      }
    ],
    "repoLabel": "Tautan Proyek",
    "imageUrl": "/assets/projects/custom-1797413709044.webp",
    "galleryUrls": [
      "/assets/projects/custom-1797413709044-shot-1.webp",
      "/assets/projects/custom-1797413709044-shot-2.webp",
      "/assets/projects/custom-1797413709044-shot-3.webp",
      "/assets/projects/custom-1797413709044-shot-4.webp",
      "/assets/projects/custom-1797413709044-shot-5.webp",
      "/assets/projects/custom-1797413709044-shot-6.webp",
      "/assets/projects/custom-1797413709044-shot-7.webp"
    ],
    "isCustom": true
  }
];
