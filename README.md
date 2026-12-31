# MiTaFlow - Personal Finance Management

<p align="center">
  <img src="icons/mitaflow-logo.png" alt="Logo MiTaFlow" width="220">
</p>

<p align="center">
  <strong>Manage Your Money, Save Your Days.</strong>
</p>

<p align="center">
  Aplikasi pengelolaan keuangan pribadi berbasis web untuk membantu pengguna mencatat transaksi, mengatur anggaran, memantau tabungan, serta mengelola kondisi keuangan secara lebih terstruktur.
</p>

---

## Tentang MiTaFlow

**MiTaFlow** merupakan aplikasi pengelolaan keuangan pribadi (*Personal Finance Management*) yang dirancang untuk membantu pengguna memahami dan mengontrol aktivitas keuangan sehari-hari dalam satu platform.

MiTaFlow menyediakan fitur pencatatan pemasukan dan pengeluaran, pengelolaan anggaran, pemantauan tabungan, pengelolaan rekening, serta pencatatan utang dan piutang.

Aplikasi ini mengutamakan kemudahan penggunaan, tampilan yang intuitif, dan pengelolaan data keuangan secara lokal melalui browser.

## Fitur Utama

### 1. Dashboard
- Menampilkan ringkasan kondisi keuangan.
- Memantau total pemasukan dan pengeluaran.
- Menampilkan informasi saldo dan aktivitas transaksi.
- Memberikan gambaran kondisi keuangan secara keseluruhan.

### 2. Transaksi
- Mencatat transaksi pemasukan dan pengeluaran.
- Mengelola kategori transaksi.
- Mendukung input transaksi menggunakan kalimat sederhana.
- Menyediakan pilihan rekening dan metode pembayaran.
- Mendukung pembayaran melalui QRIS.

### 3. Budget
- Mengatur anggaran berdasarkan kategori.
- Memantau penggunaan anggaran.
- Membandingkan anggaran dengan pengeluaran aktual.

### 4. Tabungan
- Membuat target tabungan.
- Memantau perkembangan tabungan.
- Melihat pencapaian target keuangan.

### 5. Rekening
- Mengelola rekening bank.
- Mendukung rekening BRI, BNI, Mandiri, dan SeaBank.
- Mengelola dompet digital seperti DANA, ShopeePay, GoPay, dan OVO.

### 6. Utang dan Piutang
- Mencatat utang dan piutang secara terpisah.
- Mengelola nominal dan tanggal jatuh tempo.
- Memantau perkembangan pembayaran.

### 7. Tagihan
- Mencatat tagihan rutin maupun tidak rutin.
- Mengelola nominal dan tanggal pembayaran.
- Memantau status tagihan.

### 8. Laporan
- Menampilkan rangkuman aktivitas keuangan.
- Membantu pengguna memahami pola pemasukan dan pengeluaran.
- Menyediakan informasi keuangan berdasarkan data transaksi.

### 9. Pengaturan
- Mengelola preferensi aplikasi.
- Mengatur informasi profil dan mata uang.
- Menyediakan fitur pencadangan dan pemulihan data sesuai dukungan aplikasi.


## Pembaruan Fitur

- **Budget per kategori:** setiap kategori transaksi pengeluaran dapat memiliki batas anggaran bulanan sendiri. Pemakaian dan sisa anggaran dihitung dari transaksi pada kategori terkait.
- **Auto-Learning Category:** kategori yang dikoreksi secara manual dapat dipelajari agar nama transaksi yang sama dikenali pada pencatatan berikutnya.
- **Metode pembayaran QRIS:** QRIS dapat dipilih sebagai metode pembayaran tambahan pada rekening bank atau e-wallet, sementara rekening yang dipilih tetap menjadi sumber saldo.
- **Tabungan:** target tabungan dan setoran dapat dipantau melalui ringkasan progres.
- **Pencatatan waktu:** transaksi baru menggunakan tanggal dan waktu lokal perangkat.
- **PWA:** aplikasi dapat dipasang melalui browser yang mendukung PWA. Pada iPhone/iPad, gunakan Safari lalu pilih *Bagikan* → *Tambahkan ke Layar Utama*.

> **Penyimpanan data:** versi ini menyimpan data secara lokal di browser menggunakan LocalStorage. Data tidak otomatis tersinkronisasi antarperangkat. Lakukan backup secara berkala melalui fitur pengaturan yang tersedia.

