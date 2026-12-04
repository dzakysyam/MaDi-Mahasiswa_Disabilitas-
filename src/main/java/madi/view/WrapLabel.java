package madi.view;

import java.awt.Color;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.util.ArrayList;
import java.util.List;
import javax.accessibility.AccessibleContext;
import javax.accessibility.AccessibleRole;
import javax.swing.JComponent;

/**
 * Label teks panjang yang otomatis membungkus baris sesuai lebarnya.
 * Nama aksesibelnya adalah isi teks, sehingga pembaca layar membacakannya utuh.
 */
public class WrapLabel extends JComponent {

    private String teks;
    private final float spasi;
    private int tinggiTerakhir = -1;

    public WrapLabel(String teks, Font font, Color warna) {
        this(teks, font, warna, 0.3f);
    }

    public WrapLabel(String teks, Font font, Color warna, float spasi) {
        this.teks = teks == null ? "" : teks;
        this.spasi = spasi;
        setOpaque(false);
        setFont(font);
        setForeground(warna);
    }

    @Override
    public void setBounds(int x, int y, int w, int h) {
        super.setBounds(x, y, w, h);
        int perlu = tinggi(w);
        if (perlu != tinggiTerakhir) {
            tinggiTerakhir = perlu;
            // Ditunda: revalidate di tengah proses tata letak akan terhapus oleh proses itu sendiri.
            javax.swing.SwingUtilities.invokeLater(() -> {
                revalidate();
                repaint();
            });
        }
    }

    public void setTeks(String baru) {
        teks = baru == null ? "" : baru;
        revalidate();
        repaint();
    }

    public String getTeks() {
        return teks;
    }

    private List<String> pecah(int lebar) {
        FontMetrics fm = getFontMetrics(getFont());
        List<String> hasil = new ArrayList<>();
        for (String paragraf : teks.split("\n", -1)) {
            if (paragraf.isEmpty()) {
                hasil.add("");
                continue;
            }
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

    private int tinggiBaris() {
        return Math.round(getFontMetrics(getFont()).getHeight() * (1 + spasi));
    }

    private int tinggi(int lebar) {
        return Math.max(1, pecah(Math.max(lebar, 40)).size()) * tinggiBaris();
    }

    @Override
    public Dimension getPreferredSize() {
        int w = Math.max(getWidth(), 240);
        int h = tinggi(w);
        tinggiTerakhir = h;
        return new Dimension(w, h);
    }

    @Override
    public Dimension getMinimumSize() {
        return new Dimension(40, tinggi(Math.max(getWidth(), 40)));
    }

    @Override
    public Dimension getMaximumSize() {
        return new Dimension(Short.MAX_VALUE, tinggi(Math.max(getWidth(), 40)));
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        g.setFont(getFont());
        g.setColor(getForeground());
        FontMetrics fm = g.getFontMetrics();
        int lh = tinggiBaris();
        int y = 0;
        for (String baris : pecah(getWidth())) {
            g.drawString(baris, 0, y + (lh - fm.getHeight()) / 2 + fm.getAscent());
            y += lh;
        }
        g.dispose();
    }

    @Override
    public AccessibleContext getAccessibleContext() {
        if (accessibleContext == null) {
            accessibleContext = new AccessibleJComponent() {
                @Override
                public AccessibleRole getAccessibleRole() {
                    return AccessibleRole.LABEL;
                }

                @Override
                public String getAccessibleName() {
                    return teks;
                }
            };
        }
        return accessibleContext;
    }
}
