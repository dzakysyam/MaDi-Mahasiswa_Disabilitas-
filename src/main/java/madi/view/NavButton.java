package madi.view;

import java.awt.Dimension;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;

/** Tombol menu samping: ikon + teks; halaman aktif ditandai warna dan penanda di kiri. */
public class NavButton extends BaseButton {

    private final String teks;
    private final String ikon;
    private boolean aktif;

    public NavButton(String teks, String ikon, String pintasan) {
        super(teks + ", pintasan " + pintasan);
        this.teks = teks;
        this.ikon = ikon;
        setFont(Ui.t().font(1f, true));
    }

    public void setAktif(boolean a) {
        aktif = a;
        repaint();
    }

    @Override
    public Dimension getPreferredSize() {
        return new Dimension(Ui.t().dp(200), Math.max(Ui.t().dp(52), getFontMetrics(getFont()).getHeight() + Ui.t().dp(24)));
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        Theme th = Ui.t();
        int w = getWidth();
        int h = getHeight();
        if (aktif) {
            g.setColor(th.tint);
            g.fillRoundRect(0, 0, w, h, 18, 18);
            g.setColor(th.primary);
            g.fillRoundRect(0, h / 4, th.dp(5), h / 2, 5, 5);
        } else if (hover) {
            g.setColor(th.bg);
            g.fillRoundRect(0, 0, w, h, 18, 18);
        }
        int ik = th.dp(24);
        java.awt.Color c = aktif ? th.primary : th.muted;
        Icons.gambar(g, ikon, th.dp(18), (h - ik) / 2.0, ik, c);
        g.setFont(getFont());
        g.setColor(aktif ? th.tintText : th.text);
        FontMetrics fm = g.getFontMetrics();
        g.drawString(teks, th.dp(18) + ik + th.dp(12), (h - fm.getHeight()) / 2 + fm.getAscent());
        g.dispose();
        if (isFocusOwner()) {
            Ui.gambarFokus((Graphics2D) g0, w, h, 18);
        }
    }
}
