package madi.view;

import java.awt.BorderLayout;
import java.awt.Dimension;
import javax.swing.JDialog;
import javax.swing.JPanel;
import javax.swing.WindowConstants;
import madi.model.Pengguna;

/** Sambutan saat pertama kali dibuka: pilih kebutuhan akses dan tampilan. */
public class OnboardingDialog extends JDialog {

    public OnboardingDialog(MainFrame frame) {
        super(frame, "Selamat datang di MaDi", true);
        Theme th = Ui.t();
        setDefaultCloseOperation(WindowConstants.DO_NOTHING_ON_CLOSE);
        Column isi = new Column();
        isi.tambah(Ui.baris(0, new Logo(th.dp(72), true)));
        isi.tambah(Ui.label("Selamat datang di MaDi", 1.8f, true, th.text), th.dp(16));
        isi.tambah(Ui.para("MaDi membantu kamu membaca pengumuman kampus dengan jelas. Atur dulu agar nyaman dipakai. "
                + "Semuanya bisa diubah nanti di menu Pengaturan.", 1f, false, th.muted), th.dp(6));
        Pengguna p = frame.pengguna();
        PreferensiPanel form = new PreferensiPanel(p);
        isi.tambah(form, th.dp(20));

        PillButton saran = new PillButton("Sesuaikan otomatis", "bohlam", PillButton.Gaya.TONAL);
        saran.tambahAksi(e -> form.sarankanDariKebutuhan());
        PillButton mulai = new PillButton("Mulai Pakai MaDi", "cek", PillButton.Gaya.UTAMA);
        mulai.tambahAksi(e -> {
            form.terapkanKe(p);
            p.setOnboardingSelesai(true);
            dispose();
            frame.simpanPengguna(p);
        });
        isi.tambah(Ui.baris(th.dp(12), saran, mulai), th.dp(24));

        JPanel dasar = new JPanel(new BorderLayout());
        dasar.setBackground(th.bg);
        dasar.add(Ui.gulir(new Lebar(isi, 760, th.dp(28))));
        setContentPane(dasar);
        setSize(new Dimension(Math.min(900, th.dp(860)), 720));
        setLocationRelativeTo(frame);
        Ui.nama(dasar, "Sambutan dan pengaturan awal");
    }
}
