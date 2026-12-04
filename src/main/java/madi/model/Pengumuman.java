package madi.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.Table;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;

/**
 * Satu pengumuman kampus beserta kartu informasinya (enam kolom tetap).
 *
 * Relasi: Kategori 1-N Pengumuman, Pengguna 1-N Pengumuman,
 * Pengumuman 1-N KolomKartu, Pengumuman 1-N Pengingat.
 */
@Entity
@Table(name = "pengumuman")
public class Pengumuman {

    public enum Asal {
        INSTAGRAM("Instagram"), PDF("PDF"), WHATSAPP("WhatsApp"), TEKS("Teks"), LAINNYA("Lainnya");

        private final String label;

        Asal(String label) {
            this.label = label;
        }

        public String getLabel() {
            return label;
        }
    }

    public static final int BATAS_TEKS = 8000;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "judul", nullable = false, length = 200)
    private String judul;

    @Enumerated(EnumType.STRING)
    @Column(name = "asal", nullable = false, length = 20)
    private Asal asal = Asal.TEKS;

    @Column(name = "teks_asli", length = BATAS_TEKS)
    private String teksAsli = "";

    /** Versi Easy Read: kalimat pendek dan kata sederhana, diisi manual. */
    @Column(name = "ringkasan_sederhana", length = 2000)
    private String ringkasanSederhana = "";

    @Column(name = "dibuat_pada", nullable = false)
    private LocalDateTime dibuatPada;

    @ManyToOne(optional = false)
    @JoinColumn(name = "kategori_id", nullable = false)
    private Kategori kategori;

    @ManyToOne
    @JoinColumn(name = "pengguna_id")
    private Pengguna pengguna;

    @OneToMany(mappedBy = "pengumuman", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Fetch(FetchMode.SELECT)
    private List<KolomKartu> kolom = new ArrayList<>();

    @OneToMany(mappedBy = "pengumuman", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Fetch(FetchMode.SELECT)
    private List<Pengingat> pengingat = new ArrayList<>();

    /** Mengembalikan kolom untuk jenis tertentu, atau null jika belum ada. */
    public KolomKartu kolom(KolomKartu.Jenis jenis) {
        for (KolomKartu k : kolom) {
            if (k.getJenis() == jenis) {
                return k;
            }
        }
        return null;
    }

    /** Memastikan keenam kolom ada (kolom baru dibuat kosong = "tidak disebutkan"). */
    public void siapkanKolom() {
        for (KolomKartu.Jenis j : KolomKartu.Jenis.values()) {
            if (kolom(j) == null) {
                KolomKartu k = new KolomKartu();
                k.setJenis(j);
                k.setPengumuman(this);
                kolom.add(k);
            }
        }
    }

    /** Salinan daftar kolom yang selalu berurutan sesuai urutan tetap kartu. */
    public List<KolomKartu> kolomTerurut() {
        List<KolomKartu> hasil = new ArrayList<>(kolom);
        hasil.sort(Comparator.comparingInt(k -> k.getJenis().ordinal()));
        return hasil;
    }

    public int jumlahTidakDisebutkan() {
        int n = 0;
        for (KolomKartu k : kolom) {
            if (k.tidakDisebutkan()) {
                n++;
            }
        }
        return n;
    }

    public Pengingat tenggatTerdekat() {
        Pengingat terdekat = null;
        for (Pengingat g : pengingat) {
            if (terdekat == null || g.getTanggalTenggat().isBefore(terdekat.getTanggalTenggat())) {
                terdekat = g;
            }
        }
        return terdekat;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getJudul() {
        return judul;
    }

    public void setJudul(String judul) {
        this.judul = judul;
    }

    public Asal getAsal() {
        return asal;
    }

    public void setAsal(Asal asal) {
        this.asal = asal;
    }

    public String getTeksAsli() {
        return teksAsli;
    }

    public void setTeksAsli(String teksAsli) {
        this.teksAsli = teksAsli;
    }

    public String getRingkasanSederhana() {
        return ringkasanSederhana;
    }

    public void setRingkasanSederhana(String ringkasanSederhana) {
        this.ringkasanSederhana = ringkasanSederhana;
    }

    public LocalDateTime getDibuatPada() {
        return dibuatPada;
    }

    public void setDibuatPada(LocalDateTime dibuatPada) {
        this.dibuatPada = dibuatPada;
    }

    public Kategori getKategori() {
        return kategori;
    }

    public void setKategori(Kategori kategori) {
        this.kategori = kategori;
    }

    public Pengguna getPengguna() {
        return pengguna;
    }

    public void setPengguna(Pengguna pengguna) {
        this.pengguna = pengguna;
    }

    public List<KolomKartu> getKolom() {
        return kolom;
    }

    public void setKolom(List<KolomKartu> kolom) {
        this.kolom = kolom;
    }

    public List<Pengingat> getPengingat() {
        return pengingat;
    }

    public void setPengingat(List<Pengingat> pengingat) {
        this.pengingat = pengingat;
    }
}
