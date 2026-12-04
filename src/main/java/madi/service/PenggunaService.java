package madi.service;

import madi.model.Pengguna;

public interface PenggunaService {

    /** Profil yang sedang dipakai, atau null jika belum ada. */
    Pengguna ambilAktif();

    Pengguna simpan(Pengguna pengguna);
}
