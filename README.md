# Dashboard Rantai Pasok Ngesteh Yuk

Dashboard interaktif untuk TBP Manajemen Rantai Pasok (S1 Sains Data UNS):
analisis rantai pasok dan peramalan porsi harian berbasis machine learning pada UMKM kuliner Ngesteh Yuk, Surakarta.

Data yang ditampilkan adalah **data sintetis** (Juni–November 2026) yang disusun dari hasil wawancara pemilik,
ditambah hasil notebook `peramalan_porsi_ngesteh_yuk.ipynb`.

## Halaman

| Halaman | Isi |
|---|---|
| Ringkasan KPI | Kartu KPI per bulan (pilih bulan), tren KPI bulanan, tabel KPI |
| Penjualan harian | Disiapkan / terjual / sisa per hari, penanda kehabisan, saringan kuliah-libur, cuaca, bulan |
| Analisis masalah | Diagram Pareto (klik batang untuk rincian) dan akar penyebab 4M |
| Peramalan & simulasi | Aktual vs ramalan tiap model, tabel akurasi, slider cadangan porsi |
| Kartu porsi | Kalkulator porsi (regresi linear + cadangan) dan kartu porsi siap cetak |

## Menjalankan di komputer sendiri

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000, otomatis diarahkan ke `/dashboard/ringkasan`.

## Deploy ke Vercel

1. Buat repository baru di GitHub, lalu upload isi folder ini (tanpa `node_modules` dan `.next`):
   ```bash
   git init
   git add .
   git commit -m "Dashboard Ngesteh Yuk"
   git branch -M main
   git remote add origin https://github.com/<akun>/<repo>.git
   git push -u origin main
   ```
2. Masuk ke https://vercel.com, pilih **Add New → Project**, lalu **Import** repository tadi.
3. Framework terdeteksi otomatis sebagai Next.js. Tidak perlu mengubah pengaturan apa pun, langsung **Deploy**.
4. (Opsional) Setelah dapat alamat, tambahkan Environment Variable `NEXT_PUBLIC_SITE_URL` berisi alamat itu
   (misalnya `https://ngesteh-yuk.vercel.app`) lalu redeploy, supaya sitemap memakai alamat yang benar.

## Memperbarui data

Semua angka ada di `src/data/ngesteh/*.json`. Kalau data sintetis atau hasil model diubah, ganti file JSON-nya:

- `harian.json`: data harian (dari sheet `data_harian` + rata-rata waktu saji dari sheet `pesanan`)
- `kpi_bulanan.json`: KPI per bulan
- `pareto.json`: frekuensi masalah
- `ramalan.json`, `akurasi.json`, `simulasi.json`, `model.json`, `kartu.json`: hasil notebook peramalan

## Kredit

Tampilan memakai template open source
[next-shadcn-admin-dashboard](https://github.com/arhamkhnz/next-shadcn-admin-dashboard)
oleh Mohammed Arham Khan (lisensi MIT, lihat `LICENSE`).
