package madi.repository;

import java.util.List;
import madi.model.Kategori;
import org.springframework.stereotype.Repository;

@Repository
public class KategoriRepository extends BaseRepository {

    public List<Kategori> semua() {
        return session().createQuery("from Kategori order by id", Kategori.class).list();
    }

    public Kategori cariById(Long id) {
        return session().get(Kategori.class, id);
    }

    public Kategori simpan(Kategori kategori) {
        return (Kategori) session().merge(kategori);
    }

    public long jumlah() {
        Long n = session().createQuery("select count(k) from Kategori k", Long.class).uniqueResult();
        return n == null ? 0 : n;
    }
}
