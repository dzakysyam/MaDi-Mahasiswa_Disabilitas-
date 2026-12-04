package madi.view;

import java.awt.BorderLayout;
import java.awt.Color;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import madi.model.KolomKartu;
import madi.model.KolomKartu.Jenis;
import madi.model.Pengingat;
import madi.model.Pengumuman;

/** Detail pengumuman: ringkasan Easy Read, tenggat, enam kolom kartu dengan Cek Sumber, dan teks asli. */
public class DetailPanel extends JPanel {

    private final MainFrame frame;
    private final Column isi = new Column();

    public DetailPanel(MainFrame frame) {
        super(new BorderLayout());
        this.frame = frame;
        setBackground(Ui.t().bg);
        add(Ui.gulir(new Lebar(isi, 900, Ui.t().dp(32))));
        Ui.nama(this, "Detail pengumuman");
    }

    private static String ikonJenis(Jenis j) {
        switch (j) {
            case TUJUAN:
                return "bohlam";
            case KELAYAKAN:
                return "cek";
            case PERSYARATAN:
                return "sumber";
            case LANGKAH:
                return "buku";
            case KONTAK:
                return "info";
            default:
                return "kalender";
        }
    }

    public void muat(Long id) {
        Theme th = Ui.t();
        isi.kosongkan();
        Pengumuman p = frame.pengumumanService().ambil(id);
        PillButton kembali = new PillButton("Kembali", "kembali", PillButton.Gaya.GARIS);
        kembali.tambahAksi(e -> frame.buka("riwayat"));
        isi.tambah(Ui.baris(0, kembali));
        if (p == null) {
            isi.tambah(Ui.para("Pengumuman ini sudah tidak ada.", 1.1f, true, th.text), th.dp(20));
            return;
        }

        String warna = p.getKategori().getWarna();
        Ui.Chip chip = new Ui.Chip(p.getKategori().getNama(), th.aksenBg(warna), th.aksen(warna));
        String meta = "Dari " + p.getAsal().getLabel() + " · dicatat " + Ui.tanggal(p.getDibuatPada().toLocalDate());
        isi.tambah(Ui.baris(th.dp(12), chip, Ui.label(meta, 0.9f, false, th.muted)), th.dp(20));
        isi.tambah(Ui.para(p.getJudul(), 1.8f, true, th.text), th.dp(10));

        if (frame.pengguna().isBahasaSederhana() && !isiKosong(p.getRingkasanSederhana())) {
            Column er = new Column();
            er.tambah(Ui.label("Ringkasan Easy Read", 1.1f, true, th.tintText));
            er.tambah(new WrapLabel(p.getRingkasanSederhana(), th.font(1.1f, false), th.text, 0.5f), th.dp(8));
            isi.tambah(Ui.kartu(er, th.tint, th.tinggi ? th.text : th.primary, th.tinggi ? 2 : 1), th.dp(16));
        }

        Pengingat g = p.tenggatTerdekat();
        if (g == null && !p.getPengingat().isEmpty()) {
            g = p.getPengingat().get(0);
        }
        if (g != null) {
            boolean mendesak = g.hariTersisa() <= 3;
            Color fg = mendesak ? th.warnText : th.text;
            Column tg = new Column();
            tg.tambah(Ui.label("Tenggat: " + Ui.tanggal(g.getTanggalTenggat()) + " · " + Ui.sisa(g.hariTersisa()),
                    1.1f, true, fg));
            if (g.getCatatan() != null && !g.getCatatan().isEmpty()) {
                tg.tambah(Ui.para(g.getCatatan(), 0.95f, false, fg), th.dp(4));
            }
            isi.tambah(Ui.kartu(tg, mendesak ? th.warnBg : th.card, th.border, Math.max(1, th.garisKartu)),
                    th.dp(12));
        }

        int kosong = p.jumlahTidakDisebutkan();
        if (kosong > 0) {
            Column w = new Column();
            w.tambah(Ui.label(kosong + " bagian tidak disebutkan", 1.05f, true, th.warnText));
            w.tambah(Ui.para("Jangan menebak. Tanyakan langsung ke pihak kampus untuk bagian yang belum jelas.",
                    0.95f, false, th.warnText), th.dp(4));
            isi.tambah(Ui.kartu(w, th.warnBg, th.warnText, th.tinggi ? 2 : 0), th.dp(12));
        }

        isi.tambah(Ui.label("Bagian penting", 1.3f, true, th.text), th.dp(28));
        for (KolomKartu k : p.kolomTerurut()) {
            isi.tambah(kartuKolom(k, p), th.dp(12));
        }

        // Teks asli (disembunyikan sampai diminta)
        Column asli = new Column();
        WrapLabel teks = new WrapLabel(p.getTeksAsli(), th.font(0.98f, false), th.text, 0.45f);
        asli.tambah(teks);
        JPanel kartuAsli = Ui.kartuBiasa(asli);
        kartuAsli.setVisible(false);
        PillButton lihat = new PillButton("Tampilkan teks asli", "sumber", PillButton.Gaya.TONAL);
        lihat.tambahAksi(e -> {
            kartuAsli.setVisible(!kartuAsli.isVisible());
            isi.revalidate();
            isi.repaint();
        });
        isi.tambah(Ui.baris(0, lihat), th.dp(24));
        isi.tambah(kartuAsli, th.dp(10));

        PillButton ubah = new PillButton("Ubah", "ubah", PillButton.Gaya.UTAMA);
        ubah.tambahAksi(e -> frame.bukaForm(p.getId()));
        PillButton hapus = new PillButton("Hapus", "hapus", PillButton.Gaya.BAHAYA);
        hapus.tambahAksi(e -> hapus(p));
        isi.tambah(Ui.baris(th.dp(12), ubah, hapus), th.dp(28));
        isi.revalidate();
        isi.repaint();
    }

