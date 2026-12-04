package madi.service.impl;

import java.util.List;
import madi.model.Kategori;
import madi.repository.KategoriRepository;
import madi.service.KategoriService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class KategoriServiceImpl implements KategoriService {

    @Autowired
    private KategoriRepository repository;

    @Override
    @Transactional(readOnly = true)
    public List<Kategori> semua() {
        return repository.semua();
    }

    @Override
    public Kategori simpan(Kategori kategori) {
        return repository.simpan(kategori);
    }

    @Override
    @Transactional(readOnly = true)
    public long jumlah() {
        return repository.jumlah();
    }
}
