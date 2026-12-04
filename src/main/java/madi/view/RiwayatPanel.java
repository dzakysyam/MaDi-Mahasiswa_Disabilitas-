package madi.view;

import java.awt.BorderLayout;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import javax.swing.JPanel;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import madi.model.Kategori;
import madi.model.Pengumuman;

/** Riwayat: semua pengumuman tersimpan dengan pencarian dan penyaring kategori. */
public class RiwayatPanel extends JPanel {

    private final MainFrame frame;
    private final Column isi = new Column();
    private final Column hasil = new Column();
    private final Input cari = Input.baris("Cari pengumuman berdasarkan judul atau isi");
    private SegmentedChoice<Kategori> saring;

    public RiwayatPanel(MainFrame frame) {
        super(new BorderLayout());
        this.frame = frame;
        Theme th = Ui.t();
        setBackground(th.bg);
        add(Ui.gulir(new Lebar(isi, 900, th.dp(32))));
        Ui.nama(this, "Riwayat pengumuman");
        cari.komp().getDocument().addDocumentListener(new DocumentListener() {
            @Override
            public void insertUpdate(DocumentEvent e) {
                tampilkan();
            }

            @Override
            public void removeUpdate(DocumentEvent e) {
                tampilkan();
            }

            @Override
            public void changedUpdate(DocumentEvent e) {
                tampilkan();
            }
        });
    }

    public void fokusCari() {
        cari.requestFocusInWindow();
    }

    public void muat() {
        Theme th = Ui.t();
        isi.kosongkan();
        isi.tambah(Ui.label("Riwayat", 1.9f, true, th.text));
        isi.tambah(Ui.para("Semua pengumuman yang sudah kamu simpan.", 1f, false, th.muted), th.dp(6));
        isi.tambah(Ui.label("Cari", 1f, true, th.text), th.dp(20));
        isi.tambah(cari, th.dp(8));

        List<Kategori> pilihan = new ArrayList<>();
        pilihan.add(null);
        pilihan.addAll(frame.kategoriService().semua());
        Function<Kategori, String> label = k -> k == null ? "Semua" : k.getNama();
        Kategori dulu = saring == null ? null : saring.getPilihan();
        saring = new SegmentedChoice<>("Saring menurut kategori", pilihan, label);
        saring.setPilihan(pilihan.contains(dulu) ? dulu : null);
        saring.saatUbah(this::tampilkan);
        isi.tambah(Ui.label("Kategori", 1f, true, th.text), th.dp(16));
        isi.tambah(saring, th.dp(8));
        isi.tambah(hasil, th.dp(20));
        tampilkan();
    }

    private void tampilkan() {
        Theme th = Ui.t();
        hasil.kosongkan();
        Kategori k = saring == null ? null : saring.getPilihan();
        String kata = cari.getTeks().trim();
        List<Pengumuman> daftar = frame.pengumumanService().cari(kata.isEmpty() ? null : kata,
                k == null ? null : k.getId());
        hasil.tambah(Ui.label(daftar.size() + " pengumuman", 0.95f, true, th.muted));
        if (daftar.isEmpty()) {
            hasil.tambah(Ui.para(kata.isEmpty() && k == null
                    ? "Belum ada pengumuman. Tambahkan lewat menu Tambah."
                    : "Tidak ada pengumuman yang cocok. Coba kata lain atau pilih kategori Semua.", 1f, false,
                    th.muted), th.dp(10));
        }
        for (Pengumuman p : daftar) {
            KartuButton b = new KartuButton(p);
            b.tambahAksi(e -> frame.bukaDetail(p.getId()));
            hasil.tambah(b, th.dp(10));
        }
        hasil.revalidate();
        hasil.repaint();
    }
}
