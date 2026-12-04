package madi;

import java.util.logging.Level;
import java.util.logging.Logger;
import javax.swing.JOptionPane;
import javax.swing.SwingUtilities;
import madi.config.AppConfig;
import madi.service.DataAwal;
import madi.service.KategoriService;
import madi.service.PenggunaService;
import madi.service.PengingatService;
import madi.service.PengumumanService;
import madi.view.MainFrame;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

/** Titik masuk aplikasi MaDi: menyalakan Spring (dan Hibernate), lalu membuka jendela Swing. */
public class Main {

    // Logger harus dipegang agar pengaturan tingkat log tidak hilang.
    private static final Logger LOG_HIBERNATE = Logger.getLogger("org.hibernate");

    public static void main(String[] args) {
        System.setProperty("awt.useSystemAAFontSettings", "on");
        System.setProperty("swing.aatext", "true");
        LOG_HIBERNATE.setLevel(Level.WARNING);

        final AnnotationConfigApplicationContext konteks;
        try {
            konteks = new AnnotationConfigApplicationContext(AppConfig.class);
            konteks.getBean(DataAwal.class).isiJikaKosong();
        } catch (Exception e) {
            e.printStackTrace();
            JOptionPane.showMessageDialog(null,
                    "MaDi tidak bisa membuka database.\n\n" + e.getMessage(),
                    "MaDi", JOptionPane.ERROR_MESSAGE);
            return;
        }
        Runtime.getRuntime().addShutdownHook(new Thread(konteks::close));

        SwingUtilities.invokeLater(() -> {
            MainFrame jendela = new MainFrame(
                    konteks.getBean(PenggunaService.class),
                    konteks.getBean(KategoriService.class),
                    konteks.getBean(PengumumanService.class),
                    konteks.getBean(PengingatService.class));
            jendela.mulai();
        });
    }
}
