package madi.view;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import javax.swing.JPanel;

/** Panel dengan latar berwarna dan sudut membulat (kartu). */
public class RoundedPanel extends JPanel {

    private Color isi;
    private Color garis;
    private final int lebarGaris;
    private final int lengkung;

    public RoundedPanel(Color isi, Color garis, int lebarGaris, int lengkung) {
        this.isi = isi;
        this.garis = garis;
        this.lebarGaris = lebarGaris;
        this.lengkung = lengkung;
        setOpaque(false);
    }

    public void setIsi(Color baru) {
        isi = baru;
        repaint();
    }

    public void setGaris(Color baru) {
        garis = baru;
        repaint();
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setColor(isi);
        g.fillRoundRect(0, 0, getWidth(), getHeight(), lengkung, lengkung);
        if (lebarGaris > 0 && garis != null) {
            g.setColor(garis);
            g.setStroke(new BasicStroke(lebarGaris));
            g.drawRoundRect(lebarGaris / 2, lebarGaris / 2, getWidth() - lebarGaris, getHeight() - lebarGaris,
                    lengkung, lengkung);
        }
        g.dispose();
        super.paintComponent(g0);
    }
}
