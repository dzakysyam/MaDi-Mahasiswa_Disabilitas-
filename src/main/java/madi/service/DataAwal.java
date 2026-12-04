package madi.service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import madi.model.Kategori;
import madi.model.KolomKartu.Jenis;
import madi.model.Pengguna;
import madi.model.Pengingat;
import madi.model.Pengumuman;
import madi.model.Pengumuman.Asal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Mengisi data awal saat database masih kosong: kategori, profil bawaan, dan tiga
 * pengumuman CONTOH (buatan sendiri, bukan pengumuman asli) untuk demo.
 */
@Component
public class DataAwal {

    private final PenggunaService penggunaService;
    private final KategoriService kategoriService;
    private final PengumumanService pengumumanService;

    @Autowired
    public DataAwal(PenggunaService penggunaService, KategoriService kategoriService,
            PengumumanService pengumumanService) {
        this.penggunaService = penggunaService;
        this.kategoriService = kategoriService;
        this.pengumumanService = pengumumanService;
    }

    public void isiJikaKosong() {
        if (kategoriService.jumlah() == 0) {
            kategoriService.simpan(new Kategori("Informasi", "Berita Kampus", "BIRU"));
            kategoriService.simpan(new Kategori("Bantuan", "Bantuan Kampus", "HIJAU"));
            kategoriService.simpan(new Kategori("Fasilitas", "Fasilitas Kampus", "ORANYE"));
            kategoriService.simpan(new Kategori("Akademik", "Layanan kuliah", "MERAH"));
        }
        if (penggunaService.ambilAktif() == null) {
            penggunaService.simpan(new Pengguna());
        }
        if (pengumumanService.jumlah() == 0) {
            buatContoh();
        }
    }

