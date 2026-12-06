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

  // Mandatory Learner Auth Gate (Sign-Up & Log-In before entering training/certificate studio)
  const LEARNER_USERS_KEY = 'summitted_2027_learners_v1';
  const LEARNER_SESSION_KEY = 'summitted_2027_learner_session_v1';

  function loadLearners() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LEARNER_USERS_KEY) || '[]');
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (_) {}
    return [
      { name: 'Elif Yılmaz', email: 'elif.yilmaz@tedu.edu.tr', dept: 'TED Üniversitesi · Endüstri & Yazılım Müh.', pass: 'summit2027' },
      { name: 'Davut Can Aslan', email: 'dcan.aslan@tedu.edu.tr', dept: 'TED Üniversitesi · Kariyer Merkezi', pass: 'careerted' }
    ];
  }

  function saveLearners(list) {
    try { localStorage.setItem(LEARNER_USERS_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function getLearnerSession() {
    try {
      return JSON.parse(localStorage.getItem(LEARNER_SESSION_KEY) || 'null');
    } catch (_) { return null; }
  }

  function setLearnerSession(user) {
    try {
      if (user) localStorage.setItem(LEARNER_SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(LEARNER_SESSION_KEY);
    } catch (_) {}
  }

  function syncAuthGate() {
    const sess = getLearnerSession();
    const gate = document.getElementById('edu-auth-gate');
    const portal = document.getElementById('edu-portal-content');
    const pill = document.getElementById('edu-user-pill');
    const logoutBtn = document.getElementById('btn-edu-logout');
    const topNav = document.getElementById('edu-topbar-nav');
    const topReg = document.getElementById('edu-topbar-reg');

    if (gate) gate.hidden = Boolean(sess);
    if (portal) portal.hidden = !sess;
    if (pill) {
      pill.hidden = !sess;
      if (sess) pill.textContent = sess.name;
    }
    if (logoutBtn) logoutBtn.hidden = !sess;
    if (topNav) topNav.style.opacity = sess ? '1' : '0.45';
    if (topReg) topReg.hidden = Boolean(sess);

    if (sess) {
      const fn = document.getElementById('wa-fullname');
      const em = document.getElementById('wa-email');
      const dp = document.getElementById('wa-dept');
      const sc = document.getElementById('share-card-name');
      if (fn && !fn.value) fn.value = sess.name || '';
      if (em && !em.value) em.value = sess.email || '';
      if (dp && !dp.value) dp.value = sess.dept || '';
      if (sc && !sc.value) sc.value = sess.name || '';
    }
  }

  document.querySelectorAll('[data-auth-mode]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.authMode;
      document.querySelectorAll('[data-auth-mode]').forEach((b) => b.classList.toggle('is-active', b === tab));
      const lf = document.getElementById('edu-login-form');
      const sf = document.getElementById('edu-signup-form');
      const err = document.getElementById('edu-auth-err');
      if (lf) lf.hidden = mode !== 'login';
      if (sf) sf.hidden = mode !== 'signup';
      if (err) err.hidden = true;
    });
  });

  document.getElementById('edu-login-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const email = (document.getElementById('edu-login-email')?.value || '').trim().toLowerCase();
    const pass = (document.getElementById('edu-login-pass')?.value || '').trim();
    const err = document.getElementById('edu-auth-err');
    const users = loadLearners();
    const match = users.find((u) => u.email.toLowerCase() === email && u.pass === pass);
    if (!match) {
      if (err) {
        err.hidden = false;
        err.textContent = 'E-posta veya şifre hatalı. Hesabınız yoksa "Yeni Kayıt" sekmesinden 10 saniyede oluşturabilirsiniz.';
      }
      return;
    }
    if (err) err.hidden = true;
    setLearnerSession({ name: match.name, email: match.email, dept: match.dept });
    syncAuthGate();
    window.scrollTo(0, 0);
  });

  document.getElementById('edu-signup-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = (document.getElementById('edu-su-name')?.value || '').trim();
    const email = (document.getElementById('edu-su-email')?.value || '').trim().toLowerCase();
    const dept = (document.getElementById('edu-su-dept')?.value || '').trim();
    const pass = (document.getElementById('edu-su-pass')?.value || '').trim();
    const err = document.getElementById('edu-auth-err');
    if (!name || !email.includes('@') || pass.length < 6) {
      if (err) {
        err.hidden = false;
        err.textContent = 'Lütfen ad soyad, geçerli bir e-posta ve en az 6 karakterlik şifre girin.';
      }
      return;
    }
    const users = loadLearners().filter((u) => u.email.toLowerCase() !== email);
    users.push({ name, email, dept, pass });
    saveLearners(users);
    if (err) err.hidden = true;
    setLearnerSession({ name, email, dept });
    syncAuthGate();
    window.scrollTo(0, 0);
  });

  document.getElementById('btn-edu-logout')?.addEventListener('click', () => {
    setLearnerSession(null);
    syncAuthGate();
    window.scrollTo(0, 0);
  });

  syncAuthGate();

  const videoTimers = {};
  const shuffleCache = {};
  let examTimerInterval = null;
  let examDeadline = 0;
  let examActive = false;
  let lastModulesSig = '';
  let eduLang = 'tr';

  // Publication-grade Text + Interactive SVG Charts per Module (TR & EN)
  const MODULE_CHARTS = {
    'mod-01': {
      trTitle: 'Grafik 1 · Projeleri Somut Sonuçlarla Anlatma',
      enTitle: 'Chart 1 · Presenting Projects with Measurable Results',
      trReading: 'Mülakat değerlendirmelerinde "çok çalıştım" gibi genel ifadeler zayıf kalırken; ölçülebilir sonuç (ör. hata oranını %18 azaltma, süreci 4 saatten 45 dakikaya indirme) ve paylaşılabilir proje bağlantısı aday skorunu 92/100 bandına taşır.',
      enReading: 'In interviews, vague claims score around 18/100, whereas quantified impact (e.g., -18% error reduction, 4h to 45m workflow improvement) backed by a project link reaches 92/100.',
      svg: `
        <svg viewBox="0 0 420 132" style="width:100%; height:auto; display:block; background:#050B1F; border:1px solid rgba(255,255,255,0.12);">
          <text x="14" y="20" fill="#9FB0D4" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700">PROJE ANLATIMI ETKİ PUANI (0-100)</text>
          <rect x="14" y="34" width="68" height="18" fill="#475569"/><text x="88" y="47" fill="#CBD5E1" font-size="10">Genel Özet (18p)</text>
          <rect x="14" y="60" width="168" height="18" fill="#292E6F"/><text x="188" y="73" fill="#DCE6FF" font-size="10">Ders Notu + CV (46p)</text>
          <rect x="14" y="86" width="265" height="18" fill="#0284C7"/><text x="285" y="99" fill="#E0F2FE" font-size="10">Proje + Link (74p)</text>
          <rect x="14" y="108" width="286" height="16" fill="#E41513"/><text x="306" y="120" fill="#FFFFFF" font-size="10" font-weight="700">Sonuç + Kanıt (92p)</text>
        </svg>`,
      trExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45;">
          <strong style="color:#FF807E; display:block; margin-bottom:6px; font-family:var(--font-condensed); letter-spacing:0.8px;">ZAYIF İFADE vs. GÜÇLÜ METRİKLİ İFADE</strong>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; color:#CBD6EE;">
            <div><span style="color:#94A3B8;">Zayıf:</span> "Stajda veri analizi yaptım."</div>
            <div><span style="color:#34D399;">Güçlü:</span> "SQL sorgularını optimize edip rapor süresini 3 saatten 18 dakikaya indirdim."</div>
            <div><span style="color:#94A3B8;">Zayıf:</span> "Toplulukta sponsorluk buldum."</div>
            <div><span style="color:#34D399;">Güçlü:</span> "6 kurumsal partnerle görüşüp 450 kişilik zirve bütçesini %100 karşıladım."</div>
          </div>
        </div>`,
      enExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45;">
          <strong style="color:#FF807E; display:block; margin-bottom:6px; font-family:var(--font-condensed); letter-spacing:0.8px;">WEAK CLAIM vs. QUANTIFIED PROOF</strong>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; color:#CBD6EE;">
            <div><span style="color:#94A3B8;">Weak:</span> "Worked on data analysis."</div>
            <div><span style="color:#34D399;">Strong:</span> "Optimized SQL pipeline, cutting weekly reporting from 3h to 18m."</div>
            <div><span style="color:#94A3B8;">Weak:</span> "Helped with club sponsorships."</div>
            <div><span style="color:#34D399;">Strong:</span> "Secured 6 corporate sponsors funding a 450-attendee student summit."</div>
          </div>
        </div>`
    },
    'mod-02': {
      trTitle: 'Grafik 2 · 5 Dakikalık Bire Bir Görüşme Akışı',
      enTitle: 'Chart 2 · 5-Minute 1:1 Interview Structure',
      trReading: '5 dakikalık bire bir görüşme 3 net bölümden oluşur: ilk 1 dakikada kendinizi ve hedefinizi net anlatma, ortadaki 3 dakikada kurumun alanına uygun somut bir projenizi paylaşma ve son 1 dakikada sonraki adımı netleştirme.',
      enReading: 'A 5-minute 1:1 interview follows 3 clear steps: 0–60s concise positioning, 60–240s relevant project impact, and 240–300s concrete next step.',
      svg: `
        <svg viewBox="0 0 420 116" style="width:100%; height:auto; display:block; background:#050B1F; border:1px solid rgba(255,255,255,0.12);">
          <text x="14" y="20" fill="#9FB0D4" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700">5 DAKİKALIK BİRE BİR GÖRÜŞME PLANI</text>
          <rect x="14" y="34" width="84" height="36" fill="#E41513"/><text x="22" y="50" fill="#FFF" font-size="10" font-weight="700">0–60 sn</text><text x="22" y="63" fill="#FFE4E4" font-size="9">Net Tanıtım</text>
          <rect x="104" y="34" width="212" height="36" fill="#292E6F"/><text x="114" y="50" fill="#FFF" font-size="10" font-weight="700">60–240 sn · Temel Değer</text><text x="114" y="63" fill="#CBD6EE" font-size="9">Ölçülebilir Proje &amp; Kurum Uyumu</text>
          <rect x="322" y="34" width="84" height="36" fill="#059669"/><text x="330" y="50" fill="#FFF" font-size="10" font-weight="700">240–300 sn</text><text x="330" y="63" fill="#D1FAE5" font-size="9">Sonraki Adım</text>
          <text x="14" y="96" fill="#93B4FF" font-size="10">İpucu: Masadaki QR okutulduğunda görüşme sayacı iki telefonda aynı anda başlar.</text>
        </svg>`,
      trExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.48; color:#CBD6EE;">
          <strong style="color:#7DD3FC; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">YUVARLAK MASADA SORULACAK 3 YÜKSEK ETKİ SORUSU</strong>
          <div>1. "Önümüzdeki 12 ayda ekibinizin en çok zorlandığı teknik veya operasyonel darboğaz hangisi?"</div>
          <div>2. "Yeni katılan bir stajyerin veya aday mühendisin ilk 90 günde hangi çıktıyı üretmesi fark yaratır?"</div>
          <div>3. "Bu alandaki projemi incelemeniz için size hangi kanaldan kısa özet iletebilirim?"</div>
        </div>`,
      enExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.48; color:#CBD6EE;">
          <strong style="color:#7DD3FC; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">3 HIGH-IMPACT ROUNDTABLE QUESTIONS</strong>
          <div>1. "What is the biggest technical or business bottleneck your team aims to solve over the next 12 months?"</div>
          <div>2. "What concrete output distinguishes a standout intern or graduate hire in their first 90 days?"</div>
          <div>3. "Where can I send a concise summary of my related project after today's session?"</div>
        </div>`
    },
    'mod-03': {
      trTitle: 'Grafik 3 · Şirket Büyüme Sağlığı ve Müşteri Tutma (ERU × EFS)',
      enTitle: 'Chart 3 · Company Growth Health & Retention (ERU × EFS)',
      trReading: 'Kullanıcı başına aylık gelir 500 TL ve brüt marj %60 iken aylık net katkı 300 TLdir. Aylık müşteri kaybı %10da 2.5x kalan değer/maliyet oranı, kayıp %5e indiğinde 5.0x düzeyine çıkarak sağlıklı büyüme eşiğini (3x ve üzeri) aşar.',
      enReading: 'With 500 monthly ARPU and 60% gross margin (300/mo contribution), 10% churn yields 2.5x LTV/CAC; reducing churn to 5% lifts it to 5.0x, clearing the >=3x healthy growth bar.',
      svg: `
        <svg viewBox="0 0 420 132" style="width:100%; height:auto; display:block; background:#050B1F; border:1px solid rgba(255,255,255,0.12);">
          <text x="14" y="20" fill="#9FB0D4" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700">MÜŞTERİ KAYBINA GÖRE BÜYÜME ÇARPANI (HEDEF &ge; 3.0x)</text>
          <line x1="14" y1="54" x2="404" y2="54" stroke="#10B981" stroke-dasharray="4 3" stroke-width="1.2"/>
          <text x="18" y="48" fill="#34D399" font-size="9.5" font-weight="700">Sağlıklı Eşik &ge; 3.0x</text>
          <rect x="34" y="92" width="54" height="24" fill="#DC2626"/><text x="39" y="87" fill="#FCA5A5" font-size="10">1.5x</text><text x="38" y="127" fill="#9FB0D4" font-size="9">Kayıp %15</text>
          <rect x="134" y="76" width="54" height="40" fill="#F59E0B"/><text x="139" y="71" fill="#FDE68A" font-size="10">2.5x</text><text x="138" y="127" fill="#9FB0D4" font-size="9">Kayıp %10</text>
          <rect x="234" y="42" width="54" height="74" fill="#0284C7"/><text x="239" y="37" fill="#7DD3FC" font-size="10" font-weight="700">5.0x</text><text x="241" y="127" fill="#9FB0D4" font-size="9">Kayıp %5</text>
          <rect x="334" y="28" width="54" height="88" fill="#10B981"/><text x="339" y="24" fill="#6EE7B7" font-size="10" font-weight="700">8.3x</text><text x="341" y="127" fill="#9FB0D4" font-size="9">Kayıp %3</text>
        </svg>`,
      trExtra: `
        <div style="background:rgba(2,132,199,0.12); border:1px solid rgba(56,189,248,0.3); padding:10px 12px; font-size:11.5px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <strong style="color:#7DD3FC; font-family:var(--font-condensed); letter-spacing:0.8px;">CANLI SİMÜLATÖR · AYLIK MÜŞTERİ KAYBI (CHURN)</strong>
            <strong id="sim-churn-label" style="color:#FFFFFF;">%5 · Sağlıklı Büyüme (5.0x)</strong>
          </div>
          <input type="range" id="sim-churn-slider" min="3" max="15" value="5" style="width:100%; accent-color:#E41513;">
          <div id="sim-churn-out" style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-top:6px; color:#E2E9FA;">
            <div>Ömür: <strong>20 ay</strong></div>
            <div>LTV: <strong>6.000 TL</strong></div>
            <div>LTV/CAC: <strong style="color:#34D399;">5.0x</strong></div>
          </div>
        </div>`,
      enExtra: `
        <div style="background:rgba(2,132,199,0.12); border:1px solid rgba(56,189,248,0.3); padding:10px 12px; font-size:11.5px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <strong style="color:#7DD3FC; font-family:var(--font-condensed); letter-spacing:0.8px;">LIVE SIMULATOR · MONTHLY CHURN RATE</strong>
            <strong id="sim-churn-label" style="color:#FFFFFF;">5% · Healthy Growth (5.0x)</strong>
          </div>
          <input type="range" id="sim-churn-slider" min="3" max="15" value="5" style="width:100%; accent-color:#E41513;">
          <div id="sim-churn-out" style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-top:6px; color:#E2E9FA;">
            <div>Lifespan: <strong>20 mo</strong></div>
            <div>LTV: <strong>6,000 TL</strong></div>
            <div>LTV/CAC: <strong style="color:#34D399;">5.0x</strong></div>
          </div>
        </div>`
    },
    'mod-04': {
      trTitle: 'Grafik 4 · Mühendislik Kalite Adımları ve Veri Gizliliği',
      enTitle: 'Chart 4 · Engineering Quality Steps & Data Privacy',
      trReading: 'Savunma ve finans projelerinde her gereksinim tasarım, geliştirme ve kabul testleriyle adım adım doğrulanır; kişisel veya kurumsal veriler anonimleştirilmeden asla dış araçlara ya da açık depolara yüklenmez.',
      enReading: 'In defense and FinTech teams, every requirement is verified step-by-step through design, testing, and acceptance; personal or corporate data is never shared outside authorized environments.',
      svg: `
        <svg viewBox="0 0 420 116" style="width:100%; height:auto; display:block; background:#050B1F; border:1px solid rgba(255,255,255,0.12);">
          <text x="14" y="20" fill="#9FB0D4" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700">KALİTE DOĞRULAMA VE VERİ GİZLİLİĞİ AKIŞI</text>
          <polyline points="38,38 118,86 210,96 302,86 382,38" fill="none" stroke="#E41513" stroke-width="2.5"/>
          <circle cx="38" cy="38" r="5" fill="#0284C7"/><text x="14" y="54" fill="#E2E9FA" font-size="9">Gereksinim</text>
          <circle cx="118" cy="86" r="5" fill="#292E6F"/><text x="84" y="104" fill="#E2E9FA" font-size="9">Tasarım &amp; Gizlilik</text>
          <circle cx="210" cy="96" r="5" fill="#E41513"/><text x="184" y="84" fill="#FFB4B2" font-size="9" font-weight="700">Geliştirme</text>
          <circle cx="302" cy="86" r="5" fill="#0284C7"/><text x="276" y="104" fill="#E2E9FA" font-size="9">Sistem Testi</text>
          <circle cx="382" cy="38" r="5" fill="#10B981"/><text x="336" y="54" fill="#6EE7B7" font-size="9" font-weight="700">Kabul Onayı</text>
        </svg>`,
      trExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45; color:#CBD6EE;">
          <strong style="color:#34D399; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">KURUMSAL VERİ GİZLİLİĞİ 3 ALTIN KURAL</strong>
          <div>• Gerçek müşteri/kimlik verisi asla test ortamına veya herkese açık yapay zeka sohbetine kopyalanmaz.</div>
          <div>• Gizlilik sözleşmesi (NDA) kapsamındaki staj kodları anonim mimari özet olarak anlatılır.</div>
        </div>`,
      enExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45; color:#CBD6EE;">
          <strong style="color:#34D399; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">3 GOLDEN RULES OF DATA PRIVACY</strong>
          <div>• Never paste personal or corporate datasets into public AI tools or public repositories.</div>
          <div>• Discuss NDA-protected internship work using anonymized architecture and relative metrics.</div>
        </div>`
    },
    'mod-05': {
      trTitle: 'Grafik 5 · Yapay Zeka Modellerinde %99 Doğruluk Tuzağı',
      enTitle: 'Chart 5 · The 99% Accuracy Trap in AI & Imbalanced Data',
      trReading: 'Sahtekârlık (fraud) oranı %1 olan bir bankacılık verisinde her işleme "normal" diyen zayıf model %99 doğruluk (Accuracy) verir ama gerçek vakaların tamamını (%0 Recall) kaçırır. Doğru değerlendirme için Precision, Recall ve F1 birlikte okunur.',
      enReading: 'With 1% fraud prevalence, a naive model predicting "normal" achieves 99% accuracy yet catches 0% of fraud (0% Recall). Real AI teams always inspect Precision, Recall, and PR-AUC together.',
      svg: `
        <svg viewBox="0 0 420 132" style="width:100%; height:auto; display:block; background:#050B1F; border:1px solid rgba(255,255,255,0.12);">
          <text x="14" y="20" fill="#9FB0D4" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700">DENGESİZ VERİDE METRİK KIYASI (%1 FRAUD ORANI)</text>
          <rect x="14" y="34" width="290" height="17" fill="#64748B"/><text x="310" y="47" fill="#CBD5E1" font-size="9.5">Accuracy %99.0 (Yanıltıcı)</text>
          <rect x="14" y="60" width="102" height="17" fill="#F59E0B"/><text x="122" y="73" fill="#FDE68A" font-size="9.5">Zayıf Model Recall %35</text>
          <rect x="14" y="86" width="246" height="17" fill="#0284C7"/><text x="266" y="99" fill="#E0F2FE" font-size="9.5">Precision %84</text>
          <rect x="14" y="108" width="268" height="16" fill="#10B981"/><text x="288" y="120" fill="#D1FAE5" font-size="9.5" font-weight="700">Güçlü Recall %91</text>
        </svg>`,
      trExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45; color:#CBD6EE;">
          <strong style="color:#FBBF24; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">A/B TESTİ VE MODEL DEĞERLENDİRME KONTROLÜ</strong>
          <div>• Temel referans (baseline) skorunu belirtmeden "modelim %88 çıktı" demek yetersizdir.</div>
          <div>• p-değeri &lt; 0.05 ve yeterli örneklem olmadan ürün kararı alınmaz.</div>
        </div>`,
      enExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45; color:#CBD6EE;">
          <strong style="color:#FBBF24; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">A/B TEST &amp; MODEL EVALUATION CHECK</strong>
          <div>• Always compare your ML result against a clear baseline and inspect error slices.</div>
          <div>• Never ship an A/B test winner without statistical significance (p &lt; 0.05) and proper sample size.</div>
        </div>`
    },
    'mod-06': {
      trTitle: 'Grafik 6 · Zirve Sonrası 48 Saat Takip ve Teklif Dönüşümü',
      enTitle: 'Chart 6 · Post-Summit 48h Follow-Up & Offer Conversion',
      trReading: 'Zirve sonrası ilk 48 saat içinde görüşmeye özel kısa takip mesajı ve proje linki paylaşan adayların ikinci aşama mülakat daveti alma oranı, takip yapmayan adaylara göre 3.4 kat daha yüksektir.',
      enReading: 'Candidates who send a tailored follow-up note with a relevant project link within 48 hours of the summit convert to second-round interviews at 3.4x the rate of silent attendees.',
      svg: `
        <svg viewBox="0 0 420 124" style="width:100%; height:auto; display:block; background:#050B1F; border:1px solid rgba(255,255,255,0.12);">
          <text x="14" y="20" fill="#9FB0D4" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700">ZİRVE SONRASI 14 GÜNLÜK EŞLEŞME DÖNÜŞÜM HUNİSİ</text>
          <rect x="24" y="34" width="372" height="17" fill="#292E6F"/><text x="36" y="46" fill="#FFF" font-size="9.5" font-weight="700">1. Fuaye / Stant QR Tanışması (100%)</text>
          <rect x="64" y="57" width="292" height="17" fill="#0284C7"/><text x="76" y="69" fill="#FFF" font-size="9.5" font-weight="700">2. İlk 48 Saatte Proje Linkli Takip Mesajı</text>
          <rect x="114" y="80" width="192" height="17" fill="#E41513"/><text x="126" y="92" fill="#FFF" font-size="9.5" font-weight="700">3. Teknik Vaka / İK Görüşmesi</text>
          <rect x="154" y="102" width="112" height="15" fill="#10B981"/><text x="166" y="113" fill="#FFF" font-size="9" font-weight="700">4. Staj / İş Teklifi</text>
        </svg>`,
      trExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45; color:#CBD6EE;">
          <strong style="color:#FF807E; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">HAZIR 48 SAAT TAKİP ŞABLONU</strong>
          <div>"Merhaba [İsim], SummitTED 2027 K Blok Fuaye'de [konu] üzerine sohbetimiz için teşekkür ederim. Bahsettiğim [proje] özetini aşağıda paylaşıyorum; [pozisyon] süreci için uygun vaktinizde görüşmek isterim."</div>
        </div>`,
      enExtra: `
        <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); padding:10px 12px; font-size:11.5px; line-height:1.45; color:#CBD6EE;">
          <strong style="color:#FF807E; display:block; margin-bottom:4px; font-family:var(--font-condensed); letter-spacing:0.8px;">48-HOUR FOLLOW-UP TEMPLATE</strong>
          <div>"Hi [Name], thank you for our conversation at SummitTED 2027 K-Block Foyer regarding [topic]. As promised, here is my concise [project] link — I would love to continue for [role]."</div>
        </div>`
    }
  };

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
      kExam.textContent = 'Hazır Bekliyor · 6 Modül';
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
        examLockNote.textContent = '6 modül tamamlandı. 8 dakikalık final değerlendirmesini başlatabilirsiniz.';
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
              ${done ? 'TAMAMLANDI ✓' : (watched ? 'SORULAR AÇIK' : 'ÖNCE GRAFİĞİ İNCELE')}
            </span>
          </div>

          <h3 style="margin:0; font-family:var(--font-display); font-size:20px; color:#FFFFFF;">${idx + 1}. ${m.title}</h3>
          <p style="margin:0; font-size:13.5px; color:#B4C3E3; line-height:1.55;">${m.summary}</p>

          <div class="video-slot-frame">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:12px; color:#FFFFFF;">${(MODULE_CHARTS[m.id] && (eduLang === 'en' ? MODULE_CHARTS[m.id].enTitle : MODULE_CHARTS[m.id].trTitle)) || 'METİN & GRAFİK DERSİ'}</strong>
              <span style="font-size:11px; color:${watched ? '#34D399' : '#9FB0D4'}; font-weight:700;" id="vstatus-${m.id}">${watched ? (eduLang === 'en' ? 'Reviewed · Cases Open' : 'İncelendi · 3 Vaka Açık') : (eduLang === 'en' ? 'Read & review chart first' : 'Grafiği inceleyip testi açın')}</span>
            </div>
            ${MODULE_CHARTS[m.id] ? MODULE_CHARTS[m.id].svg : ''}
            <p style="margin:0; font-size:12.5px; color:#DCE5F8; line-height:1.5;">${MODULE_CHARTS[m.id] ? (eduLang === 'en' ? MODULE_CHARTS[m.id].enReading : MODULE_CHARTS[m.id].trReading) : m.videoNote}</p>
            ${MODULE_CHARTS[m.id] ? (eduLang === 'en' ? (MODULE_CHARTS[m.id].enExtra || '') : (MODULE_CHARTS[m.id].trExtra || '')) : ''}
            <div class="video-progress-bar">
              <div class="video-progress-fill" id="vbar-${m.id}" style="width:${watched ? '100%' : '0%'};"></div>
            </div>
            <button type="button" class="btn-kinetic-ghost" data-watch-video="${m.id}" ${watched ? 'disabled' : ''} style="padding:8px 12px; font-size:11px; align-self:flex-start;">
              ${watched ? (eduLang === 'en' ? 'Reading & Chart Completed ✓' : 'Metin & Grafik Tamamlandı ✓') : (eduLang === 'en' ? 'Confirm Reading & Unlock 3 Cases →' : 'Metin & Grafiği İnceledim · 3 Vakayı Aç →')}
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
                ${done ? 'Modül 3/3 onaylandı.' : (lockSec > 0 ? `Tekrar deneme kilidi: ${lockSec} sn` : (watched ? '3 vaka sorusunu da doğru yanıtlayın.' : 'Önce yukarıdaki grafik ve okuma notunu inceleyip onaylayın.'))}
              </span>
              <button type="button" class="btn-kinetic-red" data-check-mod="${m.id}" ${!watched || done || lockSec > 0 ? 'disabled' : ''} style="padding:9px 14px; font-size:11.5px;">
                ${done ? 'ONAYLANDI ✓' : '3 VAKAYI ONAYLA'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Wire Interactive Churn / LTV Simulator inside Module 3
    const churnSlider = host.querySelector('#sim-churn-slider');
    if (churnSlider) {
      const updateChurnSim = () => {
        const ch = Number(churnSlider.value) || 5;
        const life = +(100 / ch).toFixed(1);
        const ltv = Math.round(300 * (100 / ch));
        const ratio = +(ltv / 1200).toFixed(1);
        const ok = ratio >= 3.0;
        const lbl = host.querySelector('#sim-churn-label');
        const out = host.querySelector('#sim-churn-out');
        if (lbl) {
          lbl.textContent = eduLang === 'en'
            ? `${ch}% · ${ok ? 'Healthy Growth' : 'High Churn Risk'} (${ratio}x)`
            : `%${ch} · ${ok ? 'Sağlıklı Büyüme' : 'Yüksek Kayıp Riski'} (${ratio}x)`;
        }
        if (out) {
          out.innerHTML = eduLang === 'en'
            ? `<div>Lifespan: <strong>${life} mo</strong></div><div>LTV: <strong>${ltv.toLocaleString('en-US')} TL</strong></div><div>LTV/CAC: <strong style="color:${ok ? '#34D399' : '#F87171'};">${ratio}x</strong></div>`
            : `<div>Ömür: <strong>${life} ay</strong></div><div>LTV: <strong>${ltv.toLocaleString('tr-TR')} TL</strong></div><div>LTV/CAC: <strong style="color:${ok ? '#34D399' : '#F87171'};">${ratio}x</strong></div>`;
        }
      };
      churnSlider.addEventListener('input', updateChurnSim);
      updateChurnSim();
    }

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

  // Bilingual TR / EN Switcher for Academy
  const EDU_COPY = {
    tr: {
      kicker: 'GENÇ LİDERLER AKADEMİSİ (TR / EN) · METİN + İNTERAKTİF GRAFİK TABANLI ÖN ELEME',
      title: 'Çift Dilli Metin & Grafik Eğitimleri, %80 Sınav & Kırmızı Zon Akreditasyonu',
      desc: '<strong>Herkese açık</strong> SummitTED 2027 akademisinde yüzeysel içerikler yerine <strong>4 ciddi metin + interaktif grafik/diyagram modülü</strong>, grafik yorumlamalı 12 vaka (%100), süreli final sınavı (<strong>&ge; %80</strong>) ve somut portfolyo denetimi uygulanır.',
      s1Kicker: 'AŞAMA 1 · ÇİFT DİLLİ METİN + İNTERAKTİF GRAFİK DERSLERİ & 12 VAKA',
      s1Title: 'Grafik Okuma, Veri Analitiği & Yetkinlik Müfredatı'
    },
    en: {
      kicker: 'YOUNG LEADERS ACADEMY (TR / EN) · TEXT + INTERACTIVE CHART PRE-SCREENING',
      title: 'Bilingual Text & Chart Modules, 80% Exam & Red Zone Accreditation',
      desc: '<strong>Open to all</strong> candidates: <strong>4 rigorous text + interactive chart modules</strong>, 12 chart-based cases (100%), timed final assessment (<strong>&ge; 80%</strong>), and quantified portfolio audit unlocking signed Red Zone credentials.',
      s1Kicker: 'STAGE 1 · BILINGUAL TEXT + INTERACTIVE CHART MODULES & 12 CASES',
      s1Title: 'Chart Reading, Unit Economics & Engineering Curriculum'
    }
  };

  document.querySelectorAll('[data-edu-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      eduLang = btn.dataset.eduLang === 'en' ? 'en' : 'tr';
      document.querySelectorAll('[data-edu-lang]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const c = EDU_COPY[eduLang];
      const setT = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
      setT('edu-hero-kicker', c.kicker);
      setT('edu-hero-title', c.title);
      setT('edu-hero-desc', c.desc);
      setT('edu-s1-kicker', c.s1Kicker);
      setT('edu-s1-title', c.s1Title);
      lastModulesSig = '';
      renderModules(Core.getSnapshot(), true);
    });
  });

  // One-Click LinkedIn (1200x627) & Instagram (1080x1350) Share Card Generator
  function exportShareCard(format) {
    const isIg = format === 'instagram';
    const w = isIg ? 1080 : 1200;
    const h = isIg ? 1350 : 627;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#050917');
    grad.addColorStop(0.6, '#141E4E');
    grad.addColorStop(1, '#292E6F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // TED Red top bar & accent frame
    ctx.fillStyle = '#E41513';
    ctx.fillRect(0, 0, w, 18);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 48, w - 84, h - 96);

    const holder = (document.getElementById('share-card-name')?.value || Core.loadBadge().name || 'SummitTED Katılımcısı').trim();
    const isRed = Core.loadBadge().zoneTier === 'red';

    ctx.fillStyle = '#FF6E6C';
    ctx.font = '700 28px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('TED ÜNİVERSİTESİ · 24–25 MART 2027 · ANKARA', 84, isIg ? 180 : 130);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 68px Outfit, Arial, sans-serif';
    ctx.fillText('SummitTED 2027', 84, isIg ? 290 : 225);

    ctx.fillStyle = '#E41513';
    ctx.fillRect(84, isIg ? 330 : 256, 460, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText(isRed ? 'KIRMIZI ZON · GENÇ LİDER AKREDİTE' : 'RESMİ ZİRVE KATILIMCISI · MAVİ ZON', 104, isIg ? 366 : 292);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px Outfit, Arial, sans-serif';
    ctx.fillText(holder, 84, isIg ? 540 : 405);

    ctx.fillStyle = '#C2CFE9';
    ctx.font = '500 28px "Inter Tight", Arial, sans-serif';
    ctx.fillText('50–60 Kurumsal Stant · 6 Sektörel Deneyim Alanı · ERU × EFS', 84, isIg ? 610 : 465);
    ctx.fillText('arda-akgul.com/summit/', 84, isIg ? h - 110 : h - 85);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `SummitTED-2027-${format}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    const st = document.getElementById('share-card-status');
    if (st) st.textContent = `${isIg ? 'Instagram' : 'LinkedIn'} paylaşım görseliniz indirildi ✓`;
  }

  document.getElementById('btn-share-linkedin')?.addEventListener('click', () => exportShareCard('linkedin'));
  document.getElementById('btn-share-instagram')?.addEventListener('click', () => exportShareCard('instagram'));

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
