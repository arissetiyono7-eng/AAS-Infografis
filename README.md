# Infografis Belajar AAS

Aplikasi belajar interaktif untuk anak SD — infografis seru dari kisi-kisi
**Asesmen Akhir Semester (AAS) Semester I 2026/2027, Kelas 2 Salman Al Farisi,
SD Muhammadiyah 1 Sedati** — untuk ujian **Senin, 7 Desember 2026**:

- **Al-Qur'an Hadist** (90 menit): QS. Al-Kautsar, Al-Ma'un, Al-Quraisy
  (arti, ulumul Qur'an, sebab turun, hafalan, pendusta agama) + QS. Al-Kafirun,
  hadits anak yatim & hadits bersyukur.
- **Aqidah Akhlak** (60 menit): iman kepada nabi & rasul (25 nabi rasul),
  iman kepada kitab Allah (4 kitab + nabi penerimanya), jujur–memaafkan–
  meminta maaf, adab berpakaian & adab bersin.

Isinya: kartu infografis per surah (teks Arab + arti), permainan menjodohkan
kitab–nabi, kartu hafalan bolak-balik, dan kuis latihan 14 soal dengan
penjelasan dan Bintang Belajar.

> **Catatan jujur:** soal kuis di aplikasi ini adalah **soal latihan buatan
> dari topik kisi-kisi — bukan soal ujian asli**. Soal ujian yang sebenarnya
> hanya diketahui guru/sekolah.

## Struktur repo

```
.
├── frontend/            # Aplikasi (satu halaman + api.js sinkronisasi progres)
│   ├── index.html       # Infografis + kuis + permainan (bisa jalan sendiri)
│   └── api.js           # Simpan progres ke backend bila ada, kalau tidak ke localStorage
├── backend/             # Node.js + Express + SQLite (node:sqlite bawaan Node >= 22.5)
│   ├── server.js        # API + menyajikan frontend
│   ├── db.js            # Tabel progress (SQLite)
│   └── package.json
├── .github/workflows/pages.yml   # Deploy frontend ke GitHub Pages
├── render.yaml          # Deploy backend gratis di Render
└── README.md
```

## Menjalankan di laptop (lokal)

Butuh **Node.js 22.5+** (`node --version`).

```bash
# 1) Backend (API + frontend) — http://localhost:3000
cd backend
npm install
npm start

# 2) Atau frontend saja, tanpa backend:
cd frontend
python3 -m http.server 8000
# buka http://localhost:8000
```

Tanpa backend, aplikasi tetap jalan penuh — progres (bintang & skor kuis)
disimpan di localStorage browser. Dengan backend, progres juga tersimpan di
server (SQLite `backend/data/app.db`) dan ikut terbawa bila dibuka dari
perangkat yang sama.

### API backend

- `GET /api/health` → `{ "ok": true }`
- `GET /api/progress?deviceId=xxx` → progres tersimpan perangkat itu
- `POST /api/progress` dengan body
  `{ "deviceId": "...", "stars": 3, "starSources": {...}, "bestQuizScore": 10 }`

Tidak ada login dan tidak ada data pribadi — progres hanya dikenali lewat
`deviceId` acak yang dibuat browser di localStorage.

## Push ke GitHub

```bash
git add -A
git commit -m "Repo awal: Backend + Frontend Infografis Belajar AAS"
git push -u origin main
```

Remote sudah diset ke `https://github.com/arissetiyono7-eng/AAS-Infografis.git`.
Push pertama meminta login GitHub (username + **Personal Access Token** sebagai
password — buat di GitHub → Settings → Developer settings → Personal access
tokens). Jangan pernah menulis token di file repo.

## Online lewat GitHub Pages (frontend, gratis)

1. Push repo ke GitHub (langkah di atas).
2. Buka repo di GitHub → **Settings → Pages → Build and deployment →
   Source: GitHub Actions**.
3. Workflow `.github/workflows/pages.yml` otomatis jalan tiap push ke `main`
   dan menerbitkan folder `frontend/`.
4. Alamatnya: `https://arissetiyono7-eng.github.io/AAS-Infografis/`

Di GitHub Pages aplikasi jalan penuh, tapi progres hanya tersimpan di
localStorage perangkat masing-masing (tidak ada backend).

## Online dengan backend (Render, gratis)

1. Buat akun di [render.com](https://render.com) (login dengan GitHub).
2. **New → Blueprint**, pilih repo ini — `render.yaml` sudah berisi
   layanannya (Node, `npm install`, `npm start`, paket gratis).
3. Setelah deploy, buka alamat Render yang diberikan — backend + frontend
   jalan di satu alamat, dan progres tersimpan di server.

Catatan: paket gratis Render tidur bila lama tidak dibuka, jadi kunjungan
pertama bisa butuh beberapa detik. Database SQLite ikut tersimpan di disk
layanan (bukan penyimpanan permanen Render — bila layanan dihapus, progres
ikut hilang; localStorage di perangkat tetap aman).

## Menambah kisi-kisi mapel lain

Saat kisi-kisi mapel berikutnya (Selasa 8 Des: Ibadah Syariah + Tarikh Islam,
dan seterusnya) dibagikan, tambahkan bagiannya di `frontend/index.html`
mengikuti pola kartu yang sudah ada, lalu push lagi — GitHub Pages dan
Render ikut terbarui otomatis.
