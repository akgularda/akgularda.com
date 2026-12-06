/* ==========================================================================
   SummitTED Kariyer ve İnovasyon Zirvesi 2026 — Flagship Showcase Controller
   Scroll choreography, cursor spotlight, 1:1 interactive App preview,
   clean 3D/2D master plan (architectural capacities, zero fake live telemetry),
   and dual Early-Access / Corporate registration.
   ========================================================================== */

(function () {
  'use strict';

  const Core = window.SummitTEDCore;
  if (!Core) return;

  let selectedKey = 'matchmaking';
  let currentFilter = 'all';
  let currentMapMode = '3d';
  let currentScenario = 'scenarioA';
  let currentAgendaDay = 'day-1';
  let currentConceptFilter = 'all';
  let activeLightboxIdx = 0;

  // 0. Live Countdown Clock (24–25 Mart 2027)
  const targetStartMs = new Date((Core.EVENT_META && Core.EVENT_META.startIso) || '2027-03-24T09:30:00+03:00').getTime();
  function updateCountdown() {
    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');
    if (!dEl) return;
    const diff = Math.max(0, targetStartMs - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    dEl.textContent = String(days).padStart(2, '0');
    hEl.textContent = String(hours).padStart(2, '0');
    mEl.textContent = String(mins).padStart(2, '0');
    sEl.textContent = String(secs).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 0B. Executive Modals (Video Manifesto, Sponsor Inquiry, Concept Lightbox)
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    if (id === 'video-modal') {
      const player = document.getElementById('manifesto-player');
      if (player) player.play().catch(() => {});
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    document.body.style.overflow = '';
    if (id === 'video-modal') {
      const player = document.getElementById('manifesto-player');
      if (player) player.pause();
    }
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll('.summit-modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (ev) => {
      if (ev.target === bg) closeModal(bg.id);
    });
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ['video-modal', 'sponsor-modal', 'concept-lightbox'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.hidden) closeModal(id);
      });
    } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      const lb = document.getElementById('concept-lightbox');
      if (lb && !lb.hidden && Array.isArray(Core.CONCEPT_RENDERS)) {
        const step = ev.key === 'ArrowRight' ? 1 : -1;
        showLightbox((activeLightboxIdx + step + Core.CONCEPT_RENDERS.length) % Core.CONCEPT_RENDERS.length);
      }
    }
  });

  const btnOpenVideo = document.getElementById('btn-open-video');
  if (btnOpenVideo) btnOpenVideo.addEventListener('click', () => openModal('video-modal'));

  ['btn-open-sponsor-modal', 'btn-sponsor-section-cta'].forEach((id) => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', () => openModal('sponsor-modal'));
  });

  const sponsorModalForm = document.getElementById('sponsor-modal-form');
  const sponsorModalFeedback = document.getElementById('sponsor-modal-feedback');
  if (sponsorModalForm) {
    sponsorModalForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const company = document.getElementById('sm-company').value.trim();
      const person = document.getElementById('sm-person').value.trim();
      const tierSel = document.getElementById('sm-tier');
      const tierLabel = tierSel ? tierSel.options[tierSel.selectedIndex].text : '';
      if (sponsorModalFeedback) {
        sponsorModalFeedback.hidden = false;
        sponsorModalFeedback.innerHTML = `<strong>Teşekkürler ${person} (${company})!</strong> <em>${tierLabel}</em> için kurumsal sponsorluk ve stant dosyanız TED Üniversitesi Kariyer Merkezi ekibine iletildi. Dilerseniz <a href="./kayit/?tip=kurumsal" style="color:#FFFFFF; font-weight:800;">Kurumsal Akreditasyon Sihirbazı &rarr;</a> üzerinden doğrudan stant kaydınızı başlatabilirsiniz.`;
      }
      sponsorModalForm.reset();
    });
  }

  // 0C. Architectural Concept Drawings Gallery & Lightbox
  function showLightbox(idx) {
    const list = Core.CONCEPT_RENDERS || [];
    const item = list[idx];
    if (!item) return;
    activeLightboxIdx = idx;
    const codeEl = document.getElementById('lb-code');
    const titleEl = document.getElementById('lb-title');
    const locEl = document.getElementById('lb-loc');
    const imgEl = document.getElementById('lb-img');
    const sumEl = document.getElementById('lb-summary');
    const specsEl = document.getElementById('lb-specs');
    const dlEl = document.getElementById('lb-download');
    if (codeEl) codeEl.textContent = `${item.code} · ${item.scenarioTag}`;
    if (titleEl) titleEl.textContent = item.title;
    if (locEl) locEl.textContent = item.location;
    if (imgEl) {
      imgEl.src = item.image;
      imgEl.alt = item.title;
    }
    if (sumEl) sumEl.textContent = item.summary;
    if (specsEl) specsEl.innerHTML = (item.specs || []).map((s) => `<span class="glass-pill">${s}</span>`).join('');
    if (dlEl) {
      dlEl.href = item.image;
      dlEl.setAttribute('download', `${item.id}.jpg`);
    }
    openModal('concept-lightbox');
  }

  function renderConceptGallery() {
    const host = document.getElementById('concept-gallery-grid');
    if (!host || !Array.isArray(Core.CONCEPT_RENDERS)) return;
    const items = Core.CONCEPT_RENDERS.map((item, idx) => Object.assign({ _idx: idx }, item)).filter((item) => {
      if (currentConceptFilter === 'all') return true;
      if (currentConceptFilter === 'scenarioA') return item.scenarioTag.includes('Senaryo A') && !item.scenarioTag.includes('& B');
      if (currentConceptFilter === 'scenarioB') return item.scenarioTag.includes('Senaryo B');
      return item.scenarioTag.includes('& B');
    });
    host.innerHTML = items.map((c) => `
      <article class="concept-card">
        <button type="button" class="concept-thumb-btn" data-open-concept="${c._idx}" aria-label="${c.title} tam ekran görüntüle">
          <img src="${c.image}" alt="${c.title}" loading="lazy">
          <span class="concept-thumb-badge">${c.scenarioTag}</span>
          <span class="concept-zoom-chip">Tam Ekran &#8599;</span>
        </button>
        <div class="concept-card-body">
          <div>
            <span style="font-family:var(--font-condensed); font-size:11.5px; font-weight:700; letter-spacing:1px; color:#FF7B79;">${c.code} · ${c.location}</span>
            <h3>${c.title}</h3>
            <p>${c.summary}</p>
          </div>
          <div class="pill-cluster" style="margin-top:0;">
            ${(c.specs || []).map((s) => `<span class="glass-pill" style="font-size:10.5px; padding:4px 8px;">${s}</span>`).join('')}
          </div>
        </div>
      </article>
    `).join('');

    host.querySelectorAll('[data-open-concept]').forEach((btn) => {
      btn.addEventListener('click', () => showLightbox(parseInt(btn.dataset.openConcept, 10)));
    });
  }

  document.querySelectorAll('[data-concept-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentConceptFilter = btn.dataset.conceptFilter;
      document.querySelectorAll('[data-concept-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderConceptGallery();
    });
  });

  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  if (lbPrev) lbPrev.addEventListener('click', () => {
    const len = (Core.CONCEPT_RENDERS || []).length;
    if (len) showLightbox((activeLightboxIdx - 1 + len) % len);
  });
  if (lbNext) lbNext.addEventListener('click', () => {
    const len = (Core.CONCEPT_RENDERS || []).length;
    if (len) showLightbox((activeLightboxIdx + 1) % len);
  });
  renderConceptGallery();

  // 0D. 6 Sectoral Experience Zones, 6 Special Focus Areas & Stand Specs Table
  const sectoralHost = document.getElementById('sectoral-zones-grid');
  if (sectoralHost && Array.isArray(Core.SECTORAL_ZONES)) {
    sectoralHost.innerHTML = Core.SECTORAL_ZONES.map((z) => `
      <article class="sectoral-card" style="--zone-accent:${z.color};">
        <div>
          <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; letter-spacing:1.1px; color:${z.color};">${z.code}</span>
          <h3>${z.name}</h3>
          <p>${z.atmosphere}</p>
        </div>
        <div>
          <div class="sectoral-loc-strip">
            <div><strong>Senaryo A:</strong> ${z.locationA}</div>
            <div><strong>Senaryo B:</strong> ${z.locationB}</div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:10px;">
            ${z.highlights.map((h) => `<span style="font-size:11px; font-weight:700; padding:3px 8px; background:#EFF3FB; color:#191F4F;">${h}</span>`).join('')}
          </div>
        </div>
      </article>
    `).join('');
  }

  const focusHost = document.getElementById('special-focus-grid');
  if (focusHost && Array.isArray(Core.SPECIAL_FOCUS_AREAS)) {
    focusHost.innerHTML = Core.SPECIAL_FOCUS_AREAS.map((f) => `
      <article class="focus-area-card" style="--focus-accent:${f.accent};">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; letter-spacing:1px; color:#FF7B79;">${f.code}</span>
            <span class="glass-pill" style="font-size:10.5px; padding:3px 8px;">${f.scenario}</span>
          </div>
          <h3>${f.title}</h3>
          <div style="font-size:12px; color:#93B4FF; font-weight:600; margin-bottom:6px;">${f.location}</div>
          <p>${f.desc}</p>
        </div>
        <div class="pill-cluster" style="margin-top:0;">
          ${f.specs.map((s) => `<span class="glass-pill" style="font-size:10.5px; padding:4px 8px;">${s}</span>`).join('')}
        </div>
      </article>
    `).join('');
  }

  const specsTbody = document.getElementById('stand-specs-tbody');
  if (specsTbody && Core.LAYOUT_SCENARIOS && Array.isArray(Core.LAYOUT_SCENARIOS.standSpecs)) {
    specsTbody.innerHTML = Core.LAYOUT_SCENARIOS.standSpecs.map((row) => `
      <tr>
        <td><strong>${row.label}</strong></td>
        <td>${row.value}</td>
        <td>${row.detail}</td>
      </tr>
    `).join('');
  }

  // 1. Mobile Navigation Drawer
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const open = !mobileDrawer.hidden;
      mobileDrawer.hidden = open;
      mobileToggle.setAttribute('aria-expanded', String(!open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Scroll Reveal Choreography & Cursor Spotlight Surfaces
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Smooth Number Counter Animation on Hero Stats
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    if (!target) return;
    const start = performance.now();
    const dur = 1100;
    function stepCount(now) {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(stepCount);
    }
    requestAnimationFrame(stepCount);
  });

  document.querySelectorAll('.spotlight-surface').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
    }, { passive: true });
  });

  // 3. Interactive Participant App Showcase Mirror
  const MIRROR_VIEWS = {
    match: `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <span style="font-size:11px; font-weight:800; letter-spacing:1px; color:#FF6E6C;">SUMMITTED YETENEK &amp; ŞİRKET KEŞFİ</span>
          <span style="font-size:11.5px; color:#9FB0D4;">5 Dk Hızlı Eşleşme Modu</span>
        </div>
        <div class="mirror-card-mock">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:8px;">
            <div>
              <strong style="font-size:16px; display:block;">Dr. Burak Özdemir</strong>
              <span style="font-size:12.5px; color:#FF6E6C; font-weight:700;">ASELSAN &middot; Aviyonik Sistemler Takım Lideri</span>
            </div>
            <span class="glass-pill">BLUE ZONE</span>
          </div>
          <p style="margin:0 0 10px; font-size:12.5px; color:#B9C7E6;">Gömülü yazılım, C++ ve savunma elektroniği alanında 3–4. sınıf mühendislik adayları.</p>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="glass-pill">13:55–14:00</span>
            <span class="glass-pill">14:05–14:10</span>
            <span class="glass-pill" style="border-color:#E41513; background:rgba(228,21,19,0.2);">5 DK İSTEK GÖNDER &rarr;</span>
          </div>
        </div>
        <div class="mirror-card-mock" style="margin-bottom:0;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div>
              <strong style="font-size:15.5px; display:block;">Ece Demirtaş</strong>
              <span style="font-size:12.5px; color:#93B4FF; font-weight:700;">DenizBank &middot; Dijital Bankacılık &amp; FinTech Müdürü</span>
            </div>
            <span class="glass-pill">RED ZONE</span>
          </div>
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid rgba(255,255,255,0.1); font-size:12px; color:#9FB0D4;">
        <span>Rol, sektör ve yetkinlik etiketlerine göre filtreleme</span>
        <a href="../app/" style="color:#FFFFFF; font-weight:700; text-decoration:none;">Uygulamayı Aç &rarr;</a>
      </div>
    `,
    mp: `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <span style="font-size:11px; font-weight:800; letter-spacing:1px; color:#34D399;">OTOMATİK MASA TAHSİS SİSTEMİ</span>
          <span style="font-size:11.5px; color:#9FB0D4;">Fuaye · Meeting Point</span>
        </div>
        <div class="mirror-card-mock" style="border-left:3px solid #10B981;">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
            <strong style="font-size:16px;">Kaan Arslan &middot; MİLSOFT</strong>
            <span class="glass-pill" style="background:rgba(16,185,129,0.2); border-color:#10B981;">KABUL EDİLDİ</span>
          </div>
          <p style="margin:0 0 12px; font-size:12.5px; color:#B9C7E6;">Yapay zeka ve veri füzyonu mimarisi üzerine 5 dakikalık tanışma oturumu.</p>
          <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.35); padding:10px 12px;">
            <span style="font-family:var(--font-condensed); font-size:15px; font-weight:700; letter-spacing:0.8px;">ATANAN MASA: <strong style="color:#FF6E6C;">MP-07 (FUAYE GALERİSİ)</strong></span>
            <span style="font-family:var(--font-condensed); font-size:18px; font-weight:700; background:#E41513; padding:2px 9px;">05:00</span>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(6,1fr); gap:6px;">
          ${['MP-01','MP-02','MP-03','MP-04','MP-05','MP-06','MP-07','MP-08','MP-09','MP-10','MP-11','MP-12'].map((c) => `
            <div style="padding:6px 4px; text-align:center; font-family:var(--font-condensed); font-size:12px; font-weight:700; border:1px solid ${c === 'MP-07' ? '#E41513' : 'rgba(255,255,255,0.14)'}; background:${c === 'MP-07' ? 'rgba(228,21,19,0.32)' : 'rgba(255,255,255,0.04)'};">${c}</div>
          `).join('')}
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid rgba(255,255,255,0.1); font-size:12px; color:#9FB0D4;">
        <span>3D Fuaye haritası onaylanan masanıza odaklanır</span>
        <a href="../app/?tab=meetings" style="color:#FFFFFF; font-weight:700; text-decoration:none;">Meeting Point'i Aç &rarr;</a>
      </div>
    `,
    badge: `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <span style="font-size:11px; font-weight:800; letter-spacing:1px; color:#93B4FF;">SUMMITTED DİJİTAL AKREDİTASYON</span>
          <span style="font-size:11.5px; color:#9FB0D4;">Çift Yüzlü Dijital Yaka Kartı</span>
        </div>
        <div class="mirror-card-mock" style="display:flex; justify-content:space-between; align-items:center; gap:16px; border-top:3px solid #E41513;">
          <div>
            <span style="font-family:var(--font-condensed); font-size:11.5px; letter-spacing:1.2px; background:#E41513; padding:2px 8px; font-weight:700;">ÖĞRENCİ / YETENEK PASS</span>
            <h4 style="margin:8px 0 4px; font-family:var(--font-display); font-size:20px;">Dijital QR Yaka Kartı</h4>
            <p style="margin:0; font-size:12.5px; color:#B9C7E6;">Kapı çadırlarında hızlı geçiş, şirket stantlarına tek okutmayla CV paylaşımı ve akranlarla anlık Meeting Point eşleşmesi.</p>
          </div>
          <div style="width:88px; height:88px; background:#FFFFFF; color:#0B1330; display:flex; align-items:center; justify-content:center; font-family:var(--font-condensed); font-weight:800; font-size:13px; flex-shrink:0; text-align:center; padding:6px;">
            SUMMITTED<br>QR PASS
          </div>
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid rgba(255,255,255,0.1); font-size:12px; color:#9FB0D4;">
        <span>Web kamerası ile gerçek QR tarama desteği</span>
        <a href="../app/?tab=badge" style="color:#FFFFFF; font-weight:700; text-decoration:none;">Kartını Oluştur &rarr;</a>
      </div>
    `
  };

  const mirrorBody = document.getElementById('app-mirror-body');
  if (mirrorBody) {
    mirrorBody.innerHTML = MIRROR_VIEWS.match;
    document.querySelectorAll('[data-preview-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-preview-step]').forEach((b) => b.classList.toggle('is-active', b === btn));
        mirrorBody.innerHTML = MIRROR_VIEWS[btn.dataset.previewStep] || MIRROR_VIEWS.match;
      });
    });
  }

  // 4. TEDU360-Grounded 2D Master Plan Blueprint (Senaryo A & Senaryo B) & Inspector
  const BLUEPRINT_NODES_A = [
    { key: 'gate-2', cat: 'gates', x: 356, y: 236, w: 66, h: 56, code: 'GATE-2', title: 'Yeni Kısım', sub: 'Metro Girişi', fill: '#292E6F' },
    { key: 'gate-1', cat: 'gates', x: 478, y: 236, w: 66, h: 56, code: 'GATE-1', title: 'Ziya Gökalp', sub: 'Yeme-İçme Aksı', fill: '#EA580C' },
    { key: 'gate-3', cat: 'gates', x: 850, y: 88, w: 74, h: 48, code: 'GATE-3', title: 'VIP Çadırı', sub: 'K Blok Doğu', fill: '#0B1330' },

    // Yeni Kısım & Aksu Wing (West)
    { key: 'tech', cat: 'stage', x: 40, y: 92, w: 102, h: 210, code: 'D BLOK', title: 'Çok Amaçlı', sub: '2 Gün Yuvarlak Masa', fill: '#7C3AED' },
    { key: 'blue', cat: 'company', x: 154, y: 92, w: 252, h: 102, code: 'E BLOK', title: 'Spor Salonu · Industry', sub: 'ASELSAN · TUSAŞ · MİLSOFT · ROKETSAN', fill: '#1E3A8A' },
    { key: 'innovation', cat: 'innovation', x: 154, y: 206, w: 190, h: 96, code: 'YAYIN CEBİ', title: 'Canlı Yayın & YouTube', sub: 'İstasyon TEDÜ & RadioTEDU', fill: '#0284C7' },
    { key: 'communities', cat: 'community', x: 40, y: 314, w: 366, h: 104, code: 'ÇİM AMFİ', title: 'Topluluklar Köyü · Education & Global', sub: 'ERU × EFS · 8 Öğrenci Topluluğu & Canlı Yayın', fill: '#D92D20' },

    // İncesu & Orta Bahçe Wing (East — Senaryo A İncesu Çim Alan Fuar Çadırı!)
    { key: 'matchmaking', cat: 'matchmaking', x: 492, y: 92, w: 192, h: 112, code: 'MP-01..24', title: 'Fuaye · Meeting Point', sub: 'Alt Geçit LED Tüneli & 1:1', fill: '#E41513' },
    { key: 'promenade', cat: 'company', x: 696, y: 92, w: 142, h: 112, code: 'SENARYO A', title: 'Ziya Gökalp Sosyal', sub: 'Yeme-İçme · Bistro', fill: '#EA580C' },
    { key: 'plaza', cat: 'company', x: 556, y: 216, w: 198, h: 112, code: 'ÇİM ÇADIR', title: 'İncesu Fuar Çadırı', sub: '50–60 Stant · 6 Sektörel Zon', fill: '#0284C7' },
    { key: 'red', cat: 'company', x: 766, y: 216, w: 158, h: 112, code: 'KIRMIZI ZON', title: 'Business & Finance', sub: 'Akfen · DenizBank · EY · KPMG', fill: '#E41513' },
    { key: 'plenary', cat: 'stage', x: 766, y: 340, w: 158, h: 78, code: 'B/K BLOK', title: 'Ahmet Ersan', sub: 'Ana Konferans Salonu', fill: '#1E293B' },
    { key: 'teacher-plus', cat: 'stage', x: 492, y: 340, w: 262, h: 78, code: 'A / B BLOK', title: 'ERU × EFS & Teacher+', sub: '11:00–12:00 Ortak Oturum & Amfiler', fill: '#292E6F' }
  ];

  const BLUEPRINT_NODES_B = [
    { key: 'gate-2', cat: 'gates', x: 356, y: 236, w: 66, h: 56, code: 'GATE-2', title: 'Kapalı Giriş', sub: 'E Blok Yönü', fill: '#292E6F' },
    { key: 'gate-1', cat: 'gates', x: 478, y: 236, w: 66, h: 56, code: 'ALT GEÇİT', title: 'LED Tüneli', sub: 'Kapalı Geçiş', fill: '#0284C7' },
    { key: 'gate-3', cat: 'gates', x: 850, y: 88, w: 74, h: 48, code: 'GATE-3', title: 'VIP Kapısı', sub: 'K Blok Doğu', fill: '#0B1330' },

    // Senaryo B: E Blok Spor Salonu + DB Koridor Ana Kapalı Fuar Omurgası
    { key: 'tech', cat: 'stage', x: 40, y: 92, w: 102, h: 210, code: 'ÇOK AMAÇLI', title: 'Yuvarlak Masa', sub: '2 Gün Sabit Tahsis', fill: '#7C3AED' },
    { key: 'blue', cat: 'company', x: 154, y: 92, w: 252, h: 136, code: 'SENARYO B ANA', title: 'E Blok Spor Salonu · Ana Fuar', sub: '35+ Stant (6 m² + 12 m² Pavilyon)', fill: '#E41513' },
    { key: 'innovation', cat: 'innovation', x: 154, y: 236, w: 190, h: 66, code: 'KAPALI YAYIN', title: 'Canlı Yayın & YouTube', sub: 'Alt Geçit Cebi · Akustik', fill: '#0284C7' },
    { key: 'communities', cat: 'community', x: 40, y: 314, w: 366, h: 104, code: 'DB KORİDOR', title: 'DB Koridor Kapalı Stant & Topluluk Hattı', sub: 'Brand & Retail · Mobility · Education Stantları', fill: '#0D9488' },

    // İncesu Kapalı Hacimler
    { key: 'matchmaking', cat: 'matchmaking', x: 492, y: 92, w: 192, h: 112, code: 'MP-01..24', title: 'Fuaye · Meeting Point', sub: 'Kapalı Atriyum 1:1 Masalar', fill: '#E41513' },
    { key: 'promenade', cat: 'company', x: 696, y: 92, w: 142, h: 112, code: 'K FUAYE', title: 'Kapalı İkram', sub: 'Networking Lounge', fill: '#475569' },
    { key: 'plaza', cat: 'lounge', x: 556, y: 216, w: 198, h: 112, code: 'YEDEK ALAN', title: 'Orta Bahçe (Yedek)', sub: 'Hava Muhalefeti Nedeniyle Boş', fill: '#334155' },
    { key: 'red', cat: 'company', x: 766, y: 216, w: 158, h: 112, code: 'KIRMIZI ZON', title: 'Business & Finance', sub: 'K Blok Kapalı Kurumsal Fuaye', fill: '#E41513' },
    { key: 'plenary', cat: 'stage', x: 766, y: 340, w: 158, h: 78, code: 'B/K BLOK', title: 'Ahmet Ersan', sub: 'Ana Konferans Salonu', fill: '#1E293B' },
    { key: 'teacher-plus', cat: 'stage', x: 492, y: 340, w: 262, h: 78, code: 'A / B BLOK', title: 'A/B Koridor & ERU × EFS', sub: 'Kapalı Revak Stantları & Ortak Oturum', fill: '#292E6F' }
  ];

  function getActiveBlueprintNodes() {
    return currentScenario === 'scenarioB' ? BLUEPRINT_NODES_B : BLUEPRINT_NODES_A;
  }

  function render2DBlueprint() {
    const layer = document.getElementById('bp-nodes-layer');
    if (!layer) return;
    const ns = 'http://www.w3.org/2000/svg';
    layer.innerHTML = '';

    getActiveBlueprintNodes().forEach((n) => {
      const g = document.createElementNS(ns, 'g');
      const dimmed = currentFilter !== 'all' && n.cat !== currentFilter;
      g.setAttribute('class', `bp-zone-node${n.key === selectedKey ? ' is-selected' : ''}${dimmed ? ' is-dimmed' : ''}`);

      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('class', 'bp-zone-fill');
      rect.setAttribute('x', n.x);
      rect.setAttribute('y', n.y);
      rect.setAttribute('width', n.w);
      rect.setAttribute('height', n.h);
      rect.setAttribute('fill', n.fill);
      rect.setAttribute('fill-opacity', '0.88');
      rect.setAttribute('stroke', 'rgba(255,255,255,0.42)');
      rect.setAttribute('stroke-width', '1.5');
      g.appendChild(rect);

      const codeText = document.createElementNS(ns, 'text');
      codeText.setAttribute('x', n.x + 8);
      codeText.setAttribute('y', n.y + 17);
      codeText.setAttribute('fill', '#FFD6D5');
      codeText.setAttribute('font-family', 'Barlow Condensed, sans-serif');
      codeText.setAttribute('font-size', '11.5');
      codeText.setAttribute('font-weight', '700');
      codeText.textContent = n.code;
      g.appendChild(codeText);

      const titleText = document.createElementNS(ns, 'text');
      titleText.setAttribute('x', n.x + 8);
      titleText.setAttribute('y', n.y + 35);
      titleText.setAttribute('fill', '#FFFFFF');
      titleText.setAttribute('font-family', 'Outfit, sans-serif');
      titleText.setAttribute('font-size', n.w < 95 ? '11.5' : '13.5');
      titleText.setAttribute('font-weight', '700');
      titleText.textContent = n.title;
      g.appendChild(titleText);

      if (n.h >= 66 && n.w >= 90) {
        const subText = document.createElementNS(ns, 'text');
        subText.setAttribute('x', n.x + 8);
        subText.setAttribute('y', n.y + 52);
        subText.setAttribute('fill', '#DCE4F7');
        subText.setAttribute('font-family', 'Inter Tight, sans-serif');
        subText.setAttribute('font-size', '10.5');
        subText.textContent = n.sub;
        g.appendChild(subText);
      }

      g.addEventListener('click', () => {
        selectedKey = n.key;
        updateInspector();
        render2DBlueprint();
        document.dispatchEvent(new CustomEvent('summitted-external-select', { detail: { key: n.key, fly: false } }));
      });
      layer.appendChild(g);
    });
  }

  function updateInspector() {
    const snap = Core.getSnapshot();
    const kickerEl = document.getElementById('insp-kicker');
    const titleEl = document.getElementById('insp-title');
    const bldgEl = document.getElementById('insp-building');
    const sumEl = document.getElementById('insp-summary');
    const capVal = document.getElementById('insp-cap-val');
    const sublist = document.getElementById('insp-sublist');
    if (!titleEl) return;

    const gate = Core.GATES.find((g) => g.id === selectedKey);
    if (gate) {
      kickerEl.textContent = `AKREDİTASYON & KARŞILAMA ÇADIRI · ${gate.code}`;
      titleEl.textContent = gate.name;
      bldgEl.textContent = gate.location;
      sumEl.textContent = gate.role;
      capVal.textContent = 'Dijital Yaka Kartı & Hızlı QR Geçiş';
      sublist.innerHTML = `
        <li><span>Öğrenci &amp; Mezun Akreditasyonu</span><code>LACİVERT KART</code></li>
        <li><span>Kurumsal İK &amp; Şirket Heyeti</span><code>KIRMIZI KART</code></li>
        <li><span>Startup, Yatırımcı &amp; Konuşmacı</span><code>KONUK KARTI</code></li>
      `;
      return;
    }

    const z = snap.zonesById[selectedKey] || snap.zones[0];
    kickerEl.textContent = `${z.categoryLabel.toUpperCase()} · ${z.code}`;
    titleEl.textContent = z.name;
    bldgEl.textContent = z.building;
    sumEl.textContent = z.summary;
    capVal.textContent = z.stands && z.stands.length
      ? `${z.capacity} Kişi Kapasite · ${z.stands.length} Kurumsal/Topluluk Noktası`
      : `${z.capacity} Kişi Mimari Kapasite`;

    if (z.id === 'matchmaking') {
      sublist.innerHTML = `
        <li><span>Fuaye Ana Galeri (5 Dk Meeting Point)</span><code>MP-01 .. MP-16</code></li>
        <li><span>K Blok Fuaye Doğu (15 Dk 1:1 Mülakat)</span><code>MP-17 .. MP-24</code></li>
        <li><span>Eşleşme Yönetimi</span><code>SUMMITTED UYGULAMASI</code></li>
      `;
    } else if (z.stands && z.stands.length > 0) {
      sublist.innerHTML = z.stands.map((s) => `
        <li>
          <span><strong>${s.name}</strong> <small style="color:#69758C;">· ${s.focus}</small></span>
          <code>${s.code}</code>
        </li>
      `).join('');
    } else {
      sublist.innerHTML = Core.SESSIONS.filter((s) => s.zoneId === z.id).map((s) => `
        <li>
          <span><strong>${s.start}</strong> · ${s.title}</span>
          <code>${s.tag}</code>
        </li>
      `).join('');
    }
  }

  const modeBtns = document.querySelectorAll('[data-map-mode]');
  const world3D = document.getElementById('submitted-world');
  const world2D = document.getElementById('blueprint-2d');

  function setMapMode(mode) {
    currentMapMode = mode;
    modeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.mapMode === mode));
    if (world3D && world2D) {
      world3D.hidden = mode !== '3d';
      world2D.hidden = mode !== '2d';
    }
    if (mode === '2d') render2DBlueprint();
  }
  modeBtns.forEach((b) => b.addEventListener('click', () => setMapMode(b.dataset.mapMode)));
  document.addEventListener('summitted-force-2d', () => setMapMode('2d'));

  // Scenario A / B Switcher Wiring
  document.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentScenario = btn.dataset.scenario || 'scenarioA';
      document.querySelectorAll('[data-scenario]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const scObj = Core.LAYOUT_SCENARIOS && Core.LAYOUT_SCENARIOS[currentScenario];
      const briefEl = document.getElementById('scenario-brief-text');
      if (briefEl && scObj) {
        briefEl.innerHTML = `<strong>${scObj.code} · ${scObj.weatherNote}:</strong> ${scObj.summary}`;
      }
      document.dispatchEvent(new CustomEvent('summitted-scenario-changed', { detail: { scenario: currentScenario } }));
      if (currentScenario === 'scenarioB') {
        selectedKey = 'blue';
      } else {
        selectedKey = 'promenade';
      }
      updateInspector();
      render2DBlueprint();
    });
  });

  document.querySelectorAll('[data-zone-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      currentFilter = chip.dataset.zoneFilter;
      document.querySelectorAll('[data-zone-filter]').forEach((c) => c.classList.toggle('is-active', c === chip));
      document.dispatchEvent(new CustomEvent('summitted-filter-changed', { detail: { filter: currentFilter } }));
      if (currentFilter !== 'all') {
        const match = getActiveBlueprintNodes().find((n) => n.cat === currentFilter);
        if (match) {
          selectedKey = match.key;
          updateInspector();
        }
      }
      render2DBlueprint();
    });
  });

  document.addEventListener('summitted-map-picked', (ev) => {
    if (ev.detail?.key) {
      selectedKey = ev.detail.key;
      updateInspector();
      render2DBlueprint();
    }
  });

  // 5. Render Flowing Editorial Zone Stream
  const streamHost = document.getElementById('zones-stream-grid');
  if (streamHost) {
    const gateItems = Core.GATES.map((g) => ({
      code: g.code,
      title: g.name,
      sub: `${g.location} — ${g.role}`,
      cap: 'AKREDİTASYON ÇADIRI',
      isRed: true
    }));
    const zoneItems = Core.ZONES.map((z, i) => ({
      code: z.code,
      title: z.name,
      sub: `${z.building} — ${z.summary}`,
      cap: `${z.capacity} KİŞİ`,
      isRed: i % 2 === 0
    }));
    streamHost.innerHTML = [...gateItems, ...zoneItems].map((item) => `
      <div class="zone-stream-item ${item.isRed ? 'is-red' : ''}">
        <div>
          <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; letter-spacing:1px; color:#E41513;">${item.code}</span>
          <h3>${item.title}</h3>
          <p>${item.sub}</p>
        </div>
        <span class="zone-cap-pill">${item.cap}</span>
      </div>
    `).join('');
  }

  // 6. Dual Early-Access Registration & Corporate Request Forms
  const regTabs = document.querySelectorAll('[data-reg-mode]');
  const talentForm = document.getElementById('talent-reg-form');
  const corpForm = document.getElementById('corp-reg-form');
  const regFeedback = document.getElementById('reg-feedback');

  regTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isTalent = btn.dataset.regMode === 'talent';
      regTabs.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (talentForm) talentForm.hidden = !isTalent;
      if (corpForm) corpForm.hidden = isTalent;
      if (regFeedback) regFeedback.hidden = true;
    });
  });

  if (talentForm) {
    talentForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = document.getElementById('tr-name').value.trim();
      const email = document.getElementById('tr-email').value.trim();
      const roleType = document.getElementById('tr-role').value;
      const org = document.getElementById('tr-dept').value.trim();
      const tags = document.getElementById('tr-tags').value.split(',').map((s) => s.trim()).filter(Boolean);
      Core.saveBadge({
        name,
        email,
        roleType,
        org: `TEDÜ · ${org}`,
        tags: tags.length ? tags : ['SummitTED 2026']
      });
      if (regFeedback) {
        regFeedback.hidden = false;
        regFeedback.innerHTML = `<strong>Ön kaydınız alındı, ${name}!</strong> Dijital SummitTED Yaka Kartınız hazırlandı — <a href="../app/?tab=badge" style="color:#FFFFFF; font-weight:800;">Dijital Yaka Kartınızı Görüntülemek İçin Tıklayın &rarr;</a>`;
      }
      talentForm.reset();
    });
  }

  if (corpForm) {
    corpForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const company = document.getElementById('cr-company').value.trim();
      const person = document.getElementById('cr-person').value.trim();
      if (regFeedback) {
        regFeedback.hidden = false;
        regFeedback.innerHTML = `<strong>Teşekkürler ${person} (${company})!</strong> Kurumsal sponsorluk ve pavilyon portfolyo talebiniz TED Üniversitesi Kariyer Merkezi ekibine iletildi.`;
      }
      corpForm.reset();
    });
  }

  // 7. Sample Certificate QR on Home Page (using qrcode-generator global)
  const homeQrEl = document.getElementById('home-sample-cert-qr');
  if (homeQrEl && typeof window.qrcode === 'function') {
    const qr = window.qrcode(0, 'M');
    qr.addData(`${window.location.origin}/summit/egitim/?verify=SMTED-KZ-202601`);
    qr.make();
    homeQrEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
  }

  // 8. One-Click .ics Calendar Event Download (24–25 Mart 2027)
  function downloadSessionICS(session, isoDate) {
    const times = String(session.time || '11:00–12:00').replace(/\s+/g, '').split(/[–-]/);
    const startHHMM = (times[0] || '11:00').replace(':', '');
    const endHHMM = (times[1] || '12:00').replace(':', '');
    const dateStr = isoDate || '20270324';
    const spkSummary = (session.speakers || []).map((s) => `${s.name} (${s.org})`).join(', ');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TED Universitesi//SummitTED 2027//TR',
      'BEGIN:VEVENT',
      `UID:${session.id}@summitted.tedu.edu.tr`,
      `DTSTAMP:${dateStr}T060000Z`,
      `DTSTART;TZID=Europe/Istanbul:${dateStr}T${startHHMM}00`,
      `DTEND;TZID=Europe/Istanbul:${dateStr}T${endHHMM}00`,
      `SUMMARY:${session.title}`,
      `DESCRIPTION:${spkSummary} — SummitTED 2027`,
      `LOCATION:TED Universitesi · ${session.stage}, Ankara`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SummitTED-2027-${session.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 9. HBR-Style 2-Day Integrated Agenda & Embedded Speakers
  function renderAgendaDay(dayId) {
    const host = document.getElementById('agenda-timeline-list');
    const themeEl = document.getElementById('agenda-day-theme');
    if (!host || !Array.isArray(Core.AGENDA_DAYS)) return;
    const dayObj = Core.AGENDA_DAYS.find((d) => d.id === dayId) || Core.AGENDA_DAYS[0];
    if (themeEl) themeEl.textContent = `${dayObj.label} — ${dayObj.theme}`;

    host.innerHTML = dayObj.sessions.map((ses) => {
      const rowCls = ses.isJoint ? 'is-joint' : (ses.isRoundtable ? 'is-roundtable' : '');
      const modChip = ses.moderator ? `
        <div class="agenda-speaker-chip is-mod">
          <div class="speaker-monogram" style="--avatar-bg:${ses.moderator.accent};">${ses.moderator.initials}</div>
          <div>
            <strong>${ses.moderator.name}</strong>
            <span>${ses.moderator.role} · ${ses.moderator.org}</span>
          </div>
        </div>
      ` : '';
      const spkChips = (ses.speakers || []).map((sp) => `
        <div class="agenda-speaker-chip">
          <div class="speaker-monogram" style="--avatar-bg:${sp.accent};">${sp.initials}</div>
          <div>
            <strong>${sp.name}</strong>
            <span>${sp.role} · ${sp.org}</span>
          </div>
        </div>
      `).join('');

      return `
        <article class="agenda-session-row ${rowCls}">
          <div class="agenda-time-col">
            <span class="agenda-zone-badge">${ses.zoneBadge}</span>
            <div class="agenda-time-strong">${ses.time}</div>
            <div class="agenda-stage-pill">${ses.stage}</div>
            <button type="button" class="btn-ics-sm" data-ics-session="${ses.id}" style="margin-top:4px; align-self:flex-start;">
              Takvime Ekle (.ics) &darr;
            </button>
          </div>
          <div class="agenda-content-col">
            <h3>${ses.title}</h3>
            <p>${ses.summary}</p>
            <div class="agenda-speakers-inline">
              ${modChip}
              ${spkChips}
            </div>
          </div>
        </article>
      `;
    }).join('');

    host.querySelectorAll('[data-ics-session]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ses = dayObj.sessions.find((s) => s.id === btn.dataset.icsSession);
        if (ses) {
          downloadSessionICS(ses, dayObj.isoDate);
          btn.textContent = 'Takvim İndirildi ✓';
        }
      });
    });
  }

  document.querySelectorAll('[data-agenda-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentAgendaDay = btn.dataset.agendaDay;
      document.querySelectorAll('[data-agenda-day]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderAgendaDay(currentAgendaDay);
    });
  });
  renderAgendaDay(currentAgendaDay);

  // 9B. Proportional Sponsor Hierarchy Showcase
  const spHierHost = document.getElementById('sponsor-hierarchy-wrap');
  if (spHierHost && Array.isArray(Core.SPONSOR_HIERARCHY)) {
    spHierHost.innerHTML = Core.SPONSOR_HIERARCHY.map((group) => `
      <div class="sponsor-tier-block">
        <div class="sponsor-tier-head">
          <strong>${group.tier}</strong>
          <span>${group.desc}</span>
        </div>
        <div class="sponsor-logo-grid size-${group.size}">
          ${group.partners.map((p) => `
            <div class="sponsor-tile" style="--sp-accent:${p.accent};">
              <strong>${p.name}</strong>
              <span>${p.sector}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  // 10. Open Positions Pool (with 1-Click Digital Job Board Apply -> flows to /summit/kurumsal/)
  const posGrid = document.getElementById('open-positions-grid');
  function renderOpenPositions() {
    if (!posGrid || !Array.isArray(Core.OPEN_POSITIONS)) return;
    const ops = Core.loadOpsState ? Core.loadOpsState() : { jobApplications: [] };
    const appliedSet = new Set((ops.jobApplications || []).map((a) => a.posId));
    posGrid.innerHTML = Core.OPEN_POSITIONS.map((p) => {
      const done = appliedSet.has(p.id);
      return `
        <article class="position-card">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
              <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; color:#FF6E6C; letter-spacing:0.9px;">${p.company}</span>
              <span style="font-size:10.5px; font-weight:700; padding:3px 7px; background:rgba(255,255,255,0.08); color:#DCE6FA;">${p.type}</span>
            </div>
            <h3 style="margin:0 0 6px; font-family:var(--font-display); font-size:17px; color:#FFFFFF;">${p.title}</h3>
            <div style="font-size:12px; color:#A9B8D9; margin-bottom:10px;">${p.zone} &middot; 14 Günlük Devam Eden Eşleşme</div>
            <div style="display:flex; flex-wrap:wrap; gap:5px;">
              ${p.tags.map((t) => `<span class="glass-pill" style="font-size:10.5px; padding:3px 8px;">${t}</span>`).join('')}
            </div>
          </div>
          <div style="display:flex; gap:8px; margin-top:10px;">
            <button type="button" class="${done ? 'btn-kinetic-ghost' : 'btn-kinetic-red'}" data-apply-job="${p.id}" style="flex:1; padding:8px 10px; font-size:11px; justify-content:center;" ${done ? 'disabled' : ''}>
              ${done ? 'Başvuruldu ✓ (Şirket Panelinde)' : 'Tek Tıkla Profil & CV Başvur'}
            </button>
          </div>
        </article>
      `;
    }).join('');

    posGrid.querySelectorAll('[data-apply-job]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Core.applyJobPost) {
          Core.applyJobPost(btn.dataset.applyJob);
          renderOpenPositions();
        }
      });
    });
  }
  renderOpenPositions();

  // 11. RadioTEDU Live Studio Schedule & Interactive Ambient Audio Check
  const radioGrid = document.getElementById('radio-schedule-grid');
  if (radioGrid && Array.isArray(Core.RADIO_SCHEDULE)) {
    radioGrid.innerHTML = Core.RADIO_SCHEDULE.map((r) => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:10px 14px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12);">
        <div>
          <strong style="display:block; font-size:13.5px; color:#FFFFFF;">${r.guest}</strong>
          <span style="font-size:11.5px; color:#9FB0D4;">${r.host}</span>
        </div>
        <span style="font-family:var(--font-condensed); font-size:14px; font-weight:700; color:#FF6E6C; flex-shrink:0;">${r.time}</span>
      </div>
    `).join('');
  }

  let radioPlaying = false;
  let radioStopTimer = null;
  const radioBtn = document.getElementById('btn-radio-toggle');
  const radioBars = document.getElementById('radio-eq-bars');
  if (radioBtn) {
    radioBtn.addEventListener('click', () => {
      radioPlaying = !radioPlaying;
      if (radioBars) radioBars.classList.toggle('is-live', radioPlaying);
      if (radioPlaying) {
        radioBtn.textContent = 'CANLI STÜDYO AKIŞI AKTİF (DURDUR)';
        if (radioStopTimer) clearTimeout(radioStopTimer);
        radioStopTimer = setTimeout(() => {
          radioPlaying = false;
          if (radioBars) radioBars.classList.remove('is-live');
          radioBtn.textContent = 'STÜDYO SES TESTİNİ BAŞLAT / DURDUR';
        }, 6000);
      } else {
        radioBtn.textContent = 'STÜDYO SES TESTİNİ BAŞLAT / DURDUR';
      }
    });
  }

  // 12. Sponsorship Tiers & Direct Registration Pre-Selection
  const tiersGrid = document.getElementById('sponsorship-tiers-grid');
  if (tiersGrid && Array.isArray(Core.SPONSORSHIP_TIERS)) {
    tiersGrid.innerHTML = Core.SPONSORSHIP_TIERS.map((t, i) => `
      <article class="tier-card ${i === 0 ? 'is-featured' : ''}">
        <div>
          <span style="font-family:var(--font-condensed); font-size:11.5px; font-weight:700; letter-spacing:1px; color:${i === 0 ? '#E31E24' : '#191F4F'};">${t.code}</span>
          <h3 style="margin:6px 0 4px; font-family:var(--font-display); font-size:20px;">${t.title}</h3>
          <div style="font-size:12px; font-weight:700; color:#5C6886; margin-bottom:14px;">${t.priceTag}</div>
          <ul style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:8px; font-size:13.5px; color:#334063; line-height:1.5;">
            ${t.features.map((f) => `<li>${f}</li>`).join('')}
          </ul>
        </div>
        <button type="button" class="btn-kinetic-red" data-pick-tier="${t.id}" style="width:100%; justify-content:center; padding:11px 14px; font-size:11.5px;">
          Bu Paketi Seç &amp; Başvur &rarr;
        </button>
      </article>
    `).join('');

    tiersGrid.querySelectorAll('[data-pick-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const corpTab = document.querySelector('[data-reg-mode="corporate"]');
        if (corpTab) corpTab.click();
        const sel = document.getElementById('cr-tier');
        if (sel) sel.value = btn.dataset.pickTier;
        const regEl = document.getElementById('register');
        if (regEl) regEl.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  // 13. FAQ Accordion
  const faqHost = document.getElementById('faq-accordion');
  if (faqHost && Array.isArray(Core.FAQS)) {
    faqHost.innerHTML = Core.FAQS.map((item, idx) => `
      <details class="faq-item" ${idx === 0 ? 'open' : ''}>
        <summary>${item.q}</summary>
        <p>${item.a}</p>
      </details>
    `).join('');
  }

  // 13B. Interactive 19-Module Platform Hub Controller
  let activeHubTab = 'tables4qr';
  let lastScannedTableMsg = '';

  function renderModHub() {
    const stage = document.getElementById('mod-hub-stage');
    if (!stage || !Core.loadOpsState) return;
    const ops = Core.loadOpsState();

    if (activeHubTab === 'tables4qr') {
      const cornerNames = ['1. Köşe QR Okut', '2. Köşe QR Okut', '3. Köşe QR Okut', '4. Köşe QR Okut'];
      stage.innerHTML = `
        <div class="hub-two-col">
          <div>
            <span class="eyebrow-tag" style="margin-bottom:6px;">MASA BAŞI HIZLI GİRİŞ (QR CHECK-İN)</span>
            <h3 style="margin:0 0 8px; font-family:var(--font-display); font-size:21px;">Çok Amaçlı Salon Yuvarlak Masaları</h3>
            <p style="margin:0 0 14px; font-size:13.5px; color:#B8C7E8;">
              Her masanın dört kenarında kolayca okutabileceğiniz QR etiketleri yer alır. Görevli beklemeden önünüzdeki kodu telefonunuzla okutarak yerinizi anında onaylayın; oturumdan <strong>5 dakika önce</strong> gelmeyen katılımcıların koltuğu yedek sıraya otomatik açılır.
            </p>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${ops.roundtables.map((rt) => `
                <div class="hub-subcard">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <strong style="font-size:15px;">${rt.name}</strong>
                    <span class="glass-pill">${rt.seated}/${rt.capacity} Masada · ${rt.waitlist} Yedek Sıra</span>
                  </div>
                  <div style="font-size:12px; color:#9FB0D4; margin-top:2px;">${rt.day} · ${rt.host}</div>
                  <div class="qr-4-grid">
                    ${rt.qrs.map((q, qi) => `<button type="button" class="qr-4-chip" data-scan-rt="${rt.id}|${qi + 1}">${cornerNames[qi] || `${qi + 1}. Köşe QR Okut`} &rarr;</button>`).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:14px;">
            <div class="hub-subcard" style="border-left:4px solid #10B981;">
              <span class="eyebrow-tag" style="color:#34D399; margin-bottom:4px;">MASA GİRİŞ DURUMUNUZ</span>
              <div id="rt-scan-result" style="font-size:13.5px; color:#E2E9FA; line-height:1.55;">
                ${lastScannedTableMsg || 'Soldaki yuvarlak masalardan birinde önünüzdeki köşe QR butonuna dokunarak beklemeden masa girişini deneyin.'}
              </div>
            </div>
            <div class="hub-subcard">
              <span class="eyebrow-tag" style="margin-bottom:4px;">FUAYE BİRE BİR GÖRÜŞME MASALARI (MEETING POINT)</span>
              <h4 style="margin:0 0 6px; font-family:var(--font-display); font-size:17px;">Otomatik Görüşme Sayacı ve Sıra Yönetimi</h4>
              <p style="margin:0 0 10px; font-size:13px; color:#B8C7E8;">
                Fuayedeki tüm bire bir görüşme masalarında dört kenarda QR bulunur. Eşleşen iki kişi kodu okuttuğunda <strong>5 veya 15 dakikalık</strong> görüşme süresi iki telefonda aynı anda başlar; 2 dakika içinde başlanmayan masa bekleyen adaylara açılır.
              </p>
              <a href="../app/?tab=meetings" class="btn-kinetic-red" style="padding:9px 14px; font-size:11.5px;">Meeting Point Masalarını Aç &rarr;</a>
            </div>
          </div>
        </div>
      `;

      stage.querySelectorAll('[data-scan-rt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [rtId, cornerNo] = btn.dataset.scanRt.split('|');
          const rt = ops.roundtables.find((x) => x.id === rtId);
          lastScannedTableMsg = `
            <div style="padding:12px; background:rgba(16,185,129,0.18); border:1px solid #10B981; margin-bottom:8px;">
              <strong style="color:#34D399; display:block; font-size:15px;">KATILIMINIZ ONAYLANDI · MASADASINIZ</strong>
              <span>${rt ? rt.name : rtId} (${rt ? rt.day : ''}) &middot; ${cornerNo}. Köşe QR ile girişiniz kaydedildi.</span>
            </div>
            <div style="font-size:12px; color:#9FB0D4;">Katılım bilginiz masa moderatörüne anlık iletildi. İnternet bağlantınız zayıflasa bile biletiniz çevrimdışı olarak güvenle onaylanır.</div>
          `;
          renderModHub();
        });
      });
    } else if (activeHubTab === 'liveqa') {
      const sorted = [...ops.qaItems].sort((a, b) => b.votes - a.votes);
      stage.innerHTML = `
        <div class="hub-two-col">
          <div>
            <span class="eyebrow-tag" style="margin-bottom:6px;">SALON QR &amp; YOUTUBE CEBİ CANLI SORU-CEVAP</span>
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:21px;">En Çok Desteklenen Sorular</h3>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${sorted.filter((q) => q.approved).map((q) => `
                <div class="hub-subcard" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                  <div>
                    <div style="font-family:var(--font-condensed); font-size:11.5px; font-weight:700; color:#FF807E;">${q.room} &middot; ${q.author}</div>
                    <div style="font-size:13.5px; color:#FFFFFF; margin-top:4px;">${q.text}</div>
                  </div>
                  <button type="button" class="btn-kinetic-ghost" data-upvote-qa="${q.id}" style="padding:8px 12px; font-size:12px; flex-shrink:0;">
                    &#9650; ${q.votes}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="hub-subcard">
            <span class="eyebrow-tag" style="margin-bottom:6px;">KONUŞMACIYA VEYA RADIOTEDU KONUĞUNA SORU GÖNDER</span>
            <h4 style="margin:0 0 12px; font-family:var(--font-display); font-size:18px;">Yeni Canlı Soru Gönder</h4>
            <form id="hub-qa-form" class="dark-form-grid" style="grid-template-columns:1fr;">
              <div class="dark-field">
                <label for="qa-room-sel">Salon / Yayın Noktası</label>
                <select id="qa-room-sel">
                  <option>A/B Blok · ERU × EFS Ortak Oturumu</option>
                  <option>Ahmet Ersan · Ana Sahne</option>
                  <option>YouTube Cebi · RadioTEDU Canlı</option>
                  <option>D Blok · Tech &amp; Innovation</option>
                </select>
              </div>
              <div class="dark-field">
                <label for="qa-author-inp">Ad Soyad / Üniversite</label>
                <input type="text" id="qa-author-inp" required placeholder="Örn: Arda Akgül (TEDÜ)">
              </div>
              <div class="dark-field">
                <label for="qa-text-inp">Sorunuz</label>
                <textarea id="qa-text-inp" rows="3" required placeholder="Konuşmacıya yöneltmek istediğiniz soru..."></textarea>
              </div>
              <button type="submit" class="btn-kinetic-red" style="justify-content:center;">SORUYU CANLI AKIŞA GÖNDER &rarr;</button>
            </form>
          </div>
        </div>
      `;
      stage.querySelectorAll('[data-upvote-qa]').forEach((b) => {
        b.addEventListener('click', () => { Core.upvoteQaQuestion(b.dataset.upvoteQa); renderModHub(); });
      });
      stage.querySelector('#hub-qa-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        Core.submitQaQuestion({
          room: stage.querySelector('#qa-room-sel').value,
          author: stage.querySelector('#qa-author-inp').value,
          text: stage.querySelector('#qa-text-inp').value
        });
        renderModHub();
      });
    } else if (activeHubTab === 'passport') {
      const stamps = new Set(ops.passportStamps || []);
      const targets = [
        ...Core.SECTORAL_ZONES.map((z) => ({ id: z.id, label: z.name, sub: z.code })),
        { id: 'focus-tunnel', label: 'Alt Geçit Dijital Tüneli', sub: 'ÖZEL ODAK' },
        { id: 'focus-broadcast', label: 'Canlı Yayın & YouTube Cebi', sub: 'MEDYA' }
      ];
      const earned = stamps.size >= 4;
      stage.innerHTML = `
        <div class="hub-two-col">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <div>
                <span class="eyebrow-tag" style="margin-bottom:4px;">6 SEKTÖREL ZON KEŞİF PASAPORTU</span>
                <h3 style="margin:0; font-family:var(--font-display); font-size:20px;">SummitTED Explorer (${stamps.size} / 8 Damga)</h3>
              </div>
              <span class="glass-pill" style="${earned ? 'background:rgba(16,185,129,0.22); border-color:#10B981; color:#D1FAE5;' : ''}">
                ${earned ? 'EXPLORER ROZETİ AÇILDI ✓' : '4+ Damgada Rozet Açılır'}
              </span>
            </div>
            <div class="passport-grid">
              ${targets.map((t) => {
                const on = stamps.has(t.id);
                return `<button type="button" class="passport-stamp-btn ${on ? 'is-stamped' : ''}" data-stamp-id="${t.id}">
                  <strong style="display:block;">${on ? '✓ ' : '+ '}${t.label}</strong>
                  <span style="font-size:10.5px; opacity:0.8;">${t.sub}</span>
                </button>`;
              }).join('')}
            </div>
          </div>
          <div class="hub-subcard">
            <span class="eyebrow-tag" style="margin-bottom:4px;">ZİYA GÖKALP SOSYAL ALANI · TEK KULLANIMLIK QR KUPON</span>
            <h4 style="margin:0 0 8px; font-family:var(--font-display); font-size:18px;">Sponsor Kahve &amp; İkram Aktivasyonu</h4>
            <p style="margin:0 0 12px; font-size:13px; color:#B8C7E8;">
              Katılımcı QR'ı kioskta okutulduğunda tek kullanımlık hak düşer; aynı QR'ın mükerrer kullanımı engellenir.
            </p>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
              <input type="text" id="coupon-code-inp" value="USR-1004" style="flex:1; padding:10px 12px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.2); color:#FFF;">
              <button type="button" class="btn-kinetic-red" id="btn-test-coupon" style="padding:10px 14px;">Kuponu Onayla</button>
            </div>
            <div id="coupon-msg" style="font-size:12.5px; color:#93B4FF; margin-bottom:10px;">Test etmek için farklı veya aynı kodla (ör. USR-1001) deneyin.</div>
            <div style="font-size:12px; color:#9FB0D4;">Kullanılan Kupon Sayısı: <strong style="color:#FFF;">${ops.couponsRedeemed.length}</strong></div>
          </div>
        </div>
      `;
      stage.querySelectorAll('[data-stamp-id]').forEach((b) => {
        b.addEventListener('click', () => { Core.stampPassport(b.dataset.stampId); renderModHub(); });
      });
      stage.querySelector('#btn-test-coupon')?.addEventListener('click', () => {
        const c = stage.querySelector('#coupon-code-inp').value;
        const r = Core.redeemCoupon(c, c, 'Ziya Gökalp Sponsor Filtre Kahve', 'Kiosk-01');
        const msg = stage.querySelector('#coupon-msg');
        if (msg) {
          msg.style.color = r.ok ? '#34D399' : '#FF6E6C';
          msg.textContent = r.ok ? `${c} için kahve kuponu onaylandı ✓ (Kiosk-01)` : r.message;
        }
      });
    } else if (activeHubTab === 'planner') {
      stage.innerHTML = `
        <div class="hub-two-col">
          <div class="hub-subcard">
            <span class="eyebrow-tag" style="margin-bottom:4px;">KİŞİSEL ZİRVE ROTASI &amp; ÇAKIŞMA UYARICISI</span>
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:19px;">24 Mart 2027 · Kişisel Program Akışı</h3>
            <div style="display:flex; flex-direction:column; gap:8px; font-size:13px;">
              <div style="padding:10px; background:rgba(255,255,255,0.04); border-left:3px solid #10B981;"><strong>09:30–10:15</strong> · Açılış Konuşmaları (Ahmet Ersan) · <em>15 Dk Bildirim Açık</em></div>
              <div style="padding:10px; background:rgba(228,21,19,0.16); border-left:3px solid #E41513;">
                <strong>11:00–12:00 · ÇAKIŞMA UYARISI:</strong> ERU × EFS Ortak Oturumu (A/B Blok) ile Kırmızı Zon Paneli (10:30–11:15) çakışıyor — öncelikli tercihiniz <strong>ERU × EFS</strong> olarak işaretlendi.
              </div>
              <div style="padding:10px; background:rgba(255,255,255,0.04); border-left:3px solid #7C3AED;"><strong>14:00–15:30</strong> · Çok Amaçlı Salon Yuvarlak Masa 01 (Masada QR Giriş)</div>
              <div style="padding:10px; background:rgba(2,132,199,0.14); border-left:3px solid #0284C7;"><strong>26 Mart – 8 Nisan 2027:</strong> Zirve Sonrası <strong>14 Günlük Devam Eden Eşleşme</strong> penceresi otomatik aktifleşir.</div>
            </div>
          </div>
          <div class="hub-subcard">
            <span class="eyebrow-tag" style="margin-bottom:4px;">EDUCATION &amp; GLOBAL CAREERS · 10 DK SLOT</span>
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:19px;">CV &amp; Portfolyo Kliniği Randevusu</h3>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${ops.cvSlots.map((s) => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:9px 12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12);">
                  <div>
                    <strong style="display:block; font-size:13px;">${s.time} · ${s.mentor}</strong>
                    <span style="font-size:11.5px; color:#9FB0D4;">${s.focus}</span>
                  </div>
                  <button type="button" class="${s.bookedBy ? 'btn-kinetic-ghost' : 'btn-kinetic-red'}" data-book-cv="${s.id}" ${s.bookedBy ? 'disabled' : ''} style="padding:7px 11px; font-size:11px; flex-shrink:0;">
                    ${s.bookedBy ? `Dolu (${s.bookedBy})` : '10 Dk Ayırt'}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      stage.querySelectorAll('[data-book-cv]').forEach((b) => {
        b.addEventListener('click', () => { Core.bookCvClinicSlot(b.dataset.bookCv); renderModHub(); });
      });
    } else if (activeHubTab === 'networking') {
      stage.innerHTML = `
        <div class="hub-two-col">
          <div class="hub-subcard">
            <span class="eyebrow-tag" style="margin-bottom:4px;">DİJİTAL QR KARTVİZİT</span>
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:19px;">Bağlantılarım (${ops.peerCards.length})</h3>
            <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
              ${ops.peerCards.map((c) => `
                <div style="padding:10px 12px; background:rgba(255,255,255,0.04); border-left:3px solid #0284C7;">
                  <strong style="display:block; font-size:13.5px;">${c.name} <small style="color:#93B4FF;">· ${c.org}</small></strong>
                  <span style="font-size:12px; color:#B8C7E8;">${c.tags} — ${c.note}</span>
                </div>
              `).join('')}
            </div>
            <form id="hub-peer-form" style="display:flex; gap:8px; flex-wrap:wrap;">
              <input type="text" id="peer-name-inp" required placeholder="Yeni Bağlantı Adı (QR El Sıkışma)" style="flex:1; padding:9px 11px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.2); color:#FFF;">
              <button type="submit" class="btn-kinetic-red" style="padding:9px 14px; font-size:11.5px;">QR Kartvizit Ekle +</button>
            </form>
          </div>
          <div class="hub-subcard">
            <span class="eyebrow-tag" style="margin-bottom:4px;">SOSYAL MEDYA · TEK TIK PAYLAŞIM KARTI</span>
            <h3 style="margin:0 0 8px; font-family:var(--font-display); font-size:19px;">LinkedIn &amp; Instagram Kartı Oluştur</h3>
            <p style="margin:0 0 14px; font-size:13px; color:#B8C7E8; line-height:1.55;">
              Kayıt olan veya Kırmızı Zon sertifikasını alan her katılımcı, kendi adıyla markalı <strong>1200×627 LinkedIn</strong> ve <strong>1080×1350 Instagram</strong> görselini Eğitim &amp; Sertifika stüdyosundan tek tıkla PNG indirir.
            </p>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <a href="./egitim/#ornek-sertifika" class="btn-kinetic-red" style="padding:10px 16px; font-size:11.5px;">Paylaşım Kartı Stüdyosunu Aç &rarr;</a>
              <a href="./kayit/" class="btn-kinetic-ghost" style="padding:10px 14px; font-size:11.5px;">Akreditasyon Kartımı Al</a>
            </div>
          </div>
        </div>
      `;
      stage.querySelector('#hub-peer-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const nm = stage.querySelector('#peer-name-inp').value.trim();
        if (nm) {
          Core.addPeerCard({ name: nm, org: 'TEDÜ Zirve Katılımcısı', tags: 'FinTech, AI', note: 'QR Kartvizit el sıkışması' });
          renderModHub();
        }
      });
    } else if (activeHubTab === 'access_sos') {
      stage.innerHTML = `
        <div class="hub-two-col">
          <div class="hub-subcard">
            <span class="eyebrow-tag" style="margin-bottom:4px;">ENGELSİZ KAMPÜS &amp; İHTİYAÇ NOKTALARI</span>
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:19px;">Erişilebilirlik &amp; Temel Hizmetler</h3>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${(Core.ACCESSIBILITY_POIS || []).map((poi) => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:9px 11px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12);">
                  <div>
                    <strong style="display:block; font-size:13px;">${poi.label}</strong>
                    <span style="font-size:11.5px; color:#9FB0D4;">${poi.location}</span>
                  </div>
                  <span class="glass-pill" style="font-size:10.5px; flex-shrink:0;">${poi.status}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="hub-subcard" style="border-left:4px solid #E41513;">
            <span class="eyebrow-tag" style="margin-bottom:4px;">SAHA YARDIM · ACİL SAĞLIK &amp; KAYIP EŞYA (SOS)</span>
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:19px;">Admin &amp; Görevli Paneline Anlık Bildir</h3>
            <form id="hub-sos-form" class="dark-form-grid" style="grid-template-columns:1fr;">
              <div class="dark-field">
                <label for="sos-kind">Bildirim Türü</label>
                <select id="sos-kind">
                  <option>Kayıp Eşya / Kimlik</option>
                  <option>Acil Sağlık / İlk Yardım</option>
                  <option>Kalabalık / Kapı Yoğunluğu</option>
                  <option>Engelsiz Erişim Desteği</option>
                </select>
              </div>
              <div class="dark-field">
                <label for="sos-loc">Kampüs Konumu</label>
                <input type="text" id="sos-loc" required placeholder="Örn: İncesu Çadır Doğu Girişi / Alt Geçit">
              </div>
              <div class="dark-field">
                <label for="sos-det">Kısa Açıklama</label>
                <input type="text" id="sos-det" required placeholder="Örn: Siyah sırt çantası danışma önüne bırakıldı">
              </div>
              <button type="submit" class="btn-kinetic-red" style="justify-content:center;">KOMUTA MERKEZİNE İLET &rarr;</button>
            </form>
            <div id="sos-ok-msg" style="margin-top:10px; font-size:12.5px; color:#34D399; font-weight:700;"></div>
          </div>
        </div>
      `;
      stage.querySelector('#hub-sos-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const rec = Core.addSosReport({
          kind: stage.querySelector('#sos-kind').value,
          location: stage.querySelector('#sos-loc').value,
          detail: stage.querySelector('#sos-det').value
        });
        const msg = stage.querySelector('#sos-ok-msg');
        if (msg) msg.textContent = `${rec.id} numaralı bildirim Admin & Görevli Paneli ekranına iletildi ✓`;
        ev.target.reset();
      });
    }
  }

  document.querySelectorAll('[data-hub-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeHubTab = btn.dataset.hubTab;
      document.querySelectorAll('[data-hub-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderModHub();
    });
  });
  renderModHub();

  // 14. TR / EN Language Switcher
  const SITE_I18N = {
    tr: {
      nav_concepts: 'Çizimler',
      nav_zones: 'Sektörel Zonlar',
      nav_academy: 'Eğitim',
      nav_speakers: 'Program',
      nav_map: '3D Plan',
      nav_sponsors: 'Sponsorluk',
      nav_become_sponsor: 'Etkinlik Sponsoru Ol',
      nav_reg: 'Kayıt & Akreditasyon →',
      hero_title: 'TED Üniversitesi<br><span class="hero-gradient-word">Kariyer ve İnovasyon Zirvesi</span>',
      hero_sub: '<strong>24–25 Mart 2027</strong> tarihlerinde TED Üniversitesi İncesu ve Aksu yerleşkelerinde; <strong>50–60 kurumsal stant</strong>, 6 renk kodlu sektörel deneyim alanı, Çok Amaçlı Salon yuvarlak masaları ve Fuaye <strong>Meeting Point</strong> bire bir görüşmeleriyle buluşuyoruz.',
      cta_reg: '<span>KAYIT & AKREDİTASYON</span><span aria-hidden="true">→</span>',
      cta_edu: '<span>EĞİTİMLER & SERTİFİKA</span><span aria-hidden="true">→</span>',
      cta_concepts: '<span>MİMARİ KONSEPT ÇİZİMLERİ</span><span aria-hidden="true">↓</span>',
      countdown_dates: '24–25 MART 2027 · ANKARA',
      countdown_label: 'GERİ SAYIM',
      cd_days: 'GÜN',
      cd_hours: 'SAAT',
      cd_mins: 'DAKİKA',
      cd_secs: 'SANİYE',
      video_title: 'WanTED Kariyer Günleri Filmini İzle',
      video_sub: 'TEDÜ Yuvarlak Masa, mülakatlar & kariyer fuarı atmosferi',
      concepts_kicker: 'TEDU360 REFERANSLI MİMARİ VİZYON',
      concepts_title: 'Kampüs Mimari Konsept Çizimleri (6 Bölge)',
      concepts_lead: 'TED Üniversitesi’nin 360° kampüs açıları referans alınarak hazırlanan; Senaryo A (Açık Alan Çadırı), Alt Geçit Dijital Tüneli, Canlı Yayın & YouTube Cebi, Ziya Gökalp Sosyalleşme Aksı, Senaryo B (E Blok Spor Salonu) ve Çok Amaçlı Salon Yuvarlak Masa tasarımları.',
      zones_kicker: 'RENK KODLU TEMATİK KONUMLANDIRMA',
      zones_title: '6 Sektörel Deneyim Alanı',
      cert_home_kicker: 'GENÇ LİDERLER AKADEMİSİ & ÖN ELEME',
      cert_home_title: 'Eğitim Sayfası & Örnek Sertifika Stüdyosu',
      cert_home_desc: 'Kırmızı Zon\'a katılmak isteyen adaylar 4 modüllük eğitim derslerini ve yeterlilik sorularını tamamlar, ardından yaptıkları proje veya staj çıktısını beyan eder. Onaylanan her aday yandaki gibi QR doğrulamalı dijital sertifikasını hemen alır.',
      cert_home_cta: 'Eğitimleri Aç & Sertifikamı Oluştur →',
      spk_kicker: '24–25 MART 2027 · ENTEGRE PROGRAM VE KONUŞMACILAR',
      spk_title: '2 Günlük Zirve Ajandası & Konuşmacılar (.ics)',
      pos_kicker: 'STAJ, MT VE GENÇ YETENEK HAVUZU',
      pos_title: 'Kurumların Açık Pozisyonları',
      spon_kicker: 'KURUMSAL ORTAKLIK & MARKA KONUMLANDIRMA',
      spon_title: 'Sponsorluk Hiyerarşisi & Katılım Katmanları',
      faq_kicker: 'KATILIMCI & KURUM REHBERİ',
      faq_title: 'Sıkça Sorulan Sorular'
    },
    en: {
      nav_concepts: 'Concept Renders',
      nav_zones: '6 Sectoral Zones',
      nav_academy: 'Training & Cert',
      nav_speakers: 'Agenda',
      nav_map: '3D Campus Plan',
      nav_sponsors: 'Sponsors',
      nav_become_sponsor: 'Become a Sponsor',
      nav_reg: 'Register & Pass →',
      hero_title: 'TED University<br><span class="hero-gradient-word">Career &amp; Innovation Summit</span>',
      hero_sub: 'On <strong>March 24–25, 2027</strong> across TED University İncesu &amp; Aksu campuses: <strong>50–60 booths</strong>, 6 color-coded sectoral experience zones, 2-day Multipurpose Hall roundtables, and Fuaye <strong>Meeting Point</strong> 1:1 sessions.',
      cta_reg: '<span>REGISTRATION & ACCREDITATION</span><span aria-hidden="true">→</span>',
      cta_edu: '<span>TRAINING & CERTIFICATE</span><span aria-hidden="true">→</span>',
      cta_concepts: '<span>ARCHITECTURAL CONCEPTS</span><span aria-hidden="true">↓</span>',
      countdown_dates: 'MARCH 24–25, 2027 · ANKARA',
      countdown_label: 'COUNTDOWN',
      cd_days: 'DAYS',
      cd_hours: 'HOURS',
      cd_mins: 'MINS',
      cd_secs: 'SECS',
      video_title: 'Watch WanTED Career Days Film',
      video_sub: 'TEDU Roundtables, 1:1 interviews & career fair highlights',
      concepts_kicker: 'TEDU360-GROUNDED ARCHITECTURAL VISION',
      concepts_title: 'Campus Architectural Concept Drawings (6 Areas)',
      concepts_lead: 'Grounded in real TEDU360 campus views: Scenario A Lawn Exhibition Tent, Digital Underpass Tunnel, Live Broadcast & YouTube Pod, Ziya Gökalp Social Promenade, Scenario B Sports Hall, and 2-Day Roundtable Hall.',
      zones_kicker: 'COLOR-CODED THEMATIC ARCHITECTURE',
      zones_title: '6 Sectoral Experience Zones',
      cert_home_kicker: 'YOUNG LEADERS ACADEMY · PRE-SCREENING',
      cert_home_title: 'Training Portal & Sample Certificate Studio',
      cert_home_desc: 'Candidates aiming for the Red Zone complete 4 preparatory modules and declare concrete project or internship impact. Verified Young Leaders instantly unlock the QR-authenticated Red Zone certificate.',
      cert_home_cta: 'Open Training & Generate Certificate →',
      spk_kicker: 'MARCH 24–25, 2027 · INTEGRATED AGENDA & SPEAKERS',
      spk_title: '2-Day Summit Agenda & Speakers (.ics)',
      pos_kicker: 'INTERNSHIPS, MT & GRADUATE TALENT',
      pos_title: 'Open Roles from Participating Partners',
      spon_kicker: 'CORPORATE PARTNERSHIPS & PAVILIONS',
      spon_title: 'Sponsor Hierarchy & Participation Tiers',
      faq_kicker: 'PARTICIPANT & PARTNER GUIDE',
      faq_title: 'Frequently Asked Questions'
    }
  };

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const dict = SITE_I18N[lang] || SITE_I18N.tr;
      document.documentElement.lang = lang;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.innerHTML = dict[key];
      });
    });
  });

  // 15. Register Offline-Capable Service Worker
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  updateInspector();
})();
