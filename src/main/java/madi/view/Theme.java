package madi.view;

import java.awt.Color;
import java.awt.Font;
import java.awt.GraphicsEnvironment;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import javax.swing.UIManager;
import javax.swing.plaf.FontUIResource;
import madi.model.Pengguna;
import madi.model.Pengguna.Gerak;
import madi.model.Pengguna.Kontras;
import madi.model.Pengguna.Mode;
import madi.model.Pengguna.UkuranTeks;

/**
 * Tema tampilan: warna, ukuran huruf, dan ketebalan garis mengikuti preferensi pengguna
 * (ukuran teks, kontras, mode terang/redup/gelap). Warna dasar diambil dari desain Figma AKSARA.
 */
public final class Theme {

    /** Tema yang sedang dipakai seluruh komponen. Diganti saat preferensi disimpan. */
    public static Theme saatIni = buat(UkuranTeks.SEDANG, Kontras.STANDAR, Mode.TERANG, Gerak.STANDAR);

    private static final String FAMILY = pilihFamily();

    public final UkuranTeks ukuran;
    public final Kontras kontras;
    public final Mode mode;
    public final Gerak gerak;
    public final boolean gelap;
    public final boolean tinggi;

    public final Color bg;
    public final Color card;
    public final Color text;
    public final Color muted;
    public final Color primary;
    public final Color onPrimary;
    public final Color tint;
    public final Color tintText;
    public final Color border;
    public final Color inputBorder;
    public final Color warnBg;
    public final Color warnText;
    public final Color okBg;
    public final Color okText;
    public final int garisKartu;
    public final int garisInput;
    public final double skala;

    private Theme(UkuranTeks u, Kontras k, Mode m, Gerak g) {
        ukuran = u;
        kontras = k;
        mode = m;
        gerak = g;
        gelap = m == Mode.GELAP;
        boolean redup = m == Mode.REDUP;
        tinggi = k == Kontras.TINGGI;
        boolean sedang = k == Kontras.SEDANG;
        skala = u.getPx() / 16.0;

        bg = gelap ? c(0x0C111D) : redup ? c(0xE4E7EC) : c(0xF5F7FB);
        card = gelap ? c(0x161B26) : redup ? c(0xF2F4F7) : c(0xFFFFFF);
        text = gelap ? c(tinggi || sedang ? 0xFFFFFF : 0xF5F5F6) : c(tinggi ? 0x000000 : sedang ? 0x050A14 : 0x101828);
        muted = gelap ? c(tinggi ? 0xFFFFFF : sedang ? 0xE4E7EC : 0xCECFD2)
                : c(tinggi ? 0x000000 : sedang ? 0x2B3445 : 0x475467);
        primary = gelap ? c(tinggi ? 0xFFD60A : 0x528BFF) : c(tinggi ? 0x0A1F8F : sedang ? 0x1740D6 : 0x1B4EF5);
        onPrimary = gelap ? c(tinggi ? 0x000000 : 0x0C111D) : c(0xFFFFFF);
        tint = gelap ? c(0x1F2A44) : tinggi ? c(0xFFFFFF) : redup ? c(0xDCE6F8) : c(0xEEF5FF);
        tintText = gelap ? c(tinggi ? 0xFFD60A : 0xB2CCFF) : c(tinggi ? 0x0A1F8F : 0x1730B6);
        border = gelap ? c(tinggi ? 0xFFFFFF : 0x475467) : c(tinggi ? 0x000000 : sedang ? 0x667085 : 0xD0D5DD);
        inputBorder = gelap ? c(tinggi ? 0xFFFFFF : 0x667085) : c(tinggi ? 0x000000 : sedang ? 0x475467 : 0x98A2B3);
        warnBg = gelap ? c(0x4E3A0A) : c(0xFEF0C7);
        warnText = gelap ? c(0xFEDF89) : c(tinggi ? 0x5C1F00 : 0x93370D);
        okBg = gelap ? c(0x12331E) : c(0xF1FCF2);
        okText = gelap ? c(0x75E0A7) : c(tinggi ? 0x03472E : 0x067647);
        garisKartu = tinggi ? 2 : sedang ? 1 : 0;
        garisInput = tinggi || sedang ? 2 : 1;
    }

    public static Theme buat(UkuranTeks u, Kontras k, Mode m, Gerak g) {
        return new Theme(u, k, m, g);
    }

