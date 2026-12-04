package madi.view;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.GradientPaint;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.Line2D;
import java.awt.image.BufferedImage;
import java.util.ArrayList;
import java.util.List;
import javax.swing.JComponent;

/**
 * Logo MaDi: huruf "M" bergaya pita putih membulat seperti logo AKSARA, dengan aksen pil oranye.
 * Digambar dengan Java2D sehingga tetap tajam di ukuran berapa pun.
 */
public class Logo extends JComponent {

    private static final Color BIRU = new Color(0x407AFF);
    private static final Color PUTIH = new Color(0xFCFCFD);
    private static final Color LAVENDER = new Color(0xB9BEFF);
    private static final Color BAYANG = new Color(0x3346D9);
    private static final Color ORANYE_A = new Color(0xFFB020);
    private static final Color ORANYE_B = new Color(0xFF6A00);

    private final int ukuran;
    private final boolean latar;

    public Logo(int ukuran, boolean latar) {
        this.ukuran = ukuran;
        this.latar = latar;
        setOpaque(false);
    }

    @Override
    public Dimension getPreferredSize() {
        return new Dimension(ukuran, ukuran);
    }

    @Override
    public Dimension getMinimumSize() {
        return getPreferredSize();
    }

    @Override
    public Dimension getMaximumSize() {
        return getPreferredSize();
    }

    @Override
    protected void paintComponent(Graphics g0) {
        gambar((Graphics2D) g0, 0, 0, ukuran, latar);
    }

    /** Gambar logo ke ukuran s x s; latar = kotak biru membulat (ikon aplikasi). */
    public static void gambar(Graphics2D g0, double x, double y, double s, boolean latar) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE);
        g.translate(x, y);
        g.scale(s / 100.0, s / 100.0);
        if (latar) {
            g.setColor(BIRU);
            g.fillRoundRect(0, 0, 100, 100, 28, 28);
        }
        // titik-titik huruf M (kotak 100 x 100)
        double kiriBawah = 80, atas = 24, tengah = 58;
        double[][] p = {{23, kiriBawah}, {33, atas}, {50, tengah}, {67, atas}, {77, kiriBawah}};
        float tebal = 15f;
        BasicStroke pita = new BasicStroke(tebal, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND);
        List<Line2D> ruas = new ArrayList<>();
        for (int i = 0; i < p.length - 1; i++) {
            ruas.add(new Line2D.Double(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
        }
        // bayangan lipatan di belakang pita
        g.setColor(new Color(BAYANG.getRed(), BAYANG.getGreen(), BAYANG.getBlue(), 110));
        g.setStroke(new BasicStroke(tebal, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        g.translate(1.6, 2.2);
        for (Line2D l : ruas) {
            g.draw(l);
        }
        g.translate(-1.6, -2.2);
        // pita putih dengan gradasi lavender (kaki luar)
        g.setStroke(pita);
        g.setPaint(new GradientPaint(0, (float) atas, PUTIH, 0, (float) kiriBawah + 8, LAVENDER));
        g.draw(ruas.get(0));
        g.draw(ruas.get(3));
        // ruas tengah: sisi kanan putih, sisi kiri aksen oranye (seperti palang oranye AKSARA)
        g.setPaint(new GradientPaint((float) p[2][0], (float) p[2][1], LAVENDER, (float) p[3][0], (float) p[3][1],
                PUTIH));
        g.draw(ruas.get(2));
        g.setPaint(new GradientPaint((float) p[1][0], (float) p[1][1], ORANYE_A, (float) p[2][0], (float) p[2][1],
                ORANYE_B));
        g.draw(ruas.get(1));
        // kilau tipis di puncak
        g.setColor(new Color(255, 255, 255, 150));
        g.setStroke(new BasicStroke(3f, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        g.draw(new Line2D.Double(p[3][0] - 2.5, p[3][1] + 1, p[3][0] - 4.5, p[3][1] + 9));
        g.dispose();
    }

    /** Gambar ikon untuk jendela (taskbar). */
    public static BufferedImage gambarIkon(int s) {
        BufferedImage im = new BufferedImage(s, s, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = im.createGraphics();
        gambar(g, 0, 0, s, true);
        g.dispose();
        return im;
    }
}
