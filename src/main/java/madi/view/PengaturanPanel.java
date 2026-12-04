package madi.view;

import java.awt.BorderLayout;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import madi.model.Pengguna;

/** Layar Pengaturan: preferensi aksesibilitas dan daftar pintasan keyboard. */
public class PengaturanPanel extends JPanel {

    private final MainFrame frame;
    private final Column isi = new Column();

    public PengaturanPanel(MainFrame frame) {
        super(new BorderLayout());
        this.frame = frame;
        setBackground(Ui.t().bg);
        add(Ui.gulir(new Lebar(isi, 900, Ui.t().dp(32))));
        Ui.nama(this, "Pengaturan");
    }

    public void muat() {
        Theme th = Ui.t();
        isi.kosongkan();
        isi.tambah(Ui.label("Pengaturan", 1.9f, true, th.text));
        isi.tambah(Ui.para("Atur tampilan dan kebutuhan aksesmu. Perubahan dipakai begitu kamu menekan Simpan.", 1f,
                false, th.muted), th.dp(6));

        PreferensiPanel form = new PreferensiPanel(frame.pengguna());
        isi.tambah(form, th.dp(20));

        PillButton simpan = new PillButton("Simpan Pengaturan", "cek", PillButton.Gaya.UTAMA);
        simpan.tambahAksi(e -> {
            Pengguna p = frame.pengguna();
            form.terapkanKe(p);
            frame.simpanPengguna(p);
            frame.pesan("Pengaturan tersimpan.", "Berhasil", JOptionPane.INFORMATION_MESSAGE);
        });
        isi.tambah(Ui.baris(0, simpan), th.dp(28));

        Column pintasan = new Column();
        pintasan.tambah(Ui.label("Pintasan keyboard", 1.25f, true, th.text));
        String[][] daftar = {
            {"Tab / Shift+Tab", "Pindah ke tombol atau kolom berikutnya / sebelumnya"},
            {"Enter atau Spasi", "Menekan tombol yang sedang difokus"},
            {"Ctrl+1 sampai Ctrl+4", "Beranda, Tambah, Riwayat, Pengaturan"},
            {"Ctrl+N", "Tambah pengumuman baru"},
            {"Ctrl+F", "Cari di Riwayat"},
            {"Esc", "Kembali dari detail atau formulir"}
        };
        for (String[] d : daftar) {
            pintasan.tambah(Ui.label(d[0], 1f, true, th.text), th.dp(12));
            pintasan.tambah(Ui.para(d[1], 0.95f, false, th.muted), th.dp(2));
        }
        isi.tambah(Ui.kartuBiasa(pintasan), th.dp(32));
        isi.revalidate();
        isi.repaint();
    }
}
