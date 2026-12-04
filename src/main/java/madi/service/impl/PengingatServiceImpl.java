package madi.service.impl;

import java.time.LocalDate;
import java.util.List;
import madi.model.Pengingat;
import madi.repository.PengingatRepository;
import madi.service.PengingatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PengingatServiceImpl implements PengingatService {

    @Autowired
    private PengingatRepository repository;

    @Override
    public List<Pengingat> terdekat(int batas) {
        return repository.terdekat(LocalDate.now(), batas);
    }
}
