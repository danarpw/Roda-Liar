# Master Prompt — Sistem Informasi Penyewaan Motor (Replikasi Prototipe)
Gunakan MASTER PROMPT UTAMA di awal sesi, lalu satu prompt part per tugas. Kirim juga ZIP `stitch_adpl_openg_os` dan file `.mm`.

---

## UTAMA (taruh di awal setiap sesi)

```
PERAN: Kamu adalah front-end engineer yang mereplikasi prototipe web 'Sistem Informasi Penyewaan Motor Berbasis Web' (merek tampak: AGUNG MOTOR; nama design system: Roda Rental; kode pemesanan berawalan RR-) secara persis.
KONTEKS: Sistem punya 4 pihak: Pelanggan (tanpa login), Admin Rental, Petugas Rental, Pemilik Rental. Alur: pelanggan memilih motor dan mengajukan pemesanan -> Admin memverifikasi pemesanan dan pembayaran -> Petugas menyerahkan motor (catat kondisi awal) -> Petugas menerima pengembalian (catat kondisi akhir, keterlambatan dicatat manual, tanpa denda otomatis) -> Pemilik membaca laporan pendapatan dan performa armada.
CARA KERJA: Kerjakan per part (Part 1 s.d. Part 12 pada mind map). Setiap part punya MASTER PROMPT sendiri; gunakan prompt part itu bersama prompt utama ini. Urutan yang disarankan: Part 1 (fondasi) -> Part 2 (aset) -> Part 3 (peta situs) -> Part 4/5 (pelanggan) -> Part 6 (admin) -> Part 7 (petugas) -> Part 8 (pemilik) -> Part 11 (perilaku) -> Part 12 (QA).

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 0 — Ringkasan & Aturan Bisnis

```
TUGAS: Buat berkas README/SPEC singkat di akar proyek yang memuat: identitas proyek, empat pihak dan hak aksesnya, alur bisnis 5 langkah, kosakata status, dan aturan bisnis wajib persis seperti pada Part 0 mind map. Jangan membuat kode UI di part ini.
KELUARAN: satu file SPEC.md (Indonesia) + daftar istilah wajib.
KRITERIA SELESAI: semua istilah wajib dan semua larangan tercantum; tidak ada fitur baru.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 1 — Fondasi & Design System

```
TUGAS: Buat fondasi bersama: (a) berkas head-snippet berisi link font, Tailwind CDN, dan konfigurasi Tailwind PERSIS seperti Part 1 (warna, fontFamily, fontSize, spacing, borderRadius, transitionDuration/Delay/TimingFunction); (b) CSS dasar Material Symbols; (c) pustaka potongan HTML untuk header publik, sidebar internal, chip, toast, badge status, tombol ikon 44px, modal, kartu, input, tabel; (d) halaman uji 'stickersheet.html' yang menampilkan semua komponen.
SUMBER: salin blok konfigurasi dari <script> pertama pada beranda_katalog_website/code.html; pola kelas dari file layar terkait.
KELUARAN: head-snippet.html, components.html (sticker sheet), README singkat cara pakai.
KRITERIA SELESAI: token identik karakter-per-karakter dengan sumber; komponen terlihat sama dengan layar asli; tidak ada warna di luar palet.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 2 — Aset Gambar

```
TUGAS: Siapkan manajemen aset gambar. (1) Buat folder assets/img dan berkas assets.json yang memetakan 6 gambar (nama berkas, alt persis, ciri URL asal, daftar halaman pemakai). (2) Jika berkas foto asli sudah diberikan pengguna, pasang di semua <img> sesuai alt; jika belum, buat placeholder #E9E9E6 dengan rasio dan ukuran sama seperti elemen aslinya, dan tandai TODO per gambar. (3) Jangan memakai foto stok pengganti.
SUMBER: tag <img> di semua code.html (atribut src, alt/data-alt, kelas ukuran/object-fit).
KELUARAN: assets.json, folder assets/img, laporan gambar yang masih placeholder.
KRITERIA SELESAI: setiap <img> di prototipe punya padanan dengan alt identik.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 3 — Peta Situs & Navigasi

