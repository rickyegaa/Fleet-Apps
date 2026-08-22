# Fleet Monitor

Website untuk memonitor **penggunaan solar**, **maintenance**, dan **pergantian sparepart** per unit alat. Dibangun dengan React + Vite + Tailwind, responsif untuk HP dan desktop.

## Cara menjalankan di komputer kamu

Butuh [Node.js](https://nodejs.org) versi 18 ke atas sudah terpasang.

```bash
# 1. Masuk ke folder project
cd fleet-monitor

# 2. Install semua package
npm install

# 3. Jalankan mode development
npm run dev
```

Setelah `npm run dev` jalan, buka alamat yang muncul di terminal (biasanya `http://localhost:5173`) di browser.

**Login akun contoh:** username `admin`, password `admin123`. Atau klik "Daftar" untuk membuat akun staf baru.

## Cara build untuk online / hosting

```bash
npm run build
```

Hasilnya ada di folder `dist/` — tinggal upload ke hosting statis apa saja (Vercel, Netlify, cPanel, dst).

## Bagaimana data disimpan

Saat ini aplikasi **belum punya backend** — semua data (unit, solar, maintenance, sparepart, akun user) disimpan di **localStorage browser** kamu masing-masing. Artinya:

- Data hanya tersimpan di browser & komputer yang dipakai untuk input.
- Kalau buka di komputer/HP lain, datanya kosong (belum sinkron).
- Cocok untuk pemakaian satu admin/satu komputer dulu. Kalau nanti butuh data yang sama diakses banyak orang dari device berbeda, aplikasi ini perlu disambungkan ke backend + database — beri tahu saya kapan-kapan kalau sudah siap ke tahap itu, strukturnya sudah dirancang supaya gampang dipindah ke API sungguhan.

## Data yang sudah dimuat dari spreadsheet kamu

File `08__Agustus_2026.xlsm` yang kamu kirim sudah saya proses dan disisipkan ke dalam aplikasi ini sebagai data awal:

- **68 unit alat** (dari sheet "Kode unit") — truk, alat berat, traktor, graber/harvester, kendaraan dinas.
- **±5.200 transaksi** (dari sheet "Input sini") yang otomatis diklasifikasikan:
  - **Solar/BBM** — baris dengan material "GASOLINE:BIODIESEL..."
  - **Sparepart** — baris dengan kode material & nama barang selain solar dan ATK
  - **Maintenance** — baris dengan kata kunci jasa (bongkar, bubut, press, dll)
  - Barang ATK/alat tulis kantor **tidak diikutkan** karena bukan bagian dari monitoring alat.

Untuk memuatnya ke aplikasi: buka menu **Import Data → Muat data historis**. Data akan masuk ke localStorage browser kamu.

## Menambah data bulan berikutnya

Ada dua cara:

1. **Input manual** — lewat form tambah di masing-masing menu (Unit Alat, Solar, Maintenance, Sparepart).
2. **Import Excel/CSV** — menu **Import Data → Unggah file bulanan**. Pilih kategori data, unggah file, lalu cocokkan kolom di file kamu dengan kolom yang diminta aplikasi (nama unit, tanggal, jumlah, dst). Unit yang belum terdaftar akan otomatis dibuat.

## Fitur pengingat jatuh tempo (analogi ganti oli)

Saat mencatat **pengisian solar** atau **pergantian sparepart**, kamu bisa mengisi kolom opsional "Interval" (dalam hari). Sistem otomatis menghitung tanggal jatuh tempo berikutnya dan menampilkan badge status:

- 🔴 **Lewat X hari** — sudah melewati jadwal, perlu segera ditindaklanjuti
- 🟠 **X hari lagi** — akan jatuh tempo dalam 7 hari ke depan
- 🟢 **X hari lagi** — masih aman, jadwal masih jauh

Semua item yang lewat jatuh tempo atau akan jatuh tempo dalam 7 hari otomatis muncul di kartu **"Pengingat Jatuh Tempo"** pada Dashboard. Menu **Maintenance** juga punya kolom "Jadwal Berikutnya" dengan badge yang sama — cukup isi tanggalnya saat mencatat servis.

Contoh pemakaian: isi solar hari ini dengan interval 7 hari → sistem otomatis ingatkan "isi lagi 7 hari lagi". Ganti ban dengan interval 180 hari → diingatkan pas mendekati 6 bulan kemudian.

## Struktur project

```
src/
  components/     UI dasar (Button, Modal, Table, dll) + Layout (sidebar responsif)
  context/        AuthContext (login/daftar), DataContext (unit, solar, maintenance, sparepart)
  pages/          Dashboard, Units, Fuel (Solar), Maintenance, Sparepart, Import, Login
  data/           Seed data hasil ekstraksi spreadsheet kamu
  lib/storage.js  Helper localStorage
```

## Catatan keamanan

Login saat ini adalah autentikasi sederhana berbasis localStorage (password tersimpan polos di browser) — cukup untuk pemakaian internal satu tim yang saling percaya, **belum aman untuk aplikasi publik di internet**. Kalau nanti aplikasi ini mau dipakai lintas device/lintas kantor, sebaiknya ditambahkan backend dengan autentikasi & database yang layak.
