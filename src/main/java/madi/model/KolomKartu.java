package madi.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

/** Satu dari enam kolom pada kartu informasi, lengkap dengan kutipan sumbernya (Cek Sumber). */
@Entity
@Table(name = "kolom_kartu")
public class KolomKartu {

    /** Enam kolom tetap, selalu dalam urutan yang sama. */
    public enum Jenis {
        TUJUAN("Tujuan", "Apa isi pengumuman ini?"),
        KELAYAKAN("Kelayakan", "Apakah berlaku untukku?"),
        PERSYARATAN("Persyaratan", "Apa yang harus disiapkan?"),
        LANGKAH("Langkah", "Apa yang harus dilakukan, berurutan?"),
        KONTAK("Kontak", "Siapa yang bisa ditanya?"),
        TANGGAL("Tanggal", "Tanggal dan tenggat apa saja?");

        private final String label;
        private final String pertanyaan;

        Jenis(String label, String pertanyaan) {
            this.label = label;
            this.pertanyaan = pertanyaan;
        }

        public String getLabel() {
            return label;
        }

        public String getPertanyaan() {
            return pertanyaan;
        }
    }

    public enum Status {
        TERISI, TIDAK_DISEBUTKAN
    }

    public static final String TEKS_TIDAK_DISEBUTKAN = "Tidak disebutkan";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "pengumuman_id", nullable = false)
    private Pengumuman pengumuman;

    @Enumerated(EnumType.STRING)
    @Column(name = "jenis", nullable = false, length = 20)
    private Jenis jenis;

    @Column(name = "isi", length = 2000)
    private String isi = "";

    @Column(name = "kutipan_sumber", length = 2000)
    private String kutipanSumber = "";

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private Status status = Status.TIDAK_DISEBUTKAN;

    /** Kolom kosong otomatis berstatus "tidak disebutkan", bukan ditebak. */
    public void terapkanStatus() {
        boolean kosong = isi == null || isi.isBlank();
        status = kosong ? Status.TIDAK_DISEBUTKAN : Status.TERISI;
        if (kosong) {
            isi = "";
        }
    }

    public boolean tidakDisebutkan() {
        return status == Status.TIDAK_DISEBUTKAN || isi == null || isi.isBlank();
    }

    /** Cek Sumber: apakah kutipan benar-benar ada di teks pengumuman asli? */
    public boolean kutipanCocok(String teksAsli) {
        if (kutipanSumber == null || kutipanSumber.isBlank() || teksAsli == null) {
            return false;
        }
        return normalisasi(teksAsli).contains(normalisasi(kutipanSumber));
    }

    private static String normalisasi(String s) {
        return s.replaceAll("\\s+", " ").trim().toLowerCase();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Pengumuman getPengumuman() {
        return pengumuman;
    }

    public void setPengumuman(Pengumuman pengumuman) {
        this.pengumuman = pengumuman;
    }

    public Jenis getJenis() {
        return jenis;
    }

    public void setJenis(Jenis jenis) {
        this.jenis = jenis;
    }

    public String getIsi() {
        return isi;
    }

    public void setIsi(String isi) {
        this.isi = isi;
    }

    public String getKutipanSumber() {
        return kutipanSumber;
    }

    public void setKutipanSumber(String kutipanSumber) {
        this.kutipanSumber = kutipanSumber;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }
}
