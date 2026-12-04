package madi.view;

import java.awt.BasicStroke;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import javax.swing.JComponent;

/** Contoh kecil tampilan sesuai pilihan ukuran teks, kontras, dan mode, sebelum disimpan. */
public class PratinjauTema extends JComponent {

    private Theme tema = Ui.t();

    public PratinjauTema() {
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
                    return "Pratinjau tampilan sesuai pilihan";
                }
            };
        }
        return accessibleContext;
    }

    public void setTema(Theme t) {
        tema = t;
        revalidate();
        repaint();
    }

    @Override
    public Dimension getPreferredSize() {
        Theme th = tema;
        Font f1 = th.font(1.12f, true);
        Font f2 = th.font(0.95f, false);
        int h = th.dp(14) * 2 + th.dp(20) * 2 + getFontMetrics(f1).getHeight() + getFontMetrics(f2).getHeight()
                + th.dp(6) + th.dp(12) + th.dp(44);
        return new Dimension(th.dp(320), h);
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        Theme th = tema;
        int w = getWidth();
        int h = getHeight();
        g.setColor(th.bg);
        g.fillRoundRect(0, 0, w, h, 28, 28);
        g.setColor(th.border);
        g.setStroke(new BasicStroke(1f));
        g.drawRoundRect(0, 0, w - 1, h - 1, 28, 28);
        int m = th.dp(14);
        g.setColor(th.card);
        g.fillRoundRect(m, m, w - m * 2, h - m * 2, 22, 22);
        int gr = Math.max(1, th.garisKartu);
        g.setColor(th.border);
        g.setStroke(new BasicStroke(gr));
        g.drawRoundRect(m, m, w - m * 2, h - m * 2, 22, 22);
        int x = m + th.dp(20);
        int y = m + th.dp(20);
        Font f1 = th.font(1.12f, true);
        g.setFont(f1);
        g.setColor(th.text);
        FontMetrics fm1 = g.getFontMetrics();
        g.drawString("Contoh pengumuman", x, y + fm1.getAscent());
        y += fm1.getHeight() + th.dp(6);
        g.setFont(th.font(0.95f, false));
        g.setColor(th.muted);
        FontMetrics fm2 = g.getFontMetrics();
        g.drawString("Batas pembayaran: besok", x, y + fm2.getAscent());
        y += fm2.getHeight() + th.dp(12);
        Font fb = th.font(0.9f, true);
        g.setFont(fb);
        FontMetrics fb2 = g.getFontMetrics();
        int bw = fb2.stringWidth("Cek Sumber") + th.dp(40);
        int bh = th.dp(44);
        g.setColor(th.primary);
        g.fillRoundRect(x, y, bw, bh, bh, bh);
        g.setColor(th.onPrimary);
        g.drawString("Cek Sumber", x + th.dp(20), y + (bh - fb2.getHeight()) / 2 + fb2.getAscent());
        g.dispose();
    }
}
