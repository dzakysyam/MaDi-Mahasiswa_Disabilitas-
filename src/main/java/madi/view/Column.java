package madi.view;

import java.awt.Component;
import java.awt.Dimension;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.Insets;
import java.awt.Rectangle;
import javax.swing.JPanel;
import javax.swing.Scrollable;
import javax.swing.SwingConstants;

/**
 * Susunan vertikal: tiap komponen mengisi selebar kolom. Saat ditaruh di JScrollPane, lebar kolom
 * selalu mengikuti lebar jendela sehingga teks panjang membungkus otomatis.
 */
public class Column extends JPanel implements Scrollable {

    private final GridBagConstraints gbc = new GridBagConstraints();
    private int baris = 0;

    public Column() {
        super(new GridBagLayout());
        setOpaque(false);
        gbc.gridx = 0;
        gbc.weightx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        gbc.anchor = GridBagConstraints.NORTHWEST;
    }

    public Column tambah(Component c) {
        return tambah(c, 0);
    }

    /** Menambah komponen dengan jarak kosong di atasnya (px). */
    public Column tambah(Component c, int jarakAtas) {
        gbc.gridy = baris++;
        gbc.weighty = 0;
        gbc.insets = new Insets(jarakAtas, 0, 0, 0);
        add(c, gbc);
        return this;
    }

    public Column kosongkan() {
        removeAll();
        baris = 0;
        return this;
    }

    /** Pengisi sisa tinggi supaya isi menempel di atas saat kolom lebih tinggi dari isinya. */
    public Column rapat() {
        GridBagConstraints g = new GridBagConstraints();
        g.gridx = 0;
        g.gridy = baris++;
        g.weighty = 1;
        g.fill = GridBagConstraints.VERTICAL;
        add(new JPanel() {
            {
                setOpaque(false);
            }
        }, g);
        return this;
    }

    @Override
    public Dimension getPreferredScrollableViewportSize() {
        return getPreferredSize();
    }

    @Override
    public int getScrollableUnitIncrement(Rectangle visibleRect, int orientation, int direction) {
        return 28;
    }

    @Override
    public int getScrollableBlockIncrement(Rectangle visibleRect, int orientation, int direction) {
        return orientation == SwingConstants.VERTICAL ? Math.max(40, (int) (visibleRect.height * 0.9)) : 80;
    }

    @Override
    public boolean getScrollableTracksViewportWidth() {
        return true;
    }

    @Override
    public boolean getScrollableTracksViewportHeight() {
        return false;
    }
}
