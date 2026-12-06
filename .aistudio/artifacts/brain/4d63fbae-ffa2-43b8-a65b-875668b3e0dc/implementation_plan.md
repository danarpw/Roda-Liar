# Sistem Informasi Penyewaan Motor Berbasis Web — Agung Motor (Roda Rental)

Aplikasi web penyewaan motor berdesain **Monochrome Editorial** yang menghubungkan empat peran operasional (**Pelanggan** tanpa login, **Admin Rental**, **Petugas Rental**, dan **Pemilik Rental**) dalam satu alur data terpadu dengan verifikasi terpusat, akses data keuangan bagi Admin dan Petugas, serta perhitungan denda keterlambatan otomatis.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Seluruh perubahan aturan bisnis dan penyempurnaan konsistensi yang Anda konfirmasi telah ditetapkan sebagai landasan utama rancangan ini dan menggantikan batasan prototipe statis pada dokumen lama.

- **Pelanggan Tanpa Login**: Pelanggan dapat menjelajahi katalog, menghitung estimasi biaya sewa, mengajukan pemesanan, dan memantau status pada halaman **Pesanan Saya** tanpa membuat akun.
- **Akses Keuangan & Wewenang Verifikasi Ganda (Admin & Petugas)**: Baik **Admin Rental** maupun **Petugas Rental** memiliki akses penuh terhadap tarif sewa, nominal pembayaran, rincian denda, serta wewenang memverifikasi atau menolak pengajuan berstatus awal wajib `Menunggu Verifikasi` (dengan pencatatan identitas verifikator).
- **Kalkulator Denda Keterlambatan Otomatis**: Saat pengembalian diproses melewati tanggal batas kembali, sistem menghitung denda keterlambatan secara otomatis berdasarkan selisih hari keterlambatan dikalikan tarif sewa harian motor, sambil tetap menyediakan catatan kondisi fisik manual oleh Petugas/Admin.
- **Perbaikan Konsistensi Data & Alur End-to-End**: Seluruh kartu motor terhubung ke detail dan form pemesanan unit masing-masing; tombol operasional diaktifkan penuh; seluruh angka statistik, odometer, stok unit, dan filter kategori (`Semua`, `Matic`, `Manual`, `Sport`) disinkronkan dari satu sumber data tunggal (`localStorage`).
- **Aset Visual Monokrom**: Karena 6 berkas foto asli belum tersedia, aplikasi akan dilengkapi 6 gambar monokrom kontras tinggi bergaya editorial yang dibuat khusus agar selaras dengan palet dan proporsi prototipe.

---

## 1. Overview & Core Concept

- **Apa yang Dibangun**: Sistem informasi operasional penyewaan motor **AGUNG MOTOR** (*Roda Rental*) yang menyatukan antarmuka publik pelanggan dan portal internal staf dalam satu aplikasi web responsif (mendukung tampilan desktop hingga 1200 px dan mobile 390 px).
- **Target Pengguna**:
  - **Pelanggan**: Calon penyewa yang membutuhkan pencarian cepat berdasarkan tanggal dan kategori motor, transparansi tarif, serta pemantauan status verifikasi secara mandiri.
  - **Admin Rental**: Pengelola armada, verifikator pemesanan dan pembayaran, pemroses serah-terima bila diperlukan, serta pengawas arsip riwayat transaksi.
  - **Petugas Rental**: Staf lapangan yang mengelola verifikasi pengajuan, penyerahan unit (kondisi awal, odometer, kelengkapan), serta penerimaan pengembalian unit dengan penghitungan denda otomatis.
  - **Pemilik Rental**: Pengambil keputusan yang memantau laporan pendapatan terverifikasi, performa per kategori/unit, dan tren utilisasi armada secara *read-only*.
- **Nilai Utama**: Menghilangkan ketidaksinkronan data antara katalog pelanggan, operasional lapangan, kasir/verifikasi, dan laporan eksekutif dalam satu siklus transaksi yang dapat ditelusuri.

---

## 2. User Experience & Visual Design

### Alur Pengguna Utama (Zero-State hingga Selesai)

