import type { WebProject } from '../types/portfolio';

export const CUSTOM_PROJECTS: WebProject[] = [
  {
    "id": "studi-independen-web",
    "indexLabel": "01",
    "title": "Animeku",
    "category": "fullstack",
    "categoryLabel": "Full-Stack",
    "year": "2025",
    "role": "Full-Stack Web & UI Design",
    "summary": "Sebuah website streaming anime",
    "summaryEn": "An anime streaming website",
    "problem": "Katalog anime yang sulit dinavigasi membuat pengunjung cepat kehilangan arah: judul susah ditemukan, penyaringan genre tidak tersedia, dan halaman detail yang membingungkan menyulitkan pemilihan tontonan. Tampilan yang tidak responsif juga membuat pengalaman di layar ponsel kurang nyaman.",
    "problemEn": "An anime catalog that is hard to navigate makes visitors lose their way quickly: titles are difficult to find, genre filtering is missing, and confusing detail pages make choosing something to watch harder. A layout that is not responsive also makes the experience on phone screens less comfortable.",
    "solution": "Saya merancang wireframe halaman di Figma, membangun katalog anime dari data terstruktur di SQL, lalu menambahkan pencarian judul dan penyaringan genre dengan JavaScript. Setiap judul punya halaman detail berisi sinopsis dan informasi anime, serta seluruh antarmuka dibuat responsif untuk desktop maupun ponsel.",
    "solutionEn": "I designed page wireframes in Figma, built the anime catalog from structured data in SQL, then added title search and genre filtering with JavaScript. Every title has a detail page with its synopsis and anime information, and the entire interface is responsive for both desktop and mobile.",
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
        "detail": "Full-Stack Web & Desain UI",
        "detailEn": "Full-Stack Web & UI Design"
      },
      {
        "layer": "02 · Core Flow",
        "tech": "JavaScript",
        "detail": "Sebuah website streaming anime",
        "detailEn": "An anime streaming website"
      },
      {
        "layer": "03 · Delivery",
        "tech": "SQL Database",
        "detail": "Full-Stack · 2025"
      }
    ],
    "repoLabel": "Tautan Proyek",
    "repoLabelEn": "Project Link",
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
    "summaryEn": "A community health post (posyandu) support web app for tracking toddlers' growth and development, recording daily intake, analyzing nutritional adequacy (AKG), providing menu recommendations, and serving aggregate cadre dashboards — with anthropometric Z-score calculations based on WHO/Kemenkes standards (Permenkes No. 2/2020).",
    "problem": "Data referensi besar (1146 bahan TKPI, 729 standar WHO) harus dimuat konsisten → seeder idempoten (upsert per nama).\nPerhitungan Z-score 3 indeks (BB/U, TB/U, BB/TB) dengan umur bulan-penuh dan koreksi posisi ±0,7 cm → layanan ZScoreService terpisah.\nTiga peran (orang tua, kader, admin) dengan hak akses berbeda → RBAC + policy (IDOR → 403).\nRekomendasi menu hanya dari resep terverifikasi dengan empat makro lengkap → filterWajib() + ResepVerifikasiSeeder.\nLayanan ML opsional dan tidak selalu tersedia → fallback lokal bila ML_ENABLED=false.\nPostgreSQL + UUID → hindari latestOfMany/ofMany, query + group di PHP.\nTampilan tanpa framework SPA → Blade + vanilla JS per halaman, dibangun Vite.",
    "problemEn": "Large reference datasets (1146 TKPI ingredients, 729 WHO standards) must load consistently → idempotent seeder (upsert per name).\nZ-score computation for 3 indices (BB/U, TB/U, BB/TB) with full-month age and ±0.7 cm position correction → a dedicated ZScoreService.\nThree roles (parents, cadres, admin) with different access rights → RBAC + policies (IDOR → 403).\nMenu recommendations only from verified recipes with four complete macros → filterWajib() + ResepVerifikasiSeeder.\nThe ML service is optional and not always available → local fallback when ML_ENABLED=false.\nPostgreSQL + UUID → avoid latestOfMany/ofMany, query + group in PHP.\nViews without an SPA framework → Blade + vanilla JS per page, bundled with Vite.",
    "solution": "Backend REST API Laravel (/api/v1) dengan envelope respons seragam {success,data,message} / {error_code}.\nFrontend server-rendered Blade yang memanggil API via window.NutriApi (fetch wrapper).\nAuth berbasis token Sanctum (opaque, 24 jam).\nAset frontend dibundle Vite (npm run build), dev dengan HMR.\nDashboard kader agregat wilayah; dashboard orang tua per anak.\nGrafik pertumbuhan dengan Chart.js memakai garis acuan WHO/Kemenkes.",
    "solutionEn": "Laravel REST API backend (/api/v1) with a uniform response envelope {success,data,message} / {error_code}.\nServer-rendered Blade frontend calling the API via window.NutriApi (fetch wrapper).\nSanctum token-based auth (opaque, 24 hours).\nFrontend assets bundled with Vite (npm run build), HMR in dev.\nAggregate regional dashboard for cadres; per-child dashboard for parents.\nGrowth charts with Chart.js using WHO/Kemenkes reference lines.",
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
        "detail": "Aplikasi web pendampingan posyandu untuk memantau tumbuh kembang balita,",
        "detailEn": "A community health post (posyandu) support web app for tracking toddlers' growth and development,"
      },
      {
        "layer": "03 · Delivery",
        "tech": "PostgreSQL 14+",
        "detail": "Full-Stack · 2026"
      }
    ],
    "repoLabel": "Tautan Proyek",
    "repoLabelEn": "Project Link",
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
    "summaryEn": "A client-side web app for calculating cutting patterns for sheet materials (plywood, MDF, blockboard) using a 2D Guillotine Bin-Packing algorithm, plus a free-form 3D design canvas for assembling furniture components.",
    "problem": "Menentukan pola potong lembaran secara manual rawan sisa bahan berlebih dan salah hitung. Pengguna juga butuh cara menyusun komponen furnitur sebelum masuk ke daftar potong.",
    "problemEn": "Manually determining sheet cutting patterns tends to produce excess material waste and miscalculations. Users also need a way to assemble furniture components before they enter the cut list.",
    "solution": "Membangun kalkulator potong 2D berbasis diagram SVG dengan algoritma guillotine, kerf, edge trim, dan optimasi efisiensi bahan. Menambahkan kanvas 3D dengan template furnitur dan inspector papan; semua perhitungan berjalan di browser dan data tersimpan di localStorage.",
    "solutionEn": "Built a 2D cutting calculator with SVG diagrams using guillotine algorithms, kerf, edge trim, and material efficiency optimization. Added a 3D canvas with furniture templates and a board inspector; all calculations run in the browser and data is stored in localStorage.",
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
        "detail": "Workspace dua tab: desain 3D dan kalkulator potong, responsif di desktop dan ponsel.",
        "detailEn": "Two-tab workspace: 3D design and cutting calculator, responsive on desktop and mobile."
      },
      {
        "layer": "02 · Core Flow",
        "tech": "TypeScript & Guillotine Bin-Packing",
        "detail": "Optimasi pola potong 2D, kerf, trim, ringkasan efisiensi, dan konversi komponen 3D ke cutlist.",
        "detailEn": "2D cutting pattern optimization, kerf, trim, efficiency summary, and conversion of 3D components into a cutlist."
      },
      {
        "layer": "03 · Visual 3D",
        "tech": "Three.js · React Three Fiber · Drei",
        "detail": "Kanvas 3D bebas dengan template kabinet, meja, kursi, dan rak terbuka.",
        "detailEn": "Free-form 3D canvas with cabinet, table, chair, and open shelf templates."
      }
    ],
    "repoLabel": "Tautan Proyek",
    "repoLabelEn": "Project Link",
    "repoUrl": "https://github.com/dariusatera/CutBoard-3D",
    "liveUrl": "https://cutboard-3d.vercel.app/",
    "imageUrl": "/assets/projects/cutboard-3d.webp",
    "galleryUrls": [
      "/assets/projects/cutboard-3d-shot-1.webp"
    ],
    "isCustom": true
  },
  {
    "id": "kasir-umkm-pos",
    "indexLabel": "04",
    "title": "KasirUMKM POS — Kopi & Roti Tepi",
    "category": "fullstack",
    "categoryLabel": "Full-Stack",
    "year": "2026",
    "role": "Full-Stack Web Developer",
    "summary": "Aplikasi kasir (POS) full-stack untuk cafe Kopi & Roti Tepi: pencatatan produk, transaksi Tunai & QRIS Midtrans, manajemen stok dengan log audit, dan dashboard penjualan untuk owner/admin.",
    "summaryEn": "A full-stack point-of-sale (POS) app for the Kopi & Roti Tepi cafe: product records, Cash & QRIS Midtrans transactions, stock management with audit logs, and a sales dashboard for owner/admin.",
    "problem": "Pencatatan manual di cafe rawan salah catat dan stok tidak terpantau.\nKasir hanya boleh melihat transaksinya sendiri, sedangkan admin butuh kontrol penuh — perlu RBAC.\nPembayaran QRIS harus terverifikasi sebelum struk dicetak, dengan fallback bila webhook tidak masuk.",
    "problemEn": "Manual recording at the cafe is prone to data entry errors and unmonitored stock.\nCashiers may only view their own transactions, while admins need full control — RBAC is required.\nQRIS payments must be verified before the receipt is printed, with a fallback when webhooks do not arrive.",
    "solution": "Frontend React 19 + Vite + Tailwind 4: mode mock/demo tanpa backend di Vercel, mode API asli lewat VITE_API_BASE_URL.\nBackend Express + TypeScript strict + Zod + Prisma + PostgreSQL; auth JWT dengan peran ADMIN/KASIR.\nQRIS Midtrans Core API dengan verifikasi webhook SHA-512 + fallback check-status manual.\nSetiap mutasi stok tercatat di stock_logs dan produk memakai soft-delete.\nStruk thermal 58/80mm bisa dicetak langsung atau dikirim via WhatsApp; riwayat transaksi bisa diexport CSV.",
    "solutionEn": "React 19 + Vite + Tailwind 4 frontend: mock/demo mode without a backend on Vercel, real API mode via VITE_API_BASE_URL.\nExpress backend + strict TypeScript + Zod + Prisma + PostgreSQL; JWT auth with ADMIN/KASIR roles.\nQRIS Midtrans Core API with SHA-512 webhook verification + manual check-status fallback.\nEvery stock mutation is recorded in stock_logs and products use soft-delete.\n58/80mm thermal receipts can be printed directly or sent via WhatsApp; transaction history can be exported to CSV.",
    "stack": [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS 4",
      "Express",
      "Prisma",
      "PostgreSQL",
      "Midtrans QRIS",
      "JWT RBAC",
      "Docker"
    ],
    "layers": [
      {
        "layer": "01 · Interface",
        "tech": "React 19 · Vite · Tailwind CSS 4",
        "detail": "POS kasir, manajemen produk, riwayat pesanan, dan dashboard penjualan.",
        "detailEn": "Cashier POS, product management, order history, and sales dashboard."
      },
      {
        "layer": "02 · Core Flow",
        "tech": "Express · Prisma · JWT RBAC",
        "detail": "API REST dengan validasi Zod, peran ADMIN/KASIR, log audit stok, dan hitung kembalian di backend.",
        "detailEn": "REST API with Zod validation, ADMIN/KASIR roles, stock audit logs, and change calculation on the backend."
      },
      {
        "layer": "03 · Delivery",
        "tech": "PostgreSQL · Midtrans QRIS",
        "detail": "QRIS Midtrans Core API (webhook SHA-512 + check-status), frontend di Vercel, database PostgreSQL.",
        "detailEn": "QRIS Midtrans Core API (SHA-512 webhook + check-status), frontend on Vercel, PostgreSQL database."
      }
    ],
    "repoLabel": "Tautan Proyek",
    "repoLabelEn": "Project Link",
    "repoUrl": "https://github.com/dariusatera/kasir-umkm-pos",
    "liveUrl": "https://frontend-kappa-bice-84.vercel.app/",
    "imageUrl": "/assets/projects/kasir-umkm-pos.webp",
    "galleryUrls": [
      "/assets/projects/kasir-umkm-pos-shot-1.webp",
      "/assets/projects/kasir-umkm-pos-shot-2.webp",
      "/assets/projects/kasir-umkm-pos-shot-3.webp"
    ],
    "isCustom": true
  }
];
