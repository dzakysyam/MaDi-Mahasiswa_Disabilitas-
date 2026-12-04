package madi.view;

import java.awt.BorderLayout;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import javax.swing.JPanel;
import madi.model.Kategori;
import madi.model.KolomKartu;
import madi.model.KolomKartu.Jenis;
import madi.model.Pengingat;
import madi.model.Pengumuman;
import madi.model.Pengumuman.Asal;

/** Formulir tambah/ubah pengumuman: teks asli, kategori, enam kolom kartu, dan tenggat. */
public class FormPanel extends JPanel {

    private final MainFrame frame;
    private final Column isi = new Column();
    private Long idUbah;
    private Input judul;
    private Input teksAsli;
    private Input ringkasan;
    private Input tanggal;
    private Input catatan;
    private SegmentedChoice<Kategori> kategori;
    private SegmentedChoice<Asal> asal;
    private final Map<Jenis, Input> isian = new EnumMap<>(Jenis.class);
    private final Map<Jenis, Input> kutipan = new EnumMap<>(Jenis.class);

    public FormPanel(MainFrame frame) {
        super(new BorderLayout());
        this.frame = frame;
        setBackground(Ui.t().bg);
        add(Ui.gulir(new Lebar(isi, 900, Ui.t().dp(32))));
        Ui.nama(this, "Formulir pengumuman");
    }

    public void fokusAwal() {
        if (judul != null) {
            judul.requestFocusInWindow();
        }
    }

    public void muat(Long id) {
        Theme th = Ui.t();
        idUbah = id;
        Pengumuman p = id == null ? null : frame.pengumumanService().ambil(id);
        if (id != null && p == null) {
            idUbah = null;
        }
        isi.kosongkan();
        isian.clear();
        kutipan.clear();

        isi.tambah(Ui.label(p == null ? "Tambah Pengumuman" : "Ubah Pengumuman", 1.9f, true, th.text));
        isi.tambah(Ui.para("Tempel teks pengumuman, lalu isi bagian pentingnya dengan kata-katamu sendiri. "
                + "Kosongkan bagian yang tidak disebutkan; MaDi menandainya \"Tidak disebutkan\" agar tidak ada tebakan.",
                1f, false, th.muted), th.dp(6));

        judul = Input.baris("Judul pengumuman");
        isi.tambah(Ui.label("Judul", 1f, true, th.text), th.dp(24));
        isi.tambah(judul, th.dp(8));

        List<Kategori> kat = frame.kategoriService().semua();
        kategori = new SegmentedChoice<>("Kategori pengumuman", kat, Kategori::getNama);
        asal = new SegmentedChoice<>("Asal pengumuman", Arrays.asList(Asal.values()), Asal::getLabel);
        isi.tambah(Ui.label("Kategori", 1f, true, th.text), th.dp(20));
        isi.tambah(kategori, th.dp(8));
        isi.tambah(Ui.label("Asal pengumuman", 1f, true, th.text), th.dp(20));
        isi.tambah(asal, th.dp(8));

        teksAsli = Input.area("Teks asli pengumuman", 8);
        isi.tambah(Ui.label("Teks asli", 1f, true, th.text), th.dp(20));
        isi.tambah(Ui.para("Salin seluruh teks. Teks ini dipakai untuk Cek Sumber. Maksimal "
                + Pengumuman.BATAS_TEKS + " karakter.", 0.9f, false, th.muted), th.dp(4));
        isi.tambah(teksAsli, th.dp(8));

        ringkasan = Input.area("Ringkasan Easy Read", 3);
        isi.tambah(Ui.label("Ringkasan Easy Read (boleh kosong)", 1f, true, th.text), th.dp(20));
        isi.tambah(Ui.para("Tulis dengan kalimat pendek, satu gagasan per kalimat.", 0.9f, false, th.muted),
                th.dp(4));
        isi.tambah(ringkasan, th.dp(8));

        isi.tambah(Ui.label("Bagian penting", 1.3f, true, th.text), th.dp(32));
        for (Jenis j : Jenis.values()) {
            Column kol = new Column();
            kol.tambah(Ui.label(j.getLabel(), 1.1f, true, th.text));
            kol.tambah(Ui.para(j.getPertanyaan(), 0.9f, false, th.muted), th.dp(2));
            Input a = Input.area("Isi bagian " + j.getLabel(), 3);
            Input k = Input.baris("Kutipan sumber untuk bagian " + j.getLabel());
            isian.put(j, a);
            kutipan.put(j, k);
            kol.tambah(a, th.dp(10));
            kol.tambah(Ui.label("Kutipan dari teks asli", 0.9f, true, th.muted), th.dp(10));
            kol.tambah(k, th.dp(6));
            isi.tambah(Ui.kartuBiasa(kol), th.dp(12));
        }

        tanggal = Input.baris("Tanggal tenggat, format hari-bulan-tahun");
        catatan = Input.baris("Catatan tenggat");
        Column tg = new Column();
        tg.tambah(Ui.label("Tenggat", 1.1f, true, th.text));
        tg.tambah(Ui.para("Format hari-bulan-tahun, contoh 15-12-2026. Kosongkan jika tidak ada tenggat.", 0.9f,
                false, th.muted), th.dp(2));
        tg.tambah(tanggal, th.dp(10));
        tg.tambah(Ui.label("Catatan tenggat", 0.9f, true, th.muted), th.dp(10));
        tg.tambah(catatan, th.dp(6));
        isi.tambah(Ui.kartuBiasa(tg), th.dp(12));

        PillButton simpan = new PillButton("Simpan Pengumuman", "cek", PillButton.Gaya.UTAMA);
        simpan.tambahAksi(e -> simpan());
        PillButton batal = new PillButton("Batal", "kembali", PillButton.Gaya.GARIS);
        batal.tambahAksi(e -> {
            if (idUbah != null) {
                frame.bukaDetail(idUbah);
            } else {
                frame.buka("beranda");
            }
        });
        isi.tambah(Ui.baris(Ui.t().dp(12), simpan, batal), th.dp(28));

        // isi nilai awal
        if (!kat.isEmpty()) {
            kategori.setPilihan(kat.get(0));
        }
        asal.setPilihan(Asal.TEKS);
        if (p != null) {
            judul.setTeks(p.getJudul());
            kategori.setPilihan(kat.stream().filter(k -> k.getId().equals(p.getKategori().getId())).findFirst()
                    .orElse(kat.isEmpty() ? null : kat.get(0)));
            asal.setPilihan(p.getAsal());
            teksAsli.setTeks(p.getTeksAsli());
            ringkasan.setTeks(p.getRingkasanSederhana());
            for (Jenis j : Jenis.values()) {
                KolomKartu kk = p.kolom(j);
                if (kk != null && !kk.tidakDisebutkan()) {
                    isian.get(j).setTeks(kk.getIsi());
                    kutipan.get(j).setTeks(kk.getKutipanSumber());
                }
            }
            Pengingat g = p.tenggatTerdekat();
            if (g == null && !p.getPengingat().isEmpty()) {
                g = p.getPengingat().get(0);
            }
            if (g != null) {
                tanggal.setTeks(g.getTanggalTenggat().format(DateTimeFormatter.ofPattern("dd-MM-yyyy")));
                catatan.setTeks(g.getCatatan());
            }
        } else {
            judul.setTeks("");
            teksAsli.setTeks("");
            ringkasan.setTeks("");
            tanggal.setTeks("");
            catatan.setTeks("");
        }
        isi.revalidate();
        isi.repaint();
    }