```
TUGAS: Tentukan struktur folder proyek final dan petakan semua tautan. Buat tabel pemetaan 'nama asli Stitch -> nama berkas proyek' untuk semua halaman (pelanggan website+mobile, admin, petugas, pemilik, masing-masing mobile dan desktop), lalu pastikan setiap href pada prototipe tetap menuju tujuan yang sama (termasuk perilaku aneh: semua tombol 'Pesan' menuju satu form; menu 'Pemesanan' dan 'Pembayaran' admin menuju satu halaman verifikasi).
SUMBER: semua atribut href pada code.html; bagian Part 3 mind map.
KELUARAN: sitemap.md (tabel pemetaan), struktur folder, dan skrip/atribut tautan yang sudah diganti.
KRITERIA SELESAI: klik setiap tautan di prototipe baru membawa ke halaman yang setara dengan prototipe asli.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 4 — Pelanggan Website/Desktop

```
TUGAS: Bangun 5 halaman pelanggan versi website/desktop: Beranda & Katalog, Detail Motor, Form Pemesanan, Pesanan Saya, Login Internal — persis seperti Part 4 dan HTML sumber (beranda_katalog_website, detail_motor_website, form_pemesanan_website, pesanan_saya_website, login_internal_website). Lebar konten maks 1200px, padding 32–48px, grid katalog 2 kolom.
PERILAKU YANG HARUS ADA: setCategory/filterMotors (kategori + pencarian nama/tipe, penghitung, empty state), showNotice toast 2400ms, updateEstimate (max(1,hari)×120000, format id-ID IDR), handleBookingSubmit (sembunyikan form, tampilkan kotak 'Menunggu Verifikasi' dengan kode tetap RR-8492014), toggleOrderView, handleLogin (pesan simulasi saja).
DATA: semua dari Part 10. Foto dari Part 2. Tautan dari Part 3.
KELUARAN: 5 file HTML mandiri memakai head-snippet Part 1.
KRITERIA SELESAI: teks, urutan elemen, nilai default tanggal, id elemen, dan perilaku identik dengan sumber; tidak ada validasi/fitur tambahan.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 5 — Pelanggan Mobile

```
TUGAS: Bangun 5 halaman pelanggan versi mobile (390px) dengan bottom nav 4 item: Beranda & Katalog, Detail Motor, Form Pemesanan, Pesanan Saya, Login Internal (dengan dropdown role). Ikuti HTML sumber beranda_katalog, detail_motor, form_pemesanan, pesanan_saya, login_internal dan catatan Part 5.
PERILAKU: sama dengan Part 4 (filter katalog, estimasi, submit demo, toggle pesanan, login simulasi). Kartu ringkasan motor berada DI ATAS form pada mobile.
KELUARAN: 5 file HTML mobile.
KRITERIA SELESAI: pada viewport 390px tampilan identik dengan layar sumber; target sentuh ≥44px; tidak ada scroll horizontal.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 6 — Admin Rental

```
TUGAS: Bangun seluruh modul Admin Rental: (1) AdminRental.html sebagai SPA dengan 5 tampilan dan modal motor (desktop), (2) Form Data Motor, (3) Form Verifikasi Pemesanan & Pembayaran, (4) halaman Verifikasi Pembayaran dengan verifyPay, (5) halaman Riwayat dengan pencarian + filter status, (6) seluruh varian mobile dengan bottom nav 4 item. Ikuti HTML sumber pov_1_admin_rental, form_admin_data_motor, form_admin_verifikasi_pemesanan_pembayaran, admin_verifikasi_pembayaran, admin_riwayat_penyewaan beserta varian *_mobile.
PERILAKU: switchView, openMotorModal/closeMotorModal, saveForm (pesan sukses simulasi), verifyPay (badge + teks 'Terverifikasi', KPI tidak berubah), filterHistory. Tombol 'Hapus', 'Detail', 'Verifikasi', 'Tolak' pada tabel pemesanan, dan ikon notifikasi TIDAK punya handler (pertahankan).
ATURAN KHUSUS: riwayat tanpa tombol ubah; kode pemesanan/pembayaran read-only pada form verifikasi.
DATA: Part 10. KELUARAN: file HTML desktop + mobile per layar.
KRITERIA SELESAI: setiap tabel, KPI, label, dan nilai default identik dengan sumber.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 7 — Petugas Rental

