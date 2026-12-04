package madi.repository;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.springframework.beans.factory.annotation.Autowired;

/** Induk semua repository: menyediakan Session Hibernate milik transaksi yang sedang berjalan. */
public abstract class BaseRepository {

    @Autowired
    protected SessionFactory sessionFactory;

    protected Session session() {
        return sessionFactory.getCurrentSession();
    }
}