    private static boolean isiKosong(String s) {
        return s == null || s.trim().isEmpty();
    }

    private JPanel kartuKolom(KolomKartu k, Pengumuman p) {
        Theme th = Ui.t();
        boolean kosong = k.tidakDisebutkan();
        Color latar = kosong ? th.warnBg : th.card;
        Color teksW = kosong ? th.warnText : th.text;

        Column c = new Column();
        JPanel kepala = new JPanel(new BorderLayout(th.dp(12), 0));
        kepala.setOpaque(false);
        Color bgIkon = kosong ? th.warnText : th.tint;
        Color fgIkon = kosong ? th.warnBg : th.tintText;
        kepala.add(new Ui.IkonBulat(ikonJenis(k.getJenis()), th.dp(40), bgIkon, fgIkon), BorderLayout.WEST);
        Column judul = new Column();
        judul.tambah(Ui.label(k.getJenis().getLabel(), 1.1f, true, teksW));
        judul.tambah(Ui.label(k.getJenis().getPertanyaan(), 0.85f, false, kosong ? th.warnText : th.muted));
        kepala.add(judul, BorderLayout.CENTER);
        c.tambah(kepala);

        String isiTeks = kosong ? KolomKartu.TEKS_TIDAK_DISEBUTKAN : k.getIsi();
        c.tambah(new WrapLabel(isiTeks, th.font(1.05f, kosong), teksW, 0.45f), th.dp(12));

        if (!kosong) {
            Column sumber = new Column();
            boolean cocok = k.kutipanCocok(p.getTeksAsli());
            Color fg = cocok ? th.okText : th.warnText;
            sumber.tambah(Ui.label("Kutipan dari teks asli", 0.9f, true, th.muted));
            String kut = k.getKutipanSumber() == null || k.getKutipanSumber().isEmpty()
                    ? "(tidak ada kutipan)" : "“" + k.getKutipanSumber() + "”";
            sumber.tambah(new WrapLabel(kut, th.font(0.95f, false), th.text, 0.4f), th.dp(4));
            sumber.tambah(Ui.label(cocok ? "Kutipan ini ada di teks asli."
                    : "Kutipan tidak ditemukan di teks asli. Periksa kembali.", 0.9f, true, fg), th.dp(6));
            RoundedPanel kotak = Ui.kartu(sumber, cocok ? th.okBg : th.warnBg, fg, th.tinggi ? 2 : 1);
            kotak.setVisible(false);
            PillButton cek = new PillButton("Cek Sumber", "sumber", PillButton.Gaya.TONAL);
            cek.tambahAksi(e -> {
                kotak.setVisible(!kotak.isVisible());
                isi.revalidate();
                isi.repaint();
            });
            c.tambah(Ui.baris(0, cek), th.dp(14));
            c.tambah(kotak, th.dp(10));
        }
        return Ui.kartu(c, latar, kosong ? th.warnText : th.border, kosong && th.tinggi ? 2 : Math.max(1, th.garisKartu));
    }

    private void hapus(Pengumuman p) {
        Object[] pilihan = {"Hapus", "Batal"};
        int j = JOptionPane.showOptionDialog(frame,
                "Hapus pengumuman \"" + p.getJudul() + "\"? Tindakan ini tidak bisa dibatalkan.", "Hapus pengumuman",
                JOptionPane.DEFAULT_OPTION, JOptionPane.WARNING_MESSAGE, null, pilihan, pilihan[1]);
        if (j == 0) {
            frame.pengumumanService().hapus(p.getId());
            frame.buka("riwayat");
        }
    }
}
