/* ==========================================================================
   SummitTED 2027 — Dedicated Accreditation & Pass Wizard (/summit/kayit/)
   HBR-Inspired 2-Column Checkout UX (Zero Pricing):
   - Bireysel vs Kurumsal mode with reset guardrail modal
   - Contextual perks sidebar
   - Live signed SMTED-KZ certificate & corporate invite code verification
   - Missing-selection caution modal & KVKK modal
   - Instant QR pass generation via qrcode-generator
   ========================================================================== */

(function () {
  'use strict';

  const Core = window.SummitTEDCore;
  if (!Core) return;

  const params = new URLSearchParams(window.location.search);
  let mode = params.get('tip') === 'kurumsal' ? 'kurumsal' : 'bireysel';
  let pendingModeSwitch = null;
  let selectedPassId = null;
  let subOptionValue = '';
  let verifiedCodeObj = null;

  const passListEl = document.getElementById('pass-option-list');
  const subOptEl = document.getElementById('contextual-suboption');
  const perksCardEl = document.getElementById('contextual-perks-card');
  const statusEl = document.getElementById('selected-pass-status');
  const sumModeEl = document.getElementById('sum-mode');
  const sumPassEl = document.getElementById('sum-pass');
  const sumSubRow = document.getElementById('sum-sub-row');
  const sumSubLabel = document.getElementById('sum-sub-label');
  const sumSubVal = document.getElementById('sum-sub-val');
  const sumCodeRow = document.getElementById('sum-code-row');
  const sumCodeVal = document.getElementById('sum-code-val');
  const codeInput = document.getElementById('promo-code-input');
  const codeFeedback = document.getElementById('code-verify-feedback');
  const btnClearCode = document.getElementById('btn-clear-code');
  const formErrorBox = document.getElementById('form-error-box');
  const qrSheet = document.getElementById('qr-result-sheet');

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    document.body.style.overflow = '';
  }

  function showCaution(title, body, extraActionHtml) {
    const tEl = document.getElementById('caution-title');
    const bEl = document.getElementById('caution-body');
    const aEl = document.getElementById('caution-actions');
    if (tEl) tEl.textContent = title;
    if (bEl) bEl.innerHTML = body;
    if (aEl) {
      aEl.innerHTML = `${extraActionHtml || ''}<button type="button" class="btn-kinetic-red" data-close-kayit-modal="caution-modal">Tamam</button>`;
      aEl.querySelectorAll('[data-close-kayit-modal]').forEach((b) => {
        b.addEventListener('click', () => closeModal(b.dataset.closeKayitModal));
      });
    }
    openModal('caution-modal');
  }

  document.querySelectorAll('[data-close-kayit-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeKayitModal));
  });

  document.querySelectorAll('.summit-modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (ev) => {
      if (ev.target === bg) closeModal(bg.id);
    });
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ['reset-guard-modal', 'caution-modal', 'kvkk-modal'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.hidden) closeModal(id);
      });
    }
  });

  function updateFormLabels() {
    const orgLabel = document.getElementById('label-ak-org');
    const orgInput = document.getElementById('ak-org');
    const tagsLabel = document.getElementById('label-ak-tags');
    const tagsInput = document.getElementById('ak-tags');
    if (mode === 'kurumsal') {
      if (orgLabel) orgLabel.textContent = 'Kurum Adı & Yetkili Ünvanı *';
      if (orgInput) orgInput.placeholder = 'Örn: ASELSAN · İK ve İşveren Markası Müdürü';
      if (tagsLabel) tagsLabel.textContent = 'Hedeflenen Fakülte / Yetenek Alanları';
      if (tagsInput) tagsInput.placeholder = 'Mühendislik, Ekonomi, Staj, MT Programı, Ar-Ge';
    } else {
      if (orgLabel) orgLabel.textContent = 'Üniversite & Bölüm / Sınıf *';
      if (orgInput) orgInput.placeholder = 'TED Üniversitesi · Bilgisayar Müh. 3. Sınıf';
      if (tagsLabel) tagsLabel.textContent = 'İlgi / Eşleşme Alanları';
      if (tagsInput) tagsInput.placeholder = 'Yapay Zeka, FinTech, Savunma, Staj, ERU × EFS';
    }
  }

  function renderPerksSidebar() {
    if (!perksCardEl) return;
    if (mode === 'kurumsal') {
      perksCardEl.innerHTML = `
        <span class="kayit-step-num" style="color:#292E6F;">KURUMSAL YERLEŞİM GARANTİSİ</span>
        <h3 style="margin:4px 0 10px; font-family:var(--font-display); font-size:18px;">Senaryo A &amp; B Tam Yedekli Altyapı</h3>
        <ul style="margin:0; padding-left:18px; font-size:13px; color:#334063; display:flex; flex-direction:column; gap:7px; line-height:1.45;">
          <li><strong>50–60 Stant Ölçeği:</strong> 6 m² standart stantlar ve 3–4 adet 10–12 m² ana aks özel pavilyonu.</li>
          <li><strong>Hava Muhalefeti Güvencesi:</strong> Yağışta İncesu Çim Alan çadırından E Blok Spor Salonu &amp; DB Koridor kapalı düzenine kesintisiz geçiş.</li>
          <li><strong>Alt Geçit LED Tüneli &amp; YouTube Cebi:</strong> İki yerleşke arasında yüksek görünürlük ve canlı yayın röportaj olanağı.</li>
          <li><strong>Çok Amaçlı Salon:</strong> 24–25 Mart boyunca 2 gün sabit Yuvarlak Masa moderasyonu.</li>
        </ul>
      `;
    } else {
      perksCardEl.innerHTML = `
        <span class="kayit-step-num" style="color:#E41513;">BİREYSEL KATILIM AVANTAJLARI</span>
        <h3 style="margin:4px 0 10px; font-family:var(--font-display); font-size:18px;">Mavi Zon, Kırmızı Zon &amp; ERU × EFS</h3>
        <ul style="margin:0; padding-left:18px; font-size:13px; color:#334063; display:flex; flex-direction:column; gap:7px; line-height:1.45;">
          <li><strong>6 Sektörel Deneyim Alanı:</strong> Tech, Industry, Brand, Mobility, Education &amp; Business zonlarında 50–60 stant.</li>
          <li><strong>Kırmızı Zon Ön Elemesi:</strong> <a href="../egitim/" style="color:#E41513; font-weight:700;">Genç Liderler Akademisi</a> imzalı sertifika koduyla 1:1 mülakat masalarına (MP-17..24) erişim.</li>
          <li><strong>ERU × EFS Ortak Oturumu:</strong> 24 Mart 11:00–12:00 A/B Blok 1 saatlik makroekonomi &amp; FinTech özel oturumu.</li>
          <li><strong>5 Dk Meeting Point:</strong> Dijital QR kartınızla uygulama üzerinden anında randevu.</li>
        </ul>
      `;
    }
  }

  function renderSubOption() {
    if (!subOptEl) return;
    subOptionValue = '';
    if (selectedPassId === 'pass-roundtable') {
      subOptEl.hidden = false;
      subOptEl.innerHTML = `
        <div class="light-field">
          <label for="ak-sub-select">Çok Amaçlı Salon · Tercih Edilen Yuvarlak Masa Adası</label>
          <select id="ak-sub-select">
            <option value="Masa 01 · Business & Finance (KPMG / EY)">Masa 01 · Business &amp; Finance (KPMG / EY)</option>
            <option value="Masa 02 · Industry & Defense (TUSAŞ / ROKETSAN)">Masa 02 · Industry &amp; Defense (TUSAŞ / ROKETSAN)</option>
            <option value="Masa 03 · Tech & AI Product (HAVELSAN / Turkcell)">Masa 03 · Tech &amp; AI Product (HAVELSAN / Turkcell)</option>
            <option value="Masa 04 · Global Careers & VC (İstasyon TEDÜ)">Masa 04 · Global Careers &amp; VC (İstasyon TEDÜ)</option>
          </select>
        </div>
      `;
      const sel = document.getElementById('ak-sub-select');
      subOptionValue = sel.value;
      sel.addEventListener('change', () => {
        subOptionValue = sel.value;
        updateSummary();
      });
    } else if (selectedPassId === 'corp-stand-6' || selectedPassId === 'corp-pavilion-12') {
      subOptEl.hidden = false;
      const zones = Core.SECTORAL_ZONES || [];
      subOptEl.innerHTML = `
        <div class="light-field">
          <label for="ak-sub-select">Tercih Edilen Sektörel Deneyim Alanı (6 Renk Kodlu Zon)</label>
          <select id="ak-sub-select">
            ${zones.map((z) => `<option value="${z.name}">${z.code} — ${z.name}</option>`).join('')}
          </select>
        </div>
      `;
      const sel = document.getElementById('ak-sub-select');
      subOptionValue = sel.value;
      sel.addEventListener('change', () => {
        subOptionValue = sel.value;
        updateSummary();
      });
    } else if (selectedPassId === 'pass-red') {
      subOptEl.hidden = false;
      subOptEl.innerHTML = `
        <div style="font-size:13px; color:#991B1B; line-height:1.5;">
          <strong>Kırmızı Zon Doğrulama Şartı:</strong> Bu kart için aşağıdaki <em>Adım 03</em> kutusunda <strong>/summit/egitim/</strong> üzerinden alınmış geçerli ve imzalı bir <code>SMTED-KZ-XXXXXX-XXXX</code> kodu doğrulamanız gerekir.
          <a href="../egitim/" style="color:#E41513; font-weight:800; margin-left:6px;">Eğitim &amp; Sınavı Aç &rarr;</a>
        </div>
      `;
    } else {
      subOptEl.hidden = true;
      subOptEl.innerHTML = '';
    }
  }

  function renderPasses() {
    if (!passListEl || !Core.PASS_CATEGORIES) return;
    const list = Core.PASS_CATEGORIES[mode] || [];
    passListEl.innerHTML = list.map((p) => `
      <button type="button" class="pass-option-card ${selectedPassId === p.id ? 'is-selected' : ''}" data-pass-id="${p.id}" style="--pass-accent:${p.accent};">
        <div class="pass-card-top">
          <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; letter-spacing:1px; color:${p.accent};">${p.code} · ${p.days}</span>
          <span class="pass-badge-pill">${p.badge}</span>
        </div>
        <strong style="display:block; font-family:var(--font-display); font-size:18.5px; margin-bottom:4px;">${p.title}</strong>
        <p style="margin:0; font-size:13px; color:#4B5878; line-height:1.5;">${p.desc}</p>
        <ul class="pass-perks-mini">
          ${p.perks.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </button>
    `).join('');

    passListEl.querySelectorAll('[data-pass-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPassId = btn.dataset.passId;
        renderPasses();
        renderSubOption();
        updateSummary();
      });
    });
  }

  function updateSummary() {
    if (sumModeEl) sumModeEl.textContent = mode === 'kurumsal' ? 'Kurumsal Katılım' : 'Bireysel Katılım';
    const list = (Core.PASS_CATEGORIES && Core.PASS_CATEGORIES[mode]) || [];
    const chosen = list.find((p) => p.id === selectedPassId);
    if (sumPassEl) sumPassEl.textContent = chosen ? chosen.title : 'Henüz seçilmedi';
    if (statusEl) {
      statusEl.textContent = chosen ? `Seçili: ${chosen.code}` : 'Seçim bekleniyor';
      statusEl.style.color = chosen ? '#059669' : '#E41513';
    }
    if (sumSubRow && sumSubLabel && sumSubVal) {
      if (subOptionValue) {
        sumSubRow.hidden = false;
        sumSubLabel.textContent = mode === 'kurumsal' ? 'Sektörel Zon' : 'Yuvarlak Masa';
        sumSubVal.textContent = subOptionValue;
      } else {
        sumSubRow.hidden = true;
      }
    }
    if (sumCodeRow && sumCodeVal) {
      if (verifiedCodeObj && verifiedCodeObj.valid) {
        sumCodeRow.hidden = false;
        sumCodeVal.textContent = `${verifiedCodeObj.code} (${verifiedCodeObj.tier})`;
      } else {
        sumCodeRow.hidden = true;
      }
    }
  }

  function applyMode(nextMode) {
    mode = nextMode;
    selectedPassId = null;
    subOptionValue = '';
    document.querySelectorAll('[data-acc-mode]').forEach((b) => {
      const on = b.dataset.accMode === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    updateFormLabels();
    renderPasses();
    renderSubOption();
    renderPerksSidebar();
    updateSummary();
    if (qrSheet) qrSheet.hidden = true;
  }

  // Mode Switch with HBR-style Reset Guardrail Modal
  document.querySelectorAll('[data-acc-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetMode = btn.dataset.accMode;
      if (targetMode === mode) return;
      if (selectedPassId) {
        pendingModeSwitch = targetMode;
        openModal('reset-guard-modal');
      } else {
        applyMode(targetMode);
      }
    });
  });

  const btnConfirmReset = document.getElementById('btn-confirm-reset');
  if (btnConfirmReset) {
    btnConfirmReset.addEventListener('click', () => {
      if (pendingModeSwitch) {
        applyMode(pendingModeSwitch);
        pendingModeSwitch = null;
      }
      closeModal('reset-guard-modal');
    });
  }

  // Live Invite / Signed Certificate Code Verification
  const btnVerifyCode = document.getElementById('btn-verify-code');
  function runCodeVerification() {
    if (!codeInput || !codeFeedback) return;
    const raw = codeInput.value.trim();
    if (!raw) {
      codeFeedback.hidden = false;
      codeFeedback.className = 'code-alert is-err';
      codeFeedback.textContent = 'Lütfen doğrulamak için bir SMTED-KZ sertifika kodu veya davet kodu yazın.';
      return;
    }
    if (btnVerifyCode) {
      btnVerifyCode.disabled = true;
      btnVerifyCode.textContent = 'Doğrulanıyor...';
    }
    setTimeout(() => {
      const res = Core.verifyInviteOrCertCode(raw);
      if (btnVerifyCode) {
        btnVerifyCode.disabled = false;
        btnVerifyCode.textContent = 'Kodu Doğrula';
      }
      codeFeedback.hidden = false;
      if (res && res.valid) {
        verifiedCodeObj = res;
        codeFeedback.className = 'code-alert is-ok';
        codeFeedback.innerHTML = `<strong>${res.tier}:</strong> ${res.label}`;
        if (btnClearCode) btnClearCode.hidden = false;
        // Auto-prefill attendee name/org if certificate has them
        if (res.name) {
          const nameEl = document.getElementById('ak-name');
          if (nameEl && !nameEl.value.trim()) nameEl.value = res.name;
        }
        if (res.org) {
          const orgEl = document.getElementById('ak-org');
          if (orgEl && !orgEl.value.trim()) orgEl.value = res.org;
        }
      } else {
        verifiedCodeObj = null;
        codeFeedback.className = 'code-alert is-err';
        codeFeedback.textContent = (res && res.message) || 'Kod doğrulanamadı.';
      }
      updateSummary();
    }, 180);
  }

  if (btnVerifyCode) btnVerifyCode.addEventListener('click', runCodeVerification);
  if (btnClearCode) {
    btnClearCode.addEventListener('click', () => {
      verifiedCodeObj = null;
      if (codeInput) codeInput.value = '';
      if (codeFeedback) codeFeedback.hidden = true;
      btnClearCode.hidden = true;
      updateSummary();
    });
  }

  // KVKK Modal
  const btnOpenKvkk = document.getElementById('btn-open-kvkk');
  const btnAcceptKvkk = document.getElementById('btn-accept-kvkk');
  if (btnOpenKvkk) btnOpenKvkk.addEventListener('click', () => openModal('kvkk-modal'));
  if (btnAcceptKvkk) {
    btnAcceptKvkk.addEventListener('click', () => {
      const cb = document.getElementById('ak-kvkk');
      if (cb) cb.checked = true;
      closeModal('kvkk-modal');
    });
  }

  // Final Submission & Instant Digital QR Pass
  const btnSubmit = document.getElementById('btn-submit-accreditation');
  if (btnSubmit) {
    btnSubmit.addEventListener('click', () => {
      if (formErrorBox) formErrorBox.hidden = true;

      if (!selectedPassId) {
        showCaution(
          'Önce Kategori Seçiniz',
          'Devam etmek için <strong>Adım 02</strong> bölümünden bir geçiş kartı veya kurumsal stant kategorisi seçmelisiniz.'
        );
        return;
      }

      const list = (Core.PASS_CATEGORIES && Core.PASS_CATEGORIES[mode]) || [];
      const chosen = list.find((p) => p.id === selectedPassId);

      // Strict Red Zone Gate — zero bypass!
      if (chosen && chosen.requiresCert) {
        const hasSignedCert = Boolean(verifiedCodeObj && verifiedCodeObj.valid && verifiedCodeObj.kind === 'certificate');
        if (!hasSignedCert) {
          showCaution(
            'Kırmızı Zon Sertifika Kodu Zorunlu',
            'Kırmızı Zon · Genç Liderler akreditasyonu yalnızca <strong>/summit/egitim/</strong> 3 aşamalı değerlendirmesini geçerek imzalı <code>SMTED-KZ-XXXXXX-XXXX</code> kodu alan katılımcılara açıktır. Örnek şablonlar ve rastgele kodlar kabul edilmez.',
            '<a href="../egitim/" class="btn-kinetic-ghost" style="border-color:#FFFFFF;">Eğitim &amp; Sınavı Aç &rarr;</a>'
          );
          return;
        }
      }

      const name = document.getElementById('ak-name').value.trim();
      const email = document.getElementById('ak-email').value.trim();
      const phone = document.getElementById('ak-phone').value.trim();
      const org = document.getElementById('ak-org').value.trim();
      const days = document.getElementById('ak-days').value;
      const tagsRaw = document.getElementById('ak-tags').value;
      const kvkkOk = document.getElementById('ak-kvkk').checked;

      const errs = [];
      if (name.length < 4 || name.split(/\s+/).length < 2) errs.push('Ad ve soyad en az iki kelimeden oluşmalıdır.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errs.push('Geçerli bir e-posta adresi girin.');
      if (phone.replace(/\D/g, '').length < 10) errs.push('En az 10 haneli geçerli bir telefon numarası girin.');
      if (org.length < 3) errs.push('Üniversite/bölüm veya kurum bilgisini eksiksiz yazın.');
      if (!kvkkOk) errs.push('KVKK Aydınlatma Metni ve akreditasyon kurallarını onaylayın.');

      if (errs.length > 0) {
        if (formErrorBox) {
          formErrorBox.hidden = false;
          formErrorBox.innerHTML = `<strong>Eksik veya Hatalı Alanlar:</strong><br>${errs.join('<br>')}`;
          formErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const tags = tagsRaw.split(',').map((s) => s.trim()).filter(Boolean);
      const isRedTier = chosen.id === 'pass-red' || (verifiedCodeObj && verifiedCodeObj.kind === 'certificate');
      const passRef = `SMTED27-${mode === 'kurumsal' ? 'CRP' : (isRedTier ? 'RED' : 'BLU')}-${String(Date.now()).slice(-6)}`;

      Core.saveBadge({
        id: passRef,
        name,
        email,
        roleType: mode === 'kurumsal' ? 'company' : 'student',
        roleLabel: mode === 'kurumsal' ? 'KURUMSAL HEYET / STANT' : (isRedTier ? 'KIRMIZI ZON · GENÇ LİDER' : 'MAVİ ZON · KATILIMCI'),
        org,
        zoneTier: isRedTier ? 'red' : 'blue',
        activeZoneId: isRedTier ? 'red' : 'blue',
        checkedInGate: mode === 'kurumsal' ? 'gate-3' : 'gate-1',
        tags: tags.length ? tags : ['SummitTED 2027', chosen.code]
      });

      if (qrSheet) {
        qrSheet.hidden = false;
        const pill = document.getElementById('qr-result-badge-pill');
        const meta = document.getElementById('qr-result-meta');
        const qrBox = document.getElementById('qr-result-svg');
        const codeTxt = document.getElementById('qr-result-code');
        if (pill) {
          pill.textContent = chosen.code;
          pill.style.background = chosen.accent;
        }
        if (meta) {
          meta.innerHTML = `
            <div><strong>Katılımcı / Yetkili:</strong> ${name}</div>
            <div><strong>Kurum / Bölüm:</strong> ${org}</div>
            <div><strong>Kategori:</strong> ${chosen.title}</div>
            ${subOptionValue ? `<div><strong>Tercih Edilen Alan / Masa:</strong> ${subOptionValue}</div>` : ''}
            <div><strong>Zirve Günleri:</strong> ${days}</div>
            <div><strong>Giriş Kapısı:</strong> ${mode === 'kurumsal' ? 'Gate-3 · K Blok VIP Protokol Kapısı' : 'Gate-1 · Ziya Gökalp Ana Giriş / Gate-2 Yeni Kısım'}</div>
            ${verifiedCodeObj ? `<div><strong>Doğrulanan Kod:</strong> <span style="color:#059669; font-weight:800;">${verifiedCodeObj.code} (${verifiedCodeObj.tier})</span></div>` : ''}
          `;
        }
        if (codeTxt) codeTxt.textContent = passRef;
        if (qrBox && typeof window.qrcode === 'function') {
          const qr = window.qrcode(0, 'M');
          qr.addData(`SUMMITTED2027://PASS/${passRef}|${chosen.id}|${email}`);
          qr.make();
          qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
        }
        qrSheet.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  const btnPrint = document.getElementById('btn-print-pass');
  if (btnPrint) btnPrint.addEventListener('click', () => window.print());

  const btnNewReg = document.getElementById('btn-new-reg');
  if (btnNewReg) {
    btnNewReg.addEventListener('click', () => {
      const form = document.getElementById('accreditation-form');
      if (form) form.reset();
      if (qrSheet) qrSheet.hidden = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Auto-prefill code if passed via URL (?kod=SMTED-KZ-...)
  const prefillCode = params.get('kod') || params.get('code');
  if (prefillCode && codeInput) {
    codeInput.value = prefillCode;
    runCodeVerification();
  }

  applyMode(mode);
})();
