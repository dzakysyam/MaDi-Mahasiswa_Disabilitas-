/* ==========================================================================
   AKSARA / MaDi Notice Parser, Source Check, Ask Sender, Help Chat & Gemini
   ========================================================================== */

window.MaDiParser = (function () {
  const BULAN_MAP = {
    januari: 1, jan: 1, februari: 2, feb: 2, pebruari: 2, maret: 3, mar: 3,
    april: 4, apr: 4, mei: 5, juni: 6, jun: 6, juli: 7, jul: 7,
    agustus: 8, agu: 8, agt: 8, september: 9, sep: 9, sept: 9,
    oktober: 10, okt: 10, november: 11, nov: 11, nopember: 11, desember: 12, des: 12
  };

  function normalisasi(s) {
    return (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  /** Cek Sumber: exact port of KolomKartu.java kutipanCocok() */
  function kutipanCocok(teksAsli, kutipan) {
    if (!kutipan || !kutipan.trim() || !teksAsli) return false;
    return normalisasi(teksAsli).includes(normalisasi(kutipan));
  }

  function temukanIstilah(teks) {
    const lower = (teks || '').toLowerCase();
    return window.MaDiData.GLOSARIUM_KAMPUS.filter((item) => {
      const escaped = item.istilah.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').toLowerCase();
      return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
    });
  }

  function parseTanggalDariTeks(teks) {
    if (!teks) return null;
    const namaBulan = Object.keys(BULAN_MAP).join('|');
    const regexKata = new RegExp(`\\b(\\d{1,2})\\s+(${namaBulan})\\s+(20\\d{2})\\b`, 'i');
    const m1 = teks.match(regexKata);
    if (m1) {
      const day = String(Number(m1[1])).padStart(2, '0');
      const month = String(BULAN_MAP[m1[2].toLowerCase()]).padStart(2, '0');
      return { iso: `${m1[3]}-${month}-${day}`, raw: m1[0] };
    }
    const m2 = teks.match(/\b(\d{1,2})[-/](\d{1,2})[-/](20\d{2})\b/);
    if (m2) {
      const day = String(Number(m2[1])).padStart(2, '0');
      const month = String(Number(m2[2])).padStart(2, '0');
      return { iso: `${m2[3]}-${month}-${day}`, raw: m2[0] };
    }
    return null;
  }

  function ekstrakLokal(teksAsli, judulOpsional) {
    const raw = (teksAsli || '').trim();
    const kalimat = raw.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
    const cariKalimat = (regex) => kalimat.find((k) => regex.test(k)) || '';
    const cariSemua = (regex) => kalimat.filter((k) => regex.test(k));

    const tujuanKalimat = kalimat[0] || '';
    const judulOtomatis =
      (judulOpsional || '').trim() ||
      tujuanKalimat.replace(/[.!?]+$/, '').slice(0, 76) ||
      'Pengumuman Kampus';

    const kelayakanKalimat = cariKalimat(
      /\b(untuk|bagi|ditujukan|terbuka|mahasiswa\s+aktif|semester\s+\d|ipk|syarat\s+peserta|seluruh\s+mahasiswa|peserta)\b/i
    );
    const syaratKalimat = cariKalimat(
      /\b(siapkan|dokumen|berkas|persyaratan|syarat|ktm|transkrip|surat|virtual\s+account|bukti\s+pembayaran|membawa)\b/i
    );
    const langkahList = cariSemua(
      /\b(langkah|cara|daftar|mendaftar|isi\s+krs|bayar|pembayaran\s+melalui|unggah|kumpulkan|buka\s+portal|unduh|konsultasi|kunjungi|bit\.ly|http|formulir)\b/i
    );
    const langkahKutipan = langkahList[0] || '';
    const langkahIsi = langkahList.length
      ? langkahList.slice(0, 4).map((s, idx) => `${idx + 1}. ${s}`).join('\n')
      : '';

    const kontakKalimat = cariKalimat(
      /(@|hubungi|kontak|pertanyaan|bantuan|biro|bagian|ruang|wa\b|whatsapp|08\d{2}|\(0\d{2}\)|telp|narahubung|panitia)/i
    );
    const tanggalKalimat = cariKalimat(
      /\b(batas|tenggat|ditutup|dibuka|sampai|paling\s+lambat|jadwal|tanggal|\d{1,2}\s+(jan|feb|mar|apr|mei|jun|jul|agu|agt|sep|okt|nov|des)[a-z]*\s+20\d{2}|\d{1,2}[-/]\d{1,2}[-/]20\d{2})\b/i
    );
    const detectedDate = parseTanggalDariTeks(tanggalKalimat || raw);

    let kategoriId = 1;
    if (/\b(beasiswa|bantuan|uld|disabilitas|keringanan)\b/i.test(raw)) kategoriId = 2;
    else if (/\b(fasilitas|perpustakaan|lab|ruang|parkir|wifi|gedung)\b/i.test(raw)) kategoriId = 3;
    else if (/\b(ukt|krs|ujian|uts|uas|kuliah|semester|akademik|dosen|nilai|herregistrasi)\b/i.test(raw)) kategoriId = 4;

    const easyParts = [];
    if (tujuanKalimat) easyParts.push(tujuanKalimat);
    if (kelayakanKalimat && kelayakanKalimat !== tujuanKalimat) easyParts.push(kelayakanKalimat);
    if (syaratKalimat) easyParts.push(syaratKalimat);
    if (detectedDate) easyParts.push(`Catat tanggal penting: ${window.MaDiData.formatTanggalIndo(detectedDate.iso)}.`);
    const missingNames = [];
    if (!kontakKalimat) missingNames.push('kontak');
    if (!tanggalKalimat) missingNames.push('tanggal atau tenggat');
    if (missingNames.length) {
      easyParts.push(`Bagian ${missingNames.join(' dan ')} tidak disebutkan di teks asli.`);
    }

    return {
      judul: judulOtomatis,
      kategoriId,
      teksAsli: raw,
      ringkasanSederhana: easyParts.join(' '),
      kolom: [
        { jenis: 'TUJUAN', isi: tujuanKalimat, kutipanSumber: tujuanKalimat },
        { jenis: 'KELAYAKAN', isi: kelayakanKalimat, kutipanSumber: kelayakanKalimat },
        { jenis: 'PERSYARATAN', isi: syaratKalimat, kutipanSumber: syaratKalimat },
        { jenis: 'LANGKAH', isi: langkahIsi, kutipanSumber: langkahKutipan },
        { jenis: 'KONTAK', isi: kontakKalimat, kutipanSumber: kontakKalimat },
        { jenis: 'TANGGAL', isi: tanggalKalimat, kutipanSumber: tanggalKalimat }
      ],
      pengingat: detectedDate
        ? [{ tanggalTenggat: detectedDate.iso, catatan: `Tenggat: ${judulOtomatis}` }]
        : []
    };
  }

  /** Local Source-Cited Help Chat responder (Proposal Page 30 "Answer with sources") */
  function jawabBantuanLokal(pertanyaan) {
    const q = normalisasi(pertanyaan);
    const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    const notices = window.MaDiStorage.getPengumumanSemua();
    const guides = window.MaDiData.PANDUAN_KAMPUS;

    // Score saved notices
    const scoredNotices = notices
      .map((n) => {
        const hay = normalisasi(`${n.judul} ${n.teksAsli} ${n.ringkasanSederhana}`);
        const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 2 : 0), 0);
        return { item: n, score, type: 'notice' };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    // Score campus guides
    const scoredGuides = guides
      .map((g) => {
        const hay = normalisasi(`${g.judul} ${g.ringkas} ${g.langkah.map((l) => l.isi).join(' ')}`);
        const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 2 : 0), 0);
        return { item: g, score, type: 'guide' };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    const sources = [];
    const steps = [];
    let title = 'Ringkasan jawaban untukmu';
    let intro = '';

    if (scoredNotices.length > 0) {
      const top = scoredNotices[0].item;
      sources.push({ type: 'notice', id: top.id, label: top.judul });
      title = top.judul;
      intro = top.ringkasanSederhana ? top.ringkasanSederhana.replace(/\.$/, '') : 'Poin penting dari pengumuman tersimpan';
      const colMap = {};
      (top.kolom || []).forEach((c) => { colMap[c.jenis] = c; });
      if (colMap.KELAYAKAN && colMap.KELAYAKAN.isi) {
        steps.push({ judul: '1. Cek kelayakan', isi: colMap.KELAYAKAN.isi });
      }
      if (colMap.PERSYARATAN && colMap.PERSYARATAN.isi) {
        steps.push({ judul: '2. Siapkan berkas', isi: colMap.PERSYARATAN.isi });
      }
      if (colMap.LANGKAH && colMap.LANGKAH.isi) {
        steps.push({ judul: '3. Langkah yang perlu dilakukan', isi: colMap.LANGKAH.isi });
      }
      if (colMap.TANGGAL && colMap.TANGGAL.isi) {
        steps.push({ judul: '4. Periksa jadwal resmi', isi: colMap.TANGGAL.isi });
      }
      if (colMap.KONTAK && !colMap.KONTAK.isi) {
        steps.push({ judul: 'Catatan', isi: 'Kontak tidak disebut, pakai tombol Tanya Pengirim di detail kartu' });
      }
    }

    if (scoredGuides.length > 0) {
      const g = scoredGuides[0].item;
      sources.push({ type: 'guide', id: g.id, label: g.judul });
      if (!steps.length) {
        title = g.judul;
        intro = g.ringkas;
        g.langkah.forEach((l) => steps.push({ judul: l.judul, isi: l.isi }));
      }
    }

    if (!sources.length) {
      // Check glossary
      const foundTerm = window.MaDiData.GLOSARIUM_KAMPUS.find((it) => q.includes(it.istilah.toLowerCase()));
      if (foundTerm) {
        title = `Penjelasan istilah: ${foundTerm.istilah}`;
        intro = foundTerm.arti;
        steps.push({ judul: 'Tips membaca', isi: 'Penjelasan istilah muncul otomatis saat Easy Read aktif' });
      } else {
        title = 'Belum ada di pengumuman tersimpan';
        intro = 'Aksara tidak menebak tanpa sumber, unggah dulu lewat Aksara Hub';
        steps.push({ judul: '1. Unggah pengumuman', isi: 'Buka Aksara Hub lalu pilih Scan, Docs, Teks, atau View' });
        steps.push({ judul: '2. Buka Panduan', isi: 'Lihat panduan KRS, UKT, beasiswa, dan ULD di Jelajahi' });
      }
    }

    return { title, intro, steps, sources };
  }

  async function ekstrakDenganGemini(payload) {
    const apiKey = window.MaDiStorage.getGeminiKey();
    if (!apiKey) return null;

    const prompt = `Kamu adalah asisten aksesibilitas AKSARA untuk mahasiswa disabilitas di Indonesia.
Ubah pengumuman kampus berikut menjadi JSON terstruktur dengan TEPAT enam kolom: TUJUAN, KELAYAKAN, PERSYARATAN, LANGKAH, KONTAK, TANGGAL.
ATURAN KETAT:
1. Jangan mengarang atau menebak detail yang tidak ada. Jika tidak ada di sumber, isi "isi": "" dan "kutipanSumber": "".
2. "kutipanSumber" harus kutipan persis dari teks asli untuk Cek Sumber.
3. Buat "ringkasanSederhana" dalam gaya Easy Read (kalimat pendek, bahasa sederhana).
4. Jika ada tenggat, isi "tanggalTenggat" format YYYY-MM-DD, atau null jika tidak ada.
5. Pilih "kategoriId": 1 (Informasi), 2 (Bantuan), 3 (Fasilitas), atau 4 (Akademik).

Balas hanya JSON valid:
{"judul":"","kategoriId":1,"teksAsli":"","ringkasanSederhana":"","kolom":[{"jenis":"TUJUAN","isi":"","kutipanSumber":""},{"jenis":"KELAYAKAN","isi":"","kutipanSumber":""},{"jenis":"PERSYARATAN","isi":"","kutipanSumber":""},{"jenis":"LANGKAH","isi":"","kutipanSumber":""},{"jenis":"KONTAK","isi":"","kutipanSumber":""},{"jenis":"TANGGAL","isi":"","kutipanSumber":""}],"tanggalTenggat":null,"catatanTenggat":""}`;

    const parts = [{ text: prompt }];
    if (payload.text) parts.push({ text: `Teks pengumuman:\n${payload.text}` });
    if (payload.base64Data && payload.mimeType) {
      parts.push({ inlineData: { mimeType: payload.mimeType, data: payload.base64Data } });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
      })
    });
    if (!res.ok) throw new Error(`Permintaan Gemini gagal (${res.status}). Periksa kunci API di Pengaturan.`);
    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Respons Gemini kosong.');
    const parsed = JSON.parse(rawText);
    return {
      judul: parsed.judul || payload.judul || 'Pengumuman Kampus',
      kategoriId: Number(parsed.kategoriId) || 1,
      teksAsli: parsed.teksAsli || payload.text || '',
      ringkasanSederhana: parsed.ringkasanSederhana || '',
      kolom: parsed.kolom || [],
      pengingat:
        parsed.tanggalTenggat && /^\d{4}-\d{2}-\d{2}$/.test(parsed.tanggalTenggat)
          ? [{ tanggalTenggat: parsed.tanggalTenggat, catatan: parsed.catatanTenggat || parsed.judul || 'Tenggat' }]
          : []
    };
  }

  async function bacaFileDokumen(file) {
    if (!file) return '';
    if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
      return await file.text();
    }
    const buf = await file.arrayBuffer();
    const raw = new TextDecoder('latin1').decode(buf);
    const matches = [];
    const regex = /\(([^()\\]{3,200})\)\s*Tj/g;
    let m;
    while ((m = regex.exec(raw)) !== null) {
      const cleaned = m[1].replace(/[^\x20-\x7E\u00A0-\u00FF]/g, ' ').trim();
      if (cleaned && /[a-zA-Z]{2,}/.test(cleaned)) matches.push(cleaned);
    }
    return matches.join(' ').replace(/\s+/g, ' ').trim();
  }

  function buatDrafTanyaPengirim(pengumuman, jenis) {
    const def = window.MaDiData.KOLOM_DEFINISI.find((d) => d.jenis === jenis);
    const namaKolom = def ? def.label.toLowerCase() : 'informasi tambahan';
    const pertanyaanKhusus = {
      TUJUAN: 'tujuan atau maksud utama dari pengumuman tersebut',
      KELAYAKAN: 'siapa saja mahasiswa yang memenuhi syarat untuk mengikuti pengumuman tersebut',
      PERSYARATAN: 'berkas atau persyaratan apa saja yang perlu disiapkan',
      LANGKAH: 'langkah pendaftaran atau pelaksanaan secara berurutan',
      KONTAK: 'kontak resmi (nama bagian, email, atau nomor yang bisa dihubungi) jika ada pertanyaan',
      TANGGAL: 'tanggal pelaksanaan dan batas akhir (tenggat) resminya'
    };
    const detail = pertanyaanKhusus[jenis] || namaKolom;
    return `Halo Bapak/Ibu/Admin,\n\nSaya ingin menanyakan informasi terkait pengumuman "${pengumuman.judul}". Pada pengumuman yang saya terima, bagian ${namaKolom} belum disebutkan secara jelas.\n\nMohon informasi mengenai ${detail}. Terima kasih banyak atas bantuannya.`;
  }

  return {
    normalisasi,
    kutipanCocok,
    temukanIstilah,
    parseTanggalDariTeks,
    ekstrakLokal,
    jawabBantuanLokal,
    ekstrakDenganGemini,
    bacaFileDokumen,
    buatDrafTanyaPengirim
  };
})();
