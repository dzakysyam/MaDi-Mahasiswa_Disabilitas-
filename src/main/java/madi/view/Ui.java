package madi.view;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import javax.swing.BorderFactory;
import javax.swing.JComponent;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.ScrollPaneConstants;

/** Fungsi bantu kecil untuk membangun tampilan. */
public final class Ui {

    private static final Locale ID = new Locale("id", "ID");

    private Ui() {
    }

    public static Theme t() {
        return Theme.saatIni;
    }

    public static String tanggal(LocalDate d) {
        return d.format(DateTimeFormatter.ofPattern("d MMMM yyyy", ID));
    }

    public static String sisa(long hari) {
        if (hari < 0) {
            return "Sudah lewat";
        }
        if (hari == 0) {
            return "Hari ini";
        }
        if (hari == 1) {
            return "Besok";
        }
        return hari + " hari lagi";
    }

    public static void nama(JComponent c, String nama) {
        if (c.getAccessibleContext() != null) {
            c.getAccessibleContext().setAccessibleName(nama);
        }
    }

    public static JLabel label(String s, float rel, boolean tebal, Color warna) {
        JLabel l = new JLabel(s);
        l.setFont(t().font(rel, tebal));
        l.setForeground(warna);
        return l;
    }

    public static WrapLabel para(String s, float rel, boolean tebal, Color warna) {
        return new WrapLabel(s, t().font(rel, tebal), warna);
    }

    public static String potong(String s, FontMetrics fm, int lebar) {
        if (fm.stringWidth(s) <= lebar) {
            return s;
        }
        String titik = "…";
        int n = s.length();
        while (n > 0 && fm.stringWidth(s.substring(0, n).trim() + titik) > lebar) {
            n--;
        }
        return s.substring(0, n).trim() + titik;
    }

    public static List<String> bungkus(String teks, FontMetrics fm, int lebar) {
        List<String> hasil = new ArrayList<>();
        for (String paragraf : teks.split("\n", -1)) {
            StringBuilder baris = new StringBuilder();
            for (String kata : paragraf.split(" ")) {
                String calon = baris.length() == 0 ? kata : baris + " " + kata;
                if (baris.length() > 0 && fm.stringWidth(calon) > lebar) {
                    hasil.add(baris.toString());
                    baris = new StringBuilder(kata);
                } else {
                    baris = new StringBuilder(calon);
                }
            }
            hasil.add(baris.toString());
        }
        return hasil;
    }

