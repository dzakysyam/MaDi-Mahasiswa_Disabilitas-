package madi.view;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import madi.model.Pengingat;
import madi.model.Pengumuman;

/** Kartu pengumuman pada daftar; seluruh kartu bisa diklik atau dibuka dengan Enter. */
public class KartuButton extends BaseButton {

    private final Pengumuman p;

    public KartuButton(Pengumuman p) {
        super(deskripsi(p));
        this.p = p;
    }

    public Pengumuman getPengumuman() {
        return p;
    }

    private static String deskripsi(Pengumuman p) {
        StringBuilder sb = new StringBuilder(p.getJudul());
        sb.append(", kategori ").append(p.getKategori().getNama());
        Pengingat t = p.tenggatTerdekat();
        if (t != null) {
            sb.append(", tenggat ").append(Ui.tanggal(t.getTanggalTenggat())).append(", ")
                    .append(Ui.sisa(t.hariTersisa()));
        }
        int k = p.jumlahTidakDisebutkan();
        if (k > 0) {
            sb.append(", ").append(k).append(" bagian tidak disebutkan");
        }
        return sb.toString();
    }

    @Override
    public Dimension getPreferredSize() {
        Theme th = Ui.t();
        Font fc = th.font(0.82f, true);
        Font ft = th.font(1.12f, true);
        Font fm = th.font(0.88f, false);
        int h = th.dp(18) * 2 + getFontMetrics(fc).getHeight() + th.dp(8) + th.dp(10)
                + getFontMetrics(ft).getHeight() + th.dp(6) + getFontMetrics(fm).getHeight();
        return new Dimension(th.dp(320), h);
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        Theme th = Ui.t();
        int w = getWidth();
        int h = getHeight();
        g.setColor(hover ? th.tint : th.card);
        g.fillRoundRect(0, 0, w, h, 24, 24);
        int gr = Math.max(1, th.garisKartu);
        g.setColor(th.border);
        g.setStroke(new BasicStroke(gr));
        g.drawRoundRect(gr / 2, gr / 2, w - gr, h - gr, 24, 24);
        int pad = th.dp(18);
        int y = pad;
        String warna = p.getKategori().getWarna();
        Font fc = th.font(0.82f, true);
        int cw = Ui.gambarChip(g, p.getKategori().getNama(), pad, y, fc, th.aksenBg(warna), th.aksen(warna));
        FontMetrics fmc = g.getFontMetrics(fc);
        int chipH = fmc.getHeight() + th.dp(8);
        g.setFont(th.font(0.82f, false));
        g.setColor(th.muted);
        FontMetrics fa = g.getFontMetrics();
        String asal = "Dari " + p.getAsal().getLabel();
        g.drawString(asal, w - pad - fa.stringWidth(asal), y + (chipH - fa.getHeight()) / 2 + fa.getAscent());
        y += chipH + th.dp(10);
        Font ft = th.font(1.12f, true);
        g.setFont(ft);
        g.setColor(th.text);
        FontMetrics fmt = g.getFontMetrics();
        g.drawString(Ui.potong(p.getJudul(), fmt, w - pad * 2), pad, y + fmt.getAscent());
        y += fmt.getHeight() + th.dp(6);
        Font fm = th.font(0.88f, false);
        g.setFont(fm);
        FontMetrics fmm = g.getFontMetrics();
        Pengingat t = p.tenggatTerdekat();
        int x = pad;
        int ik = fmm.getHeight();
        String meta;
        Color warnaMeta = th.muted;
        if (t != null) {
            long hari = t.hariTersisa();
            meta = "Tenggat " + Ui.tanggal(t.getTanggalTenggat()) + " · " + Ui.sisa(hari);
            if (hari <= 3) {
                warnaMeta = th.warnText;
            }
            Icons.gambar(g, "kalender", x, y, ik, warnaMeta);
            x += ik + th.dp(6);
        } else {
            meta = "Dibuat " + Ui.tanggal(p.getDibuatPada().toLocalDate());
        }
        g.setColor(warnaMeta);
        g.drawString(meta, x, y + fmm.getAscent());
        int k = p.jumlahTidakDisebutkan();
        if (k > 0) {
            String s = k + " bagian tidak disebutkan";
            g.setColor(th.warnText);
            g.drawString(s, w - pad - fmm.stringWidth(s), y + fmm.getAscent());
        }
        g.dispose();
        if (isFocusOwner()) {
            Ui.gambarFokus((Graphics2D) g0, w, h, 24);
        }
    }
}
