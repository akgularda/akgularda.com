/* ==========================================================================
   SummitTED 2026 — Hardened 3-Stage Young Leaders Gate & Signed Credential
   Stage 1: Video Watch Lock + 12 Case Scenarios (Shuffled Options + Cooldown)
   Stage 2: Timed 8-Min / 10-Question Final Exam (80% Pass Bar + Cooldown)
   Stage 3: 100-Pt Structured Portfolio & Anti-Spam Audit -> Signed Certificate
   ========================================================================== */

(function () {
  'use strict';

  const Core = window.SummitTEDCore;
  if (!Core) return;

  const videoTimers = {};
  const shuffleCache = {};
  let examTimerInterval = null;
  let examDeadline = 0;
  let examActive = false;
  let lastModulesSig = '';

  function seededShuffle(items, key) {
    if (shuffleCache[key]) return shuffleCache[key];
    const arr = items.map((text, origIndex) => ({ text, origIndex }));
    let seed = 0;
    for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    shuffleCache[key] = arr;
    return arr;
  }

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

  function collectDossier() {
    return {
      fullName: document.getElementById('wa-fullname')?.value || '',
      email: document.getElementById('wa-email')?.value || '',
      department: document.getElementById('wa-dept')?.value || '',
      gpaBand: document.getElementById('wa-gpa')?.value || '300_349',
      evidenceType: document.getElementById('wa-evidence-type')?.value || 'research',
      portfolioRole: document.getElementById('wa-role')?.value || '',
      portfolioProject: document.getElementById('wa-project')?.value || '',
      portfolioCvUrl: document.getElementById('wa-cv')?.value || '',
      careerStatus: document.getElementById('wa-status')?.value || 'active_internship',
      motivationAnswer: document.getElementById('wa-motivation')?.value || ''
    };
  }

  function updateRubricDisplay() {
    const res = Core.evaluatePortfolioDossier(collectDossier());
    const projLen = (document.getElementById('wa-project')?.value || '').trim().length;
    const motivLen = (document.getElementById('wa-motivation')?.value || '').trim().length;
    const pCnt = document.getElementById('wa-proj-counter');
    const mCnt = document.getElementById('wa-motiv-counter');
    if (pCnt) {
      pCnt.textContent = `${projLen} / 120+ karakter`;
      pCnt.style.color = projLen >= 120 ? '#059669' : '#5C6886';
    }
    if (mCnt) {
      mCnt.textContent = `${motivLen} / 90+ karakter`;
      mCnt.style.color = motivLen >= 90 ? '#059669' : '#5C6886';
    }

    document.getElementById('rb-mod').textContent = `${res.breakdown.modules} / 25 Puan`;
    document.getElementById('rb-exam').textContent = `${res.breakdown.exam} / 35 Puan`;
    document.getElementById('rb-acad').textContent = `${res.breakdown.academicEvidence} / 20 Puan`;
    document.getElementById('rb-proj').textContent = `${res.breakdown.projectAndLink} / 20 Puan`;

    const kRub = document.getElementById('kpi-rubric');
    const gb3 = document.getElementById('gate-box-3');
    if (kRub) kRub.textContent = `${res.score} / 100 Puan`;
    if (gb3) gb3.classList.toggle('is-cleared', res.score >= 78);
    return res;
  }

  function refreshPipelineAndCert(snap) {
    const ac = snap.academy || {};
    const badge = snap.badge || {};
    const modsDone = (ac.completedModules || []).length;
    const allModsDone = modsDone === Core.ACADEMY_MODULES.length;
    const examPassed = Boolean(ac.examScore?.passed);
    const hasSignedCert = Boolean(ac.certificateId && ac.certSignature);

    document.getElementById('kpi-modules').textContent = `${modsDone} / ${Core.ACADEMY_MODULES.length} Modül`;
    document.getElementById('gate-box-1').classList.toggle('is-cleared', allModsDone);

    const kExam = document.getElementById('kpi-exam');
    const gb2 = document.getElementById('gate-box-2');
    const startBtn = document.getElementById('btn-start-exam');
    const examLockNote = document.getElementById('exam-lock-note');

    const now = Date.now();
    const examCooldown = Math.max(0, Math.ceil(((ac.examCooldownUntil || 0) - now) / 1000));
    if (examPassed) {
      kExam.textContent = `GEÇİLDİ · %${ac.examScore.pct}`;
      gb2.classList.add('is-cleared');
      if (startBtn) startBtn.disabled = true;
      if (examLockNote) {
        examLockNote.style.color = '#34D399';
        examLockNote.textContent = `Final vaka sınavı %${ac.examScore.pct} (${ac.examScore.correct}/${ac.examScore.total}) ile onaylandı.`;
      }
    } else if (!allModsDone) {
      kExam.textContent = 'KİLİTLİ · 4 Modül Gerekli';
      gb2.classList.remove('is-cleared');
      if (startBtn) startBtn.disabled = true;
      if (examLockNote) {
        examLockNote.style.color = '#FF8A88';
        examLockNote.textContent = `Önce Aşama 1 modüllerini tamamlayın (${modsDone}/4).`;
      }
    } else if (examCooldown > 0) {
      kExam.textContent = `KİLİTLİ · ${examCooldown}s Bekle`;
      if (startBtn) startBtn.disabled = true;
      if (examLockNote) {
        examLockNote.style.color = '#FBBF24';
        examLockNote.textContent = `Tekrar deneme kilidi aktif (${examCooldown} sn kaldı).`;
      }
    } else {
      kExam.textContent = 'SINAVA HAZIR · %80 Baraj';
      if (startBtn) startBtn.disabled = examActive;
      if (examLockNote) {
        examLockNote.style.color = '#93B4FF';
        examLockNote.textContent = '4 modül tamamlandı. 8 dakikalık final sınavını başlatabilirsiniz.';
      }
    }

    const kTier = document.getElementById('kpi-tier');
    const kSub = document.getElementById('kpi-cert-sub');
    const gb4 = document.getElementById('gate-box-4');
    if (hasSignedCert) {
      kTier.textContent = 'KIRMIZI ZON';
      kTier.style.color = '#10B981';
      kSub.textContent = ac.certificateId;
      gb4.classList.add('is-cleared');
    } else {
      kTier.textContent = 'MAVİ ZON';
      kTier.style.color = '#FFFFFF';
      kSub.textContent = '3 aşama tamamlanınca sertifika açılır';
      gb4.classList.remove('is-cleared');
    }

    const wm = document.getElementById('cert-watermark-txt');
    const pill = document.getElementById('cert-badge-pill');
    const topKick = document.getElementById('cert-top-kicker');
    const dlBtn = document.getElementById('btn-download-cert-svg');
    const prBtn = document.getElementById('btn-print-cert');

    if (hasSignedCert) {
      wm.textContent = 'KIRMIZI ZON · AKREDİTE';
      pill.textContent = 'İMZALI KIRMIZI ZON ONAYI';
      pill.classList.add('is-valid');
      topKick.textContent = 'GENÇ LİDERLER PROGRAMI RESMİ AKREDİTASYON SERTİFİKASI';
      document.getElementById('cert-view-name').textContent = badge.name;
      document.getElementById('cert-view-org').textContent = badge.org;
      document.getElementById('cert-view-body').innerHTML =
        'Bu belge sahibinin 4 eğitim modülünü (12/12 vaka), süreli final sınavını ve 100 puanlık somut birikim değerlendirmesini geçerek <strong>Kırmızı Zon</strong> giriş ve 1:1 görüşme yetkisi kazandığını kriptografik özet imzasıyla doğrular.';
      document.getElementById('cert-view-project').textContent = ac.portfolioProject;
      document.getElementById('cert-view-score').textContent = `%${ac.examScore?.pct || 80} Sınav · ${ac.rubricScore || 80}/100 Puan`;
      document.getElementById('cert-view-id').textContent = ac.certificateId;
      document.getElementById('cert-qr-caption').textContent = ac.certificateId;
      if (dlBtn) dlBtn.disabled = false;
      if (prBtn) prBtn.disabled = false;
      renderQR(document.getElementById('cert-sample-qr'), `${window.location.origin}${window.location.pathname}?verify=${encodeURIComponent(ac.certificateId)}`);
    } else {
      wm.textContent = 'ÖRNEK ŞABLON · GEÇERSİZ';
      pill.textContent = 'ÖRNEK ŞABLON (GEÇERSİZ)';
      pill.classList.remove('is-valid');
      topKick.textContent = 'SERTİFİKA FORMAT ÖRNEĞİ — GİRİŞ YETKİSİ VERMEZ';
      document.getElementById('cert-view-id').textContent = 'SMTED-KZ-202601 (ÖRNEK)';
      document.getElementById('cert-qr-caption').textContent = 'SMTED-KZ-202601';
      if (dlBtn) dlBtn.disabled = true;
      if (prBtn) prBtn.disabled = true;
      renderQR(document.getElementById('cert-sample-qr'), `${window.location.origin}${window.location.pathname}?verify=SMTED-KZ-202601`);
    }
    updateRubricDisplay();
  }

  function renderModules(snap, forceRebuild) {
    const host = document.getElementById('academy-modules-grid');
    if (!host) return;
    const ac = snap.academy || { completedModules: [], watchedVideos: {}, moduleCooldowns: {} };
    const doneSet = new Set(ac.completedModules || []);
    const watchedMap = ac.watchedVideos || {};
    const now = Date.now();
    const sig = JSON.stringify({
      d: ac.completedModules || [],
      w: Object.keys(watchedMap).filter((k) => watchedMap[k]).sort(),
      c: Object.keys(ac.moduleCooldowns || {}).filter((k) => (ac.moduleCooldowns[k] || 0) > now).sort()
    });
    if (!forceRebuild && sig === lastModulesSig) return;
    const preservedChoices = {};
    host.querySelectorAll('input[type="radio"]:checked').forEach((inp) => {
      preservedChoices[inp.name] = inp.value;
    });
    lastModulesSig = sig;

    host.innerHTML = Core.ACADEMY_MODULES.map((m, idx) => {
      const done = doneSet.has(m.id);
      const watched = done || Boolean(watchedMap[m.id]);
      const lockSec = Math.max(0, Math.ceil((((ac.moduleCooldowns || {})[m.id] || 0) - now) / 1000));
      const cases = m.cases || [];

      return `
        <article class="mod-card-web ${done ? 'is-done' : ''}" data-mod-card="${m.id}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-family:var(--font-condensed); font-size:12px; font-weight:700; letter-spacing:1.1px; color:${done ? '#34D399' : '#FF6E6C'};">
              ${m.code} &middot; ${m.duration.toUpperCase()}
            </span>
            <span style="padding:4px 9px; font-size:10.5px; font-weight:800; background:${done ? '#065F46' : 'rgba(255,255,255,0.08)'}; color:#FFFFFF;">
              ${done ? '3/3 VAKA GEÇİLDİ' : (watched ? 'TEST AÇIK' : 'VİDEO KİLİTLİ')}
            </span>
          </div>

          <h3 style="margin:0; font-family:var(--font-display); font-size:20px; color:#FFFFFF;">${idx + 1}. ${m.title}</h3>
          <p style="margin:0; font-size:13.5px; color:#B4C3E3; line-height:1.55;">${m.summary}</p>

          <div class="video-slot-frame">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong style="font-size:12px; color:#FFFFFF;">ZORUNLU DERS VİDEOSU (0${idx + 1})</strong>
              <span style="font-size:11px; color:#9FB0D4;" id="vstatus-${m.id}">${watched ? '%100 İzlendi · Test Açık' : 'İzlenmeden Test Açılmaz'}</span>
            </div>
            <p style="margin:0; font-size:12px; color:#9FB0D4;">${m.videoNote}</p>
            <div class="video-progress-bar">
              <div class="video-progress-fill" id="vbar-${m.id}" style="width:${watched ? '100%' : '0%'};"></div>
            </div>
            <button type="button" class="btn-kinetic-ghost" data-watch-video="${m.id}" ${watched ? 'disabled' : ''} style="padding:8px 12px; font-size:11px; align-self:flex-start;">
              ${watched ? 'Video Tamamlandı ✓' : 'Video Dersini Başlat (Zorunlu İzleme) →'}
            </button>
          </div>

          <div class="case-quiz-box ${watched ? '' : 'is-locked'}" id="qbox-${m.id}">
            ${cases.map((c, ci) => {
              const shuffled = seededShuffle(c.options, `${c.id}-${lockSec > 0 ? 'retry' : 'base'}`);
              return `
                <div style="display:flex; flex-direction:column; gap:6px;">
                  <div style="font-size:12.5px; font-weight:700; color:#FFFFFF;">Vaka ${ci + 1}/3: ${c.prompt}</div>
                  ${shuffled.map((opt) => `
                    <label class="quiz-option-row">
                      <input type="radio" name="case-${c.id}" value="${opt.text.replace(/"/g, '&quot;')}" ${!watched || done ? 'disabled' : ''} ${(done && opt.origIndex === c.correctIndex) || preservedChoices[`case-${c.id}`] === opt.text ? 'checked' : ''}>
                      <span>${opt.text}</span>
                    </label>
                  `).join('')}
                </div>
              `;
            }).join('')}

            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:4px; flex-wrap:wrap;">
              <span id="qmsg-${m.id}" style="font-size:12px; font-weight:700; color:${done ? '#34D399' : (lockSec > 0 ? '#FBBF24' : '#9FB0D4')};">
                ${done ? 'Modül 3/3 onaylandı.' : (lockSec > 0 ? `Tekrar deneme kilidi: ${lockSec} sn` : (watched ? '3 vaka sorusunu da doğru yanıtlayın.' : 'Önce yukarıdaki dersi %100 izleyin.'))}
              </span>
              <button type="button" class="btn-kinetic-red" data-check-mod="${m.id}" ${!watched || done || lockSec > 0 ? 'disabled' : ''} style="padding:9px 14px; font-size:11.5px;">
                ${done ? 'ONAYLANDI ✓' : '3 VAKAYI ONAYLA'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    host.querySelectorAll('[data-watch-video]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modId = btn.dataset.watchVideo;
        btn.disabled = true;
        const bar = document.getElementById(`vbar-${modId}`);
        const st = document.getElementById(`vstatus-${modId}`);
        if (videoTimers[modId]) clearInterval(videoTimers[modId]);
        let p = 10;
        if (bar) bar.style.width = `${p}%`;
        if (st) st.textContent = `Oynatılıyor · %${p}`;
        videoTimers[modId] = setInterval(() => {
          p += 15;
          if (p >= 100) {
            p = 100;
            clearInterval(videoTimers[modId]);
            if (bar) bar.style.width = '100%';
            if (st) st.textContent = '%100 İzlendi · Test Açık';
            Core.markVideoWatched(modId);
          } else {
            if (bar) bar.style.width = `${p}%`;
            if (st) st.textContent = `Oynatılıyor · %${p}`;
          }
        }, 420);
      });
    });

    host.querySelectorAll('[data-check-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modId = btn.dataset.checkMod;
        const mod = Core.ACADEMY_MODULES.find((m) => m.id === modId);
        const picks = {};
        (mod.cases || []).forEach((c) => {
          const inp = host.querySelector(`input[name="case-${c.id}"]:checked`);
          if (inp) picks[c.id] = inp.value;
        });
        const res = Core.evaluateModuleCases(modId, picks);
        const msgEl = document.getElementById(`qmsg-${modId}`);
        if (msgEl) {
          msgEl.style.color = res.ok ? '#34D399' : '#FF6E6C';
          msgEl.textContent = res.message;
        }
        if (res.lockedSec) {
          lastModulesSig = '';
          renderModules(Core.getSnapshot(), true);
        }
      });
    });
  }

  // Stage 2: Final Exam Controller
  function startFinalExam() {
    const examForm = document.getElementById('final-exam-form');
    const examHost = document.getElementById('final-exam-questions');
    const startBtn = document.getElementById('btn-start-exam');
    const timerBadge = document.getElementById('exam-timer-badge');
    const banner = document.getElementById('exam-result-banner');
    if (!examForm || !examHost) return;

    examActive = true;
    if (startBtn) startBtn.disabled = true;
    if (banner) banner.textContent = 'Sınav süresi başladı (8 dakika). Tüm soruları yanıtlayın.';
    examForm.hidden = false;

    const attemptNum = (Core.getSnapshot().academy?.examAttempts || 0) + 1;
    const questions = seededShuffle(Core.RED_ZONE_EXAM_BANK, `exam-q-${attemptNum}`).map((item) => item.text);
    examHost.innerHTML = questions.map((q, qi) => {
      const opts = seededShuffle(q.options, `${q.id}-a${attemptNum}`);
      return `
        <div class="exam-q-card">
          <span style="font-family:var(--font-condensed); font-size:11px; font-weight:700; color:#FF6E6C; letter-spacing:1px;">SORU ${qi + 1}/10 &middot; ${q.domain}</span>
          <div style="font-size:13px; font-weight:700; color:#FFFFFF; line-height:1.45;">${q.prompt}</div>
          ${opts.map((o) => `
            <label class="quiz-option-row">
              <input type="radio" name="exam-${q.id}" value="${o.text.replace(/"/g, '&quot;')}">
              <span>${o.text}</span>
            </label>
          `).join('')}
        </div>
      `;
    }).join('');

    examDeadline = Date.now() + 8 * 60 * 1000;
    if (examTimerInterval) clearInterval(examTimerInterval);
    examTimerInterval = setInterval(() => {
      const rem = Math.max(0, Math.ceil((examDeadline - Date.now()) / 1000));
      const mm = String(Math.floor(rem / 60)).padStart(2, '0');
      const ss = String(rem % 60).padStart(2, '0');
      if (timerBadge) timerBadge.textContent = `${mm}:${ss}`;
      if (rem <= 0) {
        clearInterval(examTimerInterval);
        submitExamAttempt(true);
      }
    }, 1000);
  }

  function submitExamAttempt(timedOut) {
    const picks = {};
    Core.RED_ZONE_EXAM_BANK.forEach((q) => {
      const inp = document.querySelector(`input[name="exam-${q.id}"]:checked`);
      if (inp) picks[q.id] = inp.value;
    });
    const res = Core.submitFinalRedZoneExam(picks, timedOut);
    const banner = document.getElementById('exam-result-banner');
    if (banner) {
      banner.style.color = res.ok ? '#34D399' : '#FF6E6C';
      banner.textContent = res.message;
    }
    if (res.ok || res.lockedSec) {
      examActive = false;
      if (examTimerInterval) clearInterval(examTimerInterval);
      document.getElementById('final-exam-form').hidden = true;
    }
    refreshPipelineAndCert(Core.getSnapshot());
  }

  document.getElementById('btn-start-exam')?.addEventListener('click', startFinalExam);
  document.getElementById('final-exam-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    submitExamAttempt(false);
  });

  // Stage 3: Portfolio Listeners & Hardened Issue
  ['wa-fullname', 'wa-email', 'wa-dept', 'wa-gpa', 'wa-evidence-type', 'wa-role', 'wa-project', 'wa-cv', 'wa-motivation'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', updateRubricDisplay);
    document.getElementById(id)?.addEventListener('change', updateRubricDisplay);
  });

  document.getElementById('btn-evaluate-rubric')?.addEventListener('click', () => {
    const check = updateRubricDisplay();
    const fb = document.getElementById('wa-feedback');
    if (!fb) return;
    fb.hidden = false;
    if (check.ok) {
      fb.style.background = '#ECFDF5';
      fb.style.borderLeftColor = '#10B981';
      fb.style.color = '#065F46';
      fb.textContent = `Ön eleme puanınız ${check.score}/100 (Baraj >= 78 geçildi). Sertifikanızı üretebilirsiniz.`;
    } else {
      fb.style.background = '#FEF2F2';
      fb.style.borderLeftColor = '#E31E24';
      fb.style.color = '#991B1B';
      fb.textContent = `Puan: ${check.score}/100. Eksikler: ${check.errors[0] || 'Aşama 1 veya Aşama 2 henüz tamamlanmadı.'}`;
    }
  });

  document.getElementById('web-academy-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const res = Core.issueHardenedCertificate(collectDossier());
    const fb = document.getElementById('wa-feedback');
    if (fb) {
      fb.hidden = false;
      if (res.ok) {
        fb.style.background = '#ECFDF5';
        fb.style.borderLeftColor = '#10B981';
        fb.style.color = '#065F46';
        fb.textContent = `Tebrikler! İmzalı Kırmızı Zon sertifikanız (${res.certificateId} · ${res.score}/100 puan) üretildi ve yaka kartınız yükseltildi.`;
      } else {
        fb.style.background = '#FEF2F2';
        fb.style.borderLeftColor = '#E31E24';
        fb.style.color = '#991B1B';
        fb.textContent = res.message;
      }
    }
    refreshPipelineAndCert(Core.getSnapshot());
  });

  // Strict Verification Lookup
  function runVerify(code) {
    const box = document.getElementById('verify-result');
    const res = Core.verifyCertificateCode(code);
    if (!box || !res) return;
    if (!res.valid) {
      box.style.background = res.isSampleTemplate ? '#FFFBEB' : '#FEF2F2';
      box.style.borderColor = res.isSampleTemplate ? '#FDE68A' : '#FECACA';
      box.innerHTML = `<strong style="color:${res.isSampleTemplate ? '#B45309' : '#B91C1C'}; display:block; margin-bottom:4px;">${res.isSampleTemplate ? res.tier : 'GEÇERSİZ SERTİFİKA (' + res.certificateId + ')'}</strong><span>${res.message}</span>`;
      return;
    }
    box.style.background = '#ECFDF5';
    box.style.borderColor = '#A7F3D0';
    box.innerHTML = `
      <strong style="color:#065F46; display:block; margin-bottom:4px;">GEÇERLİ AKREDİTASYON · ${res.tier}</strong>
      <div><strong>Aday:</strong> ${res.name}</div>
      <div><strong>Kurum:</strong> ${res.org}</div>
      <div><strong>Sınav / Puan:</strong> %${res.examPct || 80} Sınav · ${res.rubricScore || 80}/100</div>
      <div><strong>İmzalı Belge Kodu:</strong> ${res.certificateId}</div>
    `;
  }

  document.getElementById('verify-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    runVerify(document.getElementById('verify-input').value);
  });
  document.querySelectorAll('.pill-quick-verify').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('verify-input').value = btn.dataset.vcode;
      runVerify(btn.dataset.vcode);
    });
  });

  document.getElementById('btn-download-cert-svg')?.addEventListener('click', () => {
    const snap = Core.getSnapshot();
    const ac = snap.academy || {};
    const badge = snap.badge || {};
    if (!ac.certificateId || !ac.certSignature) return;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760">
  <rect width="1200" height="760" fill="#FFFFFF"/>
  <rect width="720" height="18" fill="#E31E24"/>
  <rect x="720" width="480" height="18" fill="#191F4F"/>
  <rect x="28" y="28" width="1144" height="704" fill="none" stroke="#191F4F" stroke-width="4"/>
  <text x="72" y="102" font-family="Arial, sans-serif" font-size="22" font-weight="800" fill="#191F4F">TED ÜNİVERSİTESİ · SUMMITTED 2026</text>
  <rect x="820" y="72" width="308" height="44" fill="#E31E24"/>
  <text x="974" y="100" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="800" fill="#FFFFFF">İMZALI KIRMIZI ZON ONAYI</text>
  <line x1="72" y1="138" x2="1128" y2="138" stroke="#D9DFEE" stroke-width="2"/>
  <text x="72" y="202" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#E31E24">GENÇ LİDERLER PROGRAMI RESMİ SERTİFİKASI</text>
  <text x="72" y="274" font-family="Arial, sans-serif" font-size="52" font-weight="800" fill="#0D152E">${esc(badge.name)}</text>
  <text x="72" y="324" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#191F4F">${esc(badge.org)}</text>
  <text x="72" y="388" font-family="Arial, sans-serif" font-size="20" fill="#334063">4 modül (12/12 vaka), süreli final sınavı (%${ac.examScore?.pct || 80}) ve portfolyo değerlendirmesini</text>
  <text x="72" y="420" font-family="Arial, sans-serif" font-size="20" fill="#334063">(${ac.rubricScore || 80}/100 puan) geçerek Kırmızı Zon akreditasyonu kazanmıştır.</text>
  <line x1="72" y1="476" x2="1128" y2="476" stroke="#D9DFEE" stroke-width="2"/>
  <text x="72" y="520" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#5C6886">İMZALI SERTİFİKA DOĞRULAMA NO</text>
  <text x="72" y="556" font-family="Arial, sans-serif" font-size="26" font-weight="800" fill="#E31E24">${esc(ac.certificateId)}</text>
  <text x="860" y="556" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#191F4F">TED ÜNİVERSİTESİ · ANKARA</text>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ac.certificateId}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btn-print-cert')?.addEventListener('click', () => window.print());

  const qVerify = new URLSearchParams(window.location.search).get('verify');
  if (qVerify) {
    document.getElementById('verify-input').value = qVerify;
    runVerify(qVerify);
  }

  // Periodically refresh cooldown countdowns only if any lock timer is active
  setInterval(() => {
    const snap = Core.getSnapshot();
    const ac = snap.academy || {};
    const now = Date.now();
    const hasModLock = Object.values(ac.moduleCooldowns || {}).some((ts) => ts > now);
    const hasExamLock = (ac.examCooldownUntil || 0) > now;
    if (hasModLock || hasExamLock) {
      lastModulesSig = '';
      renderModules(snap, true);
      refreshPipelineAndCert(snap);
    }
  }, 1500);

  const initSnap = Core.getSnapshot();
  renderModules(initSnap, true);
  refreshPipelineAndCert(initSnap);
  Core.subscribe((snap) => {
    renderModules(snap, false);
    refreshPipelineAndCert(snap);
  });
})();
