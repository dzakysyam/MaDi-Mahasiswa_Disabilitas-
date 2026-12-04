package madi.view;

import java.awt.Cursor;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.awt.event.FocusAdapter;
import java.awt.event.FocusEvent;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.util.ArrayList;
import java.util.List;
import javax.accessibility.AccessibleContext;
import javax.accessibility.AccessibleRole;
import javax.swing.AbstractAction;
import javax.swing.JComponent;
import javax.swing.KeyStroke;

/**
 * Dasar semua tombol buatan sendiri: bisa difokus dengan Tab, dijalankan dengan Enter/Spasi,
 * punya cincin fokus yang jelas, dan nama aksesibel untuk pembaca layar.
 */
public abstract class BaseButton extends JComponent {

    protected boolean hover;
    protected boolean ditekan;
    private final List<ActionListener> aksi = new ArrayList<>();
    private String nama;

    protected BaseButton(String nama) {
        this.nama = nama;
        setFocusable(true);
        setOpaque(false);
        setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        addMouseListener(new MouseAdapter() {
            @Override
            public void mouseEntered(MouseEvent e) {
                hover = true;
                repaint();
            }

            @Override
            public void mouseExited(MouseEvent e) {
                hover = false;
                repaint();
            }

            @Override
            public void mousePressed(MouseEvent e) {
                ditekan = true;
                repaint();
            }

            @Override
            public void mouseReleased(MouseEvent e) {
                boolean tadi = ditekan;
                ditekan = false;
                repaint();
                if (tadi && contains(e.getPoint())) {
                    picu();
                }
            }
        });
        addFocusListener(new FocusAdapter() {
            @Override
            public void focusGained(FocusEvent e) {
                repaint();
            }

            @Override
            public void focusLost(FocusEvent e) {
                repaint();
            }
        });
        AbstractAction jalan = new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                picu();
            }
        };
        getInputMap(WHEN_FOCUSED).put(KeyStroke.getKeyStroke("SPACE"), "picu");
        getInputMap(WHEN_FOCUSED).put(KeyStroke.getKeyStroke("ENTER"), "picu");
        getActionMap().put("picu", jalan);
    }

    public void tambahAksi(ActionListener l) {
        aksi.add(l);
    }

    protected void picu() {
        if (!isEnabled()) {
            return;
        }
        ActionEvent e = new ActionEvent(this, ActionEvent.ACTION_PERFORMED, nama);
        for (ActionListener l : new ArrayList<>(aksi)) {
            l.actionPerformed(e);
        }
    }

    public String getNama() {
        return nama;
    }

    /** Mengganti nama aksesibel (mis. menambahkan status "dipilih"). */
    public void setNama(String baru) {
        nama = baru;
        getAccessibleContext().setAccessibleName(baru);
    }

    @Override
    public AccessibleContext getAccessibleContext() {
        if (accessibleContext == null) {
            accessibleContext = new AccessibleJComponent() {
                @Override
                public AccessibleRole getAccessibleRole() {
                    return AccessibleRole.PUSH_BUTTON;
                }
            };
            accessibleContext.setAccessibleName(nama);
        }
        return accessibleContext;
    }
}
