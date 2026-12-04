-- ============================================================
-- MaDi (Mahasiswa Disabilitas) - ekspor database
-- Skema + data awal. Cocok untuk H2 (bawaan) dan MySQL 8.
-- Tanggal tenggat pada data contoh bersifat tetap (Desember 2026).
-- Aplikasi juga membuat tabel ini sendiri lewat Hibernate (hbm2ddl=update),
-- jadi file ini dipakai untuk dokumentasi, pengumpulan tugas, atau impor manual.
-- ============================================================

-- Untuk MySQL, hapus tanda komentar tiga baris di bawah:
-- CREATE DATABASE IF NOT EXISTS madi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE madi;

DROP TABLE IF EXISTS pengingat;
DROP TABLE IF EXISTS kolom_kartu;
DROP TABLE IF EXISTS pengumuman;
DROP TABLE IF EXISTS kategori;
DROP TABLE IF EXISTS pengguna;

CREATE TABLE pengguna (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(60) NOT NULL,
    kebutuhan_penglihatan BOOLEAN NOT NULL,
    kebutuhan_pendengaran BOOLEAN NOT NULL,
    kebutuhan_membaca BOOLEAN NOT NULL,
    kebutuhan_pemahaman BOOLEAN NOT NULL,
    ukuran_teks VARCHAR(10) NOT NULL,
    kontras VARCHAR(10) NOT NULL,
    mode_tampilan VARCHAR(10) NOT NULL,
    gerak VARCHAR(10) NOT NULL,
    bahasa_sederhana BOOLEAN NOT NULL,
    onboarding_selesai BOOLEAN NOT NULL
);

CREATE TABLE kategori (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(40) NOT NULL UNIQUE,
    keterangan VARCHAR(80),
    warna VARCHAR(10) NOT NULL
);

CREATE TABLE pengumuman (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(200) NOT NULL,
    asal VARCHAR(20) NOT NULL,
    teks_asli VARCHAR(8000),
    ringkasan_sederhana VARCHAR(2000),
    dibuat_pada TIMESTAMP NOT NULL,
    kategori_id BIGINT NOT NULL,
    pengguna_id BIGINT,
    CONSTRAINT fk_pengumuman_kategori FOREIGN KEY (kategori_id) REFERENCES kategori (id),
    CONSTRAINT fk_pengumuman_pengguna FOREIGN KEY (pengguna_id) REFERENCES pengguna (id)
);

CREATE TABLE kolom_kartu (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pengumuman_id BIGINT NOT NULL,
    jenis VARCHAR(20) NOT NULL,
    isi VARCHAR(2000),
    kutipan_sumber VARCHAR(2000),
    status VARCHAR(20) NOT NULL,
    CONSTRAINT fk_kolom_pengumuman FOREIGN KEY (pengumuman_id) REFERENCES pengumuman (id)
);

CREATE TABLE pengingat (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pengumuman_id BIGINT NOT NULL,
    tanggal_tenggat DATE NOT NULL,
    catatan VARCHAR(200),
    CONSTRAINT fk_pengingat_pengumuman FOREIGN KEY (pengumuman_id) REFERENCES pengumuman (id)
);

-- ---------------- Data awal ----------------
INSERT INTO kategori (id, nama, keterangan, warna) VALUES (1, 'Informasi', 'Berita Kampus', 'BIRU');
INSERT INTO kategori (id, nama, keterangan, warna) VALUES (2, 'Bantuan', 'Bantuan Kampus', 'HIJAU');
INSERT INTO kategori (id, nama, keterangan, warna) VALUES (3, 'Fasilitas', 'Fasilitas Kampus', 'ORANYE');
INSERT INTO kategori (id, nama, keterangan, warna) VALUES (4, 'Akademik', 'Layanan kuliah', 'MERAH');

INSERT INTO pengguna (id, nama, kebutuhan_penglihatan, kebutuhan_pendengaran, kebutuhan_membaca, kebutuhan_pemahaman, ukuran_teks, kontras, mode_tampilan, gerak, bahasa_sederhana, onboarding_selesai) VALUES (1, 'Mahasiswa', FALSE, FALSE, FALSE, FALSE, 'SEDANG', 'STANDAR', 'TERANG', 'STANDAR', FALSE, FALSE);

