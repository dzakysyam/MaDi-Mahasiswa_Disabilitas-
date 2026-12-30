/* ==========================================================================
   MaDi Local Persistence Layer (mirrors Hibernate/Spring Repositories)
   All data stays on the user's device (no login, no diagnosis, privacy-first)
   ========================================================================== */

window.MaDiStorage = (function () {
  const KEYS = {
    PENGGUNA: 'madi_web_pengguna_v1',
    PENGUMUMAN: 'madi_web_pengumuman_v1',
    GEMINI_KEY: 'madi_web_gemini_key_v1',
    SAVED_GUIDES: 'madi_web_saved_guides_v1'
  };

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function init() {
    if (!localStorage.getItem(KEYS.PENGGUNA)) {
      writeJson(KEYS.PENGGUNA, window.MaDiData.buatPenggunaDefault());
    }
    if (!localStorage.getItem(KEYS.PENGUMUMAN)) {
      writeJson(KEYS.PENGUMUMAN, window.MaDiData.buatPengumumanAwal());
    }
  }

  // ---- Pengguna ----
  function getPengguna() {
    const def = window.MaDiData.buatPenggunaDefault();
    const saved = readJson(KEYS.PENGGUNA, def);
    return Object.assign({}, def, saved);
  }

  function savePengguna(p) {
    const clean = Object.assign(window.MaDiData.buatPenggunaDefault(), p);
    clean.nama = (clean.nama || '').trim() || 'Mahasiswa';
    writeJson(KEYS.PENGGUNA, clean);
    return clean;
  }

  // ---- Kategori ----
  function getKategoriSemua() {
    return window.MaDiData.KATEGORI;
  }

  function getKategoriById(id) {
    return window.MaDiData.KATEGORI.find((k) => k.id === Number(id)) || window.MaDiData.KATEGORI[0];
  }

  // ---- Pengumuman CRUD ----
  function normalizeKolom(kolomList) {
    const map = {};
    (kolomList || []).forEach((k) => {
      map[k.jenis] = k;
    });
    return window.MaDiData.KOLOM_DEFINISI.map((def) => {
      const existing = map[def.jenis] || {};
      const isi = (existing.isi || '').trim();
      const kutipanSumber = (existing.kutipanSumber || '').trim();
      return {
        jenis: def.jenis,
        isi,
        kutipanSumber,
        status: isi ? 'TERISI' : 'TIDAK_DISEBUTKAN'
      };
    });
  }

  function getPengumumanSemua() {
    const list = readJson(KEYS.PENGUMUMAN, []);
    return list
      .map((p) => Object.assign({}, p, { kolom: normalizeKolom(p.kolom), pengingat: p.pengingat || [] }))
      .sort((a, b) => new Date(b.dibuatPada).getTime() - new Date(a.dibuatPada).getTime());
  }

  function getPengumumanById(id) {
    return getPengumumanSemua().find((p) => String(p.id) === String(id)) || null;
  }

  function cariPengumuman(kata, kategoriId, asal) {
    const q = (kata || '').trim().toLowerCase();
    return getPengumumanSemua().filter((p) => {
      if (kategoriId && Number(p.kategoriId) !== Number(kategoriId)) return false;
      if (asal && p.asal !== asal) return false;
      if (!q) return true;
      const inJudul = (p.judul || '').toLowerCase().includes(q);
      const inAsli = (p.teksAsli || '').toLowerCase().includes(q);
      const inEasy = (p.ringkasanSederhana || '').toLowerCase().includes(q);
      const inKolom = (p.kolom || []).some((k) => (k.isi || '').toLowerCase().includes(q));
      return inJudul || inAsli || inEasy || inKolom;
    });
  }

  function savePengumuman(data) {
    const judul = (data.judul || '').trim();
    if (!judul) {
      throw new Error('Judul pengumuman wajib diisi.');
    }
    const teksAsli = (data.teksAsli || '').trim();
    if (teksAsli.length > 8000) {
      throw new Error('Teks asli maksimal 8.000 karakter.');
    }

    const list = getPengumumanSemua();
    let item;
    if (data.id) {
      const idx = list.findIndex((x) => String(x.id) === String(data.id));
      item = {
        id: Number(data.id),
        judul,
        asal: data.asal || 'TEKS',
        kategoriId: Number(data.kategoriId) || 1,
        teksAsli,
        ringkasanSederhana: (data.ringkasanSederhana || '').trim(),
        dibuatPada: idx >= 0 ? list[idx].dibuatPada : new Date().toISOString(),
        kolom: normalizeKolom(data.kolom),
        pengingat: Array.isArray(data.pengingat) ? data.pengingat : [],
        transkrip: data.transkrip || (idx >= 0 ? list[idx].transkrip : null)
      };
      if (idx >= 0) {
        list[idx] = item;
      } else {
        list.unshift(item);
      }
    } else {
      const maxId = list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0);
      item = {
        id: maxId + 1,
        judul,
        asal: data.asal || 'TEKS',
        kategoriId: Number(data.kategoriId) || 1,
        teksAsli,
        ringkasanSederhana: (data.ringkasanSederhana || '').trim(),
        dibuatPada: new Date().toISOString(),
        kolom: normalizeKolom(data.kolom),
        pengingat: Array.isArray(data.pengingat) ? data.pengingat : [],
        transkrip: data.transkrip || null
      };
      list.unshift(item);
    }
    writeJson(KEYS.PENGUMUMAN, list);
    return item;
  }

  function deletePengumuman(id) {
    const list = getPengumumanSemua().filter((p) => String(p.id) !== String(id));
    writeJson(KEYS.PENGUMUMAN, list);
  }

  function getTenggatTerdekat(limit) {
    const items = [];
    getPengumumanSemua().forEach((p) => {
      const g = getTenggatPengumuman(p);
      if (g && g.tanggalTenggat) {
        const sisa = window.MaDiData.hariTersisa(g.tanggalTenggat);
        if (sisa !== null && sisa >= 0) {
          items.push({ pengumuman: p, pengingat: g, sisa });
        }
      }
    });
    items.sort((a, b) => a.sisa - b.sisa);
    return limit ? items.slice(0, limit) : items;
  }

  function getTenggatPengumuman(p) {
    if (!p || !p.pengingat || !p.pengingat.length) return null;
    const sorted = [...p.pengingat].sort((a, b) =>
      String(a.tanggalTenggat).localeCompare(String(b.tanggalTenggat))
    );
    return sorted[0];
  }

  function jumlahTidakDisebutkan(p) {
    return (p.kolom || []).filter((k) => k.status === 'TIDAK_DISEBUTKAN' || !k.isi).length;
  }

  // ---- Saved Guides ----
  function getSavedGuides() {
    return readJson(KEYS.SAVED_GUIDES, []);
  }

  function toggleSavedGuide(id) {
    const set = new Set(getSavedGuides());
    let saved;
    if (set.has(id)) {
      set.delete(id);
      saved = false;
    } else {
      set.add(id);
      saved = true;
    }
    writeJson(KEYS.SAVED_GUIDES, Array.from(set));
    return saved;
  }

  // ---- Optional Gemini API Key (stays only in localStorage) ----
  function getGeminiKey() {
    try {
      return localStorage.getItem(KEYS.GEMINI_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function setGeminiKey(key) {
    try {
      const clean = (key || '').trim();
      if (!clean) localStorage.removeItem(KEYS.GEMINI_KEY);
      else localStorage.setItem(KEYS.GEMINI_KEY, clean);
    } catch (e) {
      // ignore storage errors
    }
  }

  // ---- Backup / Restore / Reset ----
  function exportAll() {
    return JSON.stringify(
      {
        app: 'MaDi Web',
        exportedAt: new Date().toISOString(),
        pengguna: getPengguna(),
        pengumuman: getPengumumanSemua()
      },
      null,
      2
    );
  }

  function importAll(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || !Array.isArray(parsed.pengumuman)) {
      throw new Error('Format file cadangan tidak valid.');
    }
    if (parsed.pengguna) savePengguna(parsed.pengguna);
    writeJson(KEYS.PENGUMUMAN, parsed.pengumuman);
  }

  function resetToSample() {
    writeJson(KEYS.PENGUMUMAN, window.MaDiData.buatPengumumanAwal());
  }

  init();

  return {
    getPengguna,
    savePengguna,
    getKategoriSemua,
    getKategoriById,
    getPengumumanSemua,
    getPengumumanById,
    cariPengumuman,
    savePengumuman,
    deletePengumuman,
    getTenggatTerdekat,
    getTenggatPengumuman,
    jumlahTidakDisebutkan,
    getSavedGuides,
    toggleSavedGuide,
    getGeminiKey,
    setGeminiKey,
    exportAll,
    importAll,
    resetToSample
  };
})();
