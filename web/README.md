# Aksara / MaDi Web (Versi Website Responsif)

Versi web responsif yang menyelaraskan desain **Proposal STACK 2026: AKSARA** (Appendix 7 High-Fidelity Prototype) dengan seluruh fitur CRUD dan aksesibilitas **MaDi (Mahasiswa Disabilitas)**.

## Ringkasan Fitur & Desain

- **Desain Identik Proposal STACK 2026 (Responsif Desktop, Tablet, Mobile)**
  - **Mobile & Tablet (`< 1024px`)**: Bilah navigasi bawah solid biru (`Beranda`, `Jelajahi`, tombol bulat oranye tengah `+` untuk `Aksara Hub`, `Bantuan`, `Profil`).
  - **Desktop (`>= 1024px`)**: Bilah sisi kiri dengan logo pita Aksara, pintasan keyboard (`Ctrl+1` sampai `Ctrl+6`, `Ctrl+N`, `Ctrl+F`, `Esc`), dan ringkasan profil akses aktif.
- **Splash, 3 Slide Onboarding & Personalisasi 5 Langkah**
  - Langkah 1: Data diri & kampus (pilihan avatar vektor, tanpa login).
  - Langkah 2: Empat kebutuhan dukungan (`Penglihatan`, `Pendengaran`, `Membaca`, `Pemahaman`), boleh lebih dari satu tanpa pertanyaan diagnosis.
  - Langkah 3: Preferensi aksesibilitas (`Ukuran teks`, `Kontras`, `Mode tampilan`, `Tata letak`, `Animasi gerak`, `Pengingat H-1`) + `Sesuaikan otomatis`.
  - Langkah 4: Bantuan tambahan kampus.
  - Langkah 5: Ringkasan preferensi + pratinjau langsung.
- **Aksara Hub (4 Kartu Pastel) & CRUD Lengkap**
  - **AksaScan**: Pemindai poster dengan layar `Periksa sebelum digunakan` yang menandai bagian belum terbaca.
  - **AksaDocs**: Ringkas dokumen PDF/TXT dengan contoh `Panduan_Beasiswa.pdf`.
  - **AksaView**: Transkrip video (`Sosialisasi_Beasiswa.mp4`) dan `Voice note kemahasiswaan` bertanda waktu yang dapat dicari.
  - **AksaTeks**: Tempel pesan grup kampus lalu ekstrak otomatis ke 6 kolom tetap.
  - **Formulir Manual CRUD**: Tambah, lihat, ubah, dan hapus pengumuman.
- **Kartu 6 Kolom Tetap, Cek Sumber, Tanya Pengirim, Easy Read & Baca Nyaring**
  - Enam kolom selalu dalam urutan tetap: `Tujuan`, `Kelayakan`, `Persyaratan`, `Langkah`, `Kontak`, `Tanggal`.
  - Kolom kosong otomatis ditandai `Tidak disebutkan` dengan tombol `Tanya Pengirim` (draf pesan sopan siap salin).
  - `Cek Sumber` memverifikasi kutipan terhadap teks asli dan dapat menyorot posisi kutipan di teks asli.
  - Kotak baca cepat (`Audio demo: baca teks`, `Teks besar`, `Sederhanakan`) + kamus istilah kampus otomatis.
- **Bantuan Chat & Jelajahi**
  - **Bantuan Chat**: Menjawab pertanyaan kampus dalam format Easy Read lengkap dengan tombol `Dengarkan jawaban` dan tautan `Sumber yang digunakan`.
  - **Jelajahi**: Panduan langkah demi langkah (`KRS`, `UKT`, `ULD`, `Beasiswa`) yang dapat didengarkan dan disimpan.
- **Profil & Baca dengan Nyaman**
  - Header profil lengkung biru, menu terkelompok (`Akun`, `Aksesibilitas`, `Bantuan`), layar `Baca dengan nyaman` / `Nyaman dibaca?`, serta integrasi Gemini API opsional dan cadangan JSON offline.

## Cara Menjalankan

1. Buka langsung [index.html](index.html) di browser modern.
2. Atau jalankan server lokal:
   ```powershell
   cd web
   python -m http.server 8080
   ```
   Lalu buka `http://localhost:8080`.
