package madi.view;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.util.List;

/** Kartu pilihan besar (ikon + judul + penjelasan) yang bisa dinyalakan/dimatikan. */
public class CardChoice extends BaseButton {

    private final String ikon;
    private final String judul;
    private final String keterangan;
    private boolean dipilih;

    public CardChoice(String ikon, String judul, String keterangan) {
        super(judul);
        this.ikon = ikon;
        this.judul = judul;
        this.keterangan = keterangan;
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

    public void balik() {
        setDipilih(!dipilih);
    }

    private void perbaruiNama() {
        setNama(judul + ". " + keterangan + (dipilih ? ". Dipilih" : ". Tidak dipilih"));
    }

    @Override
    public Dimension getPreferredSize() {
        return new Dimension(Ui.t().dp(260), Ui.t().dp(104));
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        Theme th = Ui.t();
        int w = getWidth();
        int h = getHeight();
        Color isi = dipilih ? th.tint : (hover ? th.bg : th.card);
        g.setColor(isi);
        g.fillRoundRect(0, 0, w, h, 24, 24);
        int gr = dipilih ? 3 : th.garisInput;
        g.setColor(dipilih ? th.primary : th.inputBorder);
        g.setStroke(new BasicStroke(gr));
        g.drawRoundRect(gr / 2, gr / 2, w - gr, h - gr, 24, 24);
        int pad = th.dp(16);
        int d = th.dp(44);
        g.setColor(dipilih ? th.primary : th.tint);
        g.fillOval(pad, pad, d, d);
        Icons.gambar(g, ikon, pad + d * 0.25, pad + d * 0.25, d * 0.5, dipilih ? th.onPrimary : th.tintText);
        int tx = pad + d + th.dp(12);
        int lebar = w - tx - pad - th.dp(26);
        g.setFont(getFont());
        FontMetrics fm = g.getFontMetrics();
        g.setColor(th.text);
        g.drawString(Ui.potong(judul, fm, lebar), tx, pad + fm.getAscent());
        g.setFont(th.font(0.85f, false));
        FontMetrics fk = g.getFontMetrics();
        g.setColor(th.muted);
        List<String> baris = Ui.bungkus(keterangan, fk, w - tx - pad);
        int y = pad + fm.getHeight() + th.dp(2);
        for (int i = 0; i < baris.size() && i < 3; i++) {
            String s = baris.get(i);
            if (i == 2 && baris.size() > 3) {
                s = Ui.potong(s + "…", fk, w - tx - pad);
            }
            g.drawString(s, tx, y + fk.getAscent());
            y += fk.getHeight();
        }
        if (dipilih) {
            int c = th.dp(24);
            g.setColor(th.primary);
            g.fillOval(w - pad - c, pad - th.dp(4), c, c);
            Icons.gambar(g, "cek", w - pad - c + c * 0.2, pad - th.dp(4) + c * 0.2, c * 0.6, th.onPrimary);
        }
        g.dispose();
        if (isFocusOwner()) {
            Ui.gambarFokus((Graphics2D) g0, w, h, 24);
        }
    }
}