1. **Pelanggan — Eksplorasi & Pemesanan**:
   - Melihat *hero* editorial dan bilah filter cepat (kata kunci, `Tanggal Mulai`, `Tanggal Kembali`), lalu menyaring katalog melalui tombol kategori (`Semua`, `Matic`, `Manual`, `Sport`).
   - Memilih motor mana pun untuk membuka halaman **Detail Motor** dinamis berisi foto, spesifikasi ringkas, status ketersediaan aktual, dan kalkulator estimasi sewa otomatis.
   - Mengisi **Form Pemesanan** (nama, nomor telepon, nomor KTP/SIM C, tanggal sewa, metode bayar `Transfer Bank` atau `Tunai di Tempat`, catatan opsional). Pengajuan langsung berstatus `Menunggu Verifikasi` dengan kode transaksi `RR-xxxxxxx` dan kode pembayaran `PAY-xxxxx` dan muncul pada **Pesanan Saya**.
2. **Admin Rental / Petugas Rental — Verifikasi & Keuangan**:
   - Masuk melalui halaman **Login Internal** (tanpa pendaftaran mandiri, disertai tautan kembali ke katalog publik).
   - Memeriksa detail identitas (KTP/SIM C), nomor telepon, tarif, total biaya, serta metode pembayaran pada pengajuan `Menunggu Verifikasi`, lalu memilih **Diverifikasi** atau **Ditolak** (sistem merekam peran verifikator dan waktu keputusan).
3. **Petugas Rental / Admin Rental — Penyerahan & Pengembalian Otomatis Denda**:
   - Pengajuan `Diverifikasi` masuk ke antrean **Penyerahan Motor** (mencatat tanggal serah, odometer awal, BBM, kondisi fisik, kelengkapan helm/STNK) sehingga status menjadi `Berjalan` dan unit menjadi `Disewa`.
   - Saat unit kembali melalui **Pengembalian Motor**, petugas memasukkan tanggal kembali aktual, odometer akhir, BBM, dan kondisi fisik. Jika tanggal kembali aktual melewati batas kembali, sistem otomatis menghitung hari keterlambatan × tarif harian motor dan menampilkan rincian total akhir (Sewa Dasar + Denda Otomatis) sebelum transaksi ditutup menjadi `Selesai`.
4. **Pemilik Rental — Pemantauan Eksekutif (Read-Only)**:
   - Memantau KPI pendapatan terverifikasi (termasuk denda lunas), distribusi transaksi per kategori, filter laporan berdasarkan rentang tanggal/kategori/metode bayar, serta grafik batang performa armada yang akurat tanpa tombol ubah operasional.

### Identitas Visual & Tata Letak (*Monochrome Editorial*)

- **Palet Warna (Disiplin 60-30-10)**:
  - **Kanvas & Permukaan (90%)**: Kanvas abu hangat `#F4F4F2`, permukaan kartu `#FFFFFF`, permukaan redup `#E9E9E6`, garis pemisah tipis `#E1E1DE`.
  - **Aksi Utama & Teks (10% Fokus)**: Hitam arang `#181818` untuk teks utama dan tombol primer, abu lunak `#555555` dan `#6E6E6B` untuk teks pendukung.
  - **Warna Status Fungsional (Selalu Disertai Label Teks)**: Hijau (`#26734D` / `#EBF5F0`) untuk `Tersedia`, `Diverifikasi`, `Selesai`; Amber (`#9A6A16` / `#FDF6E7`) untuk `Menunggu Verifikasi`, `Berjalan`, `Disewa`; Merah (`#A63B3B` / `#FBECEC`) untuk `Ditolak`, `Perawatan`, `Terlambat`.
- **Tipografi & Keterbacaan**:
  - Menggunakan **Manrope** di seluruh hierarki (`display-lg` 48px di desktop / 32px di mobile hingga `label-sm` 11px) dengan pembatasan lebar baris judul (`text-wrap: balance`) agar tidak terjadi *orphan word*.
  - Wajib menerapkan `tabular-nums` pada seluruh nominal Rupiah (`Rp 120.000 / hari`), kode `RR-xxxxxxx` / `PAY-xxxxx`, tanggal, dan angka odometer.
- **Kontrak Navigasi & Struktur Komponen**:
  - **Header Publik (3 Zona)**: Wordmark `AGUNG MOTOR`, tautan navigasi ringkas satu baris (`Beranda`, `Motor`, `Pesanan`), dan aksi primer `Login Internal` (plus navigasi bawah 4 item di layar mobile).
  - **Workspace Internal**: Sidebar persisten di desktop (`240px–260px`) dan navigasi bawah di mobile sesuai peran, dengan *header* kontekstual dan tombol keluar.
  - **Kebersihan Komponen**: Batas kontainer tunggal menggunakan garis `1px solid #E1E1DE` tanpa kartu bertingkat, tanpa garis tepi kiri tebal, tanpa titik status berkedip dekoratif, dan tanpa pil statis berlebihan pada metadata. Target sentuh minimum `44×44 px` dan transisi halus `150ms–250ms` hanya pada `transform`, `opacity`, dan warna.

