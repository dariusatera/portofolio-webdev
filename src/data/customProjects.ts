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
  },
  {
    "id": "cutboard-3d",
    "indexLabel": "03",
    "title": "CutBoard 3D",
    "category": "frontend",
    "categoryLabel": "Frontend",
    "year": "2026",
    "role": "Frontend Web Developer",
    "summary": "Aplikasi web client-side untuk menghitung pola potong material lembaran (triplek, MDF, blockboard) dengan algoritma 2D Guillotine Bin-Packing, plus kanvas desain 3D bebas untuk menyusun komponen furnitur.",
    "problem": "Menentukan pola potong lembaran secara manual rawan sisa bahan berlebih dan salah hitung. Pengguna juga butuh cara menyusun komponen furnitur sebelum masuk ke daftar potong.",
    "solution": "Membangun kalkulator potong 2D berbasis diagram SVG dengan algoritma guillotine, kerf, edge trim, dan optimasi efisiensi bahan. Menambahkan kanvas 3D dengan template furnitur dan inspector papan; semua perhitungan berjalan di browser dan data tersimpan di localStorage.",
    "stack": [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "Three.js",
      "React Three Fiber",
      "Drei"
    ],
    "layers": [
      {
        "layer": "01 · Interface",
        "tech": "Next.js 15 & Tailwind CSS v4",
        "detail": "Workspace dua tab: desain 3D dan kalkulator potong, responsif di desktop dan ponsel."
      },
      {
        "layer": "02 · Core Flow",
        "tech": "TypeScript & Guillotine Bin-Packing",
        "detail": "Optimasi pola potong 2D, kerf, trim, ringkasan efisiensi, dan konversi komponen 3D ke cutlist."
      },
      {
        "layer": "03 · Visual 3D",
        "tech": "Three.js · React Three Fiber · Drei",
        "detail": "Kanvas 3D bebas dengan template kabinet, meja, kursi, dan rak terbuka."
      }
    ],
    "repoLabel": "Tautan Proyek",
    "repoUrl": "https://github.com/dariusatera/CutBoard-3D",
    "liveUrl": "https://cutboard-3d.vercel.app/",
    "imageUrl": "/assets/projects/cutboard-3d.webp",
    "galleryUrls": [
      "/assets/projects/cutboard-3d-shot-1.webp"
    ],
    "isCustom": true
  }
];
