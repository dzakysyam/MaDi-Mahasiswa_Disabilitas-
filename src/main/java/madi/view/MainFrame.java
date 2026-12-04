package madi.view;

import java.awt.BorderLayout;
import java.awt.CardLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.event.ActionEvent;
import java.util.LinkedHashMap;
import java.util.Map;
import javax.swing.AbstractAction;
import javax.swing.BorderFactory;
import javax.swing.JComponent;
import javax.swing.JFrame;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.KeyStroke;
import javax.swing.SwingUtilities;
import madi.model.Pengguna;
import madi.service.KategoriService;
import madi.service.PengingatService;
import madi.service.PengumumanService;
import madi.service.PenggunaService;

/** Jendela utama: menu samping + halaman. Seluruh tampilan dibangun ulang saat preferensi berubah. */
public class MainFrame extends JFrame {

    private final PenggunaService penggunaService;
    private final KategoriService kategoriService;
    private final PengumumanService pengumumanService;
    private final PengingatService pengingatService;

    private Pengguna pengguna;
    private final CardLayout susunan = new CardLayout();
    private JPanel isi;
    private final Map<String, NavButton> menu = new LinkedHashMap<>();
    private BerandaPanel beranda;
    private FormPanel form;
    private DetailPanel detail;
    private RiwayatPanel riwayat;
    private PengaturanPanel atur;
    private String halaman = "beranda";
    private String sebelumDetail = "beranda";

    public MainFrame(PenggunaService ps, KategoriService ks, PengumumanService pus, PengingatService pgs) {
        super("MaDi — Pengumuman Kampus Ramah Aksesibilitas");
        this.penggunaService = ps;
        this.kategoriService = ks;
        this.pengumumanService = pus;
        this.pengingatService = pgs;
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setIconImages(java.util.Arrays.asList(Logo.gambarIkon(16), Logo.gambarIkon(32), Logo.gambarIkon(64),
                Logo.gambarIkon(128)));
        getAccessibleContext().setAccessibleDescription(
                "Aplikasi untuk membaca pengumuman kampus dalam bentuk yang jelas dan mudah dipahami");
    }

    public void mulai() {
        pengguna = penggunaService.ambilAktif();
        if (pengguna == null) {
            pengguna = new Pengguna();
        }
        terapkanTema();
        setSize(1180, 780);
        setMinimumSize(new Dimension(940, 620));
        setLocationRelativeTo(null);
        setVisible(true);
        if (!pengguna.isOnboardingSelesai()) {
            SwingUtilities.invokeLater(this::tampilkanSambutan);
        }
    }

    public Pengguna pengguna() {
        return pengguna;
    }

    public PengumumanService pengumumanService() {
        return pengumumanService;
    }

    public KategoriService kategoriService() {
        return kategoriService;
    }

    public PengingatService pengingatService() {
        return pengingatService;
    }

    /** Menyimpan preferensi, lalu menerapkan tema baru ke seluruh jendela. */
    public void simpanPengguna(Pengguna p) {
        pengguna = penggunaService.simpan(p);
        terapkanTema();
    }

    private void terapkanTema() {
        Theme.saatIni = Theme.dari(pengguna);
        Theme.saatIni.terapkanKeUiManager();
        bangun();
    }

    private void bangun() {
        Theme th = Theme.saatIni;
        getContentPane().removeAll();
        menu.clear();
        JPanel akar = new JPanel(new BorderLayout());
        akar.setBackground(th.bg);

        beranda = new BerandaPanel(this);
        form = new FormPanel(this);
        detail = new DetailPanel(this);
        riwayat = new RiwayatPanel(this);
        atur = new PengaturanPanel(this);

        isi = new JPanel(susunan);
        isi.setBackground(th.bg);
        isi.add(beranda, "beranda");
        isi.add(form, "form");
        isi.add(detail, "detail");
        isi.add(riwayat, "riwayat");
        isi.add(atur, "atur");

        akar.add(buatMenu(), BorderLayout.WEST);
        akar.add(isi, BorderLayout.CENTER);
        setContentPane(akar);
        pasangPintasan(akar);
        getRootPane().setBackground(th.bg);
        buka(halaman.equals("detail") || halaman.equals("form") ? "beranda" : halaman);
        revalidate();
        repaint();
    }

