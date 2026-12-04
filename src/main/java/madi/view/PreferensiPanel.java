package madi.view;

import java.awt.Dimension;
import java.awt.GridLayout;
import java.util.Arrays;
import javax.swing.JPanel;
import madi.model.Pengguna;
import madi.model.Pengguna.Gerak;
import madi.model.Pengguna.Kontras;
import madi.model.Pengguna.Mode;
import madi.model.Pengguna.UkuranTeks;

/** Formulir preferensi aksesibilitas; dipakai di layar Pengaturan dan di dialog sambutan. */
public class PreferensiPanel extends Column {

    private final Input nama;
    private final CardChoice penglihatan;
    private final CardChoice pendengaran;
    private final CardChoice membaca;
    private final CardChoice pemahaman;
    private final SegmentedChoice<UkuranTeks> ukuran;
    private final SegmentedChoice<Kontras> kontras;
    private final SegmentedChoice<Mode> mode;
    private final SegmentedChoice<Gerak> gerak;
    private final ChoiceButton bahasaSederhana;
    private final PratinjauTema pratinjau = new PratinjauTema();

    public PreferensiPanel(Pengguna p) {
        Theme th = Ui.t();
        int j = th.dp(24);

        nama = Input.baris("Nama panggilan");
        nama.setTeks(p.getNama());
        tambah(Ui.label("Nama panggilan", 1f, true, th.text));
        tambah(nama, th.dp(8));

        tambah(Ui.label("Kebutuhan akses", 1.25f, true, th.text), j);
        tambah(Ui.para("Pilih yang sesuai. Boleh lebih dari satu, atau tidak memilih sama sekali.", 0.95f, false,
                th.muted), th.dp(4));
        penglihatan = new CardChoice("mata", "Penglihatan", "Teks lebih besar dan kontras kuat");
        pendengaran = new CardChoice("telinga", "Pendengaran", "Informasi tidak bergantung pada suara");
        membaca = new CardChoice("buku", "Membaca", "Kalimat pendek, tidak padat");
        pemahaman = new CardChoice("bohlam", "Pemahaman", "Ringkasan Easy Read dan langkah jelas");
        penglihatan.setDipilih(p.isButuhPenglihatan());
        pendengaran.setDipilih(p.isButuhPendengaran());
        membaca.setDipilih(p.isButuhMembaca());
        pemahaman.setDipilih(p.isButuhPemahaman());
        for (CardChoice c : new CardChoice[] {penglihatan, pendengaran, membaca, pemahaman}) {
            c.tambahAksi(e -> c.balik());
        }
        JPanel grid = new JPanel(new GridLayout(2, 2, th.dp(12), th.dp(12)));
        grid.setOpaque(false);
        grid.add(penglihatan);
        grid.add(pendengaran);
        grid.add(membaca);
        grid.add(pemahaman);
        tambah(grid, th.dp(12));

        tambah(Ui.label("Tampilan", 1.25f, true, th.text), j);
        ukuran = new SegmentedChoice<>("Ukuran teks", Arrays.asList(UkuranTeks.values()), UkuranTeks::getLabel);
        kontras = new SegmentedChoice<>("Kontras", Arrays.asList(Kontras.values()), Kontras::getLabel);
        mode = new SegmentedChoice<>("Mode tampilan", Arrays.asList(Mode.values()), Mode::getLabel);
        gerak = new SegmentedChoice<>("Gerakan layar", Arrays.asList(Gerak.values()), Gerak::getLabel);
        ukuran.setPilihan(p.getUkuranTeks());
        kontras.setPilihan(p.getKontras());
        mode.setPilihan(p.getMode());
        gerak.setPilihan(p.getGerak());
        Runnable ubah = this::perbaruiPratinjau;
        ukuran.saatUbah(ubah);
        kontras.saatUbah(ubah);
        mode.saatUbah(ubah);

        tambah(Ui.label("Ukuran teks", 1f, true, th.text), th.dp(10));
        tambah(ukuran, th.dp(8));
        tambah(Ui.label("Kontras", 1f, true, th.text), th.dp(16));
        tambah(kontras, th.dp(8));
        tambah(Ui.label("Mode", 1f, true, th.text), th.dp(16));
        tambah(mode, th.dp(8));
        tambah(Ui.label("Gerakan layar", 1f, true, th.text), th.dp(16));
        tambah(gerak, th.dp(8));
        tambah(Ui.para("MaDi tidak memakai animasi yang berkedip. Pilihan ini disimpan untuk fitur gerak berikutnya.",
                0.9f, false, th.muted), th.dp(6));

        bahasaSederhana = new ChoiceButton("Tampilkan ringkasan Easy Read di atas pengumuman");
        bahasaSederhana.setDipilih(p.isBahasaSederhana());
        bahasaSederhana.tambahAksi(e -> bahasaSederhana.setDipilih(!bahasaSederhana.isDipilih()));
        tambah(Ui.label("Bahasa sederhana", 1.25f, true, th.text), j);
        tambah(Ui.baris(0, bahasaSederhana), th.dp(10));

        tambah(Ui.label("Pratinjau", 1.25f, true, th.text), j);
        JPanel bungkus = new JPanel(new java.awt.BorderLayout());
        bungkus.setOpaque(false);
        bungkus.add(pratinjau, java.awt.BorderLayout.WEST);
        bungkus.setPreferredSize(new Dimension(th.dp(320), pratinjau.getPreferredSize().height));
        tambah(bungkus, th.dp(10));
        perbaruiPratinjau();
    }

    private void perbaruiPratinjau() {
        pratinjau.setTema(Theme.buat(ukuran.getPilihan(), kontras.getPilihan(), mode.getPilihan(),
                gerak.getPilihan()));
    }

    public String namaDiisi() {
        return nama.getTeks().trim();
    }

    /** Menyalin pilihan ke objek Pengguna. */
    public void terapkanKe(Pengguna p) {
        p.setNama(namaDiisi());
        p.setButuhPenglihatan(penglihatan.isDipilih());
        p.setButuhPendengaran(pendengaran.isDipilih());
        p.setButuhMembaca(membaca.isDipilih());
        p.setButuhPemahaman(pemahaman.isDipilih());
        p.setUkuranTeks(ukuran.getPilihan());
        p.setKontras(kontras.getPilihan());
        p.setMode(mode.getPilihan());
        p.setGerak(gerak.getPilihan());
        p.setBahasaSederhana(bahasaSederhana.isDipilih());
    }

    /** Pilihan penglihatan otomatis menyarankan teks besar dan kontras tinggi di dialog sambutan. */
    public void sarankanDariKebutuhan() {
        if (penglihatan.isDipilih()) {
            ukuran.setPilihan(UkuranTeks.BESAR);
            kontras.setPilihan(Kontras.TINGGI);
        }
        if (pemahaman.isDipilih() || membaca.isDipilih()) {
            bahasaSederhana.setDipilih(true);
        }
        perbaruiPratinjau();
    }
}