```
TUGAS: Bangun modul Petugas Rental: PetugasRental.html (SPA 4 tampilan + 2 modal), Form Penyerahan, Form Pengembalian, halaman Riwayat Tugas (chip filter), dan semua varian mobile (bottom nav Dashboard/Serah/Kembali/Riwayat). Ikuti HTML sumber pov_2_petugas_rental, form_petugas_penyerahan_motor, form_petugas_pengembalian_motor, petugas_riwayat_tugas dan *_mobile.
PERILAKU: switchView, openHandoverModal(kode,motor)/openReturnModal(kode,motor) mengisi subjudul '<kode> · <motor>', closeModal(id), saveForm (pesan sukses simulasi), filterTasks(kind,btn) memperbarui chip aktif dan #taskCount.
ATURAN KHUSUS: jangan tampilkan harga/keuangan; JANGAN buat kalkulator denda — hanya dropdown 'Tepat Waktu / Terlambat (Dicatat Manual)' + catatan bebas; petugas hanya melihat pemesanan berstatus Diverifikasi.
DATA: Part 10. KELUARAN: file HTML desktop + mobile.
KRITERIA SELESAI: nilai default (tgl 2026-12-04, km 12450/14320), placeholder, dan teks info identik dengan sumber.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 8 — Pemilik Rental

```
TUGAS: Bangun modul Pemilik Rental: PemilikRental.html (SPA 3 tampilan), Form Filter & Laporan, halaman Performa Armada (grafik batang CSS statis + bar status), dan varian mobile (bottom nav Ringkasan/Laporan/Performa). Ikuti HTML sumber pov_3_pemilik_rental, form_pemilik_filter_laporan, pemilik_performa_armada dan *_mobile.
ATURAN KHUSUS: peran read-only — tanpa tombol edit operasional; angka memakai data contoh yang SAMA persis (termasuk total 78 sewa padahal batang berjumlah 80, Vario 24x di peringkat vs 7 kali di tabel, tabel armada tanpa Beat). Grafik dibuat dari div + inline height/width, bukan library chart.
PERILAKU: switchView; saveForm filter -> pesan 'Filter laporan diterapkan (simulasi prototype).'
DATA: Part 10. KELUARAN: file HTML desktop + mobile.
KRITERIA SELESAI: seluruh angka, label bulan, persentase, dan teks catatan identik dengan sumber.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 9 — Wireframe & Alasan Desain

```
TUGAS: Buat set dokumentasi wireframe sebagai halaman statis 'docs/wireframes' atau berkas WF.md: untuk setiap WF-01..WF-34 tulis kode, nama layar, berkas HTML padanannya, dan catatan alasan desain (persis dari Part 9). Jika diminta, bangun juga halaman wireframe abu-abu (kotak [ IMG ], [ Input ], [SUBMIT], catatan kuning bernomor) mengikuti folder wireframe_* pada ZIP.
ABAIKAN image_723af4.png (wireframe SI Pengajuan Skripsi, bukan proyek ini) kecuali pengguna menyatakan sebaliknya.
KELUARAN: WF.md + (opsional) folder wireframe HTML.
KRITERIA SELESAI: 34 entri lengkap; setiap WF terhubung ke layar finalnya.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 10 — Data Contoh Master

```
TUGAS: Buat satu berkas data tunggal (data.js atau data.json) yang memuat seluruh data contoh pada Part 10 PERSIS: motor, pemesanan, pembayaran, tugas petugas, KPI, deret grafik, dan peringkat. Semua halaman mengambil/menyalin angka dari sumber ini, tetapi HTML tetap boleh menulis angka statis bila itu cara prototipe asli. Sertakan komentar yang menandai tiap ketidakkonsistenan sebagai 'DISENGAJA — pertahankan'.
ATURAN: jangan menormalkan data (jangan memperbaiki 78 vs 80, odometer, 8 vs 7, dsb.) kecuali pengguna meminta eksplisit.
KELUARAN: data.js + DATA.md (tabel ringkas).
KRITERIA SELESAI: setiap angka/nama/tanggal pada layar prototipe dapat ditelusuri ke berkas ini.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 11 — Perilaku & Interaksi

