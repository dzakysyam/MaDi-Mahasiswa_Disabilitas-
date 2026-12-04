package madi.service.impl;

import madi.model.Pengguna;
import madi.repository.PenggunaRepository;
import madi.service.PenggunaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PenggunaServiceImpl implements PenggunaService {

    @Autowired
    private PenggunaRepository repository;

    @Override
    @Transactional(readOnly = true)
    public Pengguna ambilAktif() {
        return repository.ambilPertama();
    }

    @Override
    public Pengguna simpan(Pengguna pengguna) {
        if (pengguna.getNama() == null || pengguna.getNama().isBlank()) {
            pengguna.setNama("Mahasiswa");
        }
        return repository.simpan(pengguna);
    }
}
