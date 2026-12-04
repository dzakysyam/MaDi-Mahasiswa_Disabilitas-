package madi.model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

/** Tenggat yang diingatkan di beranda (pengingat H-1). */
@Entity
@Table(name = "pengingat")
public class Pengingat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "pengumuman_id", nullable = false)
    private Pengumuman pengumuman;

    @Column(name = "tanggal_tenggat", nullable = false)
    private LocalDate tanggalTenggat;

    @Column(name = "catatan", length = 200)
    private String catatan = "";

    /** Sisa hari sampai tenggat (0 = hari ini, 1 = besok). */
    public long hariTersisa() {
        return ChronoUnit.DAYS.between(LocalDate.now(), tanggalTenggat);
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

    public LocalDate getTanggalTenggat() {
        return tanggalTenggat;
    }

    public void setTanggalTenggat(LocalDate tanggalTenggat) {
        this.tanggalTenggat = tanggalTenggat;
    }

    public String getCatatan() {
        return catatan;
    }

    public void setCatatan(String catatan) {
        this.catatan = catatan;
    }
}