    /** Cincin fokus dua lapis (terlihat di atas warna apa pun). */
    public static void gambarFokus(Graphics2D g0, int w, int h, int lengkung) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        Theme th = t();
        g.setColor(th.tinggi ? th.text : th.primary);
        g.setStroke(new BasicStroke(3f));
        g.drawRoundRect(1, 1, w - 3, h - 3, lengkung, lengkung);
        g.setColor(th.card);
        g.setStroke(new BasicStroke(2f));
        g.drawRoundRect(4, 4, w - 9, h - 9, Math.max(2, lengkung - 6), Math.max(2, lengkung - 6));
        g.dispose();
    }

    public static RoundedPanel kartu(Component isi, Color latar, Color garis, int lebarGaris) {
        RoundedPanel p = new RoundedPanel(latar, garis, lebarGaris, 24);
        p.setLayout(new java.awt.BorderLayout());
        int pad = t().dp(20);
        p.setBorder(BorderFactory.createEmptyBorder(pad, pad, pad, pad));
        p.add(isi);
        return p;
    }

    public static RoundedPanel kartuBiasa(Component isi) {
        Theme th = t();
        return kartu(isi, th.card, th.border, Math.max(1, th.garisKartu));
    }

    public static JScrollPane gulir(Component isi) {
        JScrollPane sp = new JScrollPane(isi, ScrollPaneConstants.VERTICAL_SCROLLBAR_AS_NEEDED,
                ScrollPaneConstants.HORIZONTAL_SCROLLBAR_NEVER);
        sp.setBorder(null);
        sp.getViewport().setOpaque(true);
        sp.getViewport().setBackground(t().bg);
        sp.getVerticalScrollBar().setUnitIncrement(28);
        return sp;
    }

    public static JPanel baris(int jarak, Component... isi) {
        JPanel p = new JPanel();
        p.setLayout(new javax.swing.BoxLayout(p, javax.swing.BoxLayout.X_AXIS));
        p.setOpaque(false);
        for (int i = 0; i < isi.length; i++) {
            if (i > 0) {
                p.add(javax.swing.Box.createHorizontalStrut(jarak));
            }
            if (isi[i] instanceof JComponent) {
                ((JComponent) isi[i]).setAlignmentY(0.5f);
            }
            p.add(isi[i]);
        }
        p.add(javax.swing.Box.createHorizontalGlue());
        return p;
    }

    /** Menggambar chip (pil kecil) dan mengembalikan lebarnya. */
    public static int gambarChip(Graphics2D g, String teks, int x, int y, Font f, Color latar, Color isi) {
        FontMetrics fm = g.getFontMetrics(f);
        int padX = t().dp(12);
        int w = fm.stringWidth(teks) + padX * 2;
        int h = fm.getHeight() + t().dp(8);
        g.setColor(latar);
        g.fillRoundRect(x, y, w, h, h, h);
        g.setColor(isi);
        g.setFont(f);
        g.drawString(teks, x + padX, y + (h - fm.getHeight()) / 2 + fm.getAscent());
        return w;
    }

    public static int tinggiChip(Font f, Component c) {
        return c.getFontMetrics(f).getHeight() + t().dp(8);
    }

    /** Chip teks statis. */
    public static class Chip extends JComponent {
        private final String teks;
        private final Color latar;
        private final Color isi;

        public Chip(String teks, Color latar, Color isi) {
            this.teks = teks;
            this.latar = latar;
            this.isi = isi;
            setFont(t().font(0.82f, true));
        }

        @Override
        public javax.accessibility.AccessibleContext getAccessibleContext() {
            if (accessibleContext == null) {
                accessibleContext = new AccessibleJComponent() {
                    @Override
                    public javax.accessibility.AccessibleRole getAccessibleRole() {
                        return javax.accessibility.AccessibleRole.LABEL;
                    }

                    @Override
                    public String getAccessibleName() {
                        return teks;
                    }
                };
            }
            return accessibleContext;
        }

        @Override
        public Dimension getPreferredSize() {
            FontMetrics fm = getFontMetrics(getFont());
            return new Dimension(fm.stringWidth(teks) + t().dp(24), fm.getHeight() + t().dp(8));
        }

        @Override
        public Dimension getMaximumSize() {
            return getPreferredSize();
        }

        @Override
        protected void paintComponent(Graphics g0) {
            Graphics2D g = (Graphics2D) g0.create();
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
            gambarChip(g, teks, 0, 0, getFont(), latar, isi);
            g.dispose();
        }
    }

    /** Ikon di dalam lingkaran berwarna. */
    public static class IkonBulat extends JComponent {
        private final String ikon;
        private final int ukuran;
        private final Color latar;
        private final Color isi;

        public IkonBulat(String ikon, int ukuran, Color latar, Color isi) {
            this.ikon = ikon;
            this.ukuran = ukuran;
            this.latar = latar;
            this.isi = isi;
            setOpaque(false);
        }

        @Override
        public Dimension getPreferredSize() {
            return new Dimension(ukuran, ukuran);
        }

        @Override
        public Dimension getMaximumSize() {
            return getPreferredSize();
        }

        @Override
        protected void paintComponent(Graphics g0) {
            Graphics2D g = (Graphics2D) g0.create();
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setColor(latar);
            g.fillOval(0, 0, ukuran, ukuran);
            double s = ukuran * 0.5;
            Icons.gambar(g, ikon, (ukuran - s) / 2, (ukuran - s) / 2, s, isi);
            g.dispose();
        }
    }
}