INSERT INTO pengumuman (id, judul, asal, teks_asli, ringkasan_sederhana, dibuat_pada, kategori_id, pengguna_id) VALUES (1, 'Pembayaran UKT Semester Genap (contoh)', 'INSTAGRAM', 'INFO UKT SEMESTER GENAP. Pembayaran UKT dibuka untuk seluruh mahasiswa aktif. Pembayaran melalui virtual account bank yang tertera di portal mahasiswa. Mahasiswa yang belum membayar sampai batas akhir tidak dapat mengisi KRS. Siapkan nomor virtual account dan bukti pembayaran. Pertanyaan: hubungi Biro Keuangan di keuangan@kampus.example atau (021) 555-0100. Batas akhir pembayaran: 5 Desember 2026.', 'Bayar UKT sebelum 5 Desember 2026. Bayar lewat bank. Simpan bukti bayar. Kalau belum bayar, kamu tidak bisa mengisi KRS.', TIMESTAMP '2026-12-04 08:00:00', 4, 1);
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (1, 1, 'TUJUAN', 'Membayar UKT semester genap.', 'Pembayaran UKT dibuka untuk seluruh mahasiswa aktif.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (2, 1, 'KELAYAKAN', 'Semua mahasiswa aktif.', 'seluruh mahasiswa aktif', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (3, 1, 'PERSYARATAN', 'Nomor virtual account dan bukti pembayaran.', 'Siapkan nomor virtual account dan bukti pembayaran.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (4, 1, 'LANGKAH', '1. Buka portal mahasiswa.
2. Ambil nomor virtual account.
3. Bayar lewat bank.
4. Simpan bukti pembayaran.', 'Pembayaran melalui virtual account bank yang tertera di portal mahasiswa.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (5, 1, 'KONTAK', 'Biro Keuangan: keuangan@kampus.example, (021) 555-0100.', 'hubungi Biro Keuangan di keuangan@kampus.example atau (021) 555-0100', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (6, 1, 'TANGGAL', 'Batas akhir pembayaran: 5 Desember 2026.', 'Batas akhir pembayaran: 5 Desember 2026', 'TERISI');
INSERT INTO pengingat (id, pengumuman_id, tanggal_tenggat, catatan) VALUES (1, 1, DATE '2026-12-05', 'Batas akhir pembayaran UKT');

INSERT INTO pengumuman (id, judul, asal, teks_asli, ringkasan_sederhana, dibuat_pada, kategori_id, pengguna_id) VALUES (2, 'Beasiswa Prestasi Mahasiswa (contoh)', 'WHATSAPP', 'BEASISWA PRESTASI. Beasiswa untuk mahasiswa semester 3 ke atas dengan IPK minimal 3,25. Dokumen: KTM, transkrip nilai, dan surat pernyataan. Daftar lewat formulir online di portal kemahasiswaan. Pendaftaran ditutup 11 Desember 2026.', 'Ada beasiswa untuk mahasiswa semester 3 ke atas. IPK minimal 3,25. Siapkan KTM, transkrip nilai, dan surat pernyataan. Daftar online sebelum 11 Desember 2026.', TIMESTAMP '2026-12-04 08:00:00', 2, 1);
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (7, 2, 'TUJUAN', 'Mendaftar beasiswa prestasi.', 'BEASISWA PRESTASI.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (8, 2, 'KELAYAKAN', 'Mahasiswa semester 3 ke atas, IPK minimal 3,25.', 'Beasiswa untuk mahasiswa semester 3 ke atas dengan IPK minimal 3,25.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (9, 2, 'PERSYARATAN', 'KTM, transkrip nilai, dan surat pernyataan.', 'Dokumen: KTM, transkrip nilai, dan surat pernyataan.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (10, 2, 'LANGKAH', '1. Siapkan dokumen.
2. Isi formulir online di portal kemahasiswaan.', 'Daftar lewat formulir online di portal kemahasiswaan.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (11, 2, 'KONTAK', '', '', 'TIDAK_DISEBUTKAN');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (12, 2, 'TANGGAL', 'Pendaftaran ditutup 11 Desember 2026.', 'Pendaftaran ditutup 11 Desember 2026', 'TERISI');
INSERT INTO pengingat (id, pengumuman_id, tanggal_tenggat, catatan) VALUES (2, 2, DATE '2026-12-11', 'Pendaftaran beasiswa ditutup');

INSERT INTO pengumuman (id, judul, asal, teks_asli, ringkasan_sederhana, dibuat_pada, kategori_id, pengguna_id) VALUES (3, 'Pengisian KRS Semester Genap (contoh)', 'TEKS', 'PENGISIAN KRS. KRS online dibuka sampai 16 Desember 2026 untuk mahasiswa yang sudah membayar UKT. Konsultasikan pilihan mata kuliah dengan dosen wali sebelum mengisi KRS. Isi KRS lewat portal akademik. Bantuan: Bagian Akademik, ruang A.101, jam kerja.', 'Isi KRS di portal akademik sebelum 16 Desember 2026. Bayar UKT dulu. Tanyakan dosen wali soal mata kuliah.', TIMESTAMP '2026-12-04 08:00:00', 4, 1);
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (13, 3, 'TUJUAN', 'Mengisi KRS semester genap.', 'PENGISIAN KRS.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (14, 3, 'KELAYAKAN', 'Mahasiswa yang sudah membayar UKT.', 'mahasiswa yang sudah membayar UKT', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (15, 3, 'PERSYARATAN', 'Sudah membayar UKT dan sudah konsultasi dengan dosen wali.', 'Konsultasikan pilihan mata kuliah dengan dosen wali sebelum mengisi KRS.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (16, 3, 'LANGKAH', '1. Konsultasi dengan dosen wali.
2. Buka portal akademik.
3. Isi KRS.', 'Isi KRS lewat portal akademik.', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (17, 3, 'KONTAK', 'Bagian Akademik, ruang A.101.', 'Bantuan: Bagian Akademik, ruang A.101, jam kerja', 'TERISI');
INSERT INTO kolom_kartu (id, pengumuman_id, jenis, isi, kutipan_sumber, status) VALUES (18, 3, 'TANGGAL', 'KRS online ditutup 16 Desember 2026.', 'KRS online dibuka sampai 16 Desember 2026 untuk mahasiswa yang sudah membayar UKT.', 'TERISI');
INSERT INTO pengingat (id, pengumuman_id, tanggal_tenggat, catatan) VALUES (3, 3, DATE '2026-12-16', 'KRS online ditutup');
