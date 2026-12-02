/* ==========================================================================
   SummitTED 2026 — Dedicated Academy, Video Modules & Sample Certificate
   ========================================================================== */

(function () {
  'use strict';

  const Core = window.SummitTEDCore;
  if (!Core) return;

  const I18N = {
    tr: {
      nav_home: '← Ana Sayfa',
      nav_cert: 'Örnek Sertifika',
      nav_modules: '4 Eğitim Modülü',
      nav_apply: 'Kırmızı Zon Başvuru',
      nav_verify: 'QR Doğrulama',
      nav_app: 'Mobil Uygulama →',
      hero_kicker: 'GENÇ LİDERLER PROGRAMI · KIRMIZI ZON ÖN ELEMESİ',
      hero_title: 'Eğitimleri Tamamla, Somut Birikimini Kanıtla ve Kırmızı Zon Sertifikanı Al.',
      hero_desc: '<strong>Mavi Zon</strong> savunma, teknoloji fuayesi ve amfiler için tüm katılımcılara açıktır. <strong>Kırmızı Zon</strong> ise yalnızca hazırlık modüllerini tamamlayan, ne yaptığını bilen, staj/proje çıktısını somut biçimde ortaya koyabilen <strong>Genç Liderler</strong> için ayrılmış kurumsal buluşma alanıdır.',
      cta_sample: 'Örnek Kırmızı Zon Sertifikasını İncele ↓',
      cta_start: 'Eğitim Modüllerine Başla →',
      kpi_mod: 'Tamamlanan Eğitim Modülü',
      kpi_vid: 'İzlenen Video Dersi',
      kpi_tier: 'Güncel Akreditasyon Seviyeniz',
      kpi_cert: 'Doğrulanabilir Sertifika Kodu',
      cert_kicker: 'RESMİ AKREDİTASYON BELGESİ · ÖRNEK SERTİFİKA',
      cert_title: 'Kırmızı Zon Genç Liderler Sertifika Örneği',
      cert_sub: 'Eğitim modüllerini ve yetkinlik beyanını başarıyla tamamlayan her aday, aşağıda örneği görülen benzersiz QR doğrulamalı sertifikaya sahip olur. Belge, kapı girişi ve kurumsal Fuaye masalarında doğrudan Kırmızı Zon yetkisi tanımlar.',
      cert_label: 'GENÇ LİDERLER PROGRAMI AKREDİTASYON SERTİFİKASI (ÖRNEK)',
      mods_kicker: 'ADIM 1 · HAZIRLIK VİDEOLARI VE YETERLİLİK KONTROLÜ',
      mods_title: 'Genç Liderler Eğitim Müfredatı (4 Modül)',
      mods_sub: 'Video ders yuvaları hazır yapılandırılmıştır. Modülleri izleyip kontrol sorularını yanıtlayarak ön eleme puanınızı yükseltin.'
    },
    en: {
      nav_home: '← Main Website',
      nav_cert: 'Sample Certificate',
      nav_modules: '4 Training Modules',
      nav_apply: 'Red Zone Application',
      nav_verify: 'QR Verification',
      nav_app: 'Participant App →',
      hero_kicker: 'YOUNG LEADERS PROGRAM · RED ZONE PRE-SCREENING',
      hero_title: 'Complete Training, Prove Concrete Impact & Earn Your Red Zone Certificate.',
      hero_desc: '<strong>Blue Zone</strong> is open to all attendees across defense, engineering booths, and stages. <strong>Red Zone</strong> is reserved for <strong>Young Leaders</strong> who complete the preparatory training modules and showcase verified project or internship outcomes.',
      cta_sample: 'View Sample Red Zone Certificate ↓',
      cta_start: 'Start Training Modules →',
      kpi_mod: 'Completed Training Modules',
      kpi_vid: 'Watched Video Sessions',
      kpi_tier: 'Current Accreditation Level',
      kpi_cert: 'Verifiable Certificate ID',
      cert_kicker: 'OFFICIAL ACCREDITATION DOCUMENT · SAMPLE CERTIFICATE',
      cert_title: 'Red Zone Young Leaders Sample Certificate',
      cert_sub: 'Every candidate who passes all 4 modules and portfolio verification receives a unique QR-verifiable credential granting direct Red Zone executive foyer and 1:1 interview access.',
      cert_label: 'YOUNG LEADERS ACCREDITATION CERTIFICATE (SAMPLE)',
      mods_kicker: 'STEP 1 · VIDEO BRIEFINGS & COMPETENCY CHECKS',
      mods_title: 'Young Leaders Curriculum (4 Modules)',
      mods_sub: 'Video player slots are pre-configured. Watch each briefing and pass the competency check to unlock Red Zone certification.'
    }
  };

  let activeCertData = Object.assign({}, Core.SAMPLE_CERTIFICATES['SMTED-KZ-202601']);
  const videoTimers = {};
  let lastModulesSig = '';

  function renderQR(el, payload) {
    if (!el) return;
    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(payload);
      qr.make();
      el.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
    } else {
      el.textContent = 'QR';
    }
  }

  function refreshCertificateView(snap) {
    const ac = snap.academy || { completedModules: [], watchedVideos: {} };
    const badge = snap.badge || {};
    const mods = Core.ACADEMY_MODULES;
    const doneCount = (ac.completedModules || []).length;
    const watchedCount = Object.keys(ac.watchedVideos || {}).filter((k) => ac.watchedVideos[k]).length;
    const isRed = Boolean(ac.certificateId);

    const kMod = document.getElementById('kpi-modules');
    const kVid = document.getElementById('kpi-videos');
    const kTier = document.getElementById('kpi-tier');
    const kCert = document.getElementById('kpi-cert-code');
    if (kMod) kMod.textContent = `${doneCount} / ${mods.length}`;
    if (kVid) kVid.textContent = `${Math.max(watchedCount, doneCount)} / ${mods.length}`;
    if (kTier) {
      kTier.textContent = isRed ? 'KIRMIZI ZON' : 'MAVİ ZON';
      kTier.style.color = isRed ? '#10B981' : '#FFFFFF';
    }
    if (kCert) kCert.textContent = ac.certificateId || 'SMTED-KZ-202601';

    if (isRed && !document.getElementById('sample-name-input').value.trim()) {
      activeCertData = {
        certificateId: ac.certificateId,
        name: badge.name || 'Zirve Genç Lideri',
        org: badge.org || 'TED Üniversitesi',
        portfolioRole: ac.portfolioRole || 'Genç Liderler Katılımcısı',
        portfolioProject: ac.portfolioProject || 'Onaylı Zirve Portfolyosu',
        issuedDate: new Date(ac.issuedAt || Date.now()).toLocaleDateString('tr-TR')
      };
    }

    document.getElementById('cert-view-name').textContent = activeCertData.name;
    document.getElementById('cert-view-org').textContent = activeCertData.org;
    document.getElementById('cert-view-project').textContent = activeCertData.portfolioProject;
    document.getElementById('cert-view-role').textContent = activeCertData.portfolioRole;
    document.getElementById('cert-view-id').textContent = activeCertData.certificateId;
    document.getElementById('cert-qr-caption').textContent = activeCertData.certificateId;
    document.getElementById('cert-badge-pill').textContent = isRed ? 'KIRMIZI ZON · AKREDİTE' : 'ÖRNEK KIRMIZI ZON BELGESİ';

    const verifyUrl = `${window.location.origin}${window.location.pathname}?verify=${encodeURIComponent(activeCertData.certificateId)}`;
    renderQR(document.getElementById('cert-sample-qr'), verifyUrl);
  }

  function renderModules(snap, forceRebuild) {
    const host = document.getElementById('academy-modules-grid');
    if (!host) return;
    const ac = snap.academy || { completedModules: [], watchedVideos: {} };
    const doneSet = new Set(ac.completedModules || []);
    const watchedMap = ac.watchedVideos || {};
    const sig = JSON.stringify({
      d: ac.completedModules || [],
      w: Object.keys(watchedMap).filter((k) => watchedMap[k]).sort()
    });
    if (!forceRebuild && sig === lastModulesSig) return;

    const preservedChoices = {};
    host.querySelectorAll('input[type="radio"]:checked').forEach((inp) => {
      preservedChoices[inp.name] = Number(inp.value);
    });
    lastModulesSig = sig;

    host.innerHTML = Core.ACADEMY_MODULES.map((m, idx) => {
      const done = doneSet.has(m.id);
      const watched = done || Boolean(watchedMap[m.id]);
      return `
        <article class="mod-card-web ${done ? 'is-done' : ''}" data-mod-card="${m.id}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; letter-spacing:1.1px; color:${done ? '#34D399' : '#FF6E6C'};">
              ${m.code} &middot; ${m.duration.toUpperCase()}
            </span>
            <span style="padding:4px 9px; font-size:10.5px; font-weight:800; background:${done ? '#065F46' : 'rgba(255,255,255,0.08)'}; color:#FFFFFF;">
              ${done ? 'TAMAMLANDI' : (watched ? 'VİDEO İZLENDİ' : 'BEKLEMEDE')}
            </span>
          </div>

          <h3 style="margin:0; font-family:var(--font-display); font-size:20px; color:#FFFFFF;">${idx + 1}. ${m.title}</h3>
          <p style="margin:0; font-size:13.5px; color:#B4C3E3; line-height:1.55;">${m.summary}</p>

          <div class="video-slot-frame">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong style="font-size:12px; color:#FFFFFF;">VİDEO EĞİTİM YUVASI (0${idx + 1})</strong>
              <span style="font-size:11px; color:#9FB0D4;" id="vstatus-${m.id}">${watched ? '100% Tamamlandı' : 'Video Dersi Hazır'}</span>
            </div>
            <p style="margin:0; font-size:12px; color:#9FB0D4;">${m.videoNote}</p>
            <div class="video-progress-bar">
              <div class="video-progress-fill" id="vbar-${m.id}" style="width:${watched ? '100%' : '0%'};"></div>
            </div>
            <button type="button" class="btn-kinetic-ghost" data-watch-video="${m.id}" style="padding:8px 12px; font-size:11px; align-self:flex-start;">
              ${watched ? 'Video Dersini Tekrar İşaretle' : 'Video Dersini Oynat & İzlenmiş İşaretle →'}
            </button>
          </div>

          <div style="border-top:1px solid rgba(255,255,255,0.12); padding-top:12px;">
            <div style="font-size:13px; font-weight:700; color:#FFFFFF; margin-bottom:8px;">Yeterlilik Sorusu: ${m.question}</div>
            <div style="display:flex; flex-direction:column; gap:7px;">
              ${m.options.map((opt, oi) => `
                <label class="quiz-option-row">
                  <input type="radio" name="q-${m.id}" value="${oi}" ${(done && oi === m.correctIndex) || preservedChoices[`q-${m.id}`] === oi ? 'checked' : ''}>
                  <span>${opt}</span>
                </label>
              `).join('')}
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:12px;">
              <span id="qmsg-${m.id}" style="font-size:12px; font-weight:700; color:${done ? '#34D399' : '#9FB0D4'};">
                ${done ? 'Modül başarıyla onaylandı.' : 'Doğru seçeneği işaretleyip onaylayın.'}
              </span>
              <button type="button" class="btn-kinetic-red" data-check-mod="${m.id}" style="padding:9px 14px; font-size:11.5px;">
                ${done ? 'ONAYLANDI ✓' : 'CEVABI ONAYLA'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    host.querySelectorAll('[data-watch-video]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modId = btn.dataset.watchVideo;
        const bar = document.getElementById(`vbar-${modId}`);
        const st = document.getElementById(`vstatus-${modId}`);
        if (videoTimers[modId]) clearInterval(videoTimers[modId]);
        let p = 15;
        if (bar) bar.style.width = `${p}%`;
        if (st) st.textContent = `Oynatılıyor · %${p}`;
        videoTimers[modId] = setInterval(() => {
          p += 28;
          if (p >= 100) {
            p = 100;
            clearInterval(videoTimers[modId]);
            if (bar) bar.style.width = '100%';
            if (st) st.textContent = '100% Tamamlandı';
            Core.markVideoWatched(modId);
          } else {
            if (bar) bar.style.width = `${p}%`;
            if (st) st.textContent = `Oynatılıyor · %${p}`;
          }
        }, 140);
      });
    });

    host.querySelectorAll('[data-check-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modId = btn.dataset.checkMod;
        const mod = Core.ACADEMY_MODULES.find((m) => m.id === modId);
        const picked = host.querySelector(`input[name="q-${modId}"]:checked`);
        const msgEl = document.getElementById(`qmsg-${modId}`);
        if (!picked) {
          if (msgEl) {
            msgEl.style.color = '#FBBF24';
            msgEl.textContent = 'Lütfen önce bir seçenek işaretleyin.';
          }
          return;
        }
        if (Number(picked.value) !== mod.correctIndex) {
          if (msgEl) {
            msgEl.style.color = '#FF6E6C';
            msgEl.textContent = 'Yanlış cevap, modül özetini tekrar kontrol edin.';
          }
          return;
        }
        Core.completeAcademyModule(modId);
      });
    });
  }

  // Live Sample Customizer & SVG Download
  const nameIn = document.getElementById('sample-name-input');
  const projIn = document.getElementById('sample-proj-input');
  function syncSampleInputs() {
    const def = Core.SAMPLE_CERTIFICATES['SMTED-KZ-202601'];
    const nVal = nameIn?.value.trim();
    const pVal = projIn?.value.trim();
    activeCertData = Object.assign({}, def, {
      name: nVal || def.name,
      portfolioProject: pVal || def.portfolioProject
    });
    refreshCertificateView(Core.getSnapshot());
  }
  if (nameIn) nameIn.addEventListener('input', syncSampleInputs);
  if (projIn) projIn.addEventListener('input', syncSampleInputs);

  const resetBtn = document.getElementById('btn-reset-sample');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (nameIn) nameIn.value = '';
      if (projIn) projIn.value = '';
      activeCertData = Object.assign({}, Core.SAMPLE_CERTIFICATES['SMTED-KZ-202601']);
      refreshCertificateView(Core.getSnapshot());
    });
  }

  const dlBtn = document.getElementById('btn-download-cert-svg');
  if (dlBtn) {
    dlBtn.addEventListener('click', () => {
      const d = activeCertData;
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760">
  <rect width="1200" height="760" fill="#FFFFFF"/>
  <rect width="720" height="18" fill="#E31E24"/>
  <rect x="720" width="480" height="18" fill="#191F4F"/>
  <rect x="28" y="28" width="1144" height="704" fill="none" stroke="#191F4F" stroke-width="4"/>
  <text x="72" y="102" font-family="Arial, sans-serif" font-size="22" font-weight="800" fill="#191F4F">TED ÜNİVERSİTESİ · SUMMITTED KARİYER VE İNOVASYON ZİRVESİ 2026</text>
  <rect x="860" y="72" width="268" height="44" fill="#E31E24"/>
  <text x="994" y="100" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">KIRMIZI ZON AKREDİTASYONU</text>
  <line x1="72" y1="138" x2="1128" y2="138" stroke="#D9DFEE" stroke-width="2"/>
  <text x="72" y="202" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#E31E24">GENÇ LİDERLER PROGRAMI SERTİFİKASI</text>
  <text x="72" y="274" font-family="Arial, sans-serif" font-size="54" font-weight="800" fill="#0D152E">${esc(d.name)}</text>
  <text x="72" y="324" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#191F4F">${esc(d.org)}</text>
  <text x="72" y="388" font-family="Arial, sans-serif" font-size="20" fill="#334063">4 modüllük Genç Liderler eğitim programını ve somut yetkinlik doğrulamasını</text>
  <text x="72" y="420" font-family="Arial, sans-serif" font-size="20" fill="#334063">başarıyla tamamlayarak Kırmızı Zon kurumsal görüşme yetkisi kazanmıştır.</text>
  <line x1="72" y1="476" x2="1128" y2="476" stroke="#D9DFEE" stroke-width="2"/>
  <text x="72" y="520" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#5C6886">SOMUT PROJE / ÇALIŞMA</text>
  <text x="72" y="552" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#0D152E">${esc(d.portfolioProject)}</text>
  <text x="72" y="616" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#5C6886">SERTİFİKA DOĞRULAMA NO</text>
  <text x="72" y="648" font-family="Arial, sans-serif" font-size="24" font-weight="800" fill="#E31E24">${esc(d.certificateId)}</text>
  <text x="860" y="648" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#191F4F">TED ÜNİVERSİTESİ · ANKARA</text>
</svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${d.certificateId}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  const printBtn = document.getElementById('btn-print-cert');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  // Portfolio Application Submission
  const acForm = document.getElementById('web-academy-form');
  const acFeedback = document.getElementById('wa-feedback');
  if (acForm) {
    acForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const res = Core.issueRedZoneCertificate({
        portfolioProject: document.getElementById('wa-project').value,
        portfolioRole: document.getElementById('wa-role').value,
        portfolioCvUrl: document.getElementById('wa-cv').value,
        careerStatus: document.getElementById('wa-status').value
      });
      if (acFeedback) {
        acFeedback.hidden = false;
        if (res.ok) {
          acFeedback.style.background = '#ECFDF5';
          acFeedback.style.borderLeftColor = '#10B981';
          acFeedback.style.color = '#065F46';
          acFeedback.textContent = `Tebrikler! Sertifikanız (${res.certificateId}) onaylandı ve yaka kartınız Kırmızı Zon statüsüne yükseltildi.`;
        } else {
          acFeedback.style.background = '#FEF2F2';
          acFeedback.style.borderLeftColor = '#E31E24';
          acFeedback.style.color = '#991B1B';
          acFeedback.textContent = res.message;
        }
      }
    });
  }

  // Verification Lookup
  function runVerify(code) {
    const box = document.getElementById('verify-result');
    const res = Core.verifyCertificateCode(code);
    if (!box) return;
    if (!res) return;
    if (!res.valid) {
      box.style.background = '#FEF2F2';
      box.style.borderColor = '#FECACA';
      box.innerHTML = `<strong style="color:#B91C1C;">GEÇERSİZ / BULUNAMADI (${res.certificateId})</strong><br>Lütfen SMTED-KZ-XXXXXX biçiminde geçerli bir doğrulama kodu girin.`;
      return;
    }
    box.style.background = '#ECFDF5';
    box.style.borderColor = '#A7F3D0';
    box.innerHTML = `
      <strong style="color:#065F46; display:block; margin-bottom:4px;">GEÇERLİ AKREDİTASYON · ${res.tier}</strong>
      <div><strong>Aday:</strong> ${res.name}</div>
      <div><strong>Kurum:</strong> ${res.org}</div>
      <div><strong>Proje:</strong> ${res.portfolioProject}</div>
      <div><strong>Belge Kodu:</strong> ${res.certificateId} (${res.modulesDone}/4 Modül)</div>
    `;
  }

  const verifyForm = document.getElementById('verify-form');
  const verifyInput = document.getElementById('verify-input');
  if (verifyForm) {
    verifyForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      runVerify(verifyInput.value);
    });
  }
  document.querySelectorAll('.pill-quick-verify').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (verifyInput) verifyInput.value = btn.dataset.vcode;
      runVerify(btn.dataset.vcode);
    });
  });

  // Check ?verify= query parameter on load
  const qVerify = new URLSearchParams(window.location.search).get('verify');
  if (qVerify) {
    if (verifyInput) verifyInput.value = qVerify;
    runVerify(qVerify);
  }

  // TR / EN Language Switcher
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const dict = I18N[lang] || I18N.tr;
      document.documentElement.lang = lang;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const k = el.getAttribute('data-i18n');
        if (dict[k]) el.innerHTML = dict[k];
      });
    });
  });

  const initSnap = Core.getSnapshot();
  renderModules(initSnap, true);
  refreshCertificateView(initSnap);
  Core.subscribe((snap) => {
    renderModules(snap, false);
    refreshCertificateView(snap);
  });
})();
