/* ==========================================================================
   MaDi Data Definitions & Initial Samples (Zero Em-Dashes)
   Matches Proposal STACK 2026 Appendix 7 + MaDi DataAwal.java
   ========================================================================== */

window.MaDiData = (function () {
  const KATEGORI = [
    { id: 1, nama: 'Informasi', keterangan: 'Berita Kampus', warna: 'BIRU', ikon: 'info' },
    { id: 2, nama: 'Bantuan', keterangan: 'Bantuan Kampus', warna: 'HIJAU', ikon: 'bantuan' },
    { id: 3, nama: 'Fasilitas', keterangan: 'Fasilitas Kampus', warna: 'ORANYE', ikon: 'fasilitas' },
    { id: 4, nama: 'Akademik', keterangan: 'Layanan kuliah', warna: 'MERAH', ikon: 'kampus' }
  ];

  const ASAL_LIST = [
    { id: 'INSTAGRAM', label: 'MaDiScan · Foto poster', singkat: 'Foto poster' },
    { id: 'PDF', label: 'MaDiDocs · Dokumen PDF', singkat: 'Dokumen PDF' },
    { id: 'WHATSAPP', label: 'MaDiTeks · Pesan WhatsApp', singkat: 'WhatsApp' },
    { id: 'TEKS', label: 'MaDiTeks · Teks tempelan', singkat: 'Teks tempelan' },
    { id: 'AUDIO_VIDEO', label: 'MaDiView · Video & suara', singkat: 'Video & suara' },
    { id: 'LAINNYA', label: 'Lainnya', singkat: 'Lainnya' }
  ];

  const AVATAR_OPTIONS = [
    { id: 'biru', label: 'Biru' },
    { id: 'biruTua', label: 'Biru Tua' },
    { id: 'oranye', label: 'Oranye' },
    { id: 'oranyeTua', label: 'Oranye Tua' },
    { id: 'slate', label: 'Kombinasi' }
  ];

  const BANTUAN_TAMBAHAN_LIST = [
    { id: 'mobilitas', judul: 'Bantuan mobilitas antargedung', desc: 'Saya membutuhkan bantuan ketika berpindah gedung' },
    { id: 'screenreader', judul: 'Materi ramah pembaca layar', desc: 'Saya membutuhkan materi yang dapat dibaca oleh pembaca layar' },
    { id: 'transkrip', judul: 'Transkrip pengumuman lisan', desc: 'Saya membutuhkan informasi tertulis untuk pengumuman lisan' },
    { id: 'instruksi', judul: 'Instruksi yang mudah dipahami', desc: 'Saya membutuhkan instruksi administrasi yang lebih sederhana' }
  ];

  /** Enam kolom tetap (KolomKartu.Jenis + Proposal Table 4) */
  const KOLOM_DEFINISI = [
    { jenis: 'TUJUAN', label: 'Tujuan', pertanyaan: 'Apa isi pengumuman ini?', ikon: 'bohlam', warna: 'BIRU' },
    { jenis: 'KELAYAKAN', label: 'Kelayakan', pertanyaan: 'Apakah berlaku untukku?', ikon: 'cek', warna: 'HIJAU' },
    { jenis: 'PERSYARATAN', label: 'Persyaratan', pertanyaan: 'Apa yang harus disiapkan?', ikon: 'sumber', warna: 'ORANYE' },
    { jenis: 'LANGKAH', label: 'Langkah', pertanyaan: 'Apa yang harus dilakukan, berurutan?', ikon: 'buku', warna: 'UNGU' },
    { jenis: 'KONTAK', label: 'Kontak', pertanyaan: 'Siapa yang bisa ditanya?', ikon: 'info', warna: 'MERAH' },
    { jenis: 'TANGGAL', label: 'Tanggal', pertanyaan: 'Tanggal dan tenggat apa saja?', ikon: 'kalender', warna: 'TEAL' }
  ];

  const GLOSARIUM_KAMPUS = [
    { istilah: 'UKT', arti: 'Uang Kuliah Tunggal tiap semester' },
    { istilah: 'KRS', arti: 'Kartu Rencana Studi mata kuliah semester ini' },
    { istilah: 'KTM', arti: 'Kartu Tanda Mahasiswa resmi' },
    { istilah: 'IPK', arti: 'Indeks Prestasi Kumulatif rata-rata nilai' },
    { istilah: 'ULD', arti: 'Unit Layanan Disabilitas kampus' },
    { istilah: 'Herregistrasi', arti: 'Daftar ulang awal semester' },
    { istilah: 'Virtual Account', arti: 'Nomor rekening bayar kuliah via bank' },
    { istilah: 'Transkrip', arti: 'Daftar resmi mata kuliah dan nilai' },
    { istilah: 'Dosen Wali', arti: 'Dosen pembimbing akademik' },
    { istilah: 'BAAK', arti: 'Biro Administrasi Akademik dan Kemahasiswaan' }
  ];

  const PANDUAN_KAMPUS = [
    {
      id: 'panduan-krs',
      kategori: 'Akademik',
      warna: 'MERAH',
      judul: 'Panduan mengisi KRS',
      ringkas: 'Siapkan jadwal dan konsultasi dosen sebelum kirim KRS',
      durasi: 'Panduan MaDi · 3 menit',
      langkah: [
        { judul: '1. Siapkan informasi', isi: 'Buka jadwal kuliah di portal dan pastikan UKT lunas' },
        { judul: '2. Diskusikan pilihanmu', isi: 'Hubungi dosen wali dan sampaikan kebutuhan aksesmu' },
        { judul: '3. Periksa sebelum mengirim', isi: 'Cek jadwal bentrok lalu simpan bukti pengisian KRS' }
      ],
      kontak: 'Bagian Akademik (BAAK), ruang A.101, 08.00 sampai 16.00 WIB'
    },
    {
      id: 'panduan-ukt',
      kategori: 'Akademik',
      warna: 'BIRU',
      judul: 'Panduan bayar UKT dan keringanan',
      ringkas: 'Cara bayar UKT via Virtual Account dan ajukan keringanan',
      durasi: 'Panduan MaDi · 2 menit',
      langkah: [
        { judul: '1. Cek tagihan di portal', isi: 'Catat nomor Virtual Account dan nominal tagihan' },
        { judul: '2. Bayar sebelum tenggat', isi: 'Bayar lewat bank rekanan lalu simpan bukti transfer' },
        { judul: '3. Ajukan keringanan', isi: 'Hubungi Biro Keuangan atau ULD minimal H-5 tenggat' }
      ],
      kontak: 'Biro Keuangan, keuangan@kampus.example atau (021) 555-0100'
    },
    {
      id: 'panduan-uld',
      kategori: 'Bantuan',
      warna: 'HIJAU',
      judul: 'Mengenal layanan ULD',
      ringkas: 'Hak akomodasi layak mahasiswa disabilitas (UU No 8/2016)',
      durasi: 'Panduan MaDi · 3 menit',
      langkah: [
        { judul: '1. Hak akses informasi', isi: 'Berhak dapat teks ramah pembaca layar dan transkrip suara' },
        { judul: '2. Sampaikan sejak awal', isi: 'Info kebutuhan materi atau ujian di awal semester' },
        { judul: '3. Jika belum ada ULD', isi: 'Hubungi kemahasiswaan atau rapikan info pakai MaDi' }
      ],
      kontak: 'Layanan Kemahasiswaan dan Inklusi, inklusi@kampus.example'
    },
    {
      id: 'panduan-beasiswa',
      kategori: 'Bantuan',
      warna: 'ORANYE',
      judul: 'Persiapan berkas beasiswa',
      ringkas: 'Berkas utama yang sering diminta pada pendaftaran beasiswa',
      durasi: 'Panduan MaDi · 2 menit',
      langkah: [
        { judul: '1. Cek status aktif', isi: 'Siapkan KTM dan status mahasiswa aktif terbaru' },
        { judul: '2. Siapkan nilai', isi: 'Unduh transkrip nilai dan surat pernyataan resmi' },
        { judul: '3. Cek jadwal resmi', isi: 'Cocokkan tenggat via Cek Sumber sebelum unggah' }
      ],
      kontak: 'Biro Kemahasiswaan, beasiswa@kampus.example'
    }
  ];

  const SAMPLE_HUB = {
    scanPoster: {
      judul: 'Seminar dan Workshop Kampus Inklusif 2026 (contoh)',
      kategoriId: 1,
      asal: 'INSTAGRAM',
      teksAsli:
        'INFO KAMPUS. SEMINAR DAN WORKSHOP KAMPUS INKLUSIF 2026. Terbuka untuk mahasiswa aktif semua jurusan (S1/D3). Syarat: Membawa KTM dan mengisi formulir pendaftaran di bit.ly/workshop-kampus-2026. Jadwal dan lokasi pada poster terlalu kecil sehingga perlu dicocokkan dengan poster asli.',
      ringkasanSederhana:
        'Ada seminar dan workshop kampus inklusif untuk semua mahasiswa aktif. Bawa KTM dan isi formulir di bit.ly/workshop-kampus-2026. Jadwal dan lokasi belum jelas di poster, jadi periksa poster asli atau tanya panitia.',
      unreadableNote: 'Jadwal dan lokasi belum jelas di poster, cocokkan dengan poster asli',
      kolom: {
        TUJUAN: { isi: 'Mengikuti Seminar dan Workshop Kampus Inklusif 2026.', kutipanSumber: 'SEMINAR DAN WORKSHOP KAMPUS INKLUSIF 2026.' },
        KELAYAKAN: { isi: 'Mahasiswa aktif semua jurusan (S1/D3).', kutipanSumber: 'Terbuka untuk mahasiswa aktif semua jurusan (S1/D3).' },
        PERSYARATAN: { isi: 'Membawa KTM dan mengisi formulir pendaftaran.', kutipanSumber: 'Syarat: Membawa KTM dan mengisi formulir pendaftaran' },
        LANGKAH: { isi: '1. Buka tautan bit.ly/workshop-kampus-2026.\n2. Isi formulir pendaftaran.\n3. Bawa KTM saat hadir.', kutipanSumber: 'mengisi formulir pendaftaran di bit.ly/workshop-kampus-2026' },
        KONTAK: { isi: '', kutipanSumber: '' },
        TANGGAL: { isi: '', kutipanSumber: '' }
      }
    },
    docsPdf: {
      fileName: 'Panduan_Beasiswa.pdf',
      meta: 'PDF · 2,4 MB · 6 halaman (contoh)',
      judul: 'Panduan pendaftaran beasiswa (contoh)',
      kategoriId: 2,
      asal: 'PDF',
      teksAsli:
        'PANDUAN PENDAFTARAN BEASISWA. Beasiswa ditujukan untuk mahasiswa aktif minimal semester 2 dengan IPK minimal 3,00. Siapkan berkas persyaratan: KTM, transkrip nilai, dan surat pernyataan. Langkah: 1. Pastikan status mahasiswa aktif. 2. Unggah berkas di portal kemahasiswaan. 3. Periksa jadwal pengumuman resmi. Batas akhir pengumpulan berkas: 20 Januari 2027. Kontak Bagian Kemahasiswaan di beasiswa@kampus.example.',
      ringkasanSederhana:
        'Beasiswa ditujukan untuk mahasiswa aktif. Siapkan KTM, transkrip nilai, dan surat pernyataan. Periksa jadwal resmi di portal kemahasiswaan sebelum mengirim pendaftaran.'
    },
    viewVideo: {
      fileName: 'Sosialisasi_Beasiswa.mp4',
      durasi: 'MP4 · 48 MB · 08:24 menit',
      judul: 'Sosialisasi beasiswa kampus (contoh)',
      kategoriId: 2,
      asal: 'AUDIO_VIDEO',
      transkrip: [
        { waktu: '00:02', judul: 'Pembukaan', teks: 'Info untuk mahasiswa calon penerima beasiswa semester genap.' },
        { waktu: '02:10', judul: 'Persyaratan pendaftaran', teks: 'Periksa persyaratan penerima beasiswa. Siapkan KTM, transkrip nilai, dan surat pernyataan yang diminta sebelum mengirim pendaftaran.' },
        { waktu: '04:15', judul: 'Tempat pengumpulan', teks: 'Berkas dikumpulkan ke bagian kemahasiswaan atau melalui portal resmi kampus.' },
        { waktu: '05:40', judul: 'Alur dan jadwal', teks: 'Ikuti alur pada pengumuman resmi kampus. Periksa kembali jadwal batas akhir tanggal 18 Januari 2027 dan kelengkapan berkas.' },
        { waktu: '07:05', judul: 'Kontak bantuan', teks: 'Jika ada pertanyaan, hubungi bagian kemahasiswaan melalui WhatsApp 0812-0000-1234 pada jam kerja.' }
      ],
      voiceNote: [
        { waktu: '00:02', teks: 'Info untuk mahasiswa penerima beasiswa.' },
        { waktu: '00:09', teks: 'Berkas dikumpulkan ke bagian kemahasiswaan.' },
        { waktu: '00:31', teks: 'Periksa batas waktu pada pengumuman resmi.' }
      ]
    }
  };

  function formatTanggalIndo(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function addDaysIso(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function hariTersisa(isoDate) {
    if (!isoDate) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(isoDate + 'T00:00:00');
    if (Number.isNaN(target.getTime())) return null;
    return Math.round((target.getTime() - now.getTime()) / 86400000);
  }

  function labelSisaHari(hari) {
    if (hari === null || hari === undefined) return '';
    if (hari < 0) return 'Sudah lewat';
    if (hari === 0) return 'Hari ini';
    if (hari === 1) return 'Besok';
    return `${hari} hari lagi`;
  }

  function buatPenggunaDefault() {
    return {
      nama: 'Mahasiswa',
      avatar: 'biru',
      tanggalLahir: '',
      jenisKelamin: '',
      kampus: 'Universitas Gunadarma · Kampus D',
      butuhPenglihatan: false,
      butuhPendengaran: false,
      butuhMembaca: false,
      butuhPemahaman: false,
      ukuranTeks: 'SEDANG',
      kontras: 'STANDAR',
      mode: 'TERANG',
      tataLetak: 'STANDAR',
      gerak: 'STANDAR',
      pengingatH1: true,
      bahasaSederhana: true,
      notifikasiVisual: true,
      kecepatanSuara: 1.0,
      bantuanTambahan: [],
      bantuanLainnya: '',
      streakHari: 3,
      onboardingSelesai: false
    };
  }

  function buatPengumumanAwal() {
    const besokIso = addDaysIso(1);
    const mingguIso = addDaysIso(7);
    const krsIso = addDaysIso(12);
    const besokTxt = formatTanggalIndo(besokIso);
    const mingguTxt = formatTanggalIndo(mingguIso);
    const krsTxt = formatTanggalIndo(krsIso);
    const nowIso = new Date().toISOString();

    const t1a = 'Pembayaran UKT dibuka untuk seluruh mahasiswa aktif.';
    const t1b = 'Pembayaran melalui virtual account bank yang tertera di portal mahasiswa.';
    const t1c = 'Siapkan nomor virtual account dan bukti pembayaran.';
    const t1d = 'hubungi Biro Keuangan di keuangan@kampus.example atau (021) 555-0100';
    const t1e = `Batas akhir pembayaran: ${besokTxt}`;

    const t2a = 'Beasiswa untuk mahasiswa semester 3 ke atas dengan IPK minimal 3,25.';
    const t2b = 'Dokumen: KTM, transkrip nilai, dan surat pernyataan.';
    const t2c = 'Daftar lewat formulir online di portal kemahasiswaan.';
    const t2d = `Pendaftaran ditutup ${mingguTxt}`;

    const t3a = `KRS online dibuka sampai ${krsTxt} untuk mahasiswa yang sudah membayar UKT.`;
    const t3b = 'Konsultasikan pilihan mata kuliah dengan dosen wali sebelum mengisi KRS.';
    const t3c = 'Isi KRS lewat portal akademik.';
    const t3d = 'Bantuan: Bagian Akademik, ruang A.101, jam kerja';

    return [
      {
        id: 1,
        judul: 'Pembayaran UKT Semester Genap (contoh)',
        asal: 'INSTAGRAM',
        kategoriId: 4,
        dibuatPada: nowIso,
        teksAsli: `INFO UKT SEMESTER GENAP. ${t1a} ${t1b} Mahasiswa yang belum membayar sampai batas akhir tidak dapat mengisi KRS. ${t1c} Pertanyaan: ${t1d}. ${t1e}.`,
        ringkasanSederhana: `Bayar UKT sebelum ${besokTxt}. Bayar lewat bank menggunakan nomor Virtual Account. Simpan bukti bayar. Kalau belum bayar, kamu tidak bisa mengisi KRS.`,
        kolom: [
          { jenis: 'TUJUAN', isi: 'Membayar UKT semester genap.', kutipanSumber: t1a, status: 'TERISI' },
          { jenis: 'KELAYAKAN', isi: 'Semua mahasiswa aktif.', kutipanSumber: 'seluruh mahasiswa aktif', status: 'TERISI' },
          { jenis: 'PERSYARATAN', isi: 'Nomor virtual account dan bukti pembayaran.', kutipanSumber: t1c, status: 'TERISI' },
          { jenis: 'LANGKAH', isi: '1. Buka portal mahasiswa.\n2. Ambil nomor virtual account.\n3. Bayar lewat bank.\n4. Simpan bukti pembayaran.', kutipanSumber: t1b, status: 'TERISI' },
          { jenis: 'KONTAK', isi: 'Biro Keuangan: keuangan@kampus.example, (021) 555-0100.', kutipanSumber: t1d, status: 'TERISI' },
          { jenis: 'TANGGAL', isi: `Batas akhir pembayaran: ${besokTxt}.`, kutipanSumber: t1e, status: 'TERISI' }
        ],
        pengingat: [{ tanggalTenggat: besokIso, catatan: 'Batas akhir pembayaran UKT' }]
      },
      {
        id: 2,
        judul: 'Beasiswa Prestasi Mahasiswa (contoh)',
        asal: 'PDF',
        kategoriId: 2,
        dibuatPada: nowIso,
        teksAsli: `BEASISWA PRESTASI. ${t2a} ${t2b} ${t2c} ${t2d}.`,
        ringkasanSederhana: `Ada beasiswa untuk mahasiswa semester 3 ke atas dengan IPK minimal 3,25. Siapkan KTM, transkrip nilai, dan surat pernyataan. Daftar online sebelum ${mingguTxt}. Kontak panitia tidak disebutkan di pengumuman ini.`,
        kolom: [
          { jenis: 'TUJUAN', isi: 'Mendaftar beasiswa prestasi.', kutipanSumber: 'BEASISWA PRESTASI.', status: 'TERISI' },
          { jenis: 'KELAYAKAN', isi: 'Mahasiswa semester 3 ke atas, IPK minimal 3,25.', kutipanSumber: t2a, status: 'TERISI' },
          { jenis: 'PERSYARATAN', isi: 'KTM, transkrip nilai, dan surat pernyataan.', kutipanSumber: t2b, status: 'TERISI' },
          { jenis: 'LANGKAH', isi: '1. Siapkan dokumen.\n2. Isi formulir online di portal kemahasiswaan.', kutipanSumber: t2c, status: 'TERISI' },
          { jenis: 'KONTAK', isi: '', kutipanSumber: '', status: 'TIDAK_DISEBUTKAN' },
          { jenis: 'TANGGAL', isi: `Pendaftaran ditutup ${mingguTxt}.`, kutipanSumber: t2d, status: 'TERISI' }
        ],
        pengingat: [{ tanggalTenggat: mingguIso, catatan: 'Pendaftaran beasiswa ditutup' }]
      },
      {
        id: 3,
        judul: 'Pengisian KRS Semester Genap (contoh)',
        asal: 'TEKS',
        kategoriId: 4,
        dibuatPada: nowIso,
        teksAsli: `PENGISIAN KRS. ${t3a} ${t3b} ${t3c} ${t3d}.`,
        ringkasanSederhana: `Isi KRS di portal akademik sebelum ${krsTxt}. Bayar UKT dulu. Tanyakan dosen wali soal mata kuliah yang akan diambil.`,
        kolom: [
          { jenis: 'TUJUAN', isi: 'Mengisi KRS semester genap.', kutipanSumber: 'PENGISIAN KRS.', status: 'TERISI' },
          { jenis: 'KELAYAKAN', isi: 'Mahasiswa yang sudah membayar UKT.', kutipanSumber: 'mahasiswa yang sudah membayar UKT', status: 'TERISI' },
          { jenis: 'PERSYARATAN', isi: 'Sudah membayar UKT dan sudah konsultasi dengan dosen wali.', kutipanSumber: t3b, status: 'TERISI' },
          { jenis: 'LANGKAH', isi: '1. Konsultasi dengan dosen wali.\n2. Buka portal akademik.\n3. Isi KRS.', kutipanSumber: t3c, status: 'TERISI' },
          { jenis: 'KONTAK', isi: 'Bagian Akademik, ruang A.101.', kutipanSumber: t3d, status: 'TERISI' },
          { jenis: 'TANGGAL', isi: `KRS online ditutup ${krsTxt}.`, kutipanSumber: t3a, status: 'TERISI' }
        ],
        pengingat: [{ tanggalTenggat: krsIso, catatan: 'KRS online ditutup' }]
      }
    ];
  }

  return {
    KATEGORI,
    ASAL_LIST,
    AVATAR_OPTIONS,
    BANTUAN_TAMBAHAN_LIST,
    KOLOM_DEFINISI,
    GLOSARIUM_KAMPUS,
    PANDUAN_KAMPUS,
    SAMPLE_HUB,
    formatTanggalIndo,
    addDaysIso,
    hariTersisa,
    labelSisaHari,
    buatPenggunaDefault,
    buatPengumumanAwal
  };
})();
