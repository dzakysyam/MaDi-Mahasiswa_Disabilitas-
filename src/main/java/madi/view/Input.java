package madi.view;

import java.awt.AWTKeyStroke;
import java.awt.BasicStroke;
import java.awt.BorderLayout;
import java.awt.Component;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.KeyboardFocusManager;
import java.awt.RenderingHints;
import java.awt.event.FocusAdapter;
import java.awt.event.FocusEvent;
import java.awt.event.InputEvent;
import java.awt.event.KeyEvent;
import java.util.HashSet;
import java.util.Set;
import javax.swing.BorderFactory;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;
import javax.swing.JTextField;
import javax.swing.KeyStroke;
import javax.swing.ScrollPaneConstants;
import javax.swing.text.JTextComponent;

/** Kolom isian dengan bingkai bulat; bingkai menebal dan berwarna utama saat difokus. Tab keluar dari area teks. */
public class Input extends JPanel {

    private final JTextComponent komp;
    private boolean fokus;

    private Input(JTextComponent k, String nama, boolean area) {
        super(new BorderLayout());
        Theme th = Ui.t();
        komp = k;
        setOpaque(false);
        k.setOpaque(false);
        k.setBorder(null);
        k.setFont(th.font(1f, false));
        k.setForeground(th.text);
        k.setCaretColor(th.text);
        k.setSelectionColor(th.primary);
        k.setSelectedTextColor(th.onPrimary);
        Ui.nama(k, nama);
        int pad = th.dp(14);
        setBorder(BorderFactory.createEmptyBorder(pad, pad + 2, pad, pad + 2));
        if (area) {
            JTextArea a = (JTextArea) k;
            a.setLineWrap(true);
            a.setWrapStyleWord(true);
            Set<AWTKeyStroke> maju = new HashSet<>();
            maju.add(KeyStroke.getKeyStroke(KeyEvent.VK_TAB, 0));
            Set<AWTKeyStroke> mundur = new HashSet<>();
            mundur.add(KeyStroke.getKeyStroke(KeyEvent.VK_TAB, InputEvent.SHIFT_DOWN_MASK));
            a.setFocusTraversalKeys(KeyboardFocusManager.FORWARD_TRAVERSAL_KEYS, maju);
            a.setFocusTraversalKeys(KeyboardFocusManager.BACKWARD_TRAVERSAL_KEYS, mundur);
            JScrollPane sp = new JScrollPane(a, ScrollPaneConstants.VERTICAL_SCROLLBAR_AS_NEEDED,
                    ScrollPaneConstants.HORIZONTAL_SCROLLBAR_NEVER);
            sp.setBorder(null);
            sp.setOpaque(false);
            sp.getViewport().setOpaque(false);
            sp.setWheelScrollingEnabled(false);
            add(sp);
        } else {
            add(k);
        }
        k.addFocusListener(new FocusAdapter() {
            @Override
            public void focusGained(FocusEvent e) {
                fokus = true;
                repaint();
            }

            @Override
            public void focusLost(FocusEvent e) {
                fokus = false;
                repaint();
            }
        });
    }

    public static Input baris(String nama) {
        return new Input(new JTextField(), nama, false);
    }

    public static Input area(String nama, int baris) {
        JTextArea a = new JTextArea();
        a.setRows(baris);
        return new Input(a, nama, true);
    }

    public JTextComponent komp() {
        return komp;
    }

    public String getTeks() {
        return komp.getText();
    }

    public void setTeks(String s) {
        komp.setText(s == null ? "" : s);
        komp.setCaretPosition(0);
    }

    @Override
    public void requestFocus() {
        komp.requestFocusInWindow();
    }

    @Override
    public boolean requestFocusInWindow() {
        return komp.requestFocusInWindow();
    }

    @Override
    protected void paintComponent(Graphics g0) {
        Graphics2D g = (Graphics2D) g0.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        Theme th = Ui.t();
        g.setColor(th.card);
        g.fillRoundRect(0, 0, getWidth(), getHeight(), 18, 18);
        int gr = fokus ? 3 : th.garisInput;
        g.setColor(fokus ? th.primary : th.inputBorder);
        g.setStroke(new BasicStroke(gr));
        g.drawRoundRect(gr / 2, gr / 2, getWidth() - gr, getHeight() - gr, 18, 18);
        g.dispose();
        super.paintComponent(g0);
    }

    /** Membuat label bidang yang terhubung ke isian. */
    public static Component dengan(Component c) {
        return c;
    }
}
