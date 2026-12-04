package madi.repository;

import madi.model.Pengguna;
import org.hibernate.query.Query;
import org.springframework.stereotype.Repository;

@Repository
public class PenggunaRepository extends BaseRepository {

    /** Aplikasi ini dipakai satu orang per komputer, jadi cukup ambil profil pertama. */
    public Pengguna ambilPertama() {
        Query<Pengguna> q = session().createQuery("from Pengguna order by id", Pengguna.class);
        q.setMaxResults(1);
        return q.uniqueResult();
    }

    public Pengguna simpan(Pengguna pengguna) {
        return (Pengguna) session().merge(pengguna);
    }
}