    public static Theme dari(Pengguna p) {
        if (p == null) {
            return buat(UkuranTeks.SEDANG, Kontras.STANDAR, Mode.TERANG, Gerak.STANDAR);
        }
        return buat(p.getUkuranTeks(), p.getKontras(), p.getMode(), p.getGerak());
    }

    private static Color c(int rgb) {
        return new Color(rgb);
    }

    /** Campuran dua warna; t = 0 menghasilkan a, t = 1 menghasilkan b. */
    public static Color campur(Color a, Color b, double t) {
        int r = (int) Math.round(a.getRed() + (b.getRed() - a.getRed()) * t);
        int g = (int) Math.round(a.getGreen() + (b.getGreen() - a.getGreen()) * t);
        int bl = (int) Math.round(a.getBlue() + (b.getBlue() - a.getBlue()) * t);
        return new Color(r, g, bl);
    }

    private static Color dasarAksen(String warna) {
        if ("HIJAU".equals(warna)) {
            return c(0x067647);
        }
        if ("ORANYE".equals(warna)) {
            return c(0xB54708);
        }
        if ("MERAH".equals(warna)) {
            return c(0xC11574);
        }
        return c(0x1B4EF5);
    }

    private static Color pastel(String warna) {
        if ("HIJAU".equals(warna)) {
            return c(0xF1FCF2);
        }
        if ("ORANYE".equals(warna)) {
            return c(0xFEF4EB);
        }
        if ("MERAH".equals(warna)) {
            return c(0xFEF2F2);
        }
        return c(0xECF4FF);
    }

    /** Warna teks/ikon aksen untuk satu kategori. */
    public Color aksen(String warna) {
        if (tinggi) {
            return text;
        }
        Color dasar = dasarAksen(warna);
        return gelap ? campur(dasar, Color.WHITE, 0.55) : dasar;
    }

    /** Warna latar pastel untuk satu kategori. */
    public Color aksenBg(String warna) {
        if (tinggi) {
            return card;
        }
        if (gelap) {
            return campur(card, dasarAksen(warna), 0.22);
        }
        return mode == Mode.REDUP ? campur(pastel(warna), Color.BLACK, 0.05) : pastel(warna);
    }

    public Font font(float rel, boolean tebal) {
        return new Font(FAMILY, tebal ? Font.BOLD : Font.PLAIN, Math.max(9, Math.round(ukuran.getPx() * rel)));
    }

    /** Ukuran jarak/komponen yang ikut membesar bersama ukuran teks. */
    public int dp(int v) {
        return (int) Math.round(v * skala);
    }

    public String ringkas() {
        return "Teks " + ukuran.getLabel() + " · Kontras " + kontras.getLabel() + " · Mode " + mode.getLabel();
    }

    public static String namaFont() {
        return FAMILY;
    }

    private static String pilihFamily() {
        Set<String> ada = new HashSet<>(Arrays.asList(
                GraphicsEnvironment.getLocalGraphicsEnvironment().getAvailableFontFamilyNames()));
        for (String f : new String[] {"Plus Jakarta Sans", "Poppins", "Segoe UI", "Inter", "Noto Sans",
                "Helvetica Neue", "Arial"}) {
            if (ada.contains(f)) {
                return f;
            }
        }
        return Font.SANS_SERIF;
    }

    /** Menyetel huruf dan warna bawaan komponen standar Swing (dialog, tabel, tooltip). */
    public void terapkanKeUiManager() {
        FontUIResource biasa = new FontUIResource(font(1f, false));
        FontUIResource tebal = new FontUIResource(font(1f, true));
        String[] kunci = {"Label.font", "TextField.font", "TextArea.font", "Table.font", "OptionPane.messageFont",
            "ToolTip.font", "Button.font", "ComboBox.font"};
        for (String k : kunci) {
            UIManager.put(k, biasa);
        }
        UIManager.put("OptionPane.buttonFont", tebal);
        UIManager.put("TableHeader.font", tebal);
        UIManager.put("Panel.background", bg);
        UIManager.put("OptionPane.background", card);
        UIManager.put("OptionPane.messageForeground", text);
        UIManager.put("Label.foreground", text);
        UIManager.put("Button.background", tint);
        UIManager.put("Button.foreground", tintText);
        UIManager.put("ToolTip.background", card);
        UIManager.put("ToolTip.foreground", text);
    }
}
