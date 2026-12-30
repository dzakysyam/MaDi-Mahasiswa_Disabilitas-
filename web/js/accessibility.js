/* ==========================================================================
   AKSARA / MaDi Accessibility Engine
   ========================================================================== */

window.MaDiA11y = (function () {
  let speaking = false;
  let paused = false;

  function applyTheme(p) {
    const root = document.documentElement;
    root.setAttribute('data-mode', p.mode || 'TERANG');
    root.setAttribute('data-kontras', p.kontras || 'STANDAR');
    root.setAttribute('data-ukuran', p.ukuranTeks || 'SEDANG');
    root.setAttribute('data-gerak', p.gerak || 'STANDAR');
    root.setAttribute('data-layout', p.tataLetak || 'STANDAR');
  }

  function announce(msg, assertive) {
    const el = document.getElementById(assertive ? 'sr-live-assertive' : 'sr-live-polite');
    if (!el) return;
    el.textContent = '';
    setTimeout(() => { el.textContent = msg; }, 40);
  }

  function notify(message, type, triggerAlert) {
    const pengguna = window.MaDiStorage.getPengguna();
    const container = document.getElementById('toast-container');
    if (container) {
      const toast = document.createElement('div');
      toast.className = `toast ${type === 'ok' ? 'toast-ok' : type === 'warn' ? 'toast-warn' : ''}`;
      toast.innerHTML = `${window.MaDiIcons.icon(type === 'warn' ? 'peringatan' : 'cek', 20)}<span></span>`;
      toast.querySelector('span').textContent = message;
      container.appendChild(toast);
      setTimeout(() => toast.remove(), 4200);
    }
    announce(message, type === 'warn');

    if (triggerAlert && (pengguna.butuhPendengaran || pengguna.notifikasiVisual)) {
      const flash = document.getElementById('visual-flash');
      if (flash && pengguna.gerak !== 'MATIKAN') {
        flash.classList.remove('active');
        void flash.offsetWidth;
        flash.classList.add('active');
        setTimeout(() => flash.classList.remove('active'), 1900);
      }
      if (navigator.vibrate) {
        try { navigator.vibrate([120, 80, 120]); } catch (e) {}
      }
    }
  }

  function updateTtsBar(label) {
    const bar = document.getElementById('tts-bar');
    const txt = document.getElementById('tts-status-text');
    const pauseBtn = document.getElementById('tts-pause-btn');
    if (!bar) return;
    if (!speaking) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    if (txt && label) txt.textContent = label;
    if (pauseBtn) pauseBtn.textContent = paused ? 'Lanjutkan' : 'Jeda';
  }

  function speak(text, label) {
    if (!('speechSynthesis' in window)) {
      notify('Browser belum mendukung Baca Nyaring', 'warn', false);
      return;
    }
    stopSpeak();
    const pengguna = window.MaDiStorage.getPengguna();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = Number(pengguna.kecepatanSuara) || 1.0;

    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('id'));
    if (idVoice) utter.voice = idVoice;

    utter.onstart = () => { speaking = true; paused = false; updateTtsBar(label || 'Sedang membacakan'); };
    utter.onend = () => { speaking = false; paused = false; updateTtsBar(); };
    utter.onerror = () => { speaking = false; paused = false; updateTtsBar(); };

    speaking = true;
    paused = false;
    updateTtsBar(label || 'Sedang membacakan');
    window.speechSynthesis.speak(utter);
  }

  function togglePauseSpeak() {
    if (!('speechSynthesis' in window) || !speaking) return;
    if (paused) { window.speechSynthesis.resume(); paused = false; }
    else { window.speechSynthesis.pause(); paused = true; }
    updateTtsBar();
  }

  function stopSpeak() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speaking = false;
    paused = false;
    updateTtsBar();
  }

  function bindTtsBar() {
    const pauseBtn = document.getElementById('tts-pause-btn');
    const stopBtn = document.getElementById('tts-stop-btn');
    if (pauseBtn) pauseBtn.addEventListener('click', togglePauseSpeak);
    if (stopBtn) stopBtn.addEventListener('click', stopSpeak);
  }

  function computePreviewTokens(ukuran, kontras, mode) {
    const gelap = mode === 'GELAP';
    const redup = mode === 'REDUP';
    const tinggi = kontras === 'TINGGI';
    const sedang = kontras === 'SEDANG';
    const px = ukuran === 'KECIL' ? 14 : ukuran === 'BESAR' ? 20 : 16;

    return {
      px,
      bg: gelap ? (tinggi ? '#05080F' : '#0C111D') : redup ? '#E4E7EC' : '#F6F8FC',
      card: gelap ? (tinggi ? '#0F141F' : '#161B26') : redup ? '#F2F4F7' : '#FFFFFF',
      text: gelap ? (tinggi || sedang ? '#FFFFFF' : '#F5F5F6') : tinggi ? '#000000' : sedang ? '#050A14' : '#101828',
      muted: gelap ? (tinggi ? '#FFFFFF' : sedang ? '#E4E7EC' : '#CECFD2') : tinggi ? '#000000' : sedang ? '#2B3445' : '#526077',
      primary: gelap ? (tinggi ? '#FFD60A' : '#528BFF') : tinggi ? '#0A1F8F' : sedang ? '#1740D6' : '#1B4EF5',
      onPrimary: gelap ? (tinggi ? '#000000' : '#0C111D') : '#FFFFFF',
      border: gelap ? (tinggi ? '#FFFFFF' : '#475467') : tinggi ? '#000000' : sedang ? '#667085' : '#E2E8F0',
      borderW: tinggi ? 2 : sedang ? 1.5 : 1
    };
  }

  function renderPreviewCardHtml(ukuran, kontras, mode) {
    const t = computePreviewTokens(ukuran, kontras, mode);
    return `
      <div class="theme-preview-shell" style="background:${t.bg};border-color:${t.border};font-size:${t.px}px;">
        <div class="theme-preview-card" style="background:${t.card};border:${t.borderW}px solid ${t.border};color:${t.text};">
          <span style="font-size:0.78em;font-weight:700;color:${t.muted};">Contoh tampilan</span>
          <strong style="font-size:1.12em;line-height:1.3;">Informasi kampus lebih mudah dipahami</strong>
          <span style="font-size:0.92em;color:${t.muted};">1. Siapkan KTM · 2. Transkrip nilai · 3. Panduan resmi</span>
          <div style="margin-top:6px;">
            <span style="display:inline-flex;align-items:center;padding:8px 16px;border-radius:12px;background:${t.primary};color:${t.onPrimary};font-weight:700;font-size:0.88em;">
              Cek Sumber
            </span>
          </div>
        </div>
      </div>`;
  }

  return { applyTheme, announce, notify, speak, togglePauseSpeak, stopSpeak, bindTtsBar, renderPreviewCardHtml };
})();
