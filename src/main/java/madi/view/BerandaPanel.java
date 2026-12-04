package madi.view;

import java.awt.BorderLayout;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import javax.swing.JPanel;
import madi.model.Pengingat;
import madi.model.Pengumuman;

/** Beranda: ajakan menambah pengumuman, tenggat terdekat, dan pengumuman terbaru. */
public class BerandaPanel extends JPanel {

    private final MainFrame frame;
    private final Column daftar = new Column();

    public BerandaPanel(MainFrame frame) {
        super(new BorderLayout());
        this.frame = frame;
        setBackground(Ui.t().bg);
        add(Ui.gulir(new Lebar(daftar, 900, Ui.t().dp(32))));
        Ui.nama(this, "Beranda");
    }

    public void muat() {
        Theme th = Ui.t();
        daftar.kosongkan();
        String nama = frame.pengguna().getNama();
        String sapa = nama == null || nama.trim().isEmpty() ? "Halo" : "Halo, " + nama.trim();
        daftar.tambah(Ui.label(sapa, 1.9f, true, th.text));
        daftar.tambah(Ui.para("Ubah pengumuman kampus yang panjang menjadi informasi yang jelas dan mudah dibaca.",
                1f, false, th.muted), th.dp(6));

        Column ajak = new Column();
        ajak.tambah(Ui.label("Punya pengumuman baru?", 1.3f, true, th.onPrimary));
        ajak.tambah(Ui.para("Tempel teksnya, isi bagian pentingnya, dan MaDi menyimpannya dalam kartu yang rapi. "
                + "Bagian yang tidak ada akan ditandai \"Tidak disebutkan\".", 0.95f, false, th.onPrimary),
                th.dp(6));
        PillButton tambah = new PillButton("Tambah Pengumuman", "tambah", PillButton.Gaya.TONAL);
        tambah.tambahAksi(e -> frame.bukaForm(null));
        ajak.tambah(Ui.baris(0, tambah), th.dp(14));
        RoundedPanel cta = new RoundedPanel(th.primary, th.tinggi ? th.text : null, th.tinggi ? 2 : 0, 28);
        cta.setLayout(new BorderLayout());
        int pad = th.dp(24);
        cta.setBorder(javax.swing.BorderFactory.createEmptyBorder(pad, pad, pad, pad));
        cta.add(ajak);
        daftar.tambah(cta, th.dp(20));

        List<Pengumuman> semua = frame.pengumumanService().cari(null, null);

        daftar.tambah(Ui.label("Tenggat terdekat", 1.3f, true, th.text), th.dp(28));
        List<Pengumuman> tenggat = new ArrayList<>();
        Set<Long> sudah = new HashSet<>();
        for (Pengingat g : frame.pengingatService().terdekat(3)) {
            Pengumuman p = g.getPengumuman();
            if (p != null && sudah.add(p.getId())) {
                tenggat.add(p);
            }
        }
        if (tenggat.isEmpty()) {
            daftar.tambah(Ui.para("Belum ada tenggat. Saat kamu mengisi tanggal pada pengumuman, tenggatnya muncul di sini.",
                    1f, false, th.muted), th.dp(8));
        }
        for (Pengumuman p : tenggat) {
            daftar.tambah(kartu(p), th.dp(10));
        }

        daftar.tambah(Ui.label("Pengumuman terbaru", 1.3f, true, th.text), th.dp(28));
        if (semua.isEmpty()) {
            daftar.tambah(Ui.para("Belum ada pengumuman. Mulai dengan menekan Tambah Pengumuman.", 1f, false,
                    th.muted), th.dp(8));
        }
        for (int i = 0; i < semua.size() && i < 3; i++) {
            daftar.tambah(kartu(semua.get(i)), th.dp(10));
        }
        if (semua.size() > 3) {
            PillButton lihat = new PillButton("Lihat semua (" + semua.size() + ")", "riwayat",
                    PillButton.Gaya.GARIS);
            lihat.tambahAksi(e -> frame.buka("riwayat"));
            daftar.tambah(Ui.baris(0, lihat), th.dp(14));
        }
        daftar.revalidate();
        daftar.repaint();
    }

    private KartuButton kartu(Pengumuman p) {
        KartuButton k = new KartuButton(p);
        k.tambahAksi(e -> frame.bukaDetail(p.getId()));
        return k;
    }
}