---

## 3. Key Product Decisions & Trade-Offs

- **Keputusan 1 — Sumber Kebenaran Tunggal & Sinkronisasi Data**:
  - *Pendekatan*: Menyatukan katalog motor, pemesanan, pembayaran, log serah-terima, denda, dan analitik pemilik ke dalam satu penyimpanan terpusat di browser (`localStorage`) dengan data awal Indonesia yang sudah dikoreksi (total grafik sama dengan jumlah batang, odometer selalu naik logis, ketersediaan unit seragam, dan seluruh unit armada terwakili termasuk satu unit kategori `Manual`).
  - *Mengapa*: Menghilangkan kebingungan operasional akibat data bertabrakan di spesifikasi lama dan memastikan pemesanan baru dari Pelanggan langsung terlihat oleh Admin, Petugas, dan Pemilik.
  - *Alternatif*: Mempertahankan angka statis terpisah per halaman seperti prototipe mentah, namun hal ini akan mematahkan alur verifikasi dan kalkulasi denda otomatis.
- **Keputusan 2 — Formula Denda Keterlambatan Otomatis**:
  - *Pendekatan*: Denda dihitung otomatis sebesar `jumlah hari terlambat × tarif sewa harian motor` ketika `tanggal kembali aktual > tanggal batas kembali`, dengan tampilan rincian transparan (hari terlambat, tarif/hari, subtotal denda, dan total tagihan akhir) ditambah kolom catatan kondisi manual.
  - *Mengapa*: Mudah dipahami baik oleh pelanggan maupun petugas lapangan serta selaras dengan data tarif harian yang sudah dimiliki setiap unit motor.
  - *Alternatif*: Tarif denda per jam atau persentase tetap, yang membutuhkan input jam presisi di form pemesanan awal pelanggan.
- **Keputusan 3 — Akses Keuangan & Audit Verifikator pada Petugas**:
  - *Pendekatan*: Membuka tampilan tarif, total tagihan, verifikasi pembayaran, dan rincian denda untuk **Petugas Rental** sejajar dengan **Admin Rental**, namun menambahkan atribut pencatat verifikator (`Diverifikasi oleh: Admin Rental / Petugas Rental`) pada tiap transaksi serta menjaga **Riwayat Penyewaan** tetap *read-only* setelah transaksi selesai/ditolak.
  - *Mengapa*: Memenuhi fleksibilitas operasional lapangan tanpa mengorbankan akuntabilitas pencatatan transaksi.
- **Keputusan 4 — Persistensi Lokal dengan Tombol Reset Demo**:
  - *Pendekatan*: Menggunakan `localStorage` untuk menyimpan seluruh perubahan sesi dan menyediakan tombol reset data awal secara aman di panel Login Internal.
  - *Mengapa*: Memberikan pengalaman multi-peran yang nyata dan persisten saat halaman dimuat ulang tanpa ketergantungan server/database eksternal.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Diagram Arsitektur Sistem & Aliran Data

```
┌───────────────────────────────────────────────────────────────────────────┐
│                Sumber Kebenaran Tunggal (Store + localStorage)            │
│  Armada Motor · Pemesanan & Pembayaran · Log Serah/Kembali · Audit Peran  │
└──────┬─────────────────────┬──────────────────────┬────────────────┬──────┘
       │                     │                      │                │
       ▼                     ▼                      ▼                ▼
┌─────────────┐     ┌─────────────────┐    ┌─────────────────┐  ┌───────────┐
│  Pelanggan  │     │  Admin Rental   │    │ Petugas Rental  │  │  Pemilik  │
│ (Tanpa Login)│    │ (Penuh + Audit) │    │(Lapangan+Keuangan)│ │(Read-Only)│
└──────┬──────┘     └────────┬────────┘    └────────┬────────┘  └─────┬─────┘
       │                     │                      │                 │
       ├─ Katalog & Filter   ├─ Dashboard KPI       ├─ Dashboard KPI  ├─ Ringkasan
       ├─ Detail Dinamis     ├─ CRUD Data Motor     ├─ Verifikasi     ├─ Filter
       ├─ Form Pemesanan     ├─ Verifikasi Bayar    ├─ Penyerahan     │  Laporan
       └─ Pesanan Saya       └─ Riwayat (Read-Only) └─ Pengembalian   └─ Grafik
                                                      (+ Denda Auto)     Armada
```

