package madi.view;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.Ellipse2D;
import java.awt.geom.Line2D;
import java.awt.geom.Path2D;
import java.awt.geom.RoundRectangle2D;

/** Ikon garis sederhana yang digambar dengan Java2D (tanpa file gambar), dirancang pada kotak 24x24. */
public final class Icons {

    private Icons() {
    }

    public static void gambar(Graphics2D g0, String nama, double x, double y, double ukuran, Color warna) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE);
        g.translate(x, y);
        g.scale(ukuran / 24.0, ukuran / 24.0);
        g.setColor(warna);
        g.setStroke(new BasicStroke(2f, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        switch (nama) {
            case "beranda": {
                Path2D p = new Path2D.Double();
                p.moveTo(3, 11);
                p.lineTo(12, 3);
                p.lineTo(21, 11);
                g.draw(p);
                Path2D b = new Path2D.Double();
                b.moveTo(5.5, 9.5);
                b.lineTo(5.5, 20);
                b.lineTo(18.5, 20);
                b.lineTo(18.5, 9.5);
                g.draw(b);
                g.draw(new Line2D.Double(10, 20, 10, 14));
                g.draw(new Line2D.Double(14, 20, 14, 14));
                g.draw(new Line2D.Double(10, 14, 14, 14));
                break;
            }
            case "tambah":
                g.draw(new Line2D.Double(12, 5, 12, 19));
                g.draw(new Line2D.Double(5, 12, 19, 12));
                break;
            case "riwayat": {
                g.draw(new Ellipse2D.Double(3, 3, 18, 18));
                Path2D p = new Path2D.Double();
                p.moveTo(12, 7);
                p.lineTo(12, 12);
                p.lineTo(16, 14);
                g.draw(p);
                break;
            }
            case "atur":
                g.draw(new Line2D.Double(4, 7, 20, 7));
                g.draw(new Line2D.Double(4, 12, 20, 12));
                g.draw(new Line2D.Double(4, 17, 20, 17));
                g.fill(new Ellipse2D.Double(6.5, 4.5, 5, 5));
                g.fill(new Ellipse2D.Double(13, 9.5, 5, 5));
                g.fill(new Ellipse2D.Double(7.5, 14.5, 5, 5));
                break;
            case "mata": {
                Path2D p = new Path2D.Double();
                p.moveTo(2, 12);
                p.quadTo(12, 3, 22, 12);
                p.quadTo(12, 21, 2, 12);
                g.draw(p);
                g.fill(new Ellipse2D.Double(9, 9, 6, 6));
                break;
            }
            case "telinga": {
                Path2D p = new Path2D.Double();
                p.moveTo(7, 10);
                p.curveTo(7, 5, 17, 5, 17, 10);
                p.curveTo(17, 14, 13, 14, 13, 17);
                p.curveTo(13, 20, 8.5, 20, 8.5, 17);
                g.draw(p);
                Path2D q = new Path2D.Double();
                q.moveTo(10.5, 10);
                q.curveTo(10.5, 8, 13.5, 8, 13.5, 10);
                g.draw(q);
                break;
            }
            case "buku":
                g.draw(new RoundRectangle2D.Double(4, 5, 16, 14, 3, 3));
                g.draw(new Line2D.Double(12, 5, 12, 19));
                g.draw(new Line2D.Double(7, 9, 9.5, 9));
                g.draw(new Line2D.Double(7, 12, 9.5, 12));
                g.draw(new Line2D.Double(14.5, 9, 17, 9));
                break;
            case "bohlam":
                g.draw(new Ellipse2D.Double(6, 3, 12, 12));
                g.draw(new Line2D.Double(9.5, 18, 14.5, 18));
                g.draw(new Line2D.Double(10.5, 21, 13.5, 21));
                g.draw(new Line2D.Double(10, 15, 10, 18));
                g.draw(new Line2D.Double(14, 15, 14, 18));
                break;
            case "cari":
                g.draw(new Ellipse2D.Double(4, 4, 11, 11));
                g.draw(new Line2D.Double(13, 13, 20, 20));
                break;
            case "cek": {
                Path2D p = new Path2D.Double();
                p.moveTo(5, 12.5);
                p.lineTo(10, 17.5);
                p.lineTo(19, 7);
                g.setStroke(new BasicStroke(2.6f, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
                g.draw(p);
                break;
            }
            case "kembali": {
                g.draw(new Line2D.Double(19, 12, 5, 12));
                Path2D p = new Path2D.Double();
                p.moveTo(11, 6);
                p.lineTo(5, 12);
                p.lineTo(11, 18);
                g.draw(p);
                break;
            }
            case "info":
                g.draw(new Ellipse2D.Double(3, 3, 18, 18));
                g.draw(new Line2D.Double(12, 11, 12, 17));
                g.fill(new Ellipse2D.Double(11, 6.5, 2, 2));
                break;
            case "kalender":
                g.draw(new RoundRectangle2D.Double(4, 5, 16, 15, 3, 3));
                g.draw(new Line2D.Double(4, 10, 20, 10));
                g.draw(new Line2D.Double(8, 3, 8, 7));
                g.draw(new Line2D.Double(16, 3, 16, 7));
                break;
            case "hapus": {
                g.draw(new Line2D.Double(4, 7, 20, 7));
                Path2D p = new Path2D.Double();
                p.moveTo(9, 7);
                p.lineTo(9, 4);
                p.lineTo(15, 4);
                p.lineTo(15, 7);
                g.draw(p);
                Path2D b = new Path2D.Double();
                b.moveTo(6.5, 7);
                b.lineTo(7.5, 20);
                b.lineTo(16.5, 20);
                b.lineTo(17.5, 7);
                g.draw(b);
                g.draw(new Line2D.Double(10, 11, 10, 16));
                g.draw(new Line2D.Double(14, 11, 14, 16));
                break;
            }
            case "ubah": {
                Path2D p = new Path2D.Double();
                p.moveTo(4, 20);
                p.lineTo(5, 15);
                p.lineTo(16, 4);
                p.lineTo(20, 8);
                p.lineTo(9, 19);
                p.closePath();
                g.draw(p);
                g.draw(new Line2D.Double(14, 6, 18, 10));
                break;
            }
            case "sumber": {
                g.draw(new RoundRectangle2D.Double(5, 3, 14, 18, 3, 3));
                g.draw(new Line2D.Double(9, 8, 15, 8));
                g.draw(new Line2D.Double(9, 12, 15, 12));
                g.draw(new Line2D.Double(9, 16, 12.5, 16));
                break;
            }
            default:
                break;
        }
        g.dispose();
    }
}
