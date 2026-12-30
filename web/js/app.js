/* ==========================================================================
   MaDi Responsive Web Application Controller
   1-to-1 Faithful Match to Proposal STACK 2026 Appendix 7 + MaDi CRUD
   Zero em-dashes, WCAG 2.2 AA accessible, responsive Desktop/Tablet/Mobile
   ========================================================================== */

(function () {
  const { icon, logoSvg, avatarSvg, samplePosterSvg, helpBotIllustration, onboardingIllustration } = window.MaDiIcons;
  const Data = window.MaDiData;
  const Store = window.MaDiStorage;
  const Parser = window.MaDiParser;
  const A11y = window.MaDiA11y;

  const state = {
    view: 'beranda', // beranda | jelajahi | panduan | hub | hub-tool | form | bantuan | riwayat | detail | profil | baca-nyaman | pengaturan-lengkap
    prevView: 'beranda',
    detailId: null,
    editId: null,
    draftForm: null,
    guideId: null,
    hubTool: null, // scan | docs | teks | view
    scanDraft: null,
    docsDraft: null,
    viewTab: 'video', // video | voicenote
    viewTranscriptSearch: '',
    riwayatFilter: { kata: '', kategoriId: null },
    jelajahiFilter: { kata: '', kategori: 'Semua' },
    highlightedQuote: null,
    chatMessages: [],
    chatStarted: false,
    // Onboarding: -1 = Splash, 0..2 = Slides, 3..7 = Personalisasi Step 1..5
    obStage: -1,
    obDraft: null
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function asalInfo(asalId) {
    return Data.ASAL_LIST.find((a) => a.id === asalId) || { id: 'TEKS', label: 'MaDiTeks · Teks tempelan', singkat: 'Teks' };
  }

  function resultHeadingByAsal(asalId) {
    if (asalId === 'INSTAGRAM') return 'Hasil MaDiScan';
    if (asalId === 'PDF') return 'Hasil MaDiDocs';
    if (asalId === 'AUDIO_VIDEO') return 'Hasil MaDiView';
    return 'Hasil MaDiTeks';
  }

  function historyCtaByAsal(p) {
    const kosong = Store.jumlahTidakDisebutkan(p);
    if (p.asal === 'INSTAGRAM' || kosong > 0) return { label: 'Periksa hasil pindai', ikon: 'cari' };
    if (p.asal === 'PDF') return { label: 'Lanjutkan persiapan', ikon: 'buku' };
    if (p.asal === 'AUDIO_VIDEO') return { label: 'Buka transkrip', ikon: 'video' };
    return { label: 'Buka kartu informasi', ikon: 'sumber' };
  }

  function activeProfileBadges(p) {
    const tags = [];
    if (p.butuhPenglihatan) tags.push('Penglihatan');
    if (p.butuhPendengaran) tags.push('Pendengaran');
    if (p.butuhMembaca) tags.push('Membaca');
    if (p.butuhPemahaman) tags.push('Pemahaman');
    return tags;
  }

  // ==================== SHELL & NAVIGATION ====================
  function initShell() {
    document.getElementById('sidebar-logo').innerHTML = logoSvg(true);
    document.getElementById('mobile-logo').innerHTML = logoSvg(true);

    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = icon(el.getAttribute('data-icon'), 21);
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.getAttribute('data-nav')));
    });

    document.getElementById('quick-size-btn').addEventListener('click', () => {
      const p = Store.getPengguna();
      const order = ['KECIL', 'SEDANG', 'BESAR'];
      p.ukuranTeks = order[(order.indexOf(p.ukuranTeks) + 1) % order.length];
      Store.savePengguna(p);
      A11y.applyTheme(p);
      updateSidebarProfile();
      A11y.notify(`Ukuran teks: ${p.ukuranTeks.toLowerCase()}`, 'ok', false);
    });

    document.getElementById('quick-mode-btn').addEventListener('click', () => {
      const p = Store.getPengguna();
      const order = ['TERANG', 'REDUP', 'GELAP'];
      p.mode = order[(order.indexOf(p.mode) + 1) % order.length];
      Store.savePengguna(p);
      A11y.applyTheme(p);
      updateSidebarProfile();
      A11y.notify(`Mode layar: ${p.mode.toLowerCase()}`, 'ok', false);
    });

    // Sidebar collapse/expand toggle (persisted)
    initSidebarToggle();

    A11y.bindTtsBar();
    bindKeyboardShortcuts();
  }

  function applySidebarState(closed) {
    const shell = document.querySelector('.app-shell');
    const sidebar = document.getElementById('desktop-sidebar');
    const closeBtn = document.getElementById('sidebar-close-btn');
    const openBtn = document.getElementById('sidebar-open-btn');
    if (!shell || !sidebar) return;
    shell.classList.toggle('sidebar-closed', closed);
    sidebar.setAttribute('aria-hidden', closed ? 'true' : 'false');
    sidebar.inert = closed;
    if (closeBtn) closeBtn.setAttribute('aria-expanded', closed ? 'false' : 'true');
    if (openBtn) {
      openBtn.classList.toggle('hidden', !closed);
      openBtn.setAttribute('aria-expanded', closed ? 'false' : 'true');
    }
    try { localStorage.setItem('madi_web_sidebar_closed', closed ? '1' : '0'); } catch (e) {}
  }

  function toggleSidebar() {
    const shell = document.querySelector('.app-shell');
    if (!shell) return;
    const willClose = !shell.classList.contains('sidebar-closed');
    applySidebarState(willClose);
    A11y.announce(willClose ? 'Menu samping ditutup' : 'Menu samping dibuka', false);
    if (willClose) {
      const openBtn = document.getElementById('sidebar-open-btn');
      if (openBtn) openBtn.focus();
    } else {
      const closeBtn = document.getElementById('sidebar-close-btn');
      if (closeBtn) closeBtn.focus();
    }
  }

  function initSidebarToggle() {
    const closeBtn = document.getElementById('sidebar-close-btn');
    const openBtn = document.getElementById('sidebar-open-btn');
    if (closeBtn) closeBtn.addEventListener('click', toggleSidebar);
    if (openBtn) openBtn.addEventListener('click', toggleSidebar);
    let savedClosed = false;
    try { savedClosed = localStorage.getItem('madi_web_sidebar_closed') === '1'; } catch (e) {}
    applySidebarState(savedClosed);
  }

  function updateSidebarProfile() {
    const p = Store.getPengguna();
    const box = document.getElementById('sidebar-profile-summary');
    if (!box) return;
    const tags = activeProfileBadges(p);
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="avatar-circle" style="width:38px;height:38px;">${avatarSvg(p.avatar)}</span>
        <div style="min-width:0;">
          <div style="font-weight:800;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.nama)}</div>
          <div class="muted-text" style="font-size:0.76rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(tags.length ? tags.join(', ') : 'Profil aktif')}</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn btn-tonal btn-sm" id="sb-size" style="flex:1;min-height:40px;padding:6px 8px;font-size:0.8rem;">
          ${p.ukuranTeks === 'BESAR' ? 'Teks Besar' : p.ukuranTeks === 'KECIL' ? 'Teks Kecil' : 'Teks Sedang'}
        </button>
        <button type="button" class="btn btn-tonal btn-sm" id="sb-mode" style="flex:1;min-height:40px;padding:6px 8px;font-size:0.8rem;">
          ${p.mode === 'GELAP' ? 'Gelap' : p.mode === 'REDUP' ? 'Redup' : 'Terang'}
        </button>
      </div>
    `;
    box.querySelector('#sb-size').addEventListener('click', () => document.getElementById('quick-size-btn').click());
    box.querySelector('#sb-mode').addEventListener('click', () => document.getElementById('quick-mode-btn').click());
  }

  function updateNavActive() {
    let activeKey = state.view;
    if (state.view === 'detail') activeKey = state.prevView === 'beranda' ? 'beranda' : 'riwayat';
    if (state.view === 'panduan') activeKey = 'jelajahi';
    if (state.view === 'hub-tool' || state.view === 'form') activeKey = 'hub';
    if (state.view === 'baca-nyaman' || state.view === 'pengaturan-lengkap') activeKey = 'profil';

    document.querySelectorAll('[data-nav]').forEach((el) => {
      const isAct = el.getAttribute('data-nav') === activeKey;
      el.classList.toggle('active', isAct);
      if (isAct) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  }

  function navigate(view, opts) {
    const o = opts || {};
    if (['beranda', 'jelajahi', 'hub', 'bantuan', 'riwayat', 'profil'].includes(state.view)) {
      state.prevView = state.view;
    }
    state.view = view;
    if (o.detailId !== undefined) state.detailId = o.detailId;
    if (o.editId !== undefined) state.editId = o.editId;
    if (o.draftForm !== undefined) state.draftForm = o.draftForm;
    if (o.guideId !== undefined) state.guideId = o.guideId;
    if (o.hubTool !== undefined) state.hubTool = o.hubTool;
    state.highlightedQuote = null;

    updateNavActive();
    render();
    window.scrollTo({ top: 0, behavior: Store.getPengguna().gerak === 'MATIKAN' ? 'auto' : 'smooth' });
    const main = document.getElementById('main-content');
    if (main && !o.skipFocus) main.focus({ preventScroll: true });
  }

  function bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      const modal = document.getElementById('modal-root');
      if (e.key === 'Escape') {
        if (modal && !modal.classList.contains('hidden') && !modal.dataset.locked) {
          closeModal();
          return;
        }
        if (state.view === 'detail') navigate(state.prevView || 'riwayat');
        else if (state.view === 'form' || state.view === 'hub-tool') navigate('hub');
        else if (state.view === 'panduan') navigate('jelajahi');
        else if (state.view === 'baca-nyaman' || state.view === 'pengaturan-lengkap') navigate('profil');
        return;
      }

      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === '1') { e.preventDefault(); navigate('beranda'); }
      else if (key === '2') { e.preventDefault(); navigate('jelajahi'); }
      else if (key === '3') { e.preventDefault(); navigate('hub'); }
      else if (key === '4') { e.preventDefault(); navigate('bantuan'); }
      else if (key === '5') { e.preventDefault(); navigate('riwayat'); }
      else if (key === '6') { e.preventDefault(); navigate('profil'); }
      else if (key === 'b') { e.preventDefault(); toggleSidebar(); }
      else if (key === 'n') { e.preventDefault(); navigate('form', { editId: null, draftForm: null }); }
      else if (key === 'f') {
        e.preventDefault();
        navigate('riwayat', { skipFocus: true });
        setTimeout(() => {
          const inp = document.getElementById('riwayat-search');
          if (inp) inp.focus();
        }, 40);
      }
    });
  }

  // ==================== SHARED CARD COMPONENT (Proposal Page 30 History Card) ====================
  function renderHistoryCard(p) {
    const kat = Store.getKategoriById(p.kategoriId);
    const asal = asalInfo(p.asal);
    const tenggat = Store.getTenggatPengumuman(p);
    const sisa = tenggat ? Data.hariTersisa(tenggat.tanggalTenggat) : null;
    const kosong = Store.jumlahTidakDisebutkan(p);
    const cta = historyCtaByAsal(p);

    const statusLine = kosong > 0
      ? `<span class="history-warn">${icon('peringatan', 15)} Perlu diperiksa: ${kosong} bagian tidak disebutkan</span>`
      : tenggat
        ? `<p class="history-sub">${icon('kalender', 14)} Tenggat ${esc(Data.formatTanggalIndo(tenggat.tanggalTenggat))} · ${esc(Data.labelSisaHari(sisa))}</p>`
        : `<p class="history-sub">Semua 6 kolom lengkap dan siap dibaca</p>`;

    return `
      <article class="history-card">
        <div class="history-meta-top">
          <span class="history-tool-tag ${esc(p.asal)}">${esc(asal.label)}</span>
          <span class="chip chip-${kat.warna}">${esc(kat.nama)}</span>
        </div>
        <h3 class="history-title">${esc(p.judul)}</h3>
        ${statusLine}
        <button type="button" class="btn btn-tonal btn-sm btn-full" data-open-detail="${p.id}">
          ${icon(cta.ikon, 16)} ${esc(cta.label)}
        </button>
      </article>`;
  }

  function bindDetailLinks(container) {
    container.querySelectorAll('[data-open-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate('detail', { detailId: Number(btn.getAttribute('data-open-detail')) });
      });
    });
  }

  // ==================== VIEW 1: BERANDA (Proposal Page 29 Screen 1) ====================
  function renderBeranda(root) {
    const p = Store.getPengguna();
    const semua = Store.getPengumumanSemua();
    const tenggatList = Store.getTenggatTerdekat(3);
    const kategoriList = Store.getKategoriSemua();
    const streak = p.streakHari || 3;

    root.innerHTML = `
      <section aria-labelledby="beranda-title" class="stack-lg">
        <!-- Desktop Top Header matching Proposal Home top strip -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <h1 id="beranda-title" class="page-title">Halo, ${esc(p.nama)}</h1>
            <p class="page-subtitle">Info kampus ramah akses sesuai kebutuhanmu</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="home-add-cta">
            ${icon('tambah', 17)} Tambah Pengumuman
          </button>
        </div>

        <!-- Top Dashboard Row: User Streak + Preferensi side-by-side on Desktop -->
        <div class="desktop-split">
          <div class="home-user-card">
            <div class="home-user-top">
              <div class="home-user-left">
                <span class="avatar-circle">${avatarSvg(p.avatar)}</span>
                <div>
                  <div style="font-weight:800;font-size:1.02rem;">${esc(p.nama)}</div>
                  <div class="muted-text" style="font-size:0.84rem;">${esc(p.kampus || 'Universitas Gunadarma')}</div>
                </div>
              </div>
              <button type="button" class="btn btn-tonal btn-sm" id="home-go-profil" aria-label="Buka profil">
                Profil ${icon('chevron', 16)}
              </button>
            </div>

            <div class="streak-row" aria-label="Aktivitas membaca mandiri ${streak} hari">
              <span class="streak-pill">Aktif</span>
              <div class="streak-flames" aria-hidden="true">
                ${[1, 2, 3, 4, 5, 6, 7]
                  .map((d) => `<span class="flame-dot ${d <= streak ? 'lit' : ''}">${icon('api', 14)}</span>`)
                  .join('')}
              </div>
              <span style="font-size:0.84rem;font-weight:700;color:var(--muted);">${streak} hari</span>
            </div>
          </div>

          <div class="card stack" style="justify-content:space-between;">
            <div>
              <h2 class="section-title">Sesuai preferensimu</h2>
              <p class="section-sub">${esc(activeProfileBadges(p).length ? 'Kebutuhan aktif: ' + activeProfileBadges(p).join(', ') : 'Bisa diubah kapan saja')}</p>
            </div>
            <button type="button" class="btn btn-tonal btn-full" id="home-edit-pref">
              Ubah preferensi
            </button>
            <div class="muted-text" style="font-size:0.84rem;display:flex;align-items:center;gap:6px;">
              ${icon('kalender', 15)}
              <span>Pengingat H-1 sebelum tenggat · ${p.pengingatH1 ? 'aktif' : 'nonaktif'}</span>
            </div>
          </div>
        </div>

        <!-- Campus Search Bar -->
        <form id="home-search-form" class="search-wrap" role="search">
          <span class="search-icon" aria-hidden="true">${icon('cari', 18)}</span>
          <label for="home-search-input" class="sr-only">Cari informasi kampus</label>
          <input id="home-search-input" type="search" class="text-input" placeholder="Cari informasi kampus" />
        </form>

        <!-- Akses Cepat (4 Category Cards) -->
        <div>
          <div class="section-head" style="margin-top:4px;">
            <div>
              <h2 class="section-title">Akses Cepat</h2>
              <p class="section-sub">Pilih kategori layanan kampus</p>
            </div>
          </div>
          <div class="grid-4">
            ${kategoriList
              .map(
                (k) => `
              <button type="button" class="quick-cat-card" data-quick-cat="${k.id}">
                <span class="quick-cat-inner">
                  <span class="quick-cat-icon chip-${k.warna}" aria-hidden="true">${icon(k.ikon, 20)}</span>
                  <span>
                    <span class="quick-cat-name">${esc(k.nama)}</span>
                    <span class="quick-cat-desc">${esc(k.keterangan)}</span>
                  </span>
                </span>
                <span class="muted-text" aria-hidden="true">${icon('chevron', 16)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <!-- Bottom Dashboard Split: Tenggat Terdekat + Info Kampus side-by-side on Desktop -->
        <div class="desktop-split">
          <div>
            <div class="section-head" style="margin-top:4px;">
              <div>
                <h2 class="section-title">Tenggat Terdekat</h2>
                <p class="section-sub">Pengumuman yang perlu segera ditindaklanjuti</p>
              </div>
            </div>
            <div class="stack">
              ${
                tenggatList.length
                  ? tenggatList.map((it) => renderHistoryCard(it.pengumuman)).join('')
                  : `<div class="card"><p class="muted-text" style="margin:0;">Belum ada tenggat mendatang</p></div>`
              }
            </div>
          </div>

          <div>
            <div class="section-head" style="margin-top:4px;">
              <div>
                <h2 class="section-title">Info Kampus</h2>
                <p class="section-sub">Pengumuman untuk kegiatan kuliahmu</p>
              </div>
              <button type="button" class="btn btn-outline btn-sm" id="home-all-history">
                Lihat semua (${semua.length})
              </button>
            </div>
            <div class="stack">
              ${
                semua.length
                  ? semua.slice(0, 3).map(renderHistoryCard).join('')
                  : `<div class="card"><p class="muted-text" style="margin:0;">Belum ada pengumuman, mulai lewat MaDi Hub</p></div>`
              }
            </div>
          </div>
        </div>
      </section>
    `;

    root.querySelector('#home-add-cta').addEventListener('click', () => navigate('hub'));
    root.querySelector('#home-go-profil').addEventListener('click', () => navigate('profil'));
    root.querySelector('#home-edit-pref').addEventListener('click', () => navigate('baca-nyaman'));
    root.querySelector('#home-all-history').addEventListener('click', () => navigate('riwayat'));

    root.querySelector('#home-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.riwayatFilter.kata = root.querySelector('#home-search-input').value.trim();
      state.riwayatFilter.kategoriId = null;
      navigate('riwayat');
    });

    root.querySelectorAll('[data-quick-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.riwayatFilter.kategoriId = Number(btn.getAttribute('data-quick-cat'));
        state.riwayatFilter.kata = '';
        navigate('riwayat');
      });
    });

    bindDetailLinks(root);
  }

  // ==================== VIEW 2: JELAJAHI (Proposal Page 29 Screens 2-3) ====================
  function renderJelajahi(root) {
    const q = state.jelajahiFilter.kata.toLowerCase();
    const cat = state.jelajahiFilter.kategori;
    const saved = new Set(Store.getSavedGuides());

    const guides = Data.PANDUAN_KAMPUS.filter((g) => {
      if (cat !== 'Semua' && g.kategori !== cat) return false;
      if (!q) return true;
      return (
        g.judul.toLowerCase().includes(q) ||
        g.ringkas.toLowerCase().includes(q) ||
        g.langkah.some((l) => l.isi.toLowerCase().includes(q))
      );
    });

    root.innerHTML = `
      <section aria-labelledby="jelajahi-title" class="stack-lg">
        <div>
          <h1 id="jelajahi-title" class="page-title">Jelajahi</h1>
          <p class="page-subtitle">Info dan layanan kampus sesuai kebutuhanmu</p>
        </div>

        <div class="search-wrap">
          <span class="search-icon" aria-hidden="true">${icon('cari', 18)}</span>
          <label for="jelajahi-search" class="sr-only">Cari topik atau layanan kampus</label>
          <input id="jelajahi-search" type="search" class="text-input" placeholder="Cari topik atau layanan kampus" value="${esc(state.jelajahiFilter.kata)}" />
        </div>

        <!-- Akses & Pahami (Exact 2-card row from Page 29 Explore) -->
        <div>
          <h2 class="section-title" style="margin-bottom:10px;">Akses &amp; pahami</h2>
          <div class="grid-2">
            <button type="button" class="hub-tool-card scan" style="min-height:132px;" id="exp-go-hub">
              <span class="hub-tool-icon">${icon('unggah', 24)}</span>
              <strong style="font-size:1rem;color:var(--text);">Unggah MaDi</strong>
              <span class="muted-text" style="font-size:0.84rem;">Foto, dokumen, atau video</span>
            </button>
            <button type="button" class="hub-tool-card teks" style="min-height:132px;" id="exp-go-teks">
              <span class="hub-tool-icon">${icon('sumber', 24)}</span>
              <strong style="font-size:1rem;color:var(--text);">MaDiTeks</strong>
              <span class="muted-text" style="font-size:0.84rem;">Tempel &amp; ringkas teks</span>
            </button>
          </div>
        </div>

        <!-- Cari berdasarkan topik -->
        <div>
          <h2 class="section-title" style="margin-bottom:10px;">Cari berdasarkan topik</h2>
          <div class="segmented-group" role="group" aria-label="Filter topik">
            ${['Semua', 'Akademik', 'Bantuan']
              .map(
                (t) => `
              <button type="button" class="seg-btn" data-guide-cat="${t}" aria-pressed="${cat === t}">
                ${cat === t ? icon('cek', 15) : ''}
                <span>${t}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <!-- Baca & pahami -->
        <div>
          <h2 class="section-title" style="margin-bottom:10px;">Baca &amp; pahami</h2>
          <div class="grid-cards">
            ${
              guides.length
                ? guides
                    .map(
                      (g) => `
                  <article class="card stack">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                      <span class="chip chip-${g.warna}">PANDUAN ${esc(g.kategori.toUpperCase())}</span>
                      <span class="muted-text" style="font-size:0.8rem;font-weight:600;">${esc(g.durasi)}${saved.has(g.id) ? ' · Tersimpan' : ''}</span>
                    </div>
                    <h3 style="margin:0;font-size:1.12rem;font-weight:800;">${esc(g.judul)}</h3>
                    <p class="muted-text" style="margin:0;font-size:0.92rem;">${esc(g.ringkas)}</p>
                    <button type="button" class="btn btn-tonal btn-sm btn-full" data-open-guide="${g.id}">
                      ${icon('buku', 16)} Baca panduan
                    </button>
                  </article>`
                    )
                    .join('')
                : `<div class="card"><p class="muted-text" style="margin:0;">Tidak ada panduan cocok</p></div>`
            }
          </div>
        </div>
      </section>
    `;

    root.querySelector('#exp-go-hub').addEventListener('click', () => navigate('hub'));
    root.querySelector('#exp-go-teks').addEventListener('click', () => navigate('hub-tool', { hubTool: 'teks' }));
    root.querySelector('#jelajahi-search').addEventListener('input', (e) => {
      state.jelajahiFilter.kata = e.target.value;
      renderJelajahi(root);
      const inp = document.getElementById('jelajahi-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    root.querySelectorAll('[data-guide-cat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.jelajahiFilter.kategori = b.getAttribute('data-guide-cat');
        renderJelajahi(root);
      });
    });
    root.querySelectorAll('[data-open-guide]').forEach((b) => {
      b.addEventListener('click', () => navigate('panduan', { guideId: b.getAttribute('data-open-guide') }));
    });
  }

  function renderPanduanDetail(root) {
    const g = Data.PANDUAN_KAMPUS.find((x) => x.id === state.guideId);
    if (!g) { navigate('jelajahi'); return; }
    const isSaved = Store.getSavedGuides().includes(g.id);

    root.innerHTML = `
      <section aria-labelledby="guide-title" class="stack-lg">
        <div>
          <button type="button" class="btn btn-outline btn-sm" id="guide-back">${icon('kembali', 17)} Kembali</button>
        </div>
        <div>
          <span class="chip chip-${g.warna}">PANDUAN ${esc(g.kategori.toUpperCase())}</span>
          <h1 id="guide-title" class="page-title" style="margin-top:10px;">${esc(g.judul)}</h1>
        </div>

        <button type="button" class="btn btn-primary btn-full" id="guide-listen">
          ${icon('suara', 19)} Dengarkan artikel
        </button>

        <div class="stack">
          ${g.langkah
            .map(
              (l) => `
            <div class="card">
              <h2 style="margin:0 0 6px;font-size:1.05rem;font-weight:800;">${esc(l.judul)}</h2>
              <p style="margin:0;color:var(--muted);line-height:1.6;">${esc(l.isi)}</p>
            </div>`
            )
            .join('')}
          <div class="card card-tint">
            <strong style="color:var(--tint-text);font-size:0.9rem;">Kontak layanan</strong>
            <p style="margin:4px 0 0;font-weight:600;">${esc(g.kontak)}</p>
          </div>
        </div>

        <div class="stack">
          <button type="button" class="btn btn-tonal btn-full" id="guide-save" aria-pressed="${isSaved}">
            ${icon('cek', 17)} ${isSaved ? 'Panduan tersimpan' : 'Simpan panduan'}
          </button>
          <button type="button" class="btn btn-outline btn-full" id="guide-ask-chat">
            ${icon('pesan', 17)} Tanya lebih lanjut di Bantuan Chat
          </button>
        </div>
      </section>
    `;

    root.querySelector('#guide-back').addEventListener('click', () => navigate('jelajahi'));
    root.querySelector('#guide-listen').addEventListener('click', () => {
      const full = `${g.judul}. ${g.langkah.map((l) => `${l.judul}. ${l.isi}`).join('. ')}. Kontak: ${g.kontak}`;
      A11y.speak(full, g.judul);
    });
    root.querySelector('#guide-save').addEventListener('click', () => {
      const s = Store.toggleSavedGuide(g.id);
      A11y.notify(s ? 'Panduan disimpan' : 'Panduan dihapus', 'ok', false);
      renderPanduanDetail(root);
    });
    root.querySelector('#guide-ask-chat').addEventListener('click', () => {
      state.chatStarted = true;
      submitChatQuestion(`Jelaskan ${g.judul}`);
      navigate('bantuan');
    });
  }

  // ==================== VIEW 3: MADI HUB ====================
  function renderHub(root) {
    root.innerHTML = `
      <section aria-labelledby="hub-title" class="stack-lg">
        <div>
          <h1 id="hub-title" class="page-title">MaDi Hub</h1>
          <p class="page-subtitle">Pilih foto, dokumen, video, atau teks untuk diringkas</p>
        </div>

        <!-- 4 Tool Cards (4-col wide desktop, 2x2 tablet/mobile) -->
        <div class="grid-4">
          <button type="button" class="hub-tool-card scan" data-open-tool="scan">
            <span class="hub-tool-icon">${icon('kamera', 26)}</span>
            <h2 class="hub-tool-title">MaDiScan</h2>
            <p class="hub-tool-desc">Foto poster jadi teks yang bisa dibaca</p>
            <span class="hub-tool-cta">Pindai poster ${icon('kamera', 15)}</span>
          </button>

          <button type="button" class="hub-tool-card docs" data-open-tool="docs">
            <span class="hub-tool-icon">${icon('buku', 26)}</span>
            <h2 class="hub-tool-title">MaDiDocs</h2>
            <p class="hub-tool-desc">Temukan inti dan syarat dalam dokumen</p>
            <span class="hub-tool-cta">Ringkas dokumen ${icon('sumber', 15)}</span>
          </button>

          <button type="button" class="hub-tool-card view" data-open-tool="view">
            <span class="hub-tool-icon">${icon('video', 26)}</span>
            <h2 class="hub-tool-title">MaDiView</h2>
            <p class="hub-tool-desc">Baca isi video dan voice note lewat transkrip dan ringkasan</p>
            <span class="hub-tool-cta">Pilih video ${icon('video', 15)}</span>
          </button>

          <button type="button" class="hub-tool-card teks" data-open-tool="teks">
            <span class="hub-tool-icon">${icon('sumber', 26)}</span>
            <h2 class="hub-tool-title">MaDiTeks</h2>
            <p class="hub-tool-desc">Ringkas pengumuman dari grup kampus</p>
            <span class="hub-tool-cta">Tempel teks ${icon('ubah', 15)}</span>
          </button>
        </div>

        <div class="stack">
          <h2 class="section-title">Lanjutkan dari hasil sebelumnya</h2>
          <button type="button" class="btn btn-outline btn-full" id="hub-open-history">
            ${icon('riwayat', 18)} Buka riwayat
          </button>
          <button type="button" class="btn btn-tonal btn-full" id="hub-manual-crud">
            ${icon('ubah', 18)} Tambah manual lewat formulir 6 kolom
          </button>
        </div>
      </section>
    `;

    root.querySelector('#hub-open-history').addEventListener('click', () => navigate('riwayat'));
    root.querySelector('#hub-manual-crud').addEventListener('click', () =>
      navigate('form', { editId: null, draftForm: null })
    );
    root.querySelectorAll('[data-open-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scanDraft = null;
        state.docsDraft = null;
        navigate('hub-tool', { hubTool: btn.getAttribute('data-open-tool') });
      });
    });
  }

  // ==================== HUB TOOLS ====================
  function renderHubTool(root) {
    if (state.hubTool === 'scan') return renderMaDiScan(root);
    if (state.hubTool === 'docs') return renderMaDiDocs(root);
    if (state.hubTool === 'teks') return renderMaDiTeks(root);
    if (state.hubTool === 'view') return renderMaDiView(root);
    navigate('hub');
  }

  // ---- MaDiScan ----
  function renderMaDiScan(root) {
    const draft = state.scanDraft;
    root.innerHTML = `
      <section aria-labelledby="scan-title" class="stack-lg">
        <div>
          <button type="button" class="btn btn-outline btn-sm" id="scan-back">${icon('kembali', 17)} Kembali ke Hub</button>
        </div>

        ${
          !draft
            ? `
          <div>
            <h1 id="scan-title" class="page-title">Pindai poster kampus</h1>
            <p class="page-subtitle">Unggah foto poster atau coba poster contoh</p>
          </div>

          <div class="scanner-dark-box">
            <div class="scanner-frame-inner">
              ${samplePosterSvg()}
            </div>
            <div class="btn-row" style="justify-content:center;">
              <label class="btn btn-primary" for="scan-file-input" tabindex="0">
                ${icon('unggah', 18)} Upload foto disini
              </label>
              <input id="scan-file-input" type="file" accept="image/*" class="sr-only" />
              <button type="button" class="btn btn-tonal" id="scan-use-sample">
                ${icon('kamera', 18)} Pakai poster contoh
              </button>
            </div>
            <span style="font-size:0.84rem;color:rgba(255,255,255,0.82);">Pastikan tulisan jelas, foto tetap di perangkatmu</span>
          </div>`
            : renderScanReview(draft)
        }
      </section>
    `;

    root.querySelector('#scan-back').addEventListener('click', () => navigate('hub'));

    if (!draft) {
      root.querySelector('#scan-use-sample').addEventListener('click', () => {
        const s = Data.SAMPLE_HUB.scanPoster;
        state.scanDraft = {
          previewUrl: null,
          judul: s.judul,
          kategoriId: s.kategoriId,
          asal: s.asal,
          teksAsli: s.teksAsli,
          ringkasanSederhana: s.ringkasanSederhana,
          unreadableNote: s.unreadableNote,
          kolom: Data.KOLOM_DEFINISI.map((d) => ({
            jenis: d.jenis,
            isi: s.kolom[d.jenis]?.isi || '',
            kutipanSumber: s.kolom[d.jenis]?.kutipanSumber || ''
          })),
          pengingat: []
        };
        renderMaDiScan(root);
      });

      root.querySelector('#scan-file-input').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          const dataUrl = reader.result;
          const base64 = String(dataUrl).split(',')[1];
          if (Store.getGeminiKey()) {
            A11y.notify('Memproses poster dengan Gemini API...', 'ok', false);
            try {
              const res = await Parser.ekstrakDenganGemini({
                base64Data: base64,
                mimeType: file.type || 'image/jpeg',
                judul: file.name.replace(/\.[^.]+$/, '')
              });
              state.scanDraft = Object.assign({ previewUrl: dataUrl, asal: 'INSTAGRAM', unreadableNote: '' }, res);
              renderMaDiScan(root);
              return;
            } catch (err) {
              A11y.notify(err.message, 'warn', false);
            }
          }
          state.scanDraft = {
            previewUrl: dataUrl,
            judul: file.name.replace(/\.[^.]+$/, ''),
            kategoriId: 1,
            asal: 'INSTAGRAM',
            teksAsli: '',
            ringkasanSederhana: '',
            unreadableNote: 'Mode offline aktif: salin teks yang terlihat di poster lalu tekan Ekstrak ke 6 Kolom. Bagian yang tidak terbaca boleh dikosongkan.',
            kolom: Data.KOLOM_DEFINISI.map((d) => ({ jenis: d.jenis, isi: '', kutipanSumber: '' })),
            pengingat: []
          };
          renderMaDiScan(root);
        };
        reader.readAsDataURL(file);
      });
    } else {
      bindScanReview(root, draft);
    }
  }

  function renderScanReview(draft) {
    const missing = draft.kolom.filter((k) => !k.isi || !k.isi.trim()).length;
    return `
      <div>
        <h1 id="scan-title" class="page-title">Periksa sebelum digunakan</h1>
        <p class="page-subtitle">Cocokkan hasil pindai dengan poster asli</p>
      </div>

      <div class="card" style="text-align:center;">
        ${draft.previewUrl ? `<img src="${draft.previewUrl}" alt="Foto poster yang dipindai" style="max-width:100%;max-height:280px;border-radius:14px;"/>` : samplePosterSvg()}
        <p class="muted-text" style="margin:8px 0 0;font-size:0.82rem;">Foto asli · Contoh hasil pemindaian</p>
      </div>

      ${
        draft.unreadableNote || missing > 0
          ? `
        <div class="card card-warn">
          <strong>${icon('peringatan', 17)} Ada informasi yang belum terbaca (${missing} bagian kosong)</strong>
          <p style="margin:6px 0 0;font-size:0.92rem;">${esc(draft.unreadableNote || 'Bagian kosong ditandai Tidak disebutkan tanpa tebakan')}</p>
        </div>`
          : ''
      }

      <div class="card stack">
        <div class="field-group">
          <label class="field-label" for="scan-judul">Judul pengumuman</label>
          <input id="scan-judul" class="text-input" value="${esc(draft.judul)}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="scan-teks">Teks hasil pindai (untuk Cek Sumber)</label>
          <textarea id="scan-teks" class="text-area" rows="4">${esc(draft.teksAsli)}</textarea>
          <div><button type="button" class="btn btn-tonal btn-sm" id="scan-parse">${icon('spark', 16)} Ekstrak ke 6 Kolom</button></div>
        </div>
      </div>

      <div class="grid-2 stack-mobile">
        ${Data.KOLOM_DEFINISI.map((def) => {
          const col = draft.kolom.find((k) => k.jenis === def.jenis) || { isi: '' };
          const empty = !col.isi || !col.isi.trim();
          return `
            <div class="field-card ${empty ? 'missing' : ''}">
              <div class="field-card-head">
                <span class="field-icon-circle chip-${def.warna}">${icon(def.ikon, 19)}</span>
                <div>
                  <h2 class="field-card-title">${def.label}</h2>
                  <p class="field-card-question">${empty ? 'Belum terbaca · Periksa poster' : def.pertanyaan}</p>
                </div>
              </div>
              <textarea class="text-area" data-scan-col="${def.jenis}" rows="2" placeholder="Belum terbaca · Periksa poster">${esc(col.isi)}</textarea>
            </div>`;
        }).join('')}
      </div>

      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="scan-save">${icon('cek', 18)} Simpan &amp; Lihat Hasil</button>
        <button type="button" class="btn btn-outline" id="scan-full-form">Sunting di formulir lengkap</button>
        <button type="button" class="btn btn-tonal" id="scan-retake">Ambil ulang foto</button>
      </div>
    `;
  }

  function bindScanReview(root, draft) {
    const sync = () => {
      draft.judul = root.querySelector('#scan-judul').value.trim();
      draft.teksAsli = root.querySelector('#scan-teks').value.trim();
      root.querySelectorAll('[data-scan-col]').forEach((ta) => {
        const col = draft.kolom.find((c) => c.jenis === ta.getAttribute('data-scan-col'));
        if (col) col.isi = ta.value.trim();
      });
    };

    root.querySelector('#scan-parse').addEventListener('click', () => {
      sync();
      if (!draft.teksAsli) { A11y.notify('Masukkan teks hasil pindai dulu', 'warn', false); return; }
      const p = Parser.ekstrakLokal(draft.teksAsli, draft.judul);
      Object.assign(draft, p, { unreadableNote: '' });
      renderMaDiScan(root);
    });
    root.querySelector('#scan-save').addEventListener('click', () => {
      sync();
      try {
        const saved = Store.savePengumuman(draft);
        state.scanDraft = null;
        A11y.notify('Hasil MaDiScan siap dibaca', 'ok', true);
        navigate('detail', { detailId: saved.id });
      } catch (err) { A11y.notify(err.message, 'warn', false); }
    });
    root.querySelector('#scan-full-form').addEventListener('click', () => {
      sync();
      navigate('form', { editId: null, draftForm: Object.assign({}, draft) });
    });
    root.querySelector('#scan-retake').addEventListener('click', () => {
      state.scanDraft = null;
      renderMaDiScan(root);
    });
  }

  // ---- MaDiDocs ----
  function renderMaDiDocs(root) {
    const draft = state.docsDraft;
    root.innerHTML = `
      <section aria-labelledby="docs-title" class="stack-lg">
        <div><button type="button" class="btn btn-outline btn-sm" id="docs-back">${icon('kembali', 17)} Kembali ke Hub</button></div>
        <div>
          <h1 id="docs-title" class="page-title">${draft ? 'Dokumen siap diringkas' : 'Pahami dokumen lebih mudah'}</h1>
          <p class="page-subtitle">Unggah panduan atau pengumuman untuk diringkas</p>
        </div>

        <div class="stepper">
          <span class="step-pill ${!draft ? 'active' : 'done'}">1. Unggah</span>
          <span class="step-pill ${draft ? 'active' : ''}">2. Proses</span>
          <span class="step-pill">3. Hasil</span>
        </div>

        ${
          !draft
            ? `
          <div class="card stack" style="text-align:center;padding:28px 20px;background:var(--hub-docs-bg);border-color:var(--hub-docs-border);">
            <span class="hub-tool-icon" style="margin:0 auto;color:var(--hub-docs-fg);">${icon('buku', 28)}</span>
            <h2 style="margin:0;font-size:1.1rem;font-weight:800;">Pilih dokumen kampus</h2>
            <p class="muted-text" style="margin:0;font-size:0.88rem;">PDF atau TXT · Maksimal 20 MB</p>
            <div class="btn-row" style="justify-content:center;margin-top:6px;">
              <label class="btn btn-primary" for="docs-file" tabindex="0">${icon('unggah', 17)} Unggah dokumen</label>
              <input id="docs-file" type="file" accept=".pdf,.txt,application/pdf,text/plain" class="sr-only" />
              <button type="button" class="btn btn-tonal" id="docs-sample">Pilih dokumen contoh</button>
            </div>
          </div>`
            : `
          <div class="card stack">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="hub-tool-icon" style="background:var(--hub-docs-bg);color:var(--hub-docs-fg);">${icon('sumber', 24)}</span>
                <div>
                  <h2 style="margin:0;font-size:1.05rem;font-weight:800;">${esc(draft.fileName)}</h2>
                  <p class="muted-text" style="margin:2px 0 0;font-size:0.84rem;">${esc(draft.meta)}</p>
                </div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" id="docs-change">Ganti dokumen</button>
            </div>

            <div class="field-group">
              <label class="field-label" for="docs-text">Isi teks dokumen</label>
              <textarea id="docs-text" class="text-area" rows="5">${esc(draft.teksAsli)}</textarea>
            </div>

            <p class="field-hint">Pastikan dokumen terbaca dan tanpa data pribadi sensitif</p>
            <button type="button" class="btn btn-primary btn-full" id="docs-run">Ringkas dokumen</button>
          </div>`
        }
      </section>
    `;

    root.querySelector('#docs-back').addEventListener('click', () => navigate('hub'));

    if (!draft) {
      root.querySelector('#docs-sample').addEventListener('click', () => {
        const s = Data.SAMPLE_HUB.docsPdf;
        state.docsDraft = Object.assign({}, s);
        renderMaDiDocs(root);
      });
      root.querySelector('#docs-file').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const text = await Parser.bacaFileDokumen(file);
        state.docsDraft = {
          fileName: file.name,
          meta: `${file.type || 'Dokumen'} · ${(file.size / 1024).toFixed(1)} KB`,
          judul: file.name.replace(/\.[^.]+$/, ''),
          teksAsli: text,
          asal: 'PDF'
        };
        if (!text) A11y.notify('PDF gambar, tempel teks atau aktifkan Gemini API', 'warn', false);
        renderMaDiDocs(root);
      });
    } else {
      root.querySelector('#docs-change').addEventListener('click', () => {
        state.docsDraft = null;
        renderMaDiDocs(root);
      });
      root.querySelector('#docs-run').addEventListener('click', async () => {
        const text = root.querySelector('#docs-text').value.trim();
        if (!text) { A11y.notify('Teks dokumen masih kosong', 'warn', false); return; }
        let parsed = Parser.ekstrakLokal(text, draft.judul);
        if (Store.getGeminiKey()) {
          try { parsed = await Parser.ekstrakDenganGemini({ text, judul: draft.judul }); } catch (e) {}
        }
        parsed.asal = 'PDF';
        if (draft.ringkasanSederhana && text === draft.teksAsli) parsed.ringkasanSederhana = draft.ringkasanSederhana;
        const saved = Store.savePengumuman(parsed);
        state.docsDraft = null;
        A11y.notify('Hasil MaDiDocs siap dibaca', 'ok', true);
        navigate('detail', { detailId: saved.id });
      });
    }
  }

  // ---- MaDiTeks ----
  function renderMaDiTeks(root) {
    root.innerHTML = `
      <section aria-labelledby="teks-title" class="stack-lg">
        <div><button type="button" class="btn btn-outline btn-sm" id="teks-back">${icon('kembali', 17)} Kembali ke Hub</button></div>
        <div>
          <h1 id="teks-title" class="page-title">Ringkas teks tanpa ribet</h1>
          <p class="page-subtitle">Tempel pesan grup kampus lalu ringkas otomatis</p>
        </div>

        <div class="stepper">
          <span class="step-pill active">1. Masukkan</span>
          <span class="step-pill">2. Proses</span>
          <span class="step-pill">3. Hasil</span>
        </div>

        <div class="card stack">
          <div class="field-group">
            <label class="field-label" for="at-judul">Judul (opsional)</label>
            <input id="at-judul" class="text-input" placeholder="Beri judul ringkasan" />
          </div>
          <div class="field-group">
            <label class="field-label" for="at-body">Teks pengumuman</label>
            <textarea id="at-body" class="text-area" rows="6" maxlength="8000" placeholder="Tempel atau ketik teks di sini..."></textarea>
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <span class="field-hint">Hapus data pribadi sebelum memproses</span>
              <span id="at-count" class="field-hint">0 / 8.000 karakter</span>
            </div>
          </div>

          <div class="btn-row">
            <button type="button" class="btn btn-primary" id="at-run">Ringkas teks</button>
            <button type="button" class="btn btn-tonal" id="at-review">Sunting di formulir</button>
            <button type="button" class="btn btn-outline btn-sm" id="at-sample">Isi teks contoh</button>
          </div>
        </div>
      </section>
    `;

    const bodyEl = root.querySelector('#at-body');
    const countEl = root.querySelector('#at-count');
    bodyEl.addEventListener('input', () => {
      countEl.textContent = `${bodyEl.value.length.toLocaleString('id-ID')} / 8.000 karakter`;
    });
    root.querySelector('#teks-back').addEventListener('click', () => navigate('hub'));
    root.querySelector('#at-sample').addEventListener('click', () => {
      root.querySelector('#at-judul').value = 'Pengumuman beasiswa (contoh)';
      bodyEl.value =
        'Pendaftaran beasiswa kampus dibuka untuk mahasiswa aktif. Siapkan kartu tanda mahasiswa, transkrip nilai, dan surat pernyataan. Baca panduan serta jadwal pendaftaran pada pengumuman resmi kampus sebelum mengirim berkas. Batas akhir pengumpulan: 25 Januari 2027. Kontak: beasiswa@kampus.example.';
      countEl.textContent = `${bodyEl.value.length.toLocaleString('id-ID')} / 8.000 karakter`;
    });

    async function processTeks(openForm) {
      const text = bodyEl.value.trim();
      const judul = root.querySelector('#at-judul').value.trim();
      if (!text) { A11y.notify('Tempel teks pengumuman dulu', 'warn', false); bodyEl.focus(); return; }
      let parsed = Parser.ekstrakLokal(text, judul);
      if (Store.getGeminiKey()) {
        try { parsed = await Parser.ekstrakDenganGemini({ text, judul }); } catch (e) {}
      }
      parsed.asal = 'WHATSAPP';
      if (openForm) navigate('form', { editId: null, draftForm: parsed });
      else {
        const saved = Store.savePengumuman(parsed);
        A11y.notify('Hasil MaDiTeks siap dibaca', 'ok', true);
        navigate('detail', { detailId: saved.id });
      }
    }

    root.querySelector('#at-run').addEventListener('click', () => processTeks(false));
    root.querySelector('#at-review').addEventListener('click', () => processTeks(true));
  }

  // ---- MaDiView ----
  function renderMaDiView(root) {
    const sample = Data.SAMPLE_HUB.viewVideo;
    const isVoice = state.viewTab === 'voicenote';
    const q = state.viewTranscriptSearch.trim().toLowerCase();
    const list = isVoice
      ? sample.voiceNote.filter((l) => !q || l.teks.toLowerCase().includes(q) || l.waktu.includes(q))
      : sample.transkrip.filter((l) => !q || l.teks.toLowerCase().includes(q) || (l.judul || '').toLowerCase().includes(q));

    root.innerHTML = `
      <section aria-labelledby="view-title" class="stack-lg">
        <div><button type="button" class="btn btn-outline btn-sm" id="view-back">${icon('kembali', 17)} Kembali ke Hub</button></div>
        <div>
          <h1 id="view-title" class="page-title">Pahami video &amp; voice note lewat teks</h1>
          <p class="page-subtitle">Ubah suara jadi teks bertanda waktu tanpa perlu audio</p>
        </div>

        <div class="segmented-group" role="tablist">
          <button type="button" class="seg-btn" id="tab-video" aria-pressed="${!isVoice}">
            ${!isVoice ? icon('cek', 15) : ''} Video (${esc(sample.fileName)})
          </button>
          <button type="button" class="seg-btn" id="tab-voice" aria-pressed="${isVoice}">
            ${isVoice ? icon('cek', 15) : ''} Voice note kemahasiswaan
          </button>
        </div>

        <div class="card stack">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <h2 style="margin:0;font-size:1.05rem;font-weight:800;">${isVoice ? 'Voice note kemahasiswaan (00:45 · WhatsApp)' : esc(sample.fileName)}</h2>
              <p class="muted-text" style="margin:2px 0 0;font-size:0.84rem;">${isVoice ? 'Contoh transkrip pesan suara kampus' : esc(sample.durasi)}</p>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="view-save-card">
              Simpan transkrip ke kartu
            </button>
          </div>

          <div class="search-wrap">
            <span class="search-icon">${icon('cari', 18)}</span>
            <label for="av-search" class="sr-only">Cari dalam transkrip</label>
            <input id="av-search" type="search" class="text-input" placeholder="Cari dalam transkrip (contoh: berkas, jadwal)" value="${esc(state.viewTranscriptSearch)}" />
          </div>

          <div class="muted-text" style="font-size:0.84rem;font-weight:700;">
            ${list.length} bagian ditemukan (klik untuk mendengarkan bagian tersebut)
          </div>

          <div class="stack">
            ${list
              .map(
                (l, i) => `
              <button type="button" class="transcript-line" data-av-line="${i}">
                <span class="transcript-time">${esc(l.waktu)}</span>
                <span>
                  ${l.judul ? `<strong style="display:block;margin-bottom:2px;">${esc(l.judul)}</strong>` : ''}
                  <span>${esc(l.teks)}</span>
                </span>
              </button>`
              )
              .join('')}
          </div>

          <p class="field-hint">Cocokkan kembali nama dan tanggal dengan sumber asli</p>
        </div>
      </section>
    `;

    root.querySelector('#view-back').addEventListener('click', () => navigate('hub'));
    root.querySelector('#tab-video').addEventListener('click', () => { state.viewTab = 'video'; renderMaDiView(root); });
    root.querySelector('#tab-voice').addEventListener('click', () => { state.viewTab = 'voicenote'; renderMaDiView(root); });
    root.querySelector('#av-search').addEventListener('input', (e) => {
      state.viewTranscriptSearch = e.target.value;
      renderMaDiView(root);
      const inp = document.getElementById('av-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    root.querySelectorAll('[data-av-line]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = list[Number(b.getAttribute('data-av-line'))];
        if (item) A11y.speak(item.teks, `Bagian ${item.waktu}`);
      });
    });
    root.querySelector('#view-save-card').addEventListener('click', () => {
      const src = isVoice ? sample.voiceNote : sample.transkrip;
      const fullText = src.map((l) => l.teks).join(' ');
      const parsed = Parser.ekstrakLokal(fullText, isVoice ? 'Voice note kemahasiswaan (contoh)' : sample.judul);
      parsed.asal = 'AUDIO_VIDEO';
      parsed.kategoriId = 2;
      parsed.transkrip = src;
      const saved = Store.savePengumuman(parsed);
      A11y.notify('Hasil MaDiView tersimpan', 'ok', true);
      navigate('detail', { detailId: saved.id });
    });
  }

  // ==================== VIEW 4: BANTUAN CHAT (Proposal Page 30 Bottom Row!) ====================
  function submitChatQuestion(text) {
    const q = (text || '').trim();
    if (!q) return;
    state.chatStarted = true;
    const reply = Parser.jawabBantuanLokal(q);
    state.chatMessages.push({ role: 'user', text: q });
    state.chatMessages.push({ role: 'bot', reply });
  }

  function renderBantuan(root) {
    const starters = [
      'Bantu pahami syarat beasiswa ini dan langkah yang perlu aku siapkan',
      'Bagaimana cara mengisi KRS?',
      'Kapan batas bayar UKT semester genap?',
      'Apa itu ULD dan hak akses mahasiswa disabilitas?'
    ];

    if (!state.chatStarted && state.chatMessages.length === 0) {
      root.innerHTML = `
        <section aria-labelledby="chat-welcome-title" class="card stack-lg" style="text-align:center;padding:32px 24px;">
          <div>
            <h1 id="chat-welcome-title" class="page-title">Bingung soal kampus? Tanya di sini</h1>
            <p class="page-subtitle" style="margin:8px auto 0;">Tanya info akademik, layanan kampus, atau fitur aksesibilitas lengkap dengan sumber</p>
          </div>
          ${helpBotIllustration()}
          <div class="stack" style="max-width:520px;margin:0 auto;width:100%;">
            ${starters
              .map(
                (s) => `
              <button type="button" class="btn btn-tonal btn-sm" style="white-space:normal;text-align:left;justify-content:flex-start;" data-starter="${esc(s)}">
                ${icon('pesan', 16)} <span>${esc(s)}</span>
              </button>`
              )
              .join('')}
            <button type="button" class="btn btn-primary btn-full" id="chat-start-btn" style="margin-top:6px;">
              Mulai bertanya ${icon('panah', 17)}
            </button>
          </div>
        </section>
      `;

      root.querySelector('#chat-start-btn').addEventListener('click', () => {
        state.chatStarted = true;
        renderBantuan(root);
      });
      root.querySelectorAll('[data-starter]').forEach((b) => {
        b.addEventListener('click', () => {
          submitChatQuestion(b.getAttribute('data-starter'));
          renderBantuan(root);
        });
      });
      return;
    }

    root.innerHTML = `
      <section aria-labelledby="chat-title" class="stack-lg">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <h1 id="chat-title" class="page-title">Bantuan Chat</h1>
            <p class="page-subtitle">Jawaban ringkas dari pengumuman tersimpan dan panduan kampus</p>
          </div>
          ${
            state.chatMessages.length
              ? `<button type="button" class="btn btn-outline btn-sm" id="chat-clear">Percakapan baru</button>`
              : ''
          }
        </div>

        <div class="chat-shell" id="chat-messages">
          ${
            state.chatMessages.length === 0
              ? `
            <div class="card stack" style="text-align:center;padding:24px;">
              <strong style="font-size:1.05rem;">Ada yang ingin kamu tanyakan tentang kampus?</strong>
              <div class="btn-row" style="justify-content:center;">
                ${starters.slice(0, 3).map((s) => `<button type="button" class="btn btn-tonal btn-sm" style="white-space:normal;" data-starter="${esc(s)}">${esc(s)}</button>`).join('')}
              </div>
            </div>`
              : state.chatMessages
                  .map((m, idx) => {
                    if (m.role === 'user') {
                      return `<div class="chat-bubble-user">${esc(m.text)}</div>`;
                    }
                    const r = m.reply;
                    return `
                      <div class="chat-bubble-bot">
                        <span class="chat-bot-tag">MaDi · Versi mudah dibaca</span>
                        <h2 style="margin:0;font-size:1.06rem;font-weight:800;">${esc(r.title)}</h2>
                        <p style="margin:0;line-height:1.6;">${esc(r.intro)}</p>
                        ${r.steps
                          .map(
                            (st) => `
                          <div style="background:var(--bg);border-radius:12px;padding:10px 13px;">
                            <strong style="display:block;font-size:0.92rem;">${esc(st.judul)}</strong>
                            <span class="muted-text" style="font-size:0.9rem;">${esc(st.isi)}</span>
                          </div>`
                          )
                          .join('')}
                        <button type="button" class="btn btn-primary btn-sm btn-full" data-speak-chat="${idx}">
                          ${icon('suara', 17)} Dengarkan jawaban
                        </button>
                        ${
                          r.sources && r.sources.length
                            ? `
                          <div style="padding-top:6px;border-top:1px solid var(--border);">
                            <span class="muted-text" style="font-size:0.8rem;font-weight:700;display:block;margin-bottom:6px;">Sumber yang digunakan</span>
                            <div class="btn-row">
                              ${r.sources
                                .map(
                                  (src) => `
                                <button type="button" class="btn btn-tonal btn-sm" data-open-src-type="${src.type}" data-open-src-id="${src.id}">
                                  ${icon('sumber', 15)} ${esc(src.label)}
                                </button>`
                                )
                                .join('')}
                            </div>
                          </div>`
                            : ''
                        }
                      </div>`;
                  })
                  .join('')
          }
        </div>

        <form id="chat-form" class="chat-composer">
          <label for="chat-input" class="sr-only">Tanyakan info kampus</label>
          <input id="chat-input" type="text" placeholder="Tanyakan info kampus..." autocomplete="off" />
          <button type="submit" class="btn btn-primary btn-sm" aria-label="Kirim pertanyaan">
            ${icon('kirim', 17)} Kirim
          </button>
        </form>
        <p class="field-hint" style="margin-top:-10px;">Selalu cocokkan jawaban dengan sumber resminya</p>
      </section>
    `;

    const clearBtn = root.querySelector('#chat-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.chatMessages = [];
        state.chatStarted = false;
        renderBantuan(root);
      });
    }
    root.querySelectorAll('[data-starter]').forEach((b) => {
      b.addEventListener('click', () => {
        submitChatQuestion(b.getAttribute('data-starter'));
        renderBantuan(root);
      });
    });
    root.querySelector('#chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = root.querySelector('#chat-input');
      if (!inp.value.trim()) return;
      submitChatQuestion(inp.value.trim());
      renderBantuan(root);
    });
    root.querySelectorAll('[data-speak-chat]').forEach((b) => {
      b.addEventListener('click', () => {
        const msg = state.chatMessages[Number(b.getAttribute('data-speak-chat'))];
        if (!msg || !msg.reply) return;
        const r = msg.reply;
        A11y.speak(`${r.title}. ${r.intro}. ${r.steps.map((s) => `${s.judul}. ${s.isi}`).join('. ')}`, 'Jawaban Bantuan Chat');
      });
    });
    root.querySelectorAll('[data-open-src-type]').forEach((b) => {
      b.addEventListener('click', () => {
        const type = b.getAttribute('data-open-src-type');
        const id = b.getAttribute('data-open-src-id');
        if (type === 'notice') navigate('detail', { detailId: Number(id) });
        else navigate('panduan', { guideId: id });
      });
    });
  }

  // ==================== VIEW 5: RIWAYAT MADI ====================
  function renderRiwayat(root) {
    const f = state.riwayatFilter;
    const katList = Store.getKategoriSemua();
    const list = Store.cariPengumuman(f.kata, f.kategoriId, null);

    root.innerHTML = `
      <section aria-labelledby="riwayat-title" class="stack-lg">
        <div>
          <h1 id="riwayat-title" class="page-title">Riwayat MaDi</h1>
          <p class="page-subtitle">Semua hasil tersimpan offline di perangkatmu</p>
        </div>

        <div class="search-wrap">
          <span class="search-icon" aria-hidden="true">${icon('cari', 18)}</span>
          <label for="riwayat-search" class="sr-only">Cari judul hasil</label>
          <input id="riwayat-search" type="search" class="text-input" placeholder="Cari judul hasil..." value="${esc(f.kata)}" />
        </div>

        <div class="segmented-group" role="group" aria-label="Saring menurut kategori">
          <button type="button" class="seg-btn" data-filter-kat="all" aria-pressed="${f.kategoriId === null}">
            ${f.kategoriId === null ? icon('cek', 15) : ''} Semua
          </button>
          ${katList
            .map(
              (k) => `
            <button type="button" class="seg-btn" data-filter-kat="${k.id}" aria-pressed="${f.kategoriId === k.id}">
              ${f.kategoriId === k.id ? icon('cek', 15) : ''} ${esc(k.nama)}
            </button>`
            )
            .join('')}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <strong class="muted-text">${list.length} hasil tersimpan</strong>
          ${
            f.kata || f.kategoriId !== null
              ? `<button type="button" class="btn btn-tonal btn-sm" id="riwayat-reset">Atur ulang saringan</button>`
              : ''
          }
        </div>

        <div class="grid-cards">
          ${
            list.length
              ? list.map(renderHistoryCard).join('')
              : `<div class="card"><p class="muted-text" style="margin:0;">Tidak ada pengumuman cocok</p></div>`
          }
        </div>
      </section>
    `;

    root.querySelector('#riwayat-search').addEventListener('input', (e) => {
      state.riwayatFilter.kata = e.target.value;
      renderRiwayat(root);
      const inp = document.getElementById('riwayat-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    root.querySelectorAll('[data-filter-kat]').forEach((b) => {
      b.addEventListener('click', () => {
        const val = b.getAttribute('data-filter-kat');
        state.riwayatFilter.kategoriId = val === 'all' ? null : Number(val);
        renderRiwayat(root);
      });
    });
    const resetBtn = root.querySelector('#riwayat-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.riwayatFilter = { kata: '', kategoriId: null };
        renderRiwayat(root);
      });
    }
    bindDetailLinks(root);
  }

  // ==================== VIEW 6: DETAIL / RESULT SCREEN (Proposal Pages 29-30 + MaDi DetailPanel) ====================
  function renderDetail(root) {
    const p = Store.getPengumumanById(state.detailId);
    const pengguna = Store.getPengguna();
    if (!p) { navigate('riwayat'); return; }

    const kat = Store.getKategoriById(p.kategoriId);
    const tenggat = Store.getTenggatPengumuman(p);
    const sisa = tenggat ? Data.hariTersisa(tenggat.tanggalTenggat) : null;
    const mendesak = sisa !== null && sisa <= 3;
    const kosong = Store.jumlahTidakDisebutkan(p);
    const istilah = Parser.temukanIstilah(`${p.judul} ${p.teksAsli} ${p.ringkasanSederhana}`);

    root.innerHTML = `
      <article aria-labelledby="detail-title" class="stack-lg">
        <!-- Top bar matching Proposal Result screen -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="det-back">${icon('kembali', 17)} Kembali</button>
          <span class="chip chip-BIRU">${esc(pengguna.nama)} · ${esc(pengguna.kampus || 'Kampus')}</span>
        </div>

        <div style="text-align:center;">
          <span class="muted-text" style="font-size:0.86rem;font-weight:800;">${esc(resultHeadingByAsal(p.asal))}</span>
          <div class="stepper" style="margin-top:8px;">
            <span class="step-pill done">1. Unggah</span>
            <span class="step-pill done">2. Proses</span>
            <span class="step-pill active">3. Hasil</span>
          </div>
        </div>

        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="chip chip-${kat.warna}">${esc(kat.nama)}</span>
            <span class="muted-text" style="font-size:0.86rem;font-weight:600;">${esc(asalInfo(p.asal).label)}</span>
          </div>
          <h1 id="detail-title" class="page-title" style="margin-top:8px;">${esc(p.judul)}</h1>
        </div>

        <div class="result-reading-box" role="region" aria-label="Pilihan tampilan dan baca nyaring">
          <span class="result-reading-label">Pilihan baca cepat · bisa diubah kapan saja</span>
          <button type="button" class="btn btn-primary btn-full" id="det-speak-all">
            ${icon('suara', 19)} Audio demo: baca teks
          </button>
          <div class="grid-2">
            <button type="button" class="btn ${pengguna.ukuranTeks === 'BESAR' ? 'btn-primary' : 'btn-tonal'} btn-sm" id="det-toggle-large" aria-pressed="${pengguna.ukuranTeks === 'BESAR'}">
              ${pengguna.ukuranTeks === 'BESAR' ? icon('cek', 15) : ''} Teks besar
            </button>
            <button type="button" class="btn ${pengguna.bahasaSederhana ? 'btn-primary' : 'btn-tonal'} btn-sm" id="det-toggle-easy" aria-pressed="${pengguna.bahasaSederhana}">
              ${pengguna.bahasaSederhana ? icon('cek', 15) : ''} Sederhanakan
            </button>
          </div>
        </div>

        ${
          pengguna.bahasaSederhana && p.ringkasanSederhana
            ? `
          <div class="card card-tint stack" role="region" aria-label="Ringkasan Easy Read">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong style="color:var(--tint-text);font-size:0.96rem;">Ringkasan AI / Easy Read</strong>
              <button type="button" class="btn btn-tonal btn-sm" id="det-speak-easy" style="min-height:38px;padding:6px 12px;">
                ${icon('suara', 15)} Dengarkan
              </button>
            </div>
            <p style="margin:0;font-size:1.02rem;line-height:1.65;">${esc(p.ringkasanSederhana)}</p>
            ${
              istilah.length
                ? `
              <div>
                <span style="font-size:0.82rem;font-weight:800;color:var(--tint-text);">Penjelasan istilah kampus:</span>
                <div class="glossary-row">
                  ${istilah.map((it) => `<div class="glossary-chip"><strong>${esc(it.istilah)}</strong>: ${esc(it.arti)}</div>`).join('')}
                </div>
              </div>`
                : ''
            }
          </div>`
            : ''
        }

        ${
          tenggat
            ? `
          <div class="card ${mendesak ? 'card-warn' : ''}">
            <strong style="display:flex;align-items:center;gap:8px;">
              ${icon('kalender', 18)} Tenggat: ${esc(Data.formatTanggalIndo(tenggat.tanggalTenggat))} · ${esc(Data.labelSisaHari(sisa))}
            </strong>
            ${tenggat.catatan ? `<p style="margin:6px 0 0;font-size:0.92rem;">${esc(tenggat.catatan)}</p>` : ''}
          </div>`
            : ''
        }

        ${
          kosong > 0
            ? `
          <div class="card card-warn" role="alert">
            <strong style="display:flex;align-items:center;gap:8px;">
              ${icon('peringatan', 18)} ${kosong} bagian tidak disebutkan
            </strong>
            <p style="margin:6px 0 0;font-size:0.92rem;">Jangan menebak, pakai Tanya Pengirim ke pihak kampus</p>
          </div>`
            : ''
        }

        <div>
          <h2 class="section-title" style="margin-bottom:12px;">Kartu Informasi (6 Kolom Tetap)</h2>
          <div class="grid-2 stack-mobile">
            ${Data.KOLOM_DEFINISI.map((def) => {
              const col = (p.kolom || []).find((c) => c.jenis === def.jenis) || { jenis: def.jenis, isi: '', kutipanSumber: '', status: 'TIDAK_DISEBUTKAN' };
              const isMissing = col.status === 'TIDAK_DISEBUTKAN' || !col.isi;
              const cocok = !isMissing && Parser.kutipanCocok(p.teksAsli, col.kutipanSumber);

              return `
                <section class="field-card ${isMissing ? 'missing' : ''}" aria-label="${def.label}">
                  <div class="field-card-head">
                    <span class="field-icon-circle ${isMissing ? 'chip-warn' : `chip-${def.warna}`}">${icon(def.ikon, 20)}</span>
                    <div>
                      <h3 class="field-card-title">${def.label}</h3>
                      <p class="field-card-question">${def.pertanyaan}</p>
                    </div>
                  </div>
                  <p class="field-card-value">${esc(isMissing ? 'Tidak disebutkan' : col.isi)}</p>
                  ${
                    !isMissing
                      ? `
                    <div>
                      <button type="button" class="btn btn-tonal btn-sm" data-toggle-source="${def.jenis}" aria-expanded="false">
                        ${icon('sumber', 16)} Cek Sumber
                      </button>
                    </div>
                    <div class="source-box ${cocok ? 'matched' : 'unmatched'} hidden" id="source-box-${def.jenis}">
                      <span class="muted-text" style="font-size:0.82rem;font-weight:700;">Kutipan dari teks asli</span>
                      <p class="source-quote">${col.kutipanSumber ? `"${esc(col.kutipanSumber)}"` : '(tidak ada kutipan sumber)'}</p>
                      <p class="source-status">
                        ${icon(cocok ? 'cek' : 'peringatan', 15)}
                        <span>${cocok ? 'Kutipan cocok dengan teks asli' : 'Kutipan tidak ditemukan di teks asli'}</span>
                      </p>
                      ${cocok ? `<div><button type="button" class="btn btn-outline btn-sm" data-highlight="${esc(col.kutipanSumber)}">Sorot di teks asli</button></div>` : ''}
                    </div>`
                      : `
                    <div>
                      <button type="button" class="btn btn-outline btn-sm" data-ask-sender="${def.jenis}">
                        ${icon('pesan', 16)} Tanya Pengirim
                      </button>
                    </div>`
                  }
                </section>`;
            }).join('')}
          </div>
        </div>

        ${
          p.transkrip && p.transkrip.length
            ? `
          <div class="card stack">
            <h2 class="section-title">Transkrip Bertanda Waktu</h2>
            ${p.transkrip.map((l) => `<div class="transcript-line"><span class="transcript-time">${esc(l.waktu)}</span><span>${esc(l.teks)}</span></div>`).join('')}
          </div>`
            : ''
        }

        <div>
          <button type="button" class="btn btn-tonal btn-sm" id="det-toggle-orig" aria-expanded="${state.highlightedQuote ? 'true' : 'false'}">
            ${icon('sumber', 17)} ${state.highlightedQuote ? 'Sembunyikan teks asli' : 'Tampilkan teks asli'}
          </button>
          <div class="card ${state.highlightedQuote ? '' : 'hidden'}" id="det-orig-card" style="margin-top:10px;">
            <h2 style="margin:0 0 8px;font-size:0.98rem;font-weight:800;">Teks asli pengumuman</h2>
            <div class="original-text-box">${renderHighlightedOriginal(p.teksAsli, state.highlightedQuote)}</div>
          </div>
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="det-edit">${icon('ubah', 17)} Ubah</button>
          <button type="button" class="btn btn-danger" id="det-delete">${icon('hapus', 17)} Hapus</button>
        </div>
      </article>
    `;

    root.querySelector('#det-back').addEventListener('click', () => navigate(state.prevView || 'riwayat'));
    root.querySelector('#det-speak-all').addEventListener('click', () => {
      const parts = [p.judul];
      if (p.ringkasanSederhana) parts.push(`Ringkasan: ${p.ringkasanSederhana}`);
      if (tenggat) parts.push(`Tenggat: ${Data.formatTanggalIndo(tenggat.tanggalTenggat)}`);
      Data.KOLOM_DEFINISI.forEach((d) => {
        const c = (p.kolom || []).find((x) => x.jenis === d.jenis);
        parts.push(`${d.label}: ${c && c.isi ? c.isi : 'Tidak disebutkan'}`);
      });
      A11y.speak(parts.join('. '), p.judul);
    });
    const speakEasy = root.querySelector('#det-speak-easy');
    if (speakEasy) speakEasy.addEventListener('click', () => A11y.speak(p.ringkasanSederhana, 'Ringkasan Easy Read'));

    root.querySelector('#det-toggle-large').addEventListener('click', () => {
      const cur = Store.getPengguna();
      cur.ukuranTeks = cur.ukuranTeks === 'BESAR' ? 'SEDANG' : 'BESAR';
      Store.savePengguna(cur);
      A11y.applyTheme(cur);
      updateSidebarProfile();
      renderDetail(root);
    });
    root.querySelector('#det-toggle-easy').addEventListener('click', () => {
      const cur = Store.getPengguna();
      cur.bahasaSederhana = !cur.bahasaSederhana;
      Store.savePengguna(cur);
      renderDetail(root);
    });
    root.querySelectorAll('[data-toggle-source]').forEach((b) => {
      b.addEventListener('click', () => {
        const box = root.querySelector(`#source-box-${b.getAttribute('data-toggle-source')}`);
        if (!box) return;
        const open = box.classList.contains('hidden');
        box.classList.toggle('hidden');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    root.querySelectorAll('[data-highlight]').forEach((b) => {
      b.addEventListener('click', () => {
        state.highlightedQuote = b.getAttribute('data-highlight');
        renderDetail(root);
        setTimeout(() => {
          const mk = document.querySelector('mark.source-highlight');
          if (mk) mk.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
      });
    });
    root.querySelectorAll('[data-ask-sender]').forEach((b) => {
      b.addEventListener('click', () => openAskSenderModal(p, b.getAttribute('data-ask-sender')));
    });
    root.querySelector('#det-toggle-orig').addEventListener('click', (e) => {
      const card = root.querySelector('#det-orig-card');
      const show = card.classList.contains('hidden');
      card.classList.toggle('hidden');
      e.currentTarget.setAttribute('aria-expanded', show ? 'true' : 'false');
      e.currentTarget.innerHTML = `${icon('sumber', 17)} ${show ? 'Sembunyikan teks asli' : 'Tampilkan teks asli'}`;
    });
    root.querySelector('#det-edit').addEventListener('click', () => navigate('form', { editId: p.id, draftForm: null }));
    root.querySelector('#det-delete').addEventListener('click', () => openDeleteConfirmModal(p));
  }

  function renderHighlightedOriginal(teksAsli, quote) {
    if (!teksAsli) return '<span class="muted-text">(Tidak ada teks asli tersimpan)</span>';
    if (!quote) return esc(teksAsli);
    const idx = teksAsli.toLowerCase().indexOf(quote.toLowerCase());
    if (idx < 0) return esc(teksAsli);
    return `${esc(teksAsli.slice(0, idx))}<mark class="source-highlight">${esc(teksAsli.slice(idx, idx + quote.length))}</mark>${esc(teksAsli.slice(idx + quote.length))}`;
  }

  // ==================== VIEW 7: FORMULIR MANUAL CRUD ====================
  function renderForm(root) {
    const existing = state.editId ? Store.getPengumumanById(state.editId) : null;
    const source = existing || state.draftForm || {
      judul: '', kategoriId: 1, asal: 'TEKS', teksAsli: '', ringkasanSederhana: '',
      kolom: Data.KOLOM_DEFINISI.map((d) => ({ jenis: d.jenis, isi: '', kutipanSumber: '' })), pengingat: []
    };
    const tenggat = source.pengingat && source.pengingat[0] ? source.pengingat[0] : { tanggalTenggat: '', catatan: '' };
    const katList = Store.getKategoriSemua();
    let selectedKat = Number(source.kategoriId) || 1;
    let selectedAsal = source.asal || 'TEKS';

    root.innerHTML = `
      <section aria-labelledby="form-title" class="stack-lg">
        <div><button type="button" class="btn btn-outline btn-sm" id="form-back">${icon('kembali', 17)} Kembali</button></div>
        <div>
          <h1 id="form-title" class="page-title">${existing ? 'Ubah Pengumuman' : 'Tambah Pengumuman'}</h1>
          <p class="page-subtitle">Kolom kosong otomatis ditandai Tidak disebutkan</p>
        </div>

        <form id="madi-form" class="stack-lg" novalidate>
          <div class="card stack">
            <div class="field-group">
              <label class="field-label" for="f-judul">Judul pengumuman *</label>
              <input id="f-judul" class="text-input" required value="${esc(source.judul)}" placeholder="Contoh: Pembayaran UKT Semester Genap" />
            </div>
            <div class="field-group">
              <span class="field-label">Kategori</span>
              <div class="segmented-group" id="f-kat-group">
                ${katList.map((k) => `<button type="button" class="seg-btn" data-kat="${k.id}" aria-pressed="${selectedKat === k.id}">${selectedKat === k.id ? icon('cek', 15) : ''}<span>${esc(k.nama)}</span></button>`).join('')}
              </div>
            </div>
            <div class="field-group">
              <span class="field-label">Asal pengumuman</span>
              <div class="segmented-group" id="f-asal-group">
                ${Data.ASAL_LIST.map((a) => `<button type="button" class="seg-btn" data-asal="${a.id}" aria-pressed="${selectedAsal === a.id}">${selectedAsal === a.id ? icon('cek', 15) : ''}<span>${esc(a.singkat)}</span></button>`).join('')}
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="f-teks-asli">Teks asli</label>
              <textarea id="f-teks-asli" class="text-area" rows="5" maxlength="8000" placeholder="Salin seluruh teks pengumuman di sini...">${esc(source.teksAsli)}</textarea>
              <div><button type="button" class="btn btn-tonal btn-sm" id="f-auto">${icon('spark', 16)} Bantu isi 6 kolom dari teks asli</button></div>
            </div>
            <div class="field-group">
              <label class="field-label" for="f-ringkasan">Ringkasan Easy Read (opsional)</label>
              <textarea id="f-ringkasan" class="text-area" rows="3" maxlength="2000" placeholder="Kalimat pendek, satu gagasan per kalimat">${esc(source.ringkasanSederhana)}</textarea>
            </div>
          </div>

          <div class="stack">
            <h2 class="section-title">Enam Kolom Tetap</h2>
            ${Data.KOLOM_DEFINISI.map((def) => {
              const col = (source.kolom || []).find((c) => c.jenis === def.jenis) || { isi: '', kutipanSumber: '' };
              return `
                <div class="card stack">
                  <div class="field-card-head">
                    <span class="field-icon-circle chip-${def.warna}">${icon(def.ikon, 19)}</span>
                    <div><h3 class="field-card-title">${def.label}</h3><p class="field-card-question">${def.pertanyaan}</p></div>
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="f-isi-${def.jenis}">Isi ${def.label}</label>
                    <textarea id="f-isi-${def.jenis}" class="text-area" rows="2" placeholder="Kosongkan jika tidak disebutkan">${esc(col.isi)}</textarea>
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="f-kut-${def.jenis}">Kutipan dari teks asli</label>
                    <input id="f-kut-${def.jenis}" class="text-input" value="${esc(col.kutipanSumber)}" placeholder="Frasa persis dari teks asli untuk Cek Sumber" />
                  </div>
                </div>`;
            }).join('')}
          </div>

          <div class="card stack">
            <h2 class="section-title">Tenggat (opsional)</h2>
            <div class="grid-2 stack-mobile">
              <div class="field-group">
                <label class="field-label" for="f-tanggal">Tanggal tenggat</label>
                <input id="f-tanggal" type="date" class="text-input" value="${esc(tenggat.tanggalTenggat)}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="f-catatan">Catatan tenggat</label>
                <input id="f-catatan" class="text-input" value="${esc(tenggat.catatan)}" placeholder="Contoh: Batas akhir pembayaran UKT" />
              </div>
            </div>
          </div>

          <div class="btn-row">
            <button type="submit" class="btn btn-primary">${icon('cek', 18)} Simpan Pengumuman</button>
            <button type="button" class="btn btn-outline" id="form-cancel">Batal</button>
          </div>
        </form>
      </section>
    `;

    const refreshSeg = (sel, attr, val) => {
      root.querySelectorAll(`${sel} [${attr}]`).forEach((b) => {
        const act = b.getAttribute(attr) === String(val);
        b.setAttribute('aria-pressed', act ? 'true' : 'false');
        const txt = b.querySelector('span').textContent;
        b.innerHTML = `${act ? icon('cek', 15) : ''}<span>${esc(txt)}</span>`;
      });
    };
    root.querySelectorAll('#f-kat-group [data-kat]').forEach((b) => {
      b.addEventListener('click', () => { selectedKat = Number(b.getAttribute('data-kat')); refreshSeg('#f-kat-group', 'data-kat', selectedKat); });
    });
    root.querySelectorAll('#f-asal-group [data-asal]').forEach((b) => {
      b.addEventListener('click', () => { selectedAsal = b.getAttribute('data-asal'); refreshSeg('#f-asal-group', 'data-asal', selectedAsal); });
    });
    const goBack = () => existing ? navigate('detail', { detailId: existing.id }) : navigate('hub');
    root.querySelector('#form-back').addEventListener('click', goBack);
    root.querySelector('#form-cancel').addEventListener('click', goBack);

    root.querySelector('#f-auto').addEventListener('click', () => {
      const raw = root.querySelector('#f-teks-asli').value.trim();
      if (!raw) { A11y.notify('Tempel teks asli dulu', 'warn', false); return; }
      const p = Parser.ekstrakLokal(raw, root.querySelector('#f-judul').value.trim());
      if (!root.querySelector('#f-judul').value.trim()) root.querySelector('#f-judul').value = p.judul;
      if (!root.querySelector('#f-ringkasan').value.trim()) root.querySelector('#f-ringkasan').value = p.ringkasanSederhana;
      p.kolom.forEach((c) => {
        const iEl = root.querySelector(`#f-isi-${c.jenis}`);
        const kEl = root.querySelector(`#f-kut-${c.jenis}`);
        if (iEl && !iEl.value.trim()) iEl.value = c.isi;
        if (kEl && !kEl.value.trim()) kEl.value = c.kutipanSumber;
      });
      if (p.pengingat[0] && !root.querySelector('#f-tanggal').value) {
        root.querySelector('#f-tanggal').value = p.pengingat[0].tanggalTenggat;
        root.querySelector('#f-catatan').value = p.pengingat[0].catatan;
      }
      selectedKat = p.kategoriId;
      refreshSeg('#f-kat-group', 'data-kat', selectedKat);
      A11y.notify('6 kolom terisi dari teks asli', 'ok', false);
    });

    root.querySelector('#madi-form').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const tgl = root.querySelector('#f-tanggal').value.trim();
        const cat = root.querySelector('#f-catatan').value.trim();
        const kolom = Data.KOLOM_DEFINISI.map((d) => ({
          jenis: d.jenis,
          isi: root.querySelector(`#f-isi-${d.jenis}`).value.trim(),
          kutipanSumber: root.querySelector(`#f-kut-${d.jenis}`).value.trim()
        }));
        const saved = Store.savePengumuman({
          id: existing ? existing.id : null,
          judul: root.querySelector('#f-judul').value.trim(),
          kategoriId: selectedKat,
          asal: selectedAsal,
          teksAsli: root.querySelector('#f-teks-asli').value.trim(),
          ringkasanSederhana: root.querySelector('#f-ringkasan').value.trim(),
          kolom,
          pengingat: tgl ? [{ tanggalTenggat: tgl, catatan: cat }] : [],
          transkrip: source.transkrip || null
        });
        state.editId = null;
        state.draftForm = null;
        A11y.notify(existing ? 'Pengumuman diperbarui' : 'Pengumuman disimpan', 'ok', true);
        navigate('detail', { detailId: saved.id });
      } catch (err) { A11y.notify(err.message, 'warn', false); }
    });
  }

  // ==================== VIEW 8: PROFIL (Proposal Page 29 Screens 4, 5, 6) ====================
  function renderProfil(root) {
    const p = Store.getPengguna();
    const tags = activeProfileBadges(p);

    root.innerHTML = `
      <section aria-labelledby="profil-title" class="stack-lg">
        <!-- Royal Blue Curved Header (Exact match to Page 29 Screen 4 Profile!) -->
        <div class="profile-hero-header">
          <span class="avatar-circle lg">${avatarSvg(p.avatar)}</span>
          <h1 id="profil-title" style="margin:2px 0 0;font-size:1.45rem;font-weight:800;color:var(--on-primary);">${esc(p.nama)}</h1>
          <span class="profile-role-pill">Mahasiswa · ${esc(p.kampus || 'Universitas Gunadarma')}</span>
        </div>

        <!-- Profil akses banner card -->
        <div class="card card-tint" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
          <div>
            <span style="font-size:0.78rem;font-weight:800;color:var(--tint-text);text-transform:uppercase;">Profil akses</span>
            <h2 style="margin:2px 0 4px;font-size:1.08rem;font-weight:800;">Sesuai kebutuhanmu</h2>
            <p class="muted-text" style="margin:0;font-size:0.86rem;">
              ${esc(tags.length ? 'Dukungan aktif: ' + tags.join(', ') : 'Atur tampilan nyaman untukmu')}
            </p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="prof-go-baca">Baca dengan nyaman</button>
        </div>

        <!-- Grouped Menu: Akun -->
        <div>
          <span class="muted-text" style="font-size:0.8rem;font-weight:800;display:block;margin:0 0 8px 4px;">Akun &amp; Data</span>
          <div class="profile-menu-group">
            <button type="button" class="profile-menu-row" data-prof-go="pengaturan-lengkap">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('profil', 18)}</span><span>Ubah profil &amp; data kampus</span></span>
              <span class="muted-text">${icon('chevron', 18)}</span>
            </button>
            <button type="button" class="profile-menu-row" data-prof-go="riwayat">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('riwayat', 18)}</span><span>Riwayat pengumuman tersimpan (${Store.getPengumumanSemua().length})</span></span>
              <span class="muted-text">${icon('chevron', 18)}</span>
            </button>
            <div class="profile-menu-row" style="cursor:default;">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('bahasa', 18)}</span><span>Bahasa Indonesia</span></span>
              <span class="chip chip-ok">Aktif</span>
            </div>
          </div>
        </div>

        <!-- Grouped Menu: Aksesibilitas (exact Page 29 labels!) -->
        <div>
          <span class="muted-text" style="font-size:0.8rem;font-weight:800;display:block;margin:0 0 8px 4px;">Aksesibilitas</span>
          <div class="profile-menu-group">
            <button type="button" class="profile-menu-row" data-prof-go="baca-nyaman">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('teks', 18)}</span><span>Tampilan dan ukuran teks</span></span>
              <span class="muted-text">${icon('chevron', 17)}</span>
            </button>
            <button type="button" class="profile-menu-row" data-prof-go="pengaturan-lengkap">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('mata', 18)}</span><span>Preferensi membaca &amp; kebutuhan bantuan</span></span>
              <span class="muted-text">${icon('chevron', 18)}</span>
            </button>
            <button type="button" class="profile-menu-row" id="prof-repeat-ob">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('spark', 18)}</span><span>Ulangi personalisasi awal (5 langkah)</span></span>
              <span class="muted-text">${icon('chevron', 18)}</span>
            </button>
          </div>
        </div>

        <!-- Grouped Menu: Bantuan & AI -->
        <div>
          <span class="muted-text" style="font-size:0.8rem;font-weight:800;display:block;margin:0 0 8px 4px;">Bantuan dan ketentuan</span>
          <div class="profile-menu-group">
            <button type="button" class="profile-menu-row" data-prof-go="bantuan">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('bantuan', 18)}</span><span>Pusat bantuan &amp; Bantuan Chat</span></span>
              <span class="muted-text">${icon('chevron', 18)}</span>
            </button>
            <button type="button" class="profile-menu-row" data-prof-go="pengaturan-lengkap">
              <span class="profile-menu-left"><span class="profile-menu-icon">${icon('atur', 18)}</span><span>Pengaturan lanjutan, Gemini API &amp; Pintasan Keyboard</span></span>
              <span class="muted-text">${icon('chevron', 18)}</span>
            </button>
          </div>
        </div>
      </section>
    `;

    root.querySelector('#prof-go-baca').addEventListener('click', () => navigate('baca-nyaman'));
    root.querySelectorAll('[data-prof-go]').forEach((b) => {
      b.addEventListener('click', () => navigate(b.getAttribute('data-prof-go')));
    });
    root.querySelector('#prof-repeat-ob').addEventListener('click', () => {
      state.obStage = -1;
      state.obDraft = Object.assign({}, Store.getPengguna());
      openOnboardingModal();
    });
  }

  // ---- VIEW 8B: BACA DENGAN NYAMAN / NYAMAN DIBACA? (Proposal Page 29 Screens 5 & 6!) ----
  function renderBacaNyaman(root) {
    const draft = Object.assign({}, Store.getPengguna());

    function draw() {
      root.innerHTML = `
        <section aria-labelledby="baca-title" class="stack-lg">
          <div><button type="button" class="btn btn-outline btn-sm" id="bn-back">${icon('kembali', 17)} Kembali ke Profil</button></div>
          <div>
            <h1 id="baca-title" class="page-title">Baca dengan nyaman</h1>
            <p class="page-subtitle">Coba tampilan sebelum disimpan, tanpa isi diagnosis</p>
          </div>

          <div class="card stack">
            <div class="field-group">
              <span class="field-label">Ukuran teks</span>
              <div class="segmented-3">
                ${renderSegBtn('ukuranTeks', 'KECIL', 'A Kecil', draft.ukuranTeks)}
                ${renderSegBtn('ukuranTeks', 'SEDANG', 'A Standar', draft.ukuranTeks)}
                ${renderSegBtn('ukuranTeks', 'BESAR', 'A+ Besar', draft.ukuranTeks)}
              </div>
            </div>

            <div class="field-group">
              <span class="field-label">Kontras tampilan</span>
              <div class="segmented-3">
                ${renderSegBtn('kontras', 'STANDAR', 'Standar', draft.kontras)}
                ${renderSegBtn('kontras', 'SEDANG', 'Sedang', draft.kontras)}
                ${renderSegBtn('kontras', 'TINGGI', 'Tinggi', draft.kontras)}
              </div>
            </div>

            <div class="field-group">
              <span class="field-label">Mode tampilan layar</span>
              <div class="segmented-3">
                ${renderSegBtn('mode', 'TERANG', 'Terang', draft.mode)}
                ${renderSegBtn('mode', 'REDUP', 'Redup', draft.mode)}
                ${renderSegBtn('mode', 'GELAP', 'Gelap', draft.mode)}
              </div>
            </div>

            <button type="button" class="toggle-row" data-bn-bool="bahasaSederhana" aria-pressed="${draft.bahasaSederhana}">
              <span>
                <strong style="display:block;">Bahasa sederhana aktif</strong>
                <span class="muted-text" style="font-size:0.84rem;">Bahasa sederhana dengan sumber asli tetap tersedia</span>
              </span>
              <span class="toggle-badge">${draft.bahasaSederhana ? `${icon('cek', 14)} Aktif` : 'Nonaktif'}</span>
            </button>

            <button type="button" class="toggle-row" data-bn-bool="notifikasiVisual" aria-pressed="${draft.notifikasiVisual}">
              <span>
                <strong style="display:block;">Teks &amp; transkrip diutamakan</strong>
                <span class="muted-text" style="font-size:0.84rem;">Tidak perlu mengandalkan suara, sertakan sinyal visual</span>
              </span>
              <span class="toggle-badge">${draft.notifikasiVisual ? `${icon('cek', 14)} Aktif` : 'Nonaktif'}</span>
            </button>

            <button type="button" class="toggle-row" id="bn-gerak-toggle" aria-pressed="${draft.gerak !== 'STANDAR'}">
              <span>
                <strong style="display:block;">Gerak minimal</strong>
                <span class="muted-text" style="font-size:0.84rem;">Kurangi gerakan layar yang tidak diperlukan</span>
              </span>
              <span class="toggle-badge">${draft.gerak !== 'STANDAR' ? `${icon('cek', 14)} Aktif` : 'Standar'}</span>
            </button>
          </div>

          <!-- Nyaman dibaca? Live Sample Card (Page 29 Screen 6) -->
          <div class="card stack">
            <h2 class="section-title">Nyaman dibaca?</h2>
            ${A11y.renderPreviewCardHtml(draft.ukuranTeks, draft.kontras, draft.mode)}
            <button type="button" class="btn btn-tonal btn-full" id="bn-listen-sample">
              ${icon('suara', 18)} Dengarkan contoh
            </button>
          </div>

          <div class="stack">
            <button type="button" class="btn btn-primary btn-full" id="bn-save">
              ${icon('cek', 18)} Gunakan preferensi ini
            </button>
            <button type="button" class="btn btn-outline btn-full" id="bn-reset">
              Atur ulang ke standar
            </button>
          </div>
        </section>
      `;

      root.querySelector('#bn-back').addEventListener('click', () => navigate('profil'));
      root.querySelectorAll('[data-seg-key]').forEach((b) => {
        b.addEventListener('click', () => {
          draft[b.getAttribute('data-seg-key')] = b.getAttribute('data-seg-val');
          draw();
        });
      });
      root.querySelectorAll('[data-bn-bool]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.getAttribute('data-bn-bool');
          draft[k] = !draft[k];
          draw();
        });
      });
      root.querySelector('#bn-gerak-toggle').addEventListener('click', () => {
        draft.gerak = draft.gerak === 'STANDAR' ? 'KURANGI' : 'STANDAR';
        draw();
      });
      root.querySelector('#bn-listen-sample').addEventListener('click', () => {
        A11y.speak('Siapkan berkas beasiswa. 1. Siapkan KTM. 2. Siapkan transkrip nilai. 3. Baca panduan resmi.', 'Contoh Baca Nyaring');
      });
      root.querySelector('#bn-save').addEventListener('click', () => {
        Store.savePengguna(draft);
        A11y.applyTheme(draft);
        updateSidebarProfile();
        A11y.notify('Preferensi baca diterapkan', 'ok', true);
        navigate('profil');
      });
      root.querySelector('#bn-reset').addEventListener('click', () => {
        draft.ukuranTeks = 'SEDANG';
        draft.kontras = 'STANDAR';
        draft.mode = 'TERANG';
        draft.gerak = 'STANDAR';
        draft.bahasaSederhana = true;
        draw();
      });
    }

    draw();
  }

  // ---- VIEW 8C: PENGATURAN LENGKAP (Profile Edit, Needs, Gemini API, Backup, Shortcuts) ----
  function renderPengaturanLengkap(root) {
    const draft = Object.assign({}, Store.getPengguna());
    const geminiKey = Store.getGeminiKey();

    function draw() {
      root.innerHTML = `
        <section aria-labelledby="atur-title" class="stack-lg">
          <div><button type="button" class="btn btn-outline btn-sm" id="al-back">${icon('kembali', 17)} Kembali ke Profil</button></div>
          <div>
            <h1 id="atur-title" class="page-title">Pengaturan Lengkap</h1>
            <p class="page-subtitle">Atur profil, kebutuhan akses, cadangan JSON, dan pintasan</p>
          </div>

          <div class="card stack">
            <h2 class="section-title">Data Diri &amp; Kampus</h2>
            <div class="avatar-picker">
              ${Data.AVATAR_OPTIONS.map(
                (av) => `
                <button type="button" class="avatar-opt" data-av="${av.id}" aria-pressed="${draft.avatar === av.id}" aria-label="Pilih avatar ${av.label}">
                  ${avatarSvg(av.id)}
                </button>`
              ).join('')}
            </div>
            <div class="grid-2 stack-mobile">
              <div class="field-group">
                <label class="field-label" for="al-nama">Nama panggilan</label>
                <input id="al-nama" class="text-input" value="${esc(draft.nama)}" maxlength="60" />
              </div>
              <div class="field-group">
                <label class="field-label" for="al-kampus">Asal kampus</label>
                <input id="al-kampus" class="text-input" value="${esc(draft.kampus || '')}" maxlength="80" />
              </div>
            </div>
          </div>

          <div class="card stack">
            <div>
              <h2 class="section-title">Kebutuhan Dukungan (boleh lebih dari satu)</h2>
              <p class="field-hint">Digabung otomatis tanpa tanya diagnosis</p>
            </div>
            <div class="grid-2">
              ${renderNeedCardV2('butuhPenglihatan', 'mata', 'Dukungan Penglihatan', draft.butuhPenglihatan)}
              ${renderNeedCardV2('butuhPendengaran', 'telinga', 'Dukungan Pendengaran', draft.butuhPendengaran)}
              ${renderNeedCardV2('butuhMembaca', 'buku', 'Dukungan Membaca', draft.butuhMembaca)}
              ${renderNeedCardV2('butuhPemahaman', 'bohlam', 'Dukungan Pemahaman', draft.butuhPemahaman)}
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" id="al-save">${icon('cek', 17)} Simpan Perubahan</button>
              <button type="button" class="btn btn-tonal" id="al-auto">${icon('bohlam', 17)} Sesuaikan Otomatis</button>
            </div>
          </div>

          <div class="card stack">
            <h2 class="section-title">Integrasi Gemini API (Opsional)</h2>
            <p class="field-hint">Opsional untuk ekstraksi AI poster/teks, kunci hanya di browser ini</p>
            <div class="field-group">
              <label class="field-label" for="al-gemini">Gemini API Key</label>
              <input id="al-gemini" type="password" class="text-input" value="${esc(geminiKey)}" placeholder="AIza..." autocomplete="off" />
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-tonal btn-sm" id="al-save-key">Simpan Kunci</button>
              <button type="button" class="btn btn-outline btn-sm" id="al-clear-key">Hapus Kunci</button>
            </div>
          </div>

          <div class="card stack">
            <h2 class="section-title">Cadangan Data Offline</h2>
            <div class="btn-row">
              <button type="button" class="btn btn-tonal btn-sm" id="al-export">${icon('unduh', 16)} Ekspor JSON</button>
              <label class="btn btn-outline btn-sm" for="al-import" tabindex="0">${icon('unggah', 16)} Impor JSON</label>
              <input id="al-import" type="file" accept="application/json,.json" class="sr-only" />
              <button type="button" class="btn btn-outline btn-sm" id="al-reset-data">Muat Ulang Data Contoh</button>
            </div>
          </div>

          <div class="card">
            <h2 class="section-title">Pintasan Keyboard</h2>
            <div class="shortcut-list">
              <div class="shortcut-item"><kbd>Tab / Shift+Tab</kbd><p>Pindah fokus tombol atau kolom</p></div>
              <div class="shortcut-item"><kbd>Enter / Spasi</kbd><p>Menekan tombol yang sedang difokus</p></div>
              <div class="shortcut-item"><kbd>Ctrl+1 ... Ctrl+6</kbd><p>Beranda, Jelajahi, Hub, Bantuan, Riwayat, Profil</p></div>
              <div class="shortcut-item"><kbd>Ctrl+N</kbd><p>Tambah pengumuman baru</p></div>
              <div class="shortcut-item"><kbd>Ctrl+F</kbd><p>Cari di Riwayat MaDi</p></div>
              <div class="shortcut-item"><kbd>Ctrl+B</kbd><p>Tutup atau buka menu samping</p></div>
              <div class="shortcut-item"><kbd>Esc</kbd><p>Tutup modal atau kembali</p></div>
            </div>
          </div>
        </section>
      `;

      root.querySelector('#al-back').addEventListener('click', () => navigate('profil'));
      root.querySelectorAll('[data-av]').forEach((b) => {
        b.addEventListener('click', () => { draft.avatar = b.getAttribute('data-av'); draw(); });
      });
      root.querySelector('#al-nama').addEventListener('input', (e) => { draft.nama = e.target.value; });
      root.querySelector('#al-kampus').addEventListener('input', (e) => { draft.kampus = e.target.value; });
      root.querySelectorAll('[data-need]').forEach((b) => {
        b.addEventListener('click', () => { const k = b.getAttribute('data-need'); draft[k] = !draft[k]; draw(); });
      });
      root.querySelector('#al-auto').addEventListener('click', () => {
        if (draft.butuhPenglihatan) { draft.ukuranTeks = 'BESAR'; draft.kontras = 'TINGGI'; }
        if (draft.butuhPendengaran) draft.notifikasiVisual = true;
        if (draft.butuhMembaca || draft.butuhPemahaman) draft.bahasaSederhana = true;
        A11y.notify('Tampilan disesuaikan otomatis', 'ok', false);
      });
      root.querySelector('#al-save').addEventListener('click', () => {
        Store.savePengguna(draft);
        A11y.applyTheme(draft);
        updateSidebarProfile();
        A11y.notify('Profil dan pengaturan disimpan', 'ok', true);
      });
      root.querySelector('#al-save-key').addEventListener('click', () => {
        const val = root.querySelector('#al-gemini').value.trim();
        Store.setGeminiKey(val);
        A11y.notify(val ? 'Kunci Gemini disimpan' : 'Kunci dikosongkan', 'ok', false);
      });
      root.querySelector('#al-clear-key').addEventListener('click', () => {
        Store.setGeminiKey('');
        root.querySelector('#al-gemini').value = '';
        A11y.notify('Kunci Gemini dihapus', 'ok', false);
      });
      root.querySelector('#al-export').addEventListener('click', () => {
        const blob = new Blob([Store.exportAll()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `madi-cadangan-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
      root.querySelector('#al-import').addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        try {
          Store.importAll(await f.text());
          A11y.applyTheme(Store.getPengguna());
          updateSidebarProfile();
          A11y.notify('Data cadangan dipulihkan', 'ok', true);
          navigate('profil');
        } catch (err) { A11y.notify(err.message, 'warn', false); }
      });
      root.querySelector('#al-reset-data').addEventListener('click', () => {
        Store.resetToSample();
        A11y.notify('Data contoh dimuat ulang', 'ok', false);
      });
    }

    draw();
  }

  function renderNeedCardV2(key, iconName, title, selected) {
    return `
      <button type="button" class="need-card-v2" data-need="${key}" aria-pressed="${selected}">
        <span class="need-v2-badge" aria-hidden="true">${selected ? icon('cek', 14) : ''}</span>
        <span class="need-v2-art">${icon(iconName, 26)}</span>
        <strong style="font-size:0.94rem;color:var(--text);">${title}</strong>
      </button>`;
  }

  function renderSegBtn(key, val, label, current) {
    const active = String(current) === String(val);
    return `
      <button type="button" class="seg-btn" data-seg-key="${key}" data-seg-val="${val}" aria-pressed="${active}">
        ${active ? icon('cek', 14) : ''} <span>${label}</span>
      </button>`;
  }

  // ==================== ONBOARDING: SPLASH + 3 SLIDES + 5-STEP PERSONALISASI (Page 28!) ====================
  function openModal(html, opts) {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = html;
    modal.classList.remove('hidden');
    if (opts && opts.locked) modal.dataset.locked = '1';
    else delete modal.dataset.locked;
    modal.onclick = (e) => { if (e.target === modal && !(opts && opts.locked)) closeModal(); };
    const focusEl = modal.querySelector('button, input, textarea');
    if (focusEl) focusEl.focus();
  }

  function closeModal() {
    const modal = document.getElementById('modal-root');
    modal.classList.add('hidden');
    modal.innerHTML = '';
    delete modal.dataset.locked;
  }

  function openOnboardingModal() {
    if (!state.obDraft) state.obDraft = Object.assign({}, Store.getPengguna());
    const d = state.obDraft;
    const stage = state.obStage;

    // Stage -1: Exact Proposal Blue Splash Screen
    if (stage === -1) {
      openModal(
        `
        <div class="modal-panel narrow splash-panel">
          <div style="width:92px;height:92px;margin:0 auto 14px;">${logoSvg(false)}</div>
          <h2 id="modal-title" style="margin:0;font-size:2rem;font-weight:800;color:#FFFFFF;letter-spacing:-0.02em;">MaDi</h2>
          <p style="margin:8px 0 28px;color:rgba(255,255,255,0.9);font-size:0.96rem;">Mahasiswa Disabilitas · Info Kampus Ramah Aksesibilitas</p>
          <button type="button" class="btn btn-full" id="ob-splash-next" style="background:#FFFFFF;color:#1B4EF5;">
            Lanjutkan
          </button>
        </div>`,
        { locked: true }
      );
      document.getElementById('ob-splash-next').addEventListener('click', () => {
        state.obStage = 0;
        openOnboardingModal();
      });
      return;
    }

    // Stages 0..2: 3 Onboarding Slides (Proposal Page 28 Top Row)
    if (stage >= 0 && stage <= 2) {
      const slides = [
        { title: 'Pahami info kampus mandiri', desc: 'Ringkas poster, PDF, video, dan teks jadi mudah dibaca' },
        { title: 'Sesuaikan kebutuhanmu', desc: 'Perbesar teks, dengar ringkasan, atau pakai Easy Read' },
        { title: 'Info kampus dalam satu tempat', desc: 'Cek sumber tiap detail dan hubungi layanan saat perlu' }
      ];
      const s = slides[stage];
      openModal(
        `
        <div class="modal-panel narrow" style="text-align:center;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <span style="width:36px;height:36px;display:inline-block;">${logoSvg(true)}</span>
            <button type="button" class="btn btn-tonal btn-sm" id="ob-skip" style="min-height:40px;">Lewati</button>
          </div>
          ${onboardingIllustration(stage)}
          <h2 id="modal-title" style="margin:10px 0 6px;font-size:1.36rem;font-weight:800;">${s.title}</h2>
          <p class="muted-text" style="margin:0 0 16px;font-size:0.94rem;">${s.desc}</p>
          <div class="slide-dots" aria-hidden="true">
            ${[0, 1, 2].map((i) => `<span class="slide-dot ${i === stage ? 'active' : ''}"></span>`).join('')}
          </div>
          <button type="button" class="btn btn-primary btn-full" id="ob-next" style="margin-top:12px;">
            ${stage === 2 ? 'Mulai' : 'Berikutnya'}
          </button>
        </div>`,
        { locked: true }
      );
      document.getElementById('ob-skip').addEventListener('click', () => { state.obStage = 3; openOnboardingModal(); });
      document.getElementById('ob-next').addEventListener('click', () => { state.obStage = stage + 1; openOnboardingModal(); });
      return;
    }

    // Stages 3..7: Personalisasi 5 Steps (Proposal Page 28 Bottom Row!)
    const stepNum = stage - 2; // 1..5
    const stepLabels = [
      'Data diri & kampus',
      'Kebutuhan dukungan',
      'Preferensi aksesibilitas',
      'Bantuan tambahan',
      'Ringkasan preferensi'
    ];
    let bodyHtml = '';

    if (stepNum === 1) {
      bodyHtml = `
        <h2 id="modal-title" style="margin:0 0 4px;font-size:1.35rem;font-weight:800;">Kenalan dulu, yuk</h2>
        <p class="muted-text" style="margin:0 0 14px;font-size:0.9rem;">Isi nama dan kampusmu tanpa buat akun</p>
        <div class="stack">
          <div class="field-group">
            <span class="field-label" style="text-align:center;">Pilih Avatar</span>
            <div class="avatar-picker">
              ${Data.AVATAR_OPTIONS.map((av) => `<button type="button" class="avatar-opt" data-ob-av="${av.id}" aria-pressed="${d.avatar === av.id}" aria-label="Avatar ${av.label}">${avatarSvg(av.id)}</button>`).join('')}
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="ob-nama">Nama Panggilan</label>
            <input id="ob-nama" class="text-input" value="${esc(d.nama)}" placeholder="Contoh: Mahasiswa" />
          </div>
          <div class="grid-2 stack-mobile">
            <div class="field-group">
              <label class="field-label" for="ob-tgl">Tanggal lahir (opsional)</label>
              <input id="ob-tgl" type="date" class="text-input" value="${esc(d.tanggalLahir || '')}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="ob-jk">Jenis Kelamin (opsional)</label>
              <select id="ob-jk" class="select-input">
                <option value="">Tidak diisi (opsional)</option>
                <option value="L" ${d.jenisKelamin === 'L' ? 'selected' : ''}>Laki-laki</option>
                <option value="P" ${d.jenisKelamin === 'P' ? 'selected' : ''}>Perempuan</option>
              </select>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="ob-kampus">Asal Kampus</label>
            <input id="ob-kampus" class="text-input" value="${esc(d.kampus || '')}" placeholder="Contoh: Universitas Gunadarma" />
          </div>
        </div>`;
    } else if (stepNum === 2) {
      bodyHtml = `
        <h2 id="modal-title" style="margin:0 0 4px;font-size:1.35rem;font-weight:800;">Pilih kebutuhanmu</h2>
        <p class="muted-text" style="margin:0 0 16px;font-size:0.9rem;">Boleh pilih lebih dari satu, tanpa tanya diagnosis</p>
        <div class="grid-2">
          ${renderNeedCardV2('butuhPenglihatan', 'mata', 'Dukungan Penglihatan', d.butuhPenglihatan)}
          ${renderNeedCardV2('butuhPendengaran', 'telinga', 'Dukungan Pendengaran', d.butuhPendengaran)}
          ${renderNeedCardV2('butuhMembaca', 'buku', 'Dukungan Membaca', d.butuhMembaca)}
          ${renderNeedCardV2('butuhPemahaman', 'bohlam', 'Dukungan Pemahaman', d.butuhPemahaman)}
        </div>`;
    } else if (stepNum === 3) {
      bodyHtml = `
        <h2 id="modal-title" style="margin:0 0 4px;font-size:1.35rem;font-weight:800;">Preferensi aksesibilitas</h2>
        <p class="muted-text" style="margin:0 0 12px;font-size:0.9rem;">Pengaturan ikut pilihanmu dan bisa diubah kapan saja</p>
        <div class="card card-tint" style="padding:12px 14px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <strong style="font-size:0.8rem;color:var(--tint-text);">SARAN SESUAI KEBUTUHANMU</strong>
            <div class="muted-text" style="font-size:0.82rem;">Pilihan digabung bila lebih dari satu</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="ob-auto-apply">Sesuaikan otomatis</button>
        </div>
        <div class="stack">
          <div class="field-group">
            <span class="field-label">Ukuran teks pilihan</span>
            <div class="segmented-3">
              ${renderSegBtn('ukuranTeks', 'KECIL', 'Kecil', d.ukuranTeks)}
              ${renderSegBtn('ukuranTeks', 'SEDANG', 'Sedang', d.ukuranTeks)}
              ${renderSegBtn('ukuranTeks', 'BESAR', 'Besar', d.ukuranTeks)}
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">Tingkat kontras warna</span>
            <div class="segmented-3">
              ${renderSegBtn('kontras', 'STANDAR', 'Standar', d.kontras)}
              ${renderSegBtn('kontras', 'SEDANG', 'Sedang', d.kontras)}
              ${renderSegBtn('kontras', 'TINGGI', 'Tinggi', d.kontras)}
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">Mode tampilan layar</span>
            <div class="segmented-3">
              ${renderSegBtn('mode', 'TERANG', 'Terang', d.mode)}
              ${renderSegBtn('mode', 'REDUP', 'Redup', d.mode)}
              ${renderSegBtn('mode', 'GELAP', 'Gelap', d.mode)}
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">Tata letak dan navigasi aplikasi</span>
            <div class="segmented-3">
              ${renderSegBtn('tataLetak', 'SEDERHANA', 'Sederhana', d.tataLetak || 'STANDAR')}
              ${renderSegBtn('tataLetak', 'STANDAR', 'Standar', d.tataLetak || 'STANDAR')}
              ${renderSegBtn('tataLetak', 'LENGKAP', 'Lengkap', d.tataLetak || 'STANDAR')}
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">Animasi dan gerak layar</span>
            <div class="segmented-3">
              ${renderSegBtn('gerak', 'STANDAR', 'Standar', d.gerak)}
              ${renderSegBtn('gerak', 'KURANGI', 'Kurangi', d.gerak)}
              ${renderSegBtn('gerak', 'MATIKAN', 'Matikan', d.gerak)}
            </div>
          </div>
          <button type="button" class="toggle-row" id="ob-h1-toggle" aria-pressed="${d.pengingatH1}">
            <span><strong>Ingatkan H-1 tenggat</strong></span>
            <span class="toggle-badge">${d.pengingatH1 ? `${icon('cek', 14)} Aktif` : 'Nonaktif'}</span>
          </button>
        </div>`;
    } else if (stepNum === 4) {
      const chosen = new Set(d.bantuanTambahan || []);
      bodyHtml = `
        <h2 id="modal-title" style="margin:0 0 4px;font-size:1.35rem;font-weight:800;">Bantuan tambahan</h2>
        <p class="muted-text" style="margin:0 0 14px;font-size:0.9rem;">Apakah ada bantuan lain yang memudahkanmu mengakses layanan kampus?</p>
        <div class="stack">
          ${Data.BANTUAN_TAMBAHAN_LIST.map(
            (it) => `
            <button type="button" class="toggle-row" data-ob-extra="${it.id}" aria-pressed="${chosen.has(it.id)}">
              <span>
                <strong style="display:block;font-size:0.94rem;">${it.judul}</strong>
                <span class="muted-text" style="font-size:0.84rem;">${it.desc}</span>
              </span>
              <span class="toggle-badge">${chosen.has(it.id) ? `${icon('cek', 14)} Dipilih` : 'Pilih'}</span>
            </button>`
          ).join('')}
          <div class="field-group">
            <label class="field-label" for="ob-extra-other">Bantuan lainnya (opsional)</label>
            <input id="ob-extra-other" class="text-input" value="${esc(d.bantuanLainnya || '')}" placeholder="Contoh: juru bahasa isyarat, kursi depan, atau waktu tambahan" />
          </div>
        </div>`;
    } else {
      const tags = activeProfileBadges(d);
      bodyHtml = `
        <div style="text-align:center;">
          <span class="chip chip-BIRU">Preferensi akses</span>
          <h2 id="modal-title" style="margin:8px 0 4px;font-size:1.38rem;font-weight:800;">Pilihan akses siap dicoba</h2>
          <p class="muted-text" style="margin:0 0 16px;font-size:0.9rem;">Bisa diubah kapan saja di Profil</p>
        </div>
        <div class="card card-tint stack">
          <strong style="color:var(--tint-text);">Ringkasan preferensimu</strong>
          <div style="display:flex;align-items:center;gap:8px;font-size:0.9rem;">${icon('cek', 16)} Kebutuhan akses tersimpan tanpa menyebut diagnosis</div>
          <div style="display:flex;align-items:center;gap:8px;font-size:0.9rem;">${icon('cek', 16)} Dukungan: ${esc(tags.length ? tags.join(', ') : 'Standar')}</div>
        </div>
        <div style="margin-top:14px;">
          ${A11y.renderPreviewCardHtml(d.ukuranTeks, d.kontras, d.mode)}
        </div>`;
    }

    openModal(
      `
      <div class="modal-panel">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="muted-text" style="font-size:0.82rem;font-weight:700;">Langkah ${stepNum} dari 5 · ${stepLabels[stepNum - 1]}</span>
          <button type="button" class="btn btn-tonal btn-sm" id="ob-finish-now" style="min-height:36px;padding:4px 12px;font-size:0.8rem;">Lewati</button>
        </div>
        <div class="ob-progress-bar" role="progressbar" aria-valuenow="${stepNum}" aria-valuemin="1" aria-valuemax="5">
          <div class="ob-progress-fill" style="width:${stepNum * 20}%;"></div>
        </div>
        ${bodyHtml}
        <div class="btn-row" style="margin-top:20px;justify-content:space-between;">
          <button type="button" class="btn btn-outline" id="ob-step-prev">${icon('kembali', 17)} Kembali</button>
          <button type="button" class="btn btn-primary" id="ob-step-next">
            ${stepNum === 5 ? `${icon('cek', 17)} Mulai Pakai MaDi` : 'Berikutnya'}
          </button>
        </div>
      </div>`,
      { locked: true }
    );

    // Step-specific bindings
    if (stepNum === 1) {
      document.querySelectorAll('[data-ob-av]').forEach((b) => {
        b.addEventListener('click', () => { d.avatar = b.getAttribute('data-ob-av'); openOnboardingModal(); });
      });
      document.getElementById('ob-nama').addEventListener('input', (e) => { d.nama = e.target.value; });
      document.getElementById('ob-tgl').addEventListener('change', (e) => { d.tanggalLahir = e.target.value; });
      document.getElementById('ob-jk').addEventListener('change', (e) => { d.jenisKelamin = e.target.value; });
      document.getElementById('ob-kampus').addEventListener('input', (e) => { d.kampus = e.target.value; });
    } else if (stepNum === 2) {
      document.querySelectorAll('[data-need]').forEach((b) => {
        b.addEventListener('click', () => { const k = b.getAttribute('data-need'); d[k] = !d[k]; openOnboardingModal(); });
      });
    } else if (stepNum === 3) {
      document.getElementById('ob-auto-apply').addEventListener('click', () => {
        if (d.butuhPenglihatan) { d.ukuranTeks = 'BESAR'; d.kontras = 'TINGGI'; }
        if (d.butuhPendengaran) d.notifikasiVisual = true;
        if (d.butuhMembaca || d.butuhPemahaman) d.bahasaSederhana = true;
        openOnboardingModal();
        A11y.notify('Tampilan disesuaikan otomatis', 'ok', false);
      });
      document.querySelectorAll('[data-seg-key]').forEach((b) => {
        b.addEventListener('click', () => { d[b.getAttribute('data-seg-key')] = b.getAttribute('data-seg-val'); openOnboardingModal(); });
      });
      document.getElementById('ob-h1-toggle').addEventListener('click', () => { d.pengingatH1 = !d.pengingatH1; openOnboardingModal(); });
    } else if (stepNum === 4) {
      document.querySelectorAll('[data-ob-extra]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-ob-extra');
          const set = new Set(d.bantuanTambahan || []);
          if (set.has(id)) set.delete(id); else set.add(id);
          d.bantuanTambahan = Array.from(set);
          openOnboardingModal();
        });
      });
      document.getElementById('ob-extra-other').addEventListener('input', (e) => { d.bantuanLainnya = e.target.value; });
    }

    const finishOnboarding = () => {
      d.onboardingSelesai = true;
      Store.savePengguna(d);
      A11y.applyTheme(d);
      updateSidebarProfile();
      closeModal();
      render();
      A11y.notify(`Selamat datang, ${d.nama}`, 'ok', true);
    };

    document.getElementById('ob-finish-now').addEventListener('click', finishOnboarding);
    document.getElementById('ob-step-prev').addEventListener('click', () => {
      state.obStage = stage - 1;
      openOnboardingModal();
    });
    document.getElementById('ob-step-next').addEventListener('click', () => {
      if (stepNum === 5) finishOnboarding();
      else { state.obStage = stage + 1; openOnboardingModal(); }
    });
  }

  function openAskSenderModal(pengumuman, jenis) {
    const def = Data.KOLOM_DEFINISI.find((d) => d.jenis === jenis);
    const draftText = Parser.buatDrafTanyaPengirim(pengumuman, jenis);
    openModal(`
      <div class="modal-panel narrow stack">
        <h2 id="modal-title" style="margin:0;font-size:1.25rem;font-weight:800;">Tanya Pengirim: ${esc(def ? def.label : '')}</h2>
        <p class="muted-text" style="margin:0;font-size:0.9rem;">Salin draf sopan ini untuk tanya ke pihak kampus</p>
        <textarea id="ask-sender-text" class="text-area" rows="6">${esc(draftText)}</textarea>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="ask-copy">${icon('salin', 17)} Salin Pesan</button>
          <button type="button" class="btn btn-tonal" id="ask-speak">${icon('suara', 17)} Dengarkan</button>
          <button type="button" class="btn btn-outline" id="ask-close">Tutup</button>
        </div>
      </div>`);

    document.getElementById('ask-copy').addEventListener('click', async () => {
      const val = document.getElementById('ask-sender-text').value;
      try { await navigator.clipboard.writeText(val); } catch (e) {
        const ta = document.getElementById('ask-sender-text'); ta.select(); document.execCommand('copy');
      }
      A11y.notify('Draf pertanyaan disalin', 'ok', true);
    });
    document.getElementById('ask-speak').addEventListener('click', () => {
      A11y.speak(document.getElementById('ask-sender-text').value, 'Draf Tanya Pengirim');
    });
    document.getElementById('ask-close').addEventListener('click', closeModal);
  }

  function openDeleteConfirmModal(p) {
    openModal(`
      <div class="modal-panel narrow stack">
        <h2 id="modal-title" style="margin:0;font-size:1.25rem;font-weight:800;">Hapus Pengumuman?</h2>
        <p style="margin:0;">Hapus <strong>"${esc(p.judul)}"</strong>? Tidak bisa dibatalkan</p>
        <div class="btn-row" style="margin-top:8px;">
          <button type="button" class="btn btn-danger" id="del-yes">${icon('hapus', 17)} Ya, Hapus</button>
          <button type="button" class="btn btn-outline" id="del-no">Batal</button>
        </div>
      </div>`);
    document.getElementById('del-yes').addEventListener('click', () => {
      Store.deletePengumuman(p.id);
      closeModal();
      A11y.notify('Pengumuman dihapus', 'ok', false);
      navigate('riwayat');
    });
    document.getElementById('del-no').addEventListener('click', closeModal);
  }

  // ==================== ROUTER & BOOTSTRAP ====================
  function render() {
    const root = document.getElementById('view-root');
    if (!root) return;
    switch (state.view) {
      case 'beranda': renderBeranda(root); break;
      case 'jelajahi': renderJelajahi(root); break;
      case 'panduan': renderPanduanDetail(root); break;
      case 'hub': renderHub(root); break;
      case 'hub-tool': renderHubTool(root); break;
      case 'form': renderForm(root); break;
      case 'bantuan': renderBantuan(root); break;
      case 'riwayat': renderRiwayat(root); break;
      case 'detail': renderDetail(root); break;
      case 'profil': renderProfil(root); break;
      case 'baca-nyaman': renderBacaNyaman(root); break;
      case 'pengaturan-lengkap': renderPengaturanLengkap(root); break;
      default: renderBeranda(root);
    }
  }

  function start() {
    const pengguna = Store.getPengguna();
    A11y.applyTheme(pengguna);
    initShell();
    updateSidebarProfile();
    updateNavActive();
    render();
    if (!pengguna.onboardingSelesai) {
      state.obStage = -1;
      state.obDraft = Object.assign({}, pengguna);
      openOnboardingModal();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
