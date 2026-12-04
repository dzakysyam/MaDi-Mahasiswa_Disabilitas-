package madi.repository;

import java.util.List;
import madi.model.Pengumuman;
import org.hibernate.query.Query;
import org.springframework.stereotype.Repository;

@Repository
public class PengumumanRepository extends BaseRepository {

    /** READ: daftar pengumuman, terbaru dulu, dengan pencarian kata dan filter kategori (keduanya opsional). */
    public List<Pengumuman> cari(String kata, Long kategoriId) {
        boolean adaKata = kata != null && !kata.isBlank();
        StringBuilder hql = new StringBuilder("from Pengumuman p where 1 = 1");
        if (adaKata) {
            hql.append(" and (lower(p.judul) like :kata or lower(p.teksAsli) like :kata)");
        }
        if (kategoriId != null) {
            hql.append(" and p.kategori.id = :kategoriId");
        }
        hql.append(" order by p.dibuatPada desc");

        Query<Pengumuman> q = session().createQuery(hql.toString(), Pengumuman.class);
        if (adaKata) {
            q.setParameter("kata", "%" + kata.trim().toLowerCase() + "%");
        }
        if (kategoriId != null) {
            q.setParameter("kategoriId", kategoriId);
        }
        return q.list();
    }

    public Pengumuman cariById(Long id) {
        return session().get(Pengumuman.class, id);
    }

    /** CREATE dan UPDATE: merge menyimpan data baru (id kosong) maupun memperbarui data lama. */
    public Pengumuman simpan(Pengumuman pengumuman) {
        return (Pengumuman) session().merge(pengumuman);
    }

    /** DELETE: kolom kartu dan pengingat ikut terhapus (cascade). */
    public void hapus(Long id) {
        Pengumuman p = session().get(Pengumuman.class, id);
        if (p != null) {
            session().remove(p);
        }
    }

    public long jumlah() {
        Long n = session().createQuery("select count(p) from Pengumuman p", Long.class).uniqueResult();
        return n == null ? 0 : n;
    }
}
