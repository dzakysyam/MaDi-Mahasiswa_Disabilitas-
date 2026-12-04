package madi.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

/**
 * Profil pengguna: kebutuhan aksesibilitas dan preferensi tampilan.
 * Tidak ada login dan tidak ada data diagnosis.
 */
@Entity
@Table(name = "pengguna")
public class Pengguna {

    public enum UkuranTeks {
        KECIL("Kecil", 14), SEDANG("Sedang", 16), BESAR("Besar", 20);

        private final String label;
        private final int px;

        UkuranTeks(String label, int px) {
            this.label = label;
            this.px = px;
        }

        public String getLabel() {
            return label;
        }

        public int getPx() {
            return px;
        }
    }

    public enum Kontras {
        STANDAR("Standar"), SEDANG("Sedang"), TINGGI("Tinggi");

        private final String label;

        Kontras(String label) {
            this.label = label;
        }

        public String getLabel() {
            return label;
        }
    }

    public enum Mode {
        TERANG("Terang"), REDUP("Redup"), GELAP("Gelap");

        private final String label;

        Mode(String label) {
            this.label = label;
        }

        public String getLabel() {
            return label;
        }
    }

    public enum Gerak {
        STANDAR("Standar"), KURANGI("Kurangi gerak"), MATIKAN("Matikan");

        private final String label;

        Gerak(String label) {
            this.label = label;
        }

        public String getLabel() {
            return label;
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nama", nullable = false, length = 60)
    private String nama = "Mahasiswa";

    @Column(name = "kebutuhan_penglihatan", nullable = false)
    private boolean butuhPenglihatan;

    @Column(name = "kebutuhan_pendengaran", nullable = false)
    private boolean butuhPendengaran;

    @Column(name = "kebutuhan_membaca", nullable = false)
    private boolean butuhMembaca;

    @Column(name = "kebutuhan_pemahaman", nullable = false)
    private boolean butuhPemahaman;

    @Enumerated(EnumType.STRING)
    @Column(name = "ukuran_teks", nullable = false, length = 10)
    private UkuranTeks ukuranTeks = UkuranTeks.SEDANG;

    @Enumerated(EnumType.STRING)
    @Column(name = "kontras", nullable = false, length = 10)
    private Kontras kontras = Kontras.STANDAR;

    @Enumerated(EnumType.STRING)
    @Column(name = "mode_tampilan", nullable = false, length = 10)
    private Mode mode = Mode.TERANG;

    @Enumerated(EnumType.STRING)
    @Column(name = "gerak", nullable = false, length = 10)
    private Gerak gerak = Gerak.STANDAR;

    @Column(name = "bahasa_sederhana", nullable = false)
    private boolean bahasaSederhana;

    @Column(name = "onboarding_selesai", nullable = false)
    private boolean onboardingSelesai;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNama() {
        return nama;
    }

    public void setNama(String nama) {
        this.nama = nama;
    }

    public boolean isButuhPenglihatan() {
        return butuhPenglihatan;
    }

    public void setButuhPenglihatan(boolean butuhPenglihatan) {
        this.butuhPenglihatan = butuhPenglihatan;
    }

    public boolean isButuhPendengaran() {
        return butuhPendengaran;
    }

    public void setButuhPendengaran(boolean butuhPendengaran) {
        this.butuhPendengaran = butuhPendengaran;
    }

    public boolean isButuhMembaca() {
        return butuhMembaca;
    }

    public void setButuhMembaca(boolean butuhMembaca) {
        this.butuhMembaca = butuhMembaca;
    }

    public boolean isButuhPemahaman() {
        return butuhPemahaman;
    }

    public void setButuhPemahaman(boolean butuhPemahaman) {
        this.butuhPemahaman = butuhPemahaman;
    }

    public UkuranTeks getUkuranTeks() {
        return ukuranTeks;
    }

    public void setUkuranTeks(UkuranTeks ukuranTeks) {
        this.ukuranTeks = ukuranTeks;
    }

    public Kontras getKontras() {
        return kontras;
    }

    public void setKontras(Kontras kontras) {
        this.kontras = kontras;
    }

    public Mode getMode() {
        return mode;
    }

    public void setMode(Mode mode) {
        this.mode = mode;
    }

    public Gerak getGerak() {
        return gerak;
    }

    public void setGerak(Gerak gerak) {
        this.gerak = gerak;
    }

    public boolean isBahasaSederhana() {
        return bahasaSederhana;
    }

    public void setBahasaSederhana(boolean bahasaSederhana) {
        this.bahasaSederhana = bahasaSederhana;
    }

    public boolean isOnboardingSelesai() {
        return onboardingSelesai;
    }

    public void setOnboardingSelesai(boolean onboardingSelesai) {
        this.onboardingSelesai = onboardingSelesai;
    }
}
