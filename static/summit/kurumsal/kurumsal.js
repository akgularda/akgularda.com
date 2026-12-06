(function () {
  'use strict';
  const Core = window.SummitTEDCore;
  if (!Core) return;

  function renderCorp() {
    const ops = Core.loadOpsState();
    const isB = ops.scenario === 'scenarioB';
    const locEl = document.getElementById('corp-scenario-loc');
    if (locEl) {
      locEl.textContent = isB
        ? 'Aktif Konum: E Blok Spor Salonu Ana-01 (Senaryo B · Hava Muhalefeti Aktif)'
        : 'Aktif Konum: İncesu Çadır Kuzey A-01 (Senaryo A · Açık Alan Aktif)';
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

  document.getElementById('corp-lead-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    Core.addCompanyLead({
      company: 'ASELSAN',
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
    const t = Core.addSupportTicket({
      stand: 'ST-01',
      company: 'ASELSAN',
      category: document.getElementById('ct-cat').value,
      note: document.getElementById('ct-note').value.trim()
    });
    const m = document.getElementById('ct-msg');
    if (m) m.textContent = `${t.id} numaralı destek bileti Görevli ve Admin Paneline iletildi ✓`;
    ev.target.reset();
  });

  document.getElementById('btn-corp-export-csv')?.addEventListener('click', () => {
    const ops = Core.loadOpsState();
    const rows = [
      ['ID', 'Aday', 'Bölüm', 'Zon', 'Puan', 'Etiket', 'Not', 'Saat'],
      ...ops.companyLeads.map((l) => [l.id, l.candidate, l.dept, l.tier, l.rating, l.tag, l.note, l.ts])
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ASELSAN-SummitTED-2027-Aday-Listesi.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  const qrEl = document.getElementById('corp-vip-qr');
  if (qrEl && typeof window.qrcode === 'function') {
    const qr = window.qrcode(0, 'M');
    qr.addData('SM27:VIP:ASELSAN:GATE-3:DR-BURAK-OZDEMIR');
    qr.make();
    qrEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
  }

  renderCorp();
})();