    private void buatContoh() {
        Pengguna pengguna = penggunaService.ambilAktif();
        Kategori bantuan = null;
        Kategori akademik = null;
        for (Kategori k : kategoriService.semua()) {
            if ("Bantuan".equals(k.getNama())) {
                bantuan = k;
            } else if ("Akademik".equals(k.getNama())) {
                akademik = k;
            }
        }
        DateTimeFormatter f = DateTimeFormatter.ofPattern("d MMMM yyyy", new Locale("id", "ID"));
        LocalDate besok = LocalDate.now().plusDays(1);
        LocalDate minggu = LocalDate.now().plusDays(7);
        LocalDate krs = LocalDate.now().plusDays(12);

        // 1. Pembayaran UKT (contoh)
        String t1a = "Pembayaran UKT dibuka untuk seluruh mahasiswa aktif.";
        String t1b = "Pembayaran melalui virtual account bank yang tertera di portal mahasiswa.";
        String t1c = "Siapkan nomor virtual account dan bukti pembayaran.";
        String t1d = "hubungi Biro Keuangan di keuangan@kampus.example atau (021) 555-0100";
        String t1e = "Batas akhir pembayaran: " + f.format(besok);
        Pengumuman p1 = baru("Pembayaran UKT Semester Genap (contoh)", Asal.INSTAGRAM, akademik, pengguna,
                "INFO UKT SEMESTER GENAP. " + t1a + " " + t1b + " Mahasiswa yang belum membayar sampai batas akhir "
                + "tidak dapat mengisi KRS. " + t1c + " Pertanyaan: " + t1d + ". " + t1e + ".",
                "Bayar UKT sebelum " + f.format(besok) + ". Bayar lewat bank. Simpan bukti bayar. "
                + "Kalau belum bayar, kamu tidak bisa mengisi KRS.");
        isi(p1, Jenis.TUJUAN, "Membayar UKT semester genap.", t1a);
        isi(p1, Jenis.KELAYAKAN, "Semua mahasiswa aktif.", "seluruh mahasiswa aktif");
        isi(p1, Jenis.PERSYARATAN, "Nomor virtual account dan bukti pembayaran.", t1c);
        isi(p1, Jenis.LANGKAH, "1. Buka portal mahasiswa.\n2. Ambil nomor virtual account.\n3. Bayar lewat bank.\n"
                + "4. Simpan bukti pembayaran.", t1b);
        isi(p1, Jenis.KONTAK, "Biro Keuangan: keuangan@kampus.example, (021) 555-0100.", t1d);
        isi(p1, Jenis.TANGGAL, "Batas akhir pembayaran: " + f.format(besok) + ".", t1e);
        tenggat(p1, besok, "Batas akhir pembayaran UKT");
        simpanPengumuman(p1);

        // 2. Beasiswa (contoh) - kolom kontak sengaja kosong untuk menunjukkan "Tidak disebutkan"
        String t2a = "Beasiswa untuk mahasiswa semester 3 ke atas dengan IPK minimal 3,25.";
        String t2b = "Dokumen: KTM, transkrip nilai, dan surat pernyataan.";
        String t2c = "Daftar lewat formulir online di portal kemahasiswaan.";
        String t2d = "Pendaftaran ditutup " + f.format(minggu);
        Pengumuman p2 = baru("Beasiswa Prestasi Mahasiswa (contoh)", Asal.WHATSAPP, bantuan, pengguna,
                "BEASISWA PRESTASI. " + t2a + " " + t2b + " " + t2c + " " + t2d + ".",
                "Ada beasiswa untuk mahasiswa semester 3 ke atas. IPK minimal 3,25. Siapkan KTM, transkrip nilai, "
                + "dan surat pernyataan. Daftar online sebelum " + f.format(minggu) + ".");
        isi(p2, Jenis.TUJUAN, "Mendaftar beasiswa prestasi.", "BEASISWA PRESTASI.");
        isi(p2, Jenis.KELAYAKAN, "Mahasiswa semester 3 ke atas, IPK minimal 3,25.", t2a);
        isi(p2, Jenis.PERSYARATAN, "KTM, transkrip nilai, dan surat pernyataan.", t2b);
        isi(p2, Jenis.LANGKAH, "1. Siapkan dokumen.\n2. Isi formulir online di portal kemahasiswaan.", t2c);
        isi(p2, Jenis.TANGGAL, "Pendaftaran ditutup " + f.format(minggu) + ".", t2d);
        tenggat(p2, minggu, "Pendaftaran beasiswa ditutup");
        simpanPengumuman(p2);

        // 3. KRS (contoh)
        String t3a = "KRS online dibuka sampai " + f.format(krs) + " untuk mahasiswa yang sudah membayar UKT.";
        String t3b = "Konsultasikan pilihan mata kuliah dengan dosen wali sebelum mengisi KRS.";
        String t3c = "Isi KRS lewat portal akademik.";
        String t3d = "Bantuan: Bagian Akademik, ruang A.101, jam kerja";
        Pengumuman p3 = baru("Pengisian KRS Semester Genap (contoh)", Asal.TEKS, akademik, pengguna,
                "PENGISIAN KRS. " + t3a + " " + t3b + " " + t3c + " " + t3d + ".",
                "Isi KRS di portal akademik sebelum " + f.format(krs) + ". Bayar UKT dulu. "
                + "Tanyakan dosen wali soal mata kuliah.");
        isi(p3, Jenis.TUJUAN, "Mengisi KRS semester genap.", "PENGISIAN KRS.");
        isi(p3, Jenis.KELAYAKAN, "Mahasiswa yang sudah membayar UKT.", "mahasiswa yang sudah membayar UKT");
        isi(p3, Jenis.PERSYARATAN, "Sudah membayar UKT dan sudah konsultasi dengan dosen wali.", t3b);
        isi(p3, Jenis.LANGKAH, "1. Konsultasi dengan dosen wali.\n2. Buka portal akademik.\n3. Isi KRS.", t3c);
        isi(p3, Jenis.KONTAK, "Bagian Akademik, ruang A.101.", t3d);
        isi(p3, Jenis.TANGGAL, "KRS online ditutup " + f.format(krs) + ".", t3a);
        tenggat(p3, krs, "KRS online ditutup");
        simpanPengumuman(p3);
    }

    private Pengumuman baru(String judul, Asal asal, Kategori kategori, Pengguna pengguna, String teks,
            String sederhana) {
        Pengumuman p = new Pengumuman();
        p.setJudul(judul);
        p.setAsal(asal);
        p.setKategori(kategori);
        p.setPengguna(pengguna);
        p.setTeksAsli(teks);
        p.setRingkasanSederhana(sederhana);
        p.siapkanKolom();
        return p;
    }

    private void isi(Pengumuman p, Jenis jenis, String isi, String kutipan) {
        p.kolom(jenis).setIsi(isi);
        p.kolom(jenis).setKutipanSumber(kutipan);
    }

    private void tenggat(Pengumuman p, LocalDate tanggal, String catatan) {
        Pengingat g = new Pengingat();
        g.setPengumuman(p);
        g.setTanggalTenggat(tanggal);
        g.setCatatan(catatan);
        p.getPengingat().add(g);
    }

    private void simpanPengumuman(Pengumuman p) {
        pengumumanService.simpan(p);
    }
}
