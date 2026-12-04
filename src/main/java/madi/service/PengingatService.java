package madi.service;

import java.util.List;
import madi.model.Pengingat;

public interface PengingatService {

    /** Tenggat yang belum lewat, paling dekat dulu. */
    List<Pengingat> terdekat(int batas);
}
