/* ==========================================================================
   SummitTED 2027 — Admin Command Center Controller (/summit/admin/)
   Authenticated for Davut Can Aslan (dcan.aslan@tedu.edu.tr) & 10+ Admins
   ========================================================================== */
(function () {
  'use strict';

  const Core = window.SummitTEDCore;
  if (!Core) return;

  let activeTab = 'participants';
  let searchQuery = '';

  const loginView = document.getElementById('admin-login-view');
  const workspace = document.getElementById('admin-workspace');
  const userPill = document.getElementById('admin-user-pill');
  const logoutBtn = document.getElementById('btn-admin-logout');
  const welcomeTitle = document.getElementById('admin-welcome-title');

  function currentActor() {
    const s = Core.getAdminSession();
    return s ? s.name : 'Yönetici';
  }

  function syncAuthUI() {
    const sess = Core.getAdminSession();
    if (sess) {
      if (loginView) loginView.hidden = true;
      if (workspace) workspace.hidden = false;
      if (userPill) {
        userPill.hidden = false;
        userPill.textContent = `${sess.name} · ${sess.role}`;
      }
      if (logoutBtn) logoutBtn.hidden = false;
      if (welcomeTitle) welcomeTitle.textContent = `Hoş Geldiniz, ${sess.name} (${sess.unit})`;
      renderAll();
    } else {
      if (loginView) loginView.hidden = false;
      if (workspace) workspace.hidden = true;
      if (userPill) userPill.hidden = true;
      if (logoutBtn) logoutBtn.hidden = true;
    }
  }

  document.getElementById('admin-login-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const email = document.getElementById('adm-email').value;
    const pass = document.getElementById('adm-pass').value;
    const errEl = document.getElementById('admin-login-err');
    const res = Core.authenticateAdmin(email, pass);
    if (!res.ok) {
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = res.message;
      }
      return;
    }
    if (errEl) errEl.hidden = true;
    syncAuthUI();
  });

  logoutBtn?.addEventListener('click', () => {
    Core.logoutAdmin();
    syncAuthUI();
  });

  document.querySelectorAll('[data-adm-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Core.setOpsScenario(btn.dataset.admScenario, currentActor());
      renderAll();
    });
  });

  document.getElementById('adm-announce-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const inp = document.getElementById('adm-announce-inp');
    if (inp && inp.value.trim()) {
      Core.setOpsAnnouncement(inp.value.trim(), currentActor());
      inp.value = '';
      renderAll();
    }
  });

  document.getElementById('btn-export-impact')?.addEventListener('click', () => {
    const ops = Core.loadOpsState();
    const rows = [
      ['ID', 'Ad Soyad', 'E-Posta', 'Üniversite', 'Bölüm', 'Zon', 'Sınav %', 'Yuvarlak Masa', 'Check-in'],
      ...ops.participants.map((p) => [p.id, p.name, p.email, p.uni, p.dept, p.tier, p.examPct ?? '-', p.roundtable || '-', p.checkedIn ? 'Evet' : 'Hayır'])
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SummitTED-2027-Etki-Raporu.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btn-print-qrkit')?.addEventListener('click', () => {
    activeTab = 'qr_kit';
    document.querySelectorAll('[data-adm-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.admTab === activeTab));
    renderTabContent();
    setTimeout(() => window.print(), 250);
  });

  document.querySelectorAll('[data-adm-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.admTab;
      document.querySelectorAll('[data-adm-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderTabContent();
    });
  });

  function renderAll() {
    const ops = Core.loadOpsState();
    const redCount = ops.participants.filter((p) => p.tier === 'red').length;
    const openTickets = ops.supportTickets.filter((t) => t.status !== 'Tamamlandı').length;
    const openSos = ops.sosReports.filter((s) => s.status !== 'Çözüldü').length;

    const kpiHost = document.getElementById('admin-kpi-grid');
    if (kpiHost) {
      kpiHost.innerHTML = `
        <div class="admin-kpi is-red">
          <strong>${ops.scenario === 'scenarioB' ? 'SENARYO B' : 'SENARYO A'}</strong>
          <span>${ops.scenario === 'scenarioB' ? 'Kapalı Alan · Spor Salonu & DB' : 'Açık Alan · İncesu Çim Çadırı'}</span>
        </div>
        <div class="admin-kpi">
          <strong>${ops.participants.length} <small style="font-size:13px; color:#93B4FF;">(${redCount} Kırmızı)</small></strong>
          <span>Kayıtlı Katılımcı &amp; Yetki Listesi</span>
        </div>
        <div class="admin-kpi">
          <strong>1. Kapı %${ops.gateLoad['gate-1']} · 2. Kapı %${ops.gateLoad['gate-2']}</strong>
          <span>Giriş Yoğunluğu · Kolej Metrosu Daha Sakin</span>
        </div>
        <div class="admin-kpi">
          <strong>${openTickets} Destek · ${openSos} Bildirim</strong>
          <span>Açık Stant &amp; Saha Talepleri</span>
        </div>
        <div class="admin-kpi is-green">
          <strong>Sistem: Aktif</strong>
          <span>Kampüs Sunucusu &amp; QR Doğrulama Sorunsuz</span>
        </div>
      `;
    }

    document.querySelectorAll('[data-adm-scenario]').forEach((b) => {
      const on = b.dataset.admScenario === ops.scenario;
      b.className = on ? 'btn-kinetic-red' : 'btn-kinetic-ghost';
    });

    const ann = document.getElementById('adm-active-announce');
    if (ann) ann.innerHTML = `<strong>Aktif Canlı Duyuru:</strong> ${ops.announcement}`;

    renderTabContent();
  }

  function renderTabContent() {
    const host = document.getElementById('admin-tab-content');
    if (!host) return;
    const ops = Core.loadOpsState();

    if (activeTab === 'participants') {
      const filtered = ops.participants.filter((p) => {
        if (!searchQuery) return true;
        const hay = `${p.name} ${p.email} ${p.uni} ${p.dept} ${p.certId || ''}`.toLowerCase();
        return hay.includes(searchQuery.toLowerCase());
      });

      host.innerHTML = `
        <div class="admin-card">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px;">
            <h3 style="margin:0; font-family:var(--font-display); font-size:20px;">Tüm Katılımcılar, Yetki Kontrolü &amp; Yuvarlak Masa Atama</h3>
            <input type="search" id="adm-search-part" value="${searchQuery.replace(/"/g, '&quot;')}" placeholder="Ad, üniversite, bölüm veya sertifika ara..." style="min-width:260px; padding:9px 12px; background:#060C22; border:1px solid rgba(255,255,255,0.22); color:#FFF;">
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Katılımcı</th>
                  <th>Üniversite &amp; Bölüm</th>
                  <th>Zon &amp; Sınav</th>
                  <th>Yuvarlak Masa Atama</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((p) => `
                  <tr>
                    <td>
                      <strong>${p.name}</strong><br>
                      <small style="color:#9FB0D4;">${p.email}</small>
                    </td>
                    <td>${p.uni}<br><small style="color:#9FB0D4;">${p.dept}</small></td>
                    <td>
                      <span class="${p.tier === 'red' ? 'pill-red' : 'pill-blue'}">${p.tier === 'red' ? 'KIRMIZI ZON' : 'MAVİ ZON'}</span>
                      <div style="font-size:11.5px; color:#9FB0D4; margin-top:4px;">${p.examPct !== null ? `Sınav: %${p.examPct}` : 'Sınav Yok'} ${p.certId ? `· ${p.certId}` : ''}</div>
                    </td>
                    <td>
                      <select class="admin-select-sm" data-assign-rt="${p.id}">
                        <option value="" ${!p.roundtable ? 'selected' : ''}>Atanmadı</option>
                        ${ops.roundtables.map((r) => `<option value="${r.id}" ${p.roundtable === r.id ? 'selected' : ''}>${r.id} · ${r.host}</option>`).join('')}
                      </select>
                    </td>
                    <td>
                      <button type="button" class="btn-kinetic-ghost" data-toggle-tier="${p.id}" style="padding:6px 10px; font-size:11px;">
                        ${p.tier === 'red' ? 'Maviye Çek' : 'Kırmızı Yetki Ver'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      host.querySelector('#adm-search-part')?.addEventListener('input', (ev) => {
        searchQuery = ev.target.value;
        renderTabContent();
      });
      host.querySelectorAll('[data-assign-rt]').forEach((sel) => {
        sel.addEventListener('change', () => {
          Core.assignParticipantRoundtable(sel.dataset.assignRt, sel.value, currentActor());
          renderAll();
        });
      });
      host.querySelectorAll('[data-toggle-tier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Core.toggleParticipantRedTier(btn.dataset.toggleTier, currentActor());
          renderAll();
        });
      });
    } else if (activeTab === 'tables_stands') {
      host.innerHTML = `
        <div class="admin-two-col">
          <div class="admin-card">
            <h3 style="margin:0 0 12px; font-family:var(--font-display); font-size:20px;">Çok Amaçlı Salon · 4'lü QR Yuvarlak Masalar</h3>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${ops.roundtables.map((r) => `
                <div style="padding:14px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); border-left:4px solid #7C3AED;">
                  <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <strong>${r.name}</strong>
                    <span class="pill-green">${r.seated}/${r.capacity} Masada · ${r.waitlist} Yedek</span>
                  </div>
                  <div style="font-size:12px; color:#9FB0D4; margin:4px 0 8px;">${r.day} · Moderatör/Ev Sahibi: <strong style="color:#FFF;">${r.host}</strong></div>
                  <div style="font-size:11px; color:#CBD6EE;">4 Bağımsız Masa QR: <code>${r.qrs.join(' · ')}</code></div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="admin-card">
            <h3 style="margin:0 0 12px; font-family:var(--font-display); font-size:20px;">Kurumsal Stant Yerleşimi (Senaryo A / B)</h3>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr><th>Kod</th><th>Kurum</th><th>Ölçek</th><th>Aktif Konum (${ops.scenario === 'scenarioB' ? 'Senaryo B' : 'Senaryo A'})</th></tr>
                </thead>
                <tbody>
                  ${ops.standAssignments.map((s) => `
                    <tr>
                      <td><code>${s.code}</code></td>
                      <td><strong>${s.company}</strong><br><small style="color:#9FB0D4;">${s.sector}</small></td>
                      <td>${s.size}</td>
                      <td style="color:#34D399; font-weight:700;">${ops.scenario === 'scenarioB' ? s.locB : s.locA}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'ops_live') {
      host.innerHTML = `
        <div class="admin-two-col">
          <div class="admin-card">
            <h3 style="margin:0 0 12px; font-family:var(--font-display); font-size:20px;">Salon Canlı Q&amp;A &amp; YouTube Cebi Moderasyonu</h3>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${ops.qaItems.map((q) => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12);">
                  <div>
                    <div style="font-size:11px; color:#FF807E; font-weight:700;">${q.room} · ${q.author} · ▲ ${q.votes}</div>
                    <div style="font-size:13px; margin-top:3px;">${q.text}</div>
                  </div>
                  <button type="button" class="${q.approved ? 'btn-kinetic-ghost' : 'btn-kinetic-red'}" data-qa-mod="${q.id}" style="padding:6px 10px; font-size:11px; flex-shrink:0;">
                    ${q.approved ? 'Yayında (Gizle)' : 'Onayla'}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:16px;">
            <div class="admin-card" style="margin-bottom:0;">
              <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:18px;">Stant Teknik Destek Biletleri (${ops.supportTickets.length})</h3>
              ${ops.supportTickets.map((t) => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:9px 0; border-bottom:1px solid rgba(255,255,255,0.1); font-size:12.5px;">
                  <div><strong>${t.stand} · ${t.company}</strong> (${t.category})<br><span style="color:#9FB0D4;">${t.note} · ${t.ts}</span></div>
                  <button type="button" class="btn-kinetic-ghost" data-close-tck="${t.id}" style="padding:5px 9px; font-size:11px;">${t.status === 'Tamamlandı' ? 'Tamamlandı ✓' : 'Tamamla'}</button>
                </div>
              `).join('')}
            </div>
            <div class="admin-card" style="margin-bottom:0; border-left:4px solid #E41513;">
              <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:18px;">Acil Yardım &amp; Kayıp Eşya (SOS)</h3>
              ${ops.sosReports.map((s) => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:9px 0; border-bottom:1px solid rgba(255,255,255,0.1); font-size:12.5px;">
                  <div><strong>${s.kind} · ${s.location}</strong><br><span style="color:#9FB0D4;">${s.detail} (${s.ts})</span></div>
                  <button type="button" class="btn-kinetic-ghost" data-close-sos="${s.id}" style="padding:5px 9px; font-size:11px;">${s.status === 'Çözüldü' ? 'Çözüldü ✓' : 'Kapat'}</button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      host.querySelectorAll('[data-qa-mod]').forEach((b) => {
        b.addEventListener('click', () => { Core.toggleQaApprove(b.dataset.qaMod, currentActor()); renderAll(); });
      });
      host.querySelectorAll('[data-close-tck]').forEach((b) => {
        b.addEventListener('click', () => { Core.updateSupportTicket(b.dataset.closeTck, 'Tamamlandı', currentActor()); renderAll(); });
      });
      host.querySelectorAll('[data-close-sos]').forEach((b) => {
        b.addEventListener('click', () => { Core.resolveSosReport(b.dataset.closeSos, currentActor()); renderAll(); });
      });
    } else if (activeTab === 'qr_kit') {
      const items = [
        { code: 'SM27:RT:01:Q1', label: 'Masa 01 · 1. Köşe', title: 'Yuvarlak Masa 01', sub: 'Çok Amaçlı Salon · Masa Giriş QR' },
        { code: 'SM27:RT:01:Q2', label: 'Masa 01 · 2. Köşe', title: 'Yuvarlak Masa 01', sub: 'Çok Amaçlı Salon · Masa Giriş QR' },
        { code: 'SM27:MP:04:Q1', label: 'Görüşme Masası 04 · 1. Köşe', title: 'Meeting Point 04', sub: 'Fuaye Bire Bir Görüşme Masası' },
        { code: 'SM27:ST:01', label: 'Stant 01 · ASELSAN', title: 'ASELSAN Stant', sub: 'Industry & Engineering Zone' },
        { code: 'SM27:ROOM:ERU-EFS', label: 'A/B Blok · ERU × EFS', title: 'ERU × EFS Oturumu', sub: 'Salon Giriş ve Canlı Soru-Cevap' },
        { code: 'SM27:GATE:01', label: 'Ana Giriş · Kapı 1', title: 'Ziya Gökalp Girişi', sub: 'Hızlı Akreditasyon ve Yönlendirme' },
        { code: 'SM27:FOCUS:TUNNEL', label: 'Alt Geçit Tüneli', title: 'Dijital Deneyim Tüneli', sub: 'Keşif Pasaportu Damga Noktası' },
        { code: 'SM27:COUPON:K01', label: 'İkram Noktası 01', title: 'Kahve & İkram Kiosku', sub: 'Ziya Gökalp Tek Kullanımlık Kupon' }
      ];
      host.innerHTML = `
        <div class="admin-card">
          <h3 style="margin:0 0 6px; font-family:var(--font-display); font-size:20px;">Baskıya Hazır Masa, Salon &amp; Stant QR Kiti</h3>
          <p style="margin:0 0 12px; font-size:13px; color:#B8C7E8;">Senaryo A ve B arasında fiziksel QR etiketleri değişmez; yalnızca harita konumu anında güncellenir.</p>
          <div class="qr-kit-grid" id="adm-qr-kit-grid">
            ${items.map((it, i) => `
              <div class="qr-kit-card">
                <div style="font-family:var(--font-condensed); font-size:12px; font-weight:700; color:#E41513;">SUMMITTED 2027</div>
                <strong style="display:block; font-size:15px;">${it.title}</strong>
                <div id="qrkit-slot-${i}"></div>
                <div style="font-size:11px; font-weight:700; color:#0B1224;">${it.label}</div>
                <div style="font-size:10.5px; color:#4B5878; margin-top:2px;">${it.sub}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      items.forEach((it, i) => {
        const el = document.getElementById(`qrkit-slot-${i}`);
        if (el && typeof window.qrcode === 'function') {
          const qr = window.qrcode(0, 'M');
          qr.addData(it.code);
          qr.make();
          el.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
        }
      });
    } else if (activeTab === 'admins_audit') {
      host.innerHTML = `
        <div class="admin-two-col">
          <div class="admin-card">
            <h3 style="margin:0 0 12px; font-family:var(--font-display); font-size:20px;">Yetkili Admin Kadrosu (${Core.ADMIN_ROSTER.length} Kişi)</h3>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead><tr><th>Yetkili</th><th>Birim</th><th>Rol</th><th>Durum</th></tr></thead>
                <tbody>
                  ${Core.ADMIN_ROSTER.map((a) => `
                    <tr>
                      <td><strong>${a.name}</strong><br><small style="color:#9FB0D4;">${a.email}</small></td>
                      <td>${a.unit}</td>
                      <td><span class="${a.role === 'SUPER_ADMIN' ? 'pill-red' : 'pill-blue'}">${a.role}</span></td>
                      <td><span class="pill-green">${a.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
          <div class="admin-card">
            <h3 style="margin:0 0 12px; font-family:var(--font-display); font-size:20px;">Denetim İzi (Audit Logs)</h3>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${ops.auditLogs.map((l) => `
                <div style="padding:10px 12px; background:rgba(255,255,255,0.04); border-left:3px solid #0284C7; font-size:12.5px;">
                  <strong style="color:#93B4FF;">${l.ts} · ${l.actor}</strong>
                  <div style="margin-top:2px; color:#E2E9FA;">${l.action}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }
  }

  syncAuthUI();
})();
