package madi.view;

import java.awt.Component;
import java.awt.Container;
import java.awt.Dimension;
import java.awt.LayoutManager;
import java.awt.Rectangle;
import javax.swing.JPanel;
import javax.swing.Scrollable;
import javax.swing.SwingConstants;

/** Memusatkan satu kolom isi dengan lebar maksimum agar teks tetap nyaman dibaca di layar lebar. */
public class Lebar extends JPanel implements Scrollable {

    public Lebar(Component isi, int maks, int pad) {
        super(null);
        setOpaque(false);
        setLayout(new LayoutManager() {
            @Override
            public void addLayoutComponent(String name, Component comp) {
            }

            @Override
            public void removeLayoutComponent(Component comp) {
            }

            @Override
            public Dimension preferredLayoutSize(Container parent) {
                return new Dimension(maks + pad * 2, isi.getPreferredSize().height + pad * 2);
            }

            @Override
            public Dimension minimumLayoutSize(Container parent) {
                return new Dimension(200, isi.getMinimumSize().height + pad * 2);
            }

            @Override
            public void layoutContainer(Container parent) {
                int w = Math.max(200, Math.min(parent.getWidth() - pad * 2, maks));
                int x = (parent.getWidth() - w) / 2;
                isi.setBounds(x, pad, w, isi.getPreferredSize().height);
            }
        });
        add(isi);
    }

    @Override
    public Dimension getPreferredScrollableViewportSize() {
        return getPreferredSize();
    }

    @Override
    public int getScrollableUnitIncrement(Rectangle r, int orientation, int direction) {
        return 28;
    }

    @Override
    public int getScrollableBlockIncrement(Rectangle r, int orientation, int direction) {
        return orientation == SwingConstants.VERTICAL ? Math.max(40, (int) (r.height * 0.9)) : 80;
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
