package madi.view;

import java.awt.GridLayout;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import javax.accessibility.AccessibleContext;
import javax.swing.JPanel;

/** Pilihan tunggal berdampingan (seperti segmented control pada desain). */
public class SegmentedChoice<T> extends JPanel {

    private final List<T> nilai;
    private final List<ChoiceButton> tombol = new ArrayList<>();
    private int terpilih = -1;
    private Runnable saatUbah;

    public SegmentedChoice(String namaGrup, List<T> nilai, Function<T, String> label) {
        super(new GridLayout(1, nilai.size(), Ui.t().dp(8), 0));
        this.nilai = nilai;
        setOpaque(false);
        AccessibleContext ac = getAccessibleContext();
        ac.setAccessibleName(namaGrup);
        for (int i = 0; i < nilai.size(); i++) {
            final int idx = i;
            ChoiceButton b = new ChoiceButton(label.apply(nilai.get(i)));
            b.tambahAksi(e -> pilih(idx, true));
            tombol.add(b);
            add(b);
        }
    }

    private void pilih(int idx, boolean beritahu) {
        terpilih = idx;
        for (int i = 0; i < tombol.size(); i++) {
            tombol.get(i).setDipilih(i == idx);
        }
        if (beritahu && saatUbah != null) {
            saatUbah.run();
        }
    }

    public void setPilihan(T v) {
        int idx = nilai.indexOf(v);
        if (idx >= 0) {
            pilih(idx, false);
        }
    }

    public T getPilihan() {
        return terpilih < 0 ? null : nilai.get(terpilih);
    }

    public void saatUbah(Runnable r) {
        saatUbah = r;
    }
}
