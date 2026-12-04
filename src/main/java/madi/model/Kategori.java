package madi.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

/** Kategori pengumuman: Informasi, Bantuan, Fasilitas, Akademik. */
@Entity
@Table(name = "kategori")
public class Kategori {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nama", nullable = false, unique = true, length = 40)
    private String nama;

    @Column(name = "keterangan", length = 80)
    private String keterangan;

    /** Kode warna aksen di tampilan: BIRU, HIJAU, ORANYE, atau MERAH. */
    @Column(name = "warna", nullable = false, length = 10)
    private String warna = "BIRU";

    public Kategori() {
    }

    public Kategori(String nama, String keterangan, String warna) {
        this.nama = nama;
        this.keterangan = keterangan;
        this.warna = warna;
    }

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

    public String getKeterangan() {
        return keterangan;
    }

    public void setKeterangan(String keterangan) {
        this.keterangan = keterangan;
    }

    public String getWarna() {
        return warna;
    }

    public void setWarna(String warna) {
        this.warna = warna;
    }
}
