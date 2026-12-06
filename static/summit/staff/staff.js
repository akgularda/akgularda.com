(function () {
  'use strict';
  const Core = window.SummitTEDCore;
  if (!Core) return;

  let offlineMode = false;
  const offlineBtn = document.getElementById('btn-offline-sim');
  const postSel = document.getElementById('staff-post-sel');
  const verdictEl = document.getElementById('staff-verdict');

  offlineBtn?.addEventListener('click', () => {
    offlineMode = !offlineMode;
    offlineBtn.textContent = offlineMode ? 'Çevrimdışı Mod: AKTİF (İnternetsiz Doğrulama)' : 'Çevrimdışı Mod: KAPALI (Online)';
    offlineBtn.style.borderColor = offlineMode ? '#F59E0B' : '';
    offlineBtn.style.color = offlineMode ? '#FDE68A' : '';
  });

  function verifyInput(raw) {
    const q = String(raw || '').trim();
    if (!q || !verdictEl) return;
    const ops = Core.loadOpsState();
    const post = postSel ? postSel.value : 'Kırmızı Zon';
    const isRedGate = post.includes('Kırmızı Zon');
    const modeTag = offlineMode ? ' · ÇEVRİMDIŞI ONAYLANDI (SENKRON BEKLİYOR)' : ' · ANLIK SUNUCU ONAYI';

    if (q.toUpperCase() === 'SMTED-KZ-202601') {
      verdictEl.className = 'verdict-banner is-deny';
      verdictEl.innerHTML = `<strong style="display:block; font-family:var(--font-display); font-size:21px;">GEÇİŞ REDDEDİLDİ · ÖRNEK ŞABLON KODU</strong><span>SMTED-KZ-202601 yalnızca görsel format örneğidir, kapı geçiş yetkisi vermez.${modeTag}</span>`;
      return;
    }

    const found = ops.participants.find((p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.email.toLowerCase() === q.toLowerCase() ||
      (p.certId && p.certId.toUpperCase() === q.toUpperCase())
    );

    if (!found) {
      verdictEl.className = 'verdict-banner is-deny';
      verdictEl.innerHTML = `<strong style="display:block; font-family:var(--font-display); font-size:21px;">KAYIT BULUNAMADI · YETKİSİZ QR</strong><span>"${q}" için geçerli imzalı akreditasyon bulunamadı.${modeTag}</span>`;
      return;
    }

    if (isRedGate && found.tier !== 'red') {
      verdictEl.className = 'verdict-banner is-deny';
      verdictEl.innerHTML = `<strong style="display:block; font-family:var(--font-display); font-size:21px;">KIRMIZI ZON YETKİSİ YOK (MAVİ ZON)</strong><span>${found.name} (${found.uni} · ${found.dept}) yalnızca Mavi Zon erişimine sahiptir.${modeTag}</span>`;
      return;
    }

    verdictEl.className = 'verdict-banner is-allow';
    verdictEl.innerHTML = `
      <strong style="display:block; font-family:var(--font-display); font-size:21px;">GEÇİŞ ONAYLI ✓ · ${found.tier === 'red' ? 'KIRMIZI ZON' : 'MAVİ ZON'}</strong>
      <span><strong>${found.name}</strong> · ${found.uni} (${found.dept}) ${found.roundtable ? `· Yuvarlak Masa: <strong>${found.roundtable}</strong>` : ''}${modeTag}</span>
    `;
  }

  document.getElementById('staff-scan-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    verifyInput(document.getElementById('staff-scan-inp').value);
  });

  document.querySelectorAll('[data-quick-scan]').forEach((b) => {
    b.addEventListener('click', () => {
      document.getElementById('staff-scan-inp').value = b.dataset.quickScan;
      verifyInput(b.dataset.quickScan);
    });
  });

  document.getElementById('staff-coupon-btn')?.addEventListener('click', () => {
    const code = document.getElementById('staff-coupon-inp').value;
    const res = Core.redeemCoupon(code, code, 'Ziya Gökalp Sponsor Kahve', postSel ? postSel.value : 'Kiosk-01');
    const el = document.getElementById('staff-coupon-res');
    if (el) {
      el.style.color = res.ok ? '#34D399' : '#FF6E6C';
      el.textContent = res.ok ? `${code} için tek kullanımlık ikram hakkı onaylandı ✓` : res.message;
    }
  });

  function renderQueues() {
    const ops = Core.loadOpsState();
    const tHost = document.getElementById('staff-tickets-list');
    if (tHost) {
      tHost.innerHTML = ops.supportTickets.map((t) => `
        <div style="padding:12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong style="font-size:13.5px;">${t.stand} · ${t.company}</strong> <span style="font-size:11px; color:#7DD3FC;">(${t.category})</span>
            <div style="font-size:12px; color:#B8C7E8; margin-top:2px;">${t.note} · ${t.ts} · <strong>${t.status}</strong></div>
          </div>
          <button type="button" class="${t.status === 'Tamamlandı' ? 'btn-kinetic-ghost' : 'btn-kinetic-red'}" data-staff-tck="${t.id}" style="padding:6px 10px; font-size:11px; flex-shrink:0;" ${t.status === 'Tamamlandı' ? 'disabled' : ''}>
            ${t.status === 'Tamamlandı' ? 'Tamamlandı ✓' : (t.status === 'Üstlenildi' ? 'Tamamla' : 'Üstlen')}
          </button>
        </div>
      `).join('');

      tHost.querySelectorAll('[data-staff-tck]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = ops.supportTickets.find((x) => x.id === b.dataset.staffTck);
          const next = item && item.status === 'Açık' ? 'Üstlenildi' : 'Tamamlandı';
          Core.updateSupportTicket(b.dataset.staffTck, next, postSel ? postSel.value : 'Saha Görevlisi');
          renderQueues();
        });
      });
    }

    const sHost = document.getElementById('staff-sos-list');
    if (sHost) {
      sHost.innerHTML = ops.sosReports.map((s) => `
        <div style="padding:12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong style="font-size:13.5px; color:#FF807E;">${s.kind} · ${s.location}</strong>
            <div style="font-size:12px; color:#B8C7E8; margin-top:2px;">${s.detail} (${s.ts}) · <strong>${s.status}</strong></div>
          </div>
          <button type="button" class="btn-kinetic-ghost" data-staff-sos="${s.id}" style="padding:6px 10px; font-size:11px; flex-shrink:0;" ${s.status === 'Çözüldü' ? 'disabled' : ''}>
            ${s.status === 'Çözüldü' ? 'Çözüldü ✓' : 'Müdahale Et / Kapat'}
          </button>
        </div>
      `).join('');

      sHost.querySelectorAll('[data-staff-sos]').forEach((b) => {
        b.addEventListener('click', () => {
          Core.resolveSosReport(b.dataset.staffSos, postSel ? postSel.value : 'Saha Görevlisi');
          renderQueues();
        });
      });
    }
  }

  renderQueues();
})();
