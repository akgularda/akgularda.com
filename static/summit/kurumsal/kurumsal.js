(function () {
  'use strict';
  const Core = window.SummitTEDCore;
  if (!Core) return;

  const profiles = Core.CORPORATE_PROFILES || [];
  let activeCompanyId = 'aselsan';

  function getActiveCompany() {
    return profiles.find((c) => c.id === activeCompanyId) || profiles[0] || {
      id: 'aselsan',
      name: 'ASELSAN',
      standCode: 'Stant 01 (12 m² Özel Alan)',
      sector: 'Industry & Engineering Zone',
      locA: 'İncesu Çadır Kuzey A-01 (Açık Alan Düzeni)',
      locB: 'E Blok Spor Salonu Ana-01 (Kapalı Alan Düzeni)',
      vipGuest: 'Dr. Burak Özdemir · Aviyonik Sistemler',
      schedule: []
    };
  }

  function renderVipQr(company) {
    const qrEl = document.getElementById('corp-vip-qr');
    if (qrEl && typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(`SM27:VIP:${company.id.toUpperCase()}:PROTOKOL`);
      qr.make();
      qrEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
    }
  }

  function renderCorp() {
    const ops = Core.loadOpsState();
    const isB = ops.scenario === 'scenarioB';
    const company = getActiveCompany();

    const heroTitle = document.getElementById('corp-hero-title');
    if (heroTitle) heroTitle.textContent = `${company.name} · Kurumsal Zirve Paneli`;
    const topBadge = document.getElementById('corp-topbar-badge');
    if (topBadge) topBadge.textContent = `Protokol Girişi · ${company.name}`;
    const standBanner = document.getElementById('corp-stand-location-banner');
    if (standBanner) standBanner.textContent = `${company.standCode} · ${company.sector} · Zirve Sonrası 14 Gün Eşleşme Aktif`;
    const supTitle = document.getElementById('corp-support-title');
    if (supTitle) supTitle.textContent = `En Yakın Görevliyi Çağır (${company.standCode.split('(')[0].trim()})`;

    const [vipName, vipRole] = String(company.vipGuest || '').split('·').map((s) => s.trim());
    const vipNameEl = document.getElementById('corp-vip-name');
    if (vipNameEl) vipNameEl.textContent = vipName || company.name;
    const vipOrgEl = document.getElementById('corp-vip-org');
    if (vipOrgEl) vipOrgEl.textContent = `${company.name}${vipRole ? ` · ${vipRole}` : ''}`;
    renderVipQr(company);

    const toneMap = {
      neutral: { timeColor: '#0D152E', bg: '#EFF3FB', fg: '#191F4F', rowClass: '' },
      red: { timeColor: '#E41513', bg: '#E41513', fg: '#FFFFFF', rowClass: ' is-red' },
      purple: { timeColor: '#7C3AED', bg: '#7C3AED', fg: '#FFFFFF', rowClass: ' is-red' },
      green: { timeColor: '#059669', bg: '#059669', fg: '#FFFFFF', rowClass: '' }
    };

    const schedEl = document.getElementById('corp-schedule-list');
    if (schedEl && company.schedule) {
      schedEl.innerHTML = company.schedule.map((item) => {
        const t = toneMap[item.tone] || toneMap.neutral;
        const detailTxt = item.detail === 'DYNAMIC_LOC'
          ? `Aktif Konum: ${isB ? company.locB : company.locA}`
          : item.detail;
        return `
          <div class="corp-timeline-row${t.rowClass}">
            <strong style="font-family:var(--font-display); font-size:17px; color:${t.timeColor};">${item.time}</strong>
            <div>
              <strong>${item.title}</strong>
              <div style="font-size:12.5px; color:#4B5878;">${detailTxt}</div>
            </div>
            <span style="font-size:11px; font-weight:800; padding:4px 9px; background:${t.bg}; color:${t.fg};">${item.badge}</span>
          </div>
        `;
      }).join('');
    }

    const tbody = document.getElementById('corp-leads-tbody');
    if (tbody) {
      tbody.innerHTML = ops.companyLeads.map((l) => `
        <tr>
          <td><strong>${l.candidate}</strong><br><small style="color:#55627C;">${l.dept} · ${l.ts}</small></td>
          <td><span style="font-size:11px; font-weight:800; padding:3px 7px; background:${l.tier.includes('Kırmızı') ? '#FEE2E2' : '#EFF3FB'}; color:${l.tier.includes('Kırmızı') ? '#B91C1C' : '#191F4F'};">${l.tier}</span></td>
          <td><strong style="color:#E41513;">${'★'.repeat(l.rating)}</strong><br><small style="color:#334063; font-weight:700;">${l.tag}</small></td>
          <td style="font-size:12.5px; color:#334063;">${l.note}</td>
        </tr>
      `).join('');
    }

    const appsEl = document.getElementById('corp-apps-list');
    if (appsEl) {
      appsEl.innerHTML = ops.jobApplications.map((a) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; background:#F8FAFE; border:1px solid #D8E0F0;">
          <div>
            <strong style="font-size:13.5px;">${a.applicant}</strong> <small style="color:#55627C;">(${a.email})</small>
            <div style="font-size:12px; color:#191F4F; font-weight:700;">${a.company} · ${a.title}</div>
          </div>
          <span style="font-size:11px; font-weight:800; padding:3px 8px; background:#ECFDF5; color:#065F46;">${a.tier} · ${a.ts}</span>
        </div>
      `).join('');
    }
  }

  document.getElementById('corp-company-switcher')?.addEventListener('change', (ev) => {
    activeCompanyId = ev.target.value;
    renderCorp();
  });

  document.getElementById('corp-lead-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const company = getActiveCompany();
    Core.addCompanyLead({
      company: company.name,
      candidate: document.getElementById('cl-name').value.trim(),
      dept: document.getElementById('cl-dept').value.trim(),
      tier: 'Kırmızı Zon',
      rating: document.getElementById('cl-rating').value,
      tag: document.getElementById('cl-tag').value,
      note: document.getElementById('cl-note').value.trim()
    });
    ev.target.reset();
    renderCorp();
  });

  document.getElementById('corp-ticket-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const company = getActiveCompany();
    const t = Core.addSupportTicket({
      stand: company.standCode.split('(')[0].trim(),
      company: company.name,
      category: document.getElementById('ct-cat').value,
      note: document.getElementById('ct-note').value.trim()
    });
    const m = document.getElementById('ct-msg');
    if (m) m.textContent = `${t.id} numaralı destek talebiniz saha ekibine iletildi ✓`;
    ev.target.reset();
  });

  document.getElementById('btn-corp-export-csv')?.addEventListener('click', () => {
    const ops = Core.loadOpsState();
    const company = getActiveCompany();
    const rows = [
      ['ID', 'Aday', 'Bölüm', 'Zon', 'Puan', 'Etiket', 'Not', 'Saat'],
      ...ops.companyLeads.map((l) => [l.id, l.candidate, l.dept, l.tier, l.rating, l.tag, l.note, l.ts])
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${company.id.toUpperCase()}-SummitTED-2027-Aday-Listesi.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  renderCorp();
})();
