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

  // 4. TEDU360-Grounded 2D Master Plan Blueprint & Inspector
  const BLUEPRINT_NODES = [
    { key: 'gate-2', cat: 'gates', x: 356, y: 236, w: 66, h: 56, code: 'GATE-2', title: 'Yeni Kısım', sub: 'Metro Girişi', fill: '#292E6F' },
    { key: 'gate-1', cat: 'gates', x: 478, y: 236, w: 66, h: 56, code: 'GATE-1', title: 'Ana Giriş', sub: 'Hoşgeldiniz', fill: '#E41513' },
    { key: 'gate-3', cat: 'gates', x: 850, y: 88, w: 74, h: 48, code: 'GATE-3', title: 'VIP Çadırı', sub: 'K Blok Doğu', fill: '#0B1330' },

    // Yeni Kısım & Aksu Wing (West)
    { key: 'tech', cat: 'stage', x: 40, y: 92, w: 102, h: 210, code: 'D BLOK', title: 'Tech&Innovation', sub: 'Amfi & Çok Amaçlı', fill: '#1D4ED8' },
    { key: 'blue', cat: 'company', x: 154, y: 92, w: 252, h: 102, code: 'E BLOK', title: 'Blue Zone · Spor Mrk.', sub: 'ASELSAN · TUSAŞ · MİLSOFT · ROKETSAN', fill: '#292E6F' },
    { key: 'innovation', cat: 'innovation', x: 154, y: 206, w: 190, h: 96, code: 'İSTASYON', title: 'Innovation Alley', sub: 'Startup & 5 Dk Pitch', fill: '#0284C7' },
    { key: 'communities', cat: 'community', x: 40, y: 314, w: 366, h: 104, code: 'ÇİM AMFİ', title: 'Topluluklar Köyü · Kademeli Çim Amfi', sub: '8 Öğrenci Topluluğu Çadırı & RadioTEDU Canlı Yayın', fill: '#D92D20' },

    // İncesu & Orta Bahçe Wing (East — Fuaye Meeting Point right inside!)
    { key: 'matchmaking', cat: 'matchmaking', x: 492, y: 92, w: 192, h: 112, code: 'MP-01..24', title: 'Fuaye · Meeting Point', sub: '5 Dk Eşleşme & 1:1 Mülakat', fill: '#E41513' },
    { key: 'promenade', cat: 'company', x: 696, y: 92, w: 142, h: 112, code: 'BULVAR', title: 'Kurumsal Çadırlar', sub: 'BBVA · Turkcell · HAVELSAN', fill: '#B91C1C' },
    { key: 'plaza', cat: 'lounge', x: 556, y: 216, w: 198, h: 112, code: 'ORTA BAHÇE', title: 'Orta Bahçe & Avlu', sub: 'Yükseltilmiş Çim · Coffee Break', fill: '#475569' },
    { key: 'red', cat: 'company', x: 766, y: 216, w: 158, h: 112, code: 'K FUAYE', title: 'Red Zone Fuaye', sub: 'Akfen · DenizBank · EY · KPMG', fill: '#E41513' },
    { key: 'plenary', cat: 'stage', x: 766, y: 340, w: 158, h: 78, code: 'B/K BLOK', title: 'Ahmet Ersan', sub: 'Ana Konferans Salonu', fill: '#1E293B' },
    { key: 'teacher-plus', cat: 'stage', x: 492, y: 340, w: 262, h: 78, code: 'A / B BLOK', title: 'Teacher+ Forumu', sub: 'Revaklı Akademik Kanat & Amfiler', fill: '#292E6F' }
  ];

  function render2DBlueprint() {
    const layer = document.getElementById('bp-nodes-layer');
    if (!layer) return;
    const ns = 'http://www.w3.org/2000/svg';
    layer.innerHTML = '';

    BLUEPRINT_NODES.forEach((n) => {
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

  document.querySelectorAll('[data-zone-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      currentFilter = chip.dataset.zoneFilter;
      document.querySelectorAll('[data-zone-filter]').forEach((c) => c.classList.toggle('is-active', c === chip));
      document.dispatchEvent(new CustomEvent('summitted-filter-changed', { detail: { filter: currentFilter } }));
      if (currentFilter !== 'all') {
        const match = BLUEPRINT_NODES.find((n) => n.cat === currentFilter);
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

  // 8. One-Click .ics Calendar Event Download
  function downloadSessionICS(spk) {
    const times = String(spk.time || '11:00–12:00').replace(/\s+/g, '').split(/[–-]/);
    const startHHMM = (times[0] || '11:00').replace(':', '');
    const endHHMM = (times[1] || '12:00').replace(':', '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TED Universitesi//SummitTED 2026//TR',
      'BEGIN:VEVENT',
      `UID:${spk.id || spk.sessionId}@summitted.tedu.edu.tr`,
      `DTSTAMP:20261020T070000Z`,
      `DTSTART;TZID=Europe/Istanbul:20261020T${startHHMM}00`,
      `DTEND;TZID=Europe/Istanbul:20261020T${endHHMM}00`,
      `SUMMARY:${spk.topic}`,
      `DESCRIPTION:${spk.name} (${spk.role}) — SummitTED 2026`,
      `LOCATION:TED Universitesi · ${spk.stage}, Ankara`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SummitTED-${spk.sessionId || spk.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 9. Speakers & Sessions Grid
  const spkGrid = document.getElementById('speakers-grid');
  if (spkGrid && Array.isArray(Core.SPEAKERS)) {
    spkGrid.innerHTML = Core.SPEAKERS.map((spk) => {
      const isJoint = spk.sessionId === 'ses-eru-efs';
      return `
        <article class="speaker-card ${isJoint ? 'is-joint' : ''}">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
              <span style="font-family:var(--font-condensed); font-size:11.5px; font-weight:700; letter-spacing:1px; color:${isJoint ? '#E31E24' : '#191F4F'};">
                ${spk.time} &middot; ${spk.zoneBadge}
              </span>
              <span style="font-size:11px; font-weight:700; color:#5C6886;">${spk.stage}</span>
            </div>
            <h3 style="margin:0 0 6px; font-family:var(--font-display); font-size:17.5px; line-height:1.25;">${spk.topic}</h3>
            <div style="font-size:13px; font-weight:700; color:#191F4F;">${spk.name}</div>
            <div style="font-size:12px; color:#5C6886; margin-top:2px;">${spk.role}</div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:10px; border-top:1px solid #E5EAF5;">
            <span style="font-size:11.5px; font-weight:700; color:#334063;">${spk.org}</span>
            <button type="button" class="btn-ics-sm" data-ics-id="${spk.id}">Takvime Ekle (.ics) &darr;</button>
          </div>
        </article>
      `;
    }).join('');

    spkGrid.querySelectorAll('[data-ics-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const spk = Core.SPEAKERS.find((x) => x.id === btn.dataset.icsId);
        if (spk) {
          downloadSessionICS(spk);
          btn.textContent = 'Takvim İndirildi ✓';
        }
      });
    });
  }

  // 10. Open Positions Pool
  const posGrid = document.getElementById('open-positions-grid');
  if (posGrid && Array.isArray(Core.OPEN_POSITIONS)) {
    posGrid.innerHTML = Core.OPEN_POSITIONS.map((p) => `
      <article class="position-card">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; color:#FF6E6C; letter-spacing:0.9px;">${p.company}</span>
            <span style="font-size:10.5px; font-weight:700; padding:3px 7px; background:rgba(255,255,255,0.08); color:#DCE6FA;">${p.type}</span>
          </div>
          <h3 style="margin:0 0 6px; font-family:var(--font-display); font-size:17px; color:#FFFFFF;">${p.title}</h3>
          <div style="font-size:12px; color:#A9B8D9; margin-bottom:10px;">${p.zone}</div>
          <div style="display:flex; flex-wrap:wrap; gap:5px;">
            ${p.tags.map((t) => `<span class="glass-pill" style="font-size:10.5px; padding:3px 8px;">${t}</span>`).join('')}
          </div>
        </div>
        <a href="../app/?tab=synergy" class="btn-kinetic-ghost" style="margin-top:10px; padding:8px 12px; font-size:11px; justify-content:center;">
          Fuaye MP'de 5 Dk Görüşme İste &rarr;
        </a>
      </article>
    `).join('');
  }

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

  // 14. TR / EN Language Switcher
  const SITE_I18N = {
    tr: {
      nav_vision: 'Vizyon & Zonlar',
      nav_academy: 'Eğitim & Sertifika',
      nav_speakers: 'Konuşmacılar & Pozisyonlar',
      nav_map: '3D Kampüs Planı',
      nav_sponsors: 'Sponsorluk',
      nav_faq: 'SSS',
      nav_app: 'Katılımcı Uygulaması',
      nav_reg: 'Ön Kayıt Ol →',
      hero_title: 'Kariyerin ve İnovasyonun<br><span class="hero-gradient-word">Yeni Nesil Buluşma Noktası.</span>',
      hero_sub: '<strong>SummitTED Kariyer ve İnovasyon Zirvesi 2026</strong>; TED Üniversitesi\'nin kalbinde Türkiye\'nin öncü kurumlarını, girişim ekosistemini, öğrenci toplulukları köyünü ve 5 dakikalık yapılandırılmış <strong>Meeting Point</strong> eşleşmelerini tek bir çatı altında buluşturur.',
      cta_reg: '<span>ERKEN KAYIT & KURUMSAL BAŞVURU</span><span aria-hidden="true">→</span>',
      cta_edu: '<span>EĞİTİMLER & ÖRNEK SERTİFİKA</span><span aria-hidden="true">→</span>',
      cta_app: '<span>KATILIMCI UYGULAMASINA GİR</span><span aria-hidden="true">↗</span>',
      cert_home_kicker: 'GENÇ LİDERLER AKADEMİSİ & ÖN ELEME',
      cert_home_title: 'Eğitim Sayfası & Örnek Sertifika Stüdyosu',
      cert_home_desc: 'Kırmızı Zon\'a katılmak isteyen adaylar 4 modüllük eğitim derslerini ve yeterlilik sorularını tamamlar, ardından yaptıkları proje veya staj çıktısını beyan eder. Onaylanan her aday yandaki gibi QR doğrulamalı dijital sertifikasını hemen alır.',
      cert_home_cta: 'Eğitimleri Aç & Sertifikamı Oluştur →',
      spk_kicker: 'KONUŞMACILAR VE TAKVİM ENTEGRASYONU',
      spk_title: 'Öne Çıkan Konuşmacılar & Oturumlar (.ics)',
      pos_kicker: 'STAJ, MT VE GENÇ YETENEK HAVUZU',
      pos_title: 'Kurumların Açık Pozisyonları',
      spon_kicker: 'KURUMSAL ORTAKLIK & MARKA KONUMLANDIRMA',
      spon_title: 'Sponsorluk Katmanları',
      faq_kicker: 'KATILIMCI & KURUM REHBERİ',
      faq_title: 'Sıkça Sorulan Sorular'
    },
    en: {
      nav_vision: 'Vision & Zones',
      nav_academy: 'Training & Certificate',
      nav_speakers: 'Speakers & Roles',
      nav_map: '3D Campus Plan',
      nav_sponsors: 'Sponsorship',
      nav_faq: 'FAQ',
      nav_app: 'Participant App',
      nav_reg: 'Pre-Register →',
      hero_title: 'The Next-Generation Hub<br><span class="hero-gradient-word">of Careers & Innovation.</span>',
      hero_sub: '<strong>SummitTED Career & Innovation Summit 2026</strong> brings leading employers, the startup ecosystem, TEDU student communities, and 5-minute <strong>Meeting Point</strong> 1:1 sessions together in the heart of Ankara.',
      cta_reg: '<span>EARLY REGISTRATION & PARTNERSHIPS</span><span aria-hidden="true">→</span>',
      cta_edu: '<span>TRAINING & SAMPLE CERTIFICATE</span><span aria-hidden="true">→</span>',
      cta_app: '<span>OPEN PARTICIPANT APP</span><span aria-hidden="true">↗</span>',
      cert_home_kicker: 'YOUNG LEADERS ACADEMY · PRE-SCREENING',
      cert_home_title: 'Training Portal & Sample Certificate Studio',
      cert_home_desc: 'Candidates aiming for the Red Zone complete 4 preparatory modules and declare concrete project or internship impact. Verified Young Leaders instantly unlock the QR-authenticated Red Zone certificate.',
      cert_home_cta: 'Open Training & Generate Certificate →',
      spk_kicker: 'KEYNOTE SPEAKERS & CALENDAR SYNC',
      spk_title: 'Featured Speakers & Sessions (.ics)',
      pos_kicker: 'INTERNSHIPS, MT & GRADUATE TALENT',
      pos_title: 'Open Roles from Participating Partners',
      spon_kicker: 'CORPORATE PARTNERSHIPS & PAVILIONS',
      spon_title: 'Sponsorship Packages',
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