    private JComponent buatMenu() {
        Theme th = Theme.saatIni;
        Column k = new Column();
        k.setOpaque(false);
        JPanel logo = new JPanel(new BorderLayout(th.dp(12), 0));
        logo.setOpaque(false);
        logo.add(new Logo(th.dp(48), true), BorderLayout.WEST);
        Column nama = new Column();
        nama.tambah(Ui.label("MaDi", 1.35f, true, th.text));
        nama.tambah(Ui.label("Mahasiswa Disabilitas", 0.8f, false, th.muted));
        logo.add(nama, BorderLayout.CENTER);
        k.tambah(logo);

        k.tambah(tombolMenu("beranda", "Beranda", "beranda", "Ctrl+1"), th.dp(28));
        k.tambah(tombolMenu("form", "Tambah", "tambah", "Ctrl+2"), th.dp(6));
        k.tambah(tombolMenu("riwayat", "Riwayat", "riwayat", "Ctrl+3"), th.dp(6));
        k.tambah(tombolMenu("atur", "Pengaturan", "atur", "Ctrl+4"), th.dp(6));
        k.rapat();

        RoundedPanel sisi = new RoundedPanel(th.card, th.border, 1, 0);
        sisi.setLayout(new BorderLayout());
        int pad = th.dp(20);
        sisi.setBorder(BorderFactory.createEmptyBorder(pad, pad, pad, pad));
        sisi.add(k);
        Ui.nama(sisi, "Menu utama");
        return sisi;
    }

    private NavButton tombolMenu(String kunci, String teks, String ikon, String pintasan) {
        NavButton b = new NavButton(teks, ikon, pintasan);
        b.tambahAksi(e -> {
            if (kunci.equals("form")) {
                bukaForm(null);
            } else {
                buka(kunci);
            }
        });
        menu.put(kunci, b);
        return b;
    }

    private void pasangPintasan(JComponent akar) {
        String[] kunci = {"beranda", "form", "riwayat", "atur"};
        for (int i = 0; i < kunci.length; i++) {
            final String tujuan = kunci[i];
            String nama = "ke-" + tujuan;
            akar.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW)
                    .put(KeyStroke.getKeyStroke("ctrl " + (i + 1)), nama);
            akar.getActionMap().put(nama, new AbstractAction() {
                @Override
                public void actionPerformed(ActionEvent e) {
                    if (tujuan.equals("form")) {
                        bukaForm(null);
                    } else {
                        buka(tujuan);
                    }
                }
            });
        }
        akar.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(KeyStroke.getKeyStroke("ctrl N"), "baru");
        akar.getActionMap().put("baru", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                bukaForm(null);
            }
        });
        akar.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(KeyStroke.getKeyStroke("ctrl F"), "cari");
        akar.getActionMap().put("cari", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                buka("riwayat");
                riwayat.fokusCari();
            }
        });
        akar.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(KeyStroke.getKeyStroke("ESCAPE"), "kembali");
        akar.getActionMap().put("kembali", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                if (halaman.equals("detail")) {
                    buka(sebelumDetail);
                } else if (halaman.equals("form")) {
                    buka("beranda");
                }
            }
        });
    }

    public void buka(String tujuan) {
        if (!halaman.equals("detail") && !halaman.equals("form")) {
            sebelumDetail = halaman;
        }
        halaman = tujuan;
        switch (tujuan) {
            case "beranda":
                beranda.muat();
                break;
            case "riwayat":
                riwayat.muat();
                break;
            case "atur":
                atur.muat();
                break;
            default:
                break;
        }
        susunan.show(isi, tujuan);
        String aktif = tujuan.equals("detail") ? sebelumDetail : tujuan;
        for (Map.Entry<String, NavButton> e : menu.entrySet()) {
            e.getValue().setAktif(e.getKey().equals(aktif));
        }
        isi.revalidate();
        isi.repaint();
    }

    public void bukaDetail(Long id) {
        if (!halaman.equals("detail") && !halaman.equals("form")) {
            sebelumDetail = halaman;
        }
        detail.muat(id);
        buka("detail");
    }

    public void bukaForm(Long id) {
        String asal = halaman;
        form.muat(id);
        halaman = "form";
        if (!asal.equals("detail") && !asal.equals("form")) {
            sebelumDetail = asal;
        }
        susunan.show(isi, "form");
        for (Map.Entry<String, NavButton> e : menu.entrySet()) {
            e.getValue().setAktif(e.getKey().equals("form"));
        }
        form.fokusAwal();
    }

    public void pesan(String teks, String judul, int jenis) {
        JOptionPane.showMessageDialog(this, teks, judul, jenis);
    }

    public void kesalahan(String teks) {
        pesan(teks, "Perlu diperbaiki", JOptionPane.WARNING_MESSAGE);
    }

    public Color latar() {
        return Theme.saatIni.bg;
    }

    private void tampilkanSambutan() {
        new OnboardingDialog(this).setVisible(true);
    }
}
