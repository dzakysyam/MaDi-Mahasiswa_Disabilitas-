package madi.view;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;

/** Pilihan berbentuk pil: dipilih = terisi warna utama + tanda centang (tidak hanya mengandalkan warna). */
public class ChoiceButton extends BaseButton {

    private final String teks;
    private boolean dipilih;

    public ChoiceButton(String teks) {
        super(teks);
        this.teks = teks;
        setFont(Ui.t().font(1f, true));
        perbaruiNama();
    }

    public boolean isDipilih() {
        return dipilih;
    }

    public void setDipilih(boolean d) {
        dipilih = d;
        perbaruiNama();
        repaint();
    }

    private void perbaruiNama() {
        setNama(teks + (dipilih ? ", dipilih" : ", tidak dipilih"));
    }

    @Override
    public Dimension getPreferredSize() {
        FontMetrics fm = getFontMetrics(getFont());
        return new Dimension(fm.stringWidth(teks) + Ui.t().dp(64), Math.max(Ui.t().dp(48), fm.getHeight() + Ui.t().dp(24)));
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        Theme th = Ui.t();
        int w = getWidth();
        int h = getHeight();
        Color isi = dipilih ? th.primary : th.card;
        Color huruf = dipilih ? th.onPrimary : th.text;
        if (hover && !dipilih) {
            isi = th.tint;
        }
        g.setColor(isi);
        g.fillRoundRect(0, 0, w, h, h, h);
        g.setColor(dipilih ? th.primary : th.inputBorder);
        g.setStroke(new BasicStroke(th.garisInput));
        g.drawRoundRect(th.garisInput / 2, th.garisInput / 2, w - th.garisInput, h - th.garisInput, h, h);
        FontMetrics fm = g.getFontMetrics(getFont());
        int ik = dipilih ? th.dp(18) : 0;
        int jarak = dipilih ? th.dp(6) : 0;
        int x = (w - (ik + jarak + fm.stringWidth(teks))) / 2;
        if (dipilih) {
            Icons.gambar(g, "cek", x, (h - ik) / 2.0, ik, huruf);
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
