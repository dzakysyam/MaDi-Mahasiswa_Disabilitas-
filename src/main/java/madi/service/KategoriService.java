package madi.service;

import java.util.List;
import madi.model.Kategori;

public interface KategoriService {

    List<Kategori> semua();

    Kategori simpan(Kategori kategori);

    long jumlah();
}