## Teknologi yang Digunakan

| Teknologi | Penggunaan |
|---|---|
| HTML5 | Struktur halaman aplikasi |
| CSS3 | Desain dan tata letak antarmuka |
| JavaScript | Logika dan interaksi aplikasi |
| LocalStorage | Penyimpanan data pada browser |
| Git | Version control |
| GitHub | Repository dan pengelolaan source code |
| GitHub Pages | Hosting aplikasi web |

## Struktur Project

```text
MiTaFlow-Web/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
│
├── README.md
├── index.html
├── manifest.json
├── sw.js
├── vercel.json
│
├── css/
│   └── style.css
│
├── icons/
│   ├── favicon.png
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon-maskable-512.png
│   └── mitaflow-logo.png
│
├── scripts/
│   └── set-build-version.js
│
└── js/
    ├── app.js
    ├── data.js
    ├── shared.js
    ├── pwa.js
    │
    └── pages/
        ├── home.js
        ├── transaksi.js
        ├── budget.js
        ├── tabungan.js
        ├── rekening.js
        ├── hutang.js
        ├── tagihan.js
        ├── report.js
        └── pengaturan.js
```

## Instalasi dan Menjalankan Project

### Persyaratan
- Git
- Visual Studio Code
- Web browser modern

### 1. Clone Repository

```bash
git clone https://github.com/PryaMitra-2515061059/MiTaFlow.git
```

### 2. Masuk ke Folder Project

```bash
cd MiTaFlow
```

### 3. Buka dengan Visual Studio Code

```bash
code .
```

### 4. Jalankan Aplikasi

Buka file `index.html` menggunakan ekstensi Live Server pada Visual Studio Code.

Kemudian akses alamat lokal yang diberikan oleh Live Server.

## Deployment

MiTaFlow menggunakan GitHub sebagai repository source code dan GitHub Pages sebagai target hosting.

Tahapan deployment:

1. Push source code ke repository GitHub.
2. Buka menu **Settings** pada repository.
3. Pilih **Pages**.
4. Atur sumber deployment sesuai struktur project.
5. Tunggu proses deployment selesai.
6. Akses website melalui alamat GitHub Pages.

Repository:

https://github.com/PryaMitra-2515061059/MiTaFlow

## Penyimpanan Data

MiTaFlow menggunakan penyimpanan lokal browser melalui `LocalStorage`.

Pendekatan ini memungkinkan data aplikasi tetap tersedia pada browser dan perangkat yang sama tanpa memerlukan database online.

**Hal yang perlu diperhatikan:**
- Data tersimpan pada browser dan origin yang digunakan.
- Data tidak otomatis tersinkronisasi antarperangkat.
- Menghapus data browser dapat menghilangkan data aplikasi.
- Pengguna disarankan melakukan backup secara berkala.

## PWA dan Dukungan Android

MiTaFlow telah dilengkapi dengan komponen dasar **Progressive Web App (PWA)** agar dapat dipasang melalui browser yang mendukung, termasuk Chrome pada Android.

Komponen PWA yang tersedia:
- `manifest.json` untuk metadata aplikasi dan konfigurasi instalasi.
- `sw.js` untuk cache app shell dan fallback navigasi saat offline.
- `js/pwa.js` untuk registrasi Service Worker dan tombol instalasi.
- Ikon aplikasi berukuran 192×192 dan 512×512 piksel, termasuk ikon maskable.
- HTTPS melalui GitHub Pages sebagai persyaratan secure context.

Dukungan instalasi dan akses offline tetap perlu diuji pada alamat deployment aktual. Data keuangan disimpan di LocalStorage browser dan tidak disinkronkan otomatis ke perangkat lain.

## Tujuan Pengembangan

MiTaFlow dikembangkan dengan tujuan:

- Membantu pengguna mengelola keuangan pribadi.
- Meningkatkan kesadaran terhadap pemasukan dan pengeluaran.
- Membantu perencanaan anggaran dan tabungan.
- Menyediakan pencatatan keuangan yang praktis.
- Menghadirkan pengalaman pengelolaan keuangan yang mudah diakses.

## Pengembang

**MiTaFlow - Personal Finance Management**

- Prya Mitra

Repository: [PryaMitra-2515061059/MiTaFlow](https://github.com/PryaMitra-2515061059/MiTaFlow)

---

<p align="center">
  <strong>MiTaFlow</strong><br>
  Manage Your Money, Save Your Days.
</p>