### Model Data & Status Terpadu

- **Entitas Armada (`MotorUnit`)**: ID, nama model, kategori (`Matic` | `Manual` | `Sport`), kapasitas cc, transmisi (`Automatic` | `Manual`), nomor polisi, tahun, kapasitas jok, tarif sewa per hari, status ketersediaan (`Tersedia` | `Disewa` | `Perawatan`), odometer terakhir, deskripsi, dan sumber gambar.
- **Entitas Transaksi (`RentalTransaction`)**: Kode pemesanan (`RR-xxxxxxx`), kode pembayaran (`PAY-xxxxx`), ID & ringkasan unit motor, data penyewa (nama, telepon, KTP/SIM C, catatan), tanggal mulai & batas kembali, tanggal kembali aktual, status pemesanan (`Menunggu Verifikasi` | `Diverifikasi` | `Berjalan` | `Selesai` | `Ditolak`), status pembayaran (`Menunggu Verifikasi` | `Diverifikasi` | `Ditolak`), metode bayar (`Transfer Bank` | `Tunai di Tempat`), catatan & peran verifikator, biaya sewa dasar, hari keterlambatan, denda otomatis, total akhir, serta catatan serah-terima (odometer awal/akhir, BBM, kondisi fisik, kelengkapan).
- **Entitas Sesi Staf**: Status peran aktif (`pelanggan` | `admin` | `petugas` | `pemilik`) tanpa mengunci akses katalog pelanggan.

### Pemetaan Interaksi & Transisi State

- **Filter Katalog & Estimasi**: Pencarian teks + filter kategori + cek tanggal secara langsung menyaring daftar unit dan menghitung `max(1, selisihHari) × tarifMotorDipilih` dalam format `Intl.NumberFormat('id-ID')`.
- **Submit Pemesanan**: Validasi field wajib -> buat record baru berstatus `Menunggu Verifikasi` -> tampilkan konfirmasi kode `RR-xxxxxxx` dan tautan langsung ke **Pesanan Saya**.
- **Verifikasi Admin / Petugas**: Klik `Verifikasi` atau `Tolak` pada daftar maupun form detail verifikasi -> ubah status pemesanan & pembayaran, catat peran verifikator + catatan -> jika disetujui, otomatis masuk ke antrean **Penyerahan Motor**.
- **Penyerahan & Pengembalian**: Submit penyerahan memvalidasi odometer awal (`>= odometer terakhir unit`) dan mengubah status menjadi `Berjalan` / `Disewa`. Submit pengembalian memvalidasi odometer akhir (`>= odometer awal`), menghitung hari keterlambatan & denda otomatis secara real-time sebelum disimpan, memperbarui odometer unit, dan mengubah status transaksi menjadi `Selesai` serta unit kembali `Tersedia` (atau `Perawatan` bila ada kerusakan baru).
- **Filter Laporan & Analitik Pemilik**: Menghitung ulang KPI pendapatan terverifikasi (sewa + denda), transaksi selesai, rasio armada, dan grafik batang langsung dari seluruh transaksi `Selesai` / `Diverifikasi` tanpa mutasi data.

### Strategi Aset Visual (Batch Tunggal 6 Gambar Monokrom)

Seluruh aset foto utama (maksimal 6 pemanggilan paralel sesuai batas platform) dibuat seragam dengan estetika fotografi studio/editorial monokrom kontras tinggi:
1. Foto studio motor matic 160cc (`4:3`) untuk Honda Vario 160.
2. Foto studio skutik maxi 155cc (`4:3`) untuk Yamaha NMAX.
3. Foto studio motor matic kompak 110cc (`4:3`) untuk Honda Beat.
4. Foto studio motor sport naked 150cc (`4:3`) untuk Honda CB150R.
5. Foto pemandangan jalan perkotaan monokrom dengan motor (`16:9`) untuk *Hero* Beranda.
6. Foto detail stang motor monokrom (`3:4`) untuk panel visual Login Internal.
*(Untuk unit tambahan kategori `Manual` agar filter `Manual` selalu berisi unit aktif, digunakan ilustrasi teknis monokrom SVG khusus yang menyatu dengan palet `#181818` / `#F4F4F2` serta fallback aman pada seluruh `<img>`).*
