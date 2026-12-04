package madi.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import madi.model.KolomKartu;
import madi.model.Pengumuman;
import madi.repository.PengumumanRepository;
import madi.service.PengumumanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PengumumanServiceImpl implements PengumumanService {

    @Autowired
    private PengumumanRepository repository;

    @Override
    @Transactional(readOnly = true)
    public List<Pengumuman> cari(String kata, Long kategoriId) {
        return repository.cari(kata, kategoriId);
    }

    @Override
    @Transactional(readOnly = true)
    public Pengumuman ambil(Long id) {
        return repository.cariById(id);
    }

    @Override
    public Pengumuman simpan(Pengumuman p) {
        if (p.getJudul() == null || p.getJudul().isBlank()) {
            throw new IllegalArgumentException("Judul pengumuman wajib diisi.");
        }
        if (p.getKategori() == null) {
            throw new IllegalArgumentException("Pilih kategori pengumuman.");
        }
        if (p.getTeksAsli() != null && p.getTeksAsli().length() > Pengumuman.BATAS_TEKS) {
            throw new IllegalArgumentException("Teks pengumuman terlalu panjang (maksimal "
                    + Pengumuman.BATAS_TEKS + " karakter).");
        }
        if (p.getDibuatPada() == null) {
            p.setDibuatPada(LocalDateTime.now());
        }
        p.siapkanKolom();
        for (KolomKartu k : p.getKolom()) {
            k.terapkanStatus();
        }
        return repository.simpan(p);
    }

    @Override
    public void hapus(Long id) {
        repository.hapus(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long jumlah() {
        return repository.jumlah();
    }
}
