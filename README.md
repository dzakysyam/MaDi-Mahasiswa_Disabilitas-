# MaDi (Mahasiswa Disabilitas)

**Pengelola Pengumuman Kampus Ramah Aksesibilitas Berbasis Java Swing**
Proyek Praktikum Rekayasa Perangkat Lunak 2 — Muhammad Dzaky Syamhaidar (Informatika, Universitas Gunadarma, 4IA02).

MaDi adalah aplikasi desktop untuk menyimpan pengumuman kampus dalam bentuk kartu yang jelas: tujuan, kelayakan,
persyaratan, langkah, kontak, dan tanggal. Bagian yang tidak ada di pengumuman ditandai **"Tidak disebutkan"** (tanpa
tebakan), setiap bagian bisa diperiksa lewat **Cek Sumber**, dan tampilan mengikuti kebutuhan akses pengguna. Desain
mengikuti prototipe Figma AKSARA, disesuaikan untuk layar desktop.

## Syarat praktikum yang dipenuhi

| Syarat | Pada MaDi |
|---|---|
| Aplikasi desktop (Java Swing) | Paket `madi.view`, komponen Swing digambar sendiri dengan Java2D |
| CRUD | Tambah, lihat (daftar + detail), ubah, dan hapus pengumuman; ubah preferensi pengguna |
| Hibernate | Entitas JPA di `madi.model`, `SessionFactory` di `madi.repository` |
| Spring | Konfigurasi Java (`AppConfig`), injeksi dependensi, `@Transactional` pada lapisan service |
| Proyek NetBeans | Proyek Maven; buka langsung dengan **File > Open Project** |
| Ekspor database SQL | `database/madi.sql` (skema + data contoh) |
| Dokumentasi Projek | Disusun terpisah |

## Fitur

**Inti (CRUD)**
- Tambah pengumuman: judul, kategori, asal (Instagram/PDF/WhatsApp/Teks/Lainnya), teks asli, ringkasan Easy Read, enam bagian penting, dan tenggat.
- Riwayat dengan pencarian dan penyaring kategori; detail; ubah; hapus dengan konfirmasi.
- Beranda berisi tenggat terdekat dan pengumuman terbaru.

**Aksesibilitas**
- Sambutan awal untuk memilih kebutuhan (penglihatan, pendengaran, membaca, pemahaman).
- Ukuran teks Kecil/Sedang/Besar, kontras Standar/Sedang/Tinggi, mode Terang/Redup/Gelap, dengan pratinjau langsung.
- Ringkasan **Easy Read** (kalimat pendek) di atas detail pengumuman.
- **Tidak disebutkan** untuk bagian kosong, dengan peringatan agar tidak menebak.
- **Cek Sumber**: menampilkan kutipan dari teks asli dan memeriksa apakah kutipan itu benar-benar ada di sana.
- Seluruh fungsi bisa dipakai tanpa mouse; cincin fokus dua lapis; target tekan minimal 48 px; status pilihan memakai tanda centang, bukan hanya warna; nama aksesibel untuk pembaca layar.

**Pintasan keyboard**

| Tombol | Fungsi |
|---|---|
| Tab / Shift+Tab | Pindah fokus (juga keluar dari kolom teks panjang) |
| Enter atau Spasi | Menekan tombol yang difokus |
| Ctrl+1 … Ctrl+4 | Beranda, Tambah, Riwayat, Pengaturan |
| Ctrl+N | Tambah pengumuman |
| Ctrl+F | Cari di Riwayat |
| Esc | Kembali dari detail atau formulir |

## Cara menjalankan

Syarat: **JDK 11 atau lebih baru** dan koneksi internet saat pertama kali (Maven mengunduh dependensi).

**NetBeans**
1. Ekstrak ZIP.
2. *File > Open Project* dan pilih folder `MaDi`.
3. Klik kanan proyek > *Build* (pertama kali mengunduh dependensi), lalu *Run*.

**Terminal**
```
mvn compile exec:java
```
atau bangun jar yang bisa dijalankan:
```
mvn package
java -jar target/MaDi-1.0.jar
```
(folder `target/lib` harus tetap berdampingan dengan jar).

Saat pertama dijalankan, database dibuat otomatis dan diisi tiga pengumuman **contoh** (bertanda "(contoh)") agar fitur
langsung bisa dicoba. Hapus saja bila tidak diperlukan.

## Database

Bawaan memakai **H2** berbasis file di folder `data/` (tanpa instalasi). Untuk memakai **MySQL**:
1. Buat database: `CREATE DATABASE madi CHARACTER SET utf8mb4;`
2. Ubah `src/main/resources/application.properties` mengikuti blok komentar MySQL di dalamnya
   (driver, URL, user, password, dialect).
3. Jalankan ulang; Hibernate membuat tabel otomatis (`hbm2ddl=update`). Atau impor manual `database/madi.sql`.

Skema: `pengguna`, `kategori`, `pengumuman`, `kolom_kartu` (enam bagian per pengumuman), `pengingat` (tenggat).

## Struktur

```
src/main/java/madi
├── Main.java            titik masuk
├── config/AppConfig     Spring: DataSource, SessionFactory, TransactionManager
├── model/               entitas Hibernate (Pengguna, Kategori, Pengumuman, KolomKartu, Pengingat)
├── repository/          akses data (HQL)
├── service/(impl)       aturan bisnis + @Transactional, DataAwal (data contoh)
└── view/                tampilan Swing (MainFrame, panel, komponen kustom, Theme)
database/madi.sql        ekspor database
assets/                  logo MaDi (PNG 512 px, dengan dan tanpa latar)
```

## Catatan

- Logo MaDi adalah huruf **M** bergaya pita seperti logo AKSARA, digambar dengan Java2D (`madi.view.Logo`) dan dipakai di menu, sambutan, serta ikon jendela.

- Font **Plus Jakarta Sans** dipakai bila terpasang; jika tidak, MaDi memakai Poppins, Segoe UI, atau font bawaan sistem.
- Cakupan sengaja dibuat sederhana: tanpa AI dan tanpa login. Pengisian bagian penting dilakukan manual oleh pengguna.
- Belum ada: ringkasan otomatis, unggah foto/PDF, input suara, dan baca nyaring.
