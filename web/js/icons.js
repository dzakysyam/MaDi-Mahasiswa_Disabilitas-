/* ==========================================================================
   AKSARA / MaDi Crisp Vector Icons, Ribbon Logo & Illustrations
   - Unique SVG gradient IDs per instance (prevents hidden-SVG gradient loss)
   - Zero emoji clutter: pure vector avatars, flame icons, and UI illustrations
   ========================================================================== */

window.MaDiIcons = (function () {
  let uid = 0;

  /** Exact Aksara ribbon "A" logo from Proposal cover & Figma Appendix 7 */
  function logoSvg(withBg) {
    const id = ++uid;
    const bg = withBg
      ? `<rect x="0" y="0" width="100" height="100" rx="26" fill="url(#akBg${id})"/>`
      : '';
    return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Logo Aksara MaDi">
        <defs>
          <linearGradient id="akBg${id}" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#3B7BFF"/>
            <stop offset="100%" stop-color="#1B4EF5"/>
          </linearGradient>
          <linearGradient id="akLegL${id}" x1="24" y1="80" x2="52" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#B9CCFF"/>
            <stop offset="100%" stop-color="#FFFFFF"/>
          </linearGradient>
          <linearGradient id="akLegR${id}" x1="48" y1="20" x2="78" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="100%" stop-color="#DCE6FF"/>
          </linearGradient>
          <linearGradient id="akBar${id}" x1="30" y1="62" x2="70" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFB020"/>
            <stop offset="100%" stop-color="#FF6A00"/>
          </linearGradient>
        </defs>
        ${bg}
        <!-- Subtle shadow behind ribbon -->
        <g transform="translate(1.5 2.5)" stroke="#102CA8" stroke-opacity="0.35" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <line x1="26" y1="78" x2="50" y2="23"/>
          <line x1="50" y1="23" x2="74" y2="78"/>
        </g>
        <!-- Ribbon legs -->
        <line x1="26" y1="78" x2="50" y2="23" stroke="url(#akLegL${id})" stroke-width="15" stroke-linecap="round"/>
        <line x1="50" y1="23" x2="74" y2="78" stroke="url(#akLegR${id})" stroke-width="15" stroke-linecap="round"/>
        <!-- Iconic orange horizontal crossbar -->
        <line x1="31" y1="60" x2="69" y2="60" stroke="url(#akBar${id})" stroke-width="13.5" stroke-linecap="round"/>
        <!-- Subtle top highlight -->
        <circle cx="50" cy="23" r="3.2" fill="#FFFFFF" fill-opacity="0.85"/>
      </svg>`;
  }

  /** Crisp vector avatars (replaces generic emojis, matching Proposal Step 1) */
  function avatarSvg(avatarId) {
    const palettes = {
      biru: { bg: '#EBF3FF', fg: '#1B4EF5', accent: '#60A5FA' },
      hijau: { bg: '#ECFDF3', fg: '#067647', accent: '#34D399' },
      oranye: { bg: '#FFF4E6', fg: '#C2410C', accent: '#FB923C' },
      ungu: { bg: '#F4F1FF', fg: '#6941C6', accent: '#A78BFA' },
      teal: { bg: '#ECFDFF', fg: '#0E7090', accent: '#22D3EE' }
    };
    const p = palettes[avatarId] || palettes.biru;
    return `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="width:100%;height:100%;display:block;">
        <circle cx="32" cy="32" r="32" fill="${p.bg}"/>
        <circle cx="32" cy="24" r="11" fill="${p.fg}"/>
        <path d="M14 54c2-11 9-16 18-16s16 5 18 16" fill="${p.accent}"/>
        <path d="M22 54c1.5-7 5-10 10-10s8.5 3 10 10" fill="${p.fg}"/>
      </svg>`;
  }

  const paths = {
    beranda: `<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/>`,
    jelajahi: `<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="currentColor" stroke="none"/>`,
    tambah: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`,
    riwayat: `<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>`,
    profil: `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
    atur: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/>`,
    kembali: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
    chevron: `<polyline points="9 18 15 12 9 6"/>`,
    cek: `<polyline points="20 6 9 17 4 12"/>`,
    cari: `<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>`,
    mata: `<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>`,
    telinga: `<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>`,
    buku: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>`,
    bohlam: `<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>`,
    sumber: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>`,
    info: `<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>`,
    kalender: `<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>`,
    ubah: `<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>`,
    hapus: `<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>`,
    suara: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`,
    kamera: `<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>`,
    video: `<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>`,
    pesan: `<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>`,
    kirim: `<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>`,
    salin: `<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
    peringatan: `<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
    mode: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M6.34 17.66l-1.41 1.41"/><path d="M19.07 4.93l-1.41 1.41"/>`,
    spark: `<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/>`,
    kampus: `<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>`,
    fasilitas: `<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M15 9h.01"/><path d="M15 15h.01"/>`,
    bantuan: `<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
    unduh: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>`,
    unggah: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>`,
    panah: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
    bell: `<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>`,
    api: `<path d="M12 2c.6 3.5-2 5.5-2 8a4 4 0 0 0 8 0c0-3.2-2.2-5.4-3-8-.5 1.8-1.8 2.6-3 0z" fill="currentColor" stroke="none"/><path d="M12 22a7 7 0 0 1-7-7c0-3.5 2.4-6.3 5-9 .5 2 1.8 3.2 3 4 1.5-1.2 2.4-2.8 2.4-4.5 2.2 2.4 3.6 5.4 3.6 9.5a7 7 0 0 1-7 7z"/>`,
    bahasa: `<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`,
    teks: `<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>`
  };

  function icon(name, size) {
    const s = size || 20;
    const body = paths[name] || paths.info;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function samplePosterSvg() {
    const id = ++uid;
    return `
      <svg viewBox="0 0 420 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Contoh poster Seminar dan Workshop Kampus" style="width:100%;max-width:370px;border-radius:16px;border:1px solid var(--border);display:block;margin:0 auto;">
        <defs>
          <linearGradient id="pBg${id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1B4EF5"/>
            <stop offset="100%" stop-color="#3B7BFF"/>
          </linearGradient>
        </defs>
        <rect width="420" height="250" rx="16" fill="url(#pBg${id})"/>
        <circle cx="372" cy="36" r="62" fill="#FFB020" fill-opacity="0.24"/>
        <rect x="24" y="22" width="124" height="25" rx="12" fill="#FFB020"/>
        <text x="86" y="39" text-anchor="middle" fill="#101828" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="800">INFO KAMPUS</text>
        <text x="24" y="82" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="21" font-weight="800">SEMINAR &amp; WORKSHOP</text>
        <text x="24" y="108" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="21" font-weight="800">KAMPUS INKLUSIF 2026</text>
        <text x="24" y="136" fill="#E0EAFF" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600">Terbuka untuk mahasiswa aktif semua jurusan (S1/D3)</text>
        <rect x="24" y="154" width="372" height="74" rx="12" fill="#FFFFFF" fill-opacity="0.16"/>
        <text x="38" y="177" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700">Syarat: Membawa KTM &amp; mengisi formulir pendaftaran</text>
        <text x="38" y="197" fill="#FEF0C7" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700">Pendaftaran: bit.ly/workshop-kampus-2026</text>
        <text x="38" y="216" fill="#D1E9FF" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600">Jadwal &amp; Lokasi: teks terlalu kecil di poster asli</text>
      </svg>`;
  }

  function helpBotIllustration() {
    return `
      <svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="width:200px;max-width:100%;display:block;margin:8px auto;">
        <circle cx="120" cy="82" r="64" fill="#EEF4FF"/>
        <rect x="74" y="42" width="92" height="72" rx="22" fill="#FFFFFF" stroke="#1B4EF5" stroke-width="3"/>
        <circle cx="102" cy="74" r="6.5" fill="#1B4EF5"/>
        <circle cx="138" cy="74" r="6.5" fill="#1B4EF5"/>
        <path d="M104 92c5 6 27 6 32 0" fill="none" stroke="#FF7A00" stroke-width="4" stroke-linecap="round"/>
        <line x1="120" y1="42" x2="120" y2="28" stroke="#1B4EF5" stroke-width="3" stroke-linecap="round"/>
        <circle cx="120" cy="24" r="5" fill="#FF7A00"/>
        <rect x="150" y="26" width="54" height="24" rx="12" fill="#1B4EF5"/>
        <text x="177" y="42" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700">Tanya</text>
      </svg>`;
  }

  function onboardingIllustration(step) {
    if (step === 0) {
      return `
        <svg viewBox="0 0 280 164" xmlns="http://www.w3.org/2000/svg" class="onboarding-slide-art" aria-hidden="true">
          <circle cx="140" cy="82" r="68" fill="#EEF4FF"/>
          <rect x="64" y="30" width="108" height="104" rx="16" fill="#FFFFFF" stroke="#1B4EF5" stroke-width="2.5"/>
          <rect x="78" y="46" width="54" height="10" rx="5" fill="#1B4EF5"/>
          <rect x="78" y="64" width="80" height="8" rx="4" fill="#B9D0FF"/>
          <rect x="78" y="80" width="68" height="8" rx="4" fill="#D8E1EE"/>
          <rect x="78" y="96" width="76" height="8" rx="4" fill="#D8E1EE"/>
          <rect x="78" y="112" width="46" height="10" rx="5" fill="#FF7A00"/>
          <circle cx="192" cy="82" r="30" fill="#1B4EF5"/>
          <polyline points="180 82 189 91 205 73" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    }
    if (step === 1) {
      return `
        <svg viewBox="0 0 280 164" xmlns="http://www.w3.org/2000/svg" class="onboarding-slide-art" aria-hidden="true">
          <circle cx="140" cy="82" r="68" fill="#EEF4FF"/>
          <rect x="44" y="34" width="90" height="44" rx="14" fill="#FFFFFF" stroke="#1B4EF5" stroke-width="2.5"/>
          <text x="89" y="62" text-anchor="middle" fill="#1B4EF5" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="800">A+</text>
          <rect x="146" y="34" width="90" height="44" rx="14" fill="#0C111D" stroke="#FFD60A" stroke-width="2.5"/>
          <text x="191" y="61" text-anchor="middle" fill="#FFD60A" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800">KONTRAS</text>
          <rect x="44" y="90" width="192" height="42" rx="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
          <circle cx="70" cy="111" r="11" fill="#067647"/>
          <polyline points="65 111 69 115 76 107" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="92" y="103" width="112" height="7" rx="3.5" fill="#101828"/>
          <rect x="92" y="116" width="76" height="6" rx="3" fill="#94A3B8"/>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 280 164" xmlns="http://www.w3.org/2000/svg" class="onboarding-slide-art" aria-hidden="true">
        <circle cx="140" cy="82" r="68" fill="#EEF4FF"/>
        <rect x="46" y="28" width="188" height="32" rx="12" fill="#FFFFFF" stroke="#1B4EF5" stroke-width="2"/>
        <circle cx="66" cy="44" r="7" fill="#1B4EF5"/>
        <rect x="82" y="40" width="118" height="8" rx="4" fill="#101828"/>
        <rect x="46" y="68" width="188" height="32" rx="12" fill="#ECFDF3" stroke="#067647" stroke-width="2"/>
        <circle cx="66" cy="84" r="7" fill="#067647"/>
        <rect x="82" y="80" width="130" height="8" rx="4" fill="#067647"/>
        <rect x="46" y="108" width="188" height="30" rx="12" fill="#FEF6DC" stroke="#F5B041" stroke-width="2"/>
        <circle cx="66" cy="123" r="6.5" fill="#B54708"/>
        <rect x="82" y="119" width="102" height="8" rx="4" fill="#8A3A06"/>
      </svg>`;
  }

  return { logoSvg, avatarSvg, icon, samplePosterSvg, helpBotIllustration, onboardingIllustration };
})();
