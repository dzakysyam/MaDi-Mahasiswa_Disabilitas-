package madi.service;

import java.util.List;
import madi.model.Pengumuman;

public interface PengumumanService {

    /** Daftar pengumuman; kata dan kategoriId boleh null. */
    List<Pengumuman> cari(String kata, Long kategoriId);

    Pengumuman ambil(Long id);

    /** Menyimpan pengumuman baru atau memperbarui yang lama. Melempar IllegalArgumentException jika data tidak valid. */
    Pengumuman simpan(Pengumuman pengumuman);

    void hapus(Long id);

    long jumlah();
}
