package madi.repository;

import java.time.LocalDate;
import java.util.List;
import madi.model.Pengingat;
import org.hibernate.query.Query;
import org.springframework.stereotype.Repository;

@Repository
public class PengingatRepository extends BaseRepository {

    /** Tenggat yang belum lewat, paling dekat dulu. */
    public List<Pengingat> terdekat(LocalDate dari, int batas) {
        Query<Pengingat> q = session().createQuery(
                "from Pengingat g where g.tanggalTenggat >= :dari order by g.tanggalTenggat", Pengingat.class);
        q.setParameter("dari", dari);
        q.setMaxResults(batas);
        return q.list();
    }
}