```
TUGAS: Tulis seluruh JavaScript inline sesuai inventaris Part 11 — nama fungsi, id elemen, kelas yang di-toggle, teks yang diubah, dan durasi harus identik dengan HTML sumber. Audit semua tombol: tombol yang pada prototipe tidak punya handler tetap TIDAK punya handler.
ATURAN: vanilla JS, tanpa library; tanpa localStorage/sessionStorage; tanpa fetch/network; tanpa validasi tambahan; perubahan UI hanya lewat toggle kelas/teks.
KELUARAN: skrip inline per halaman + tabel audit (tombol -> handler/tujuan).
KRITERIA SELESAI: tabel audit mencakup 100% tombol/tautan interaktif; hasil uji klik sama dengan prototipe.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```

---

## PART 12 — QA & Kriteria Sama Persis

```
TUGAS: Lakukan audit akhir proyek terhadap ZIP sumber. Untuk SETIAP layar sumber (folder pada ZIP selain wireframe) cocokkan: teks, urutan elemen, nilai default, id, kelas utama, perilaku, tautan, alt gambar. Keluarkan tabel hasil (layar | cocok? | selisih | perbaikan). Perbaiki selisih tanpa menambah fitur. Jalankan uji perilaku dan kepatuhan bisnis pada Part 12.
KELUARAN: QA-REPORT.md berisi tabel audit, daftar foto yang masih placeholder, dan pernyataan 'tidak ada perbedaan' atau daftar perbedaan yang tersisa.
KRITERIA SELESAI: seluruh baris tabel 'cocok'; tidak ada fitur tambahan.

ATURAN KERAS (berlaku untuk semua part):
1. Sumber kebenaran visual dan perilaku = file HTML pada ZIP 'stitch_adpl_openg_os' (satu folder per layar, berkas code.html). Mind map ini = sumber kebenaran struktur, aturan bisnis, dan alasan desain. Jika bertentangan, HTML menang untuk tampilan/perilaku.
2. Tujuan: hasil SAMA PERSIS dengan prototipe (tampilan, gambar, teks, urutan elemen, perilaku). Jangan memperbaiki, mempercantik, menyeragamkan, atau menambah fitur. Ketidakkonsistenan yang tercatat di Part 10 DIPERTAHANKAN apa adanya.
3. Mode: prototipe SIMULASI. Tanpa backend, tanpa database, tanpa autentikasi sungguhan. Semua data adalah data contoh statis. Semua tombol simpan hanya menampilkan pesan sukses simulasi.
4. Bahasa antarmuka: Indonesia. Gunakan istilah wajib persis: Motor, Harga sewa / hari, Tanggal Mulai, Tanggal Kembali, Ajukan Pemesanan, Kirim Pemesanan, Cari Motor, Menunggu Verifikasi, Diverifikasi, Ditolak, Berjalan, Selesai, Admin Rental, Petugas Rental, Pemilik Rental.
5. Status awal pemesanan SELALU 'Menunggu Verifikasi'. Jangan pernah memakai 'Confirmed' atau 'Booked'.
6. Dilarang menambah: fitur komunitas, event, rating/ulasan, diskon/promo, statistik karangan, gradient neon, glow, warna aksen baru.
7. Teknologi: HTML + Tailwind CDN (cdn.tailwindcss.com?plugins=forms,container-queries) dengan konfigurasi token dari Part 1, font Manrope dan Material Symbols Outlined dari Google Fonts, JavaScript vanilla inline. Tanpa framework.
8. Jika ZIP tidak tersedia di sesi ini, BERHENTI dan minta ZIP tersebut; jangan menebak tampilan.
9. Setelah selesai, tulis laporan singkat: file yang dibuat, hal yang tidak bisa dipastikan, dan perbedaan (jika ada) dibanding prototipe.
```
