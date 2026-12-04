package madi.view;

import java.awt.Color;
import java.awt.Dimension;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.BasicStroke;

/** Tombol bulat berisi teks (dan ikon opsional). Tinggi minimal 48 px agar mudah ditekan. */
public class PillButton extends BaseButton {

    public enum Gaya { UTAMA, TONAL, GARIS, BAHAYA }

    private final String teks;
    private final String ikon;
    private final Gaya gaya;

    public PillButton(String teks, String ikon, Gaya gaya) {
        super(teks);
        this.teks = teks;
        this.ikon = ikon;
        this.gaya = gaya;
        setFont(Ui.t().font(1f, true));
    }

    @Override
    public Dimension getPreferredSize() {
        FontMetrics fm = getFontMetrics(getFont());
        int ik = ikon == null ? 0 : Ui.t().dp(20) + Ui.t().dp(8);
        int w = fm.stringWidth(teks) + ik + Ui.t().dp(48);
        int h = Math.max(Ui.t().dp(48), fm.getHeight() + Ui.t().dp(24));
        return new Dimension(w, h);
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
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        Theme th = Ui.t();
        Color isi;
        Color huruf;
        Color garis = null;
        switch (gaya) {
            case UTAMA:
                isi = th.primary;
                huruf = th.onPrimary;
                break;
            case BAHAYA:
                isi = th.gelap ? new Color(0xF97066) : new Color(th.tinggi ? 0x7A0A0A : 0xD92D20);
                huruf = th.gelap ? Color.BLACK : Color.WHITE;
                break;
            case GARIS:
                isi = th.card;
                huruf = th.primary;
                garis = th.primary;
                break;
            default:
                isi = th.tint;
                huruf = th.tintText;
                garis = th.tinggi ? th.tintText : null;
                break;
        }
        if (!isEnabled()) {
            isi = Theme.campur(isi, th.bg, 0.6);
            huruf = Theme.campur(huruf, th.bg, 0.5);
        } else if (ditekan) {
            isi = Theme.campur(isi, Color.BLACK, 0.18);
        } else if (hover) {
            isi = Theme.campur(isi, th.gelap ? Color.WHITE : Color.BLACK, 0.08);
        }
        int w = getWidth();
        int h = getHeight();
        g.setColor(isi);
        g.fillRoundRect(0, 0, w, h, h, h);
        if (garis != null) {
            g.setColor(garis);
            g.setStroke(new BasicStroke(th.garisInput));
            g.drawRoundRect(th.garisInput / 2, th.garisInput / 2, w - th.garisInput, h - th.garisInput, h, h);
        }
        FontMetrics fm = g.getFontMetrics(getFont());
        int ik = ikon == null ? 0 : th.dp(20);
        int jarak = ikon == null ? 0 : th.dp(8);
        int total = ik + jarak + fm.stringWidth(teks);
        int x = (w - total) / 2;
        if (ikon != null) {
            Icons.gambar(g, ikon, x, (h - ik) / 2.0, ik, huruf);
        }
        g.setFont(getFont());
        g.setColor(huruf);
        g.drawString(teks, x + ik + jarak, (h - fm.getHeight()) / 2 + fm.getAscent());
        g.dispose();
        if (isFocusOwner()) {
            Ui.gambarFokus((Graphics2D) g0, w, h, h);
        }
    }
}