    private LocalDate bacaTanggal(String s) {
        String t = s.trim().replace('/', '-');
        if (t.isEmpty()) {
            return null;
        }
        try {
            return LocalDate.parse(t, DateTimeFormatter.ofPattern("d-M-yyyy"));
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Tanggal tenggat belum benar. Tulis hari-bulan-tahun, contoh 15-12-2026.");
        }
    }

    private void simpan() {
        try {
            LocalDate tgl = bacaTanggal(tanggal.getTeks());
            Pengumuman p = idUbah == null ? null : frame.pengumumanService().ambil(idUbah);
            if (p == null) {
                p = new Pengumuman();
                p.setPengguna(frame.pengguna());
            }
            p.setJudul(judul.getTeks().trim());
            p.setKategori(kategori.getPilihan());
            p.setAsal(asal.getPilihan());
            p.setTeksAsli(teksAsli.getTeks().trim());
            p.setRingkasanSederhana(ringkasan.getTeks().trim());
            p.siapkanKolom();
            for (Jenis j : Jenis.values()) {
                KolomKartu kk = p.kolom(j);
                kk.setIsi(isian.get(j).getTeks().trim());
                kk.setKutipanSumber(kutipan.get(j).getTeks().trim());
            }
            List<Pengingat> lama = new ArrayList<>(p.getPengingat());
            p.getPengingat().removeAll(lama);
            if (tgl != null) {
                Pengingat g = new Pengingat();
                g.setPengumuman(p);
                g.setTanggalTenggat(tgl);
                g.setCatatan(catatan.getTeks().trim());
                p.getPengingat().add(g);
            }
            Pengumuman disimpan = frame.pengumumanService().simpan(p);
            frame.bukaDetail(disimpan.getId());
        } catch (IllegalArgumentException ex) {
            frame.kesalahan(ex.getMessage());
        }
    }
}
