/* ==========================================================================
   Arda Akgül — Minimal Research Monograph Interactions
   Pure Vanilla JS · Zero Dependencies
   ========================================================================== */

(() => {
  'use strict';

  const normalize = (text) =>
    (text || '')
      .toLocaleLowerCase('tr')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i');

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme Toggle (Paper / Ink) -------------------------------------------- */
  const bootTheme = () => {
    const btn = document.querySelector('[data-theme-toggle]');
    if (!btn) return;
    const label = btn.querySelector('[data-theme-label]');
    const sync = (theme) => {
      const dark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Switch to light Paper theme' : 'Switch to dark Ink theme');
      if (label) label.textContent = dark ? 'Ink' : 'Paper';
    };
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    sync(current);
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('aa_theme', next);
      } catch {}
      sync(next);
    });
  };

  /* Mobile Menu ----------------------------------------------------------- */
  const bootMenu = () => {
    const toggle = document.querySelector('[data-menu-toggle]');
    const drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;
    const label = toggle.querySelector('[data-menu-label]');
    const setOpen = (open, returnFocus = false) => {
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Close' : 'Menu';
      if (returnFocus) toggle.focus();
    };
    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false, true);
      }
    });
    document.addEventListener('click', (e) => {
      if (
        toggle.getAttribute('aria-expanded') === 'true' &&
        !e.target.closest('.site-header') &&
        !e.target.closest('#mobile-nav')
      ) {
        setOpen(false);
      }
    });
    window.matchMedia('(min-width: 981px)').addEventListener('change', (m) => {
      if (m.matches) setOpen(false);
    });
  };

  /* Hairline Reading Progress (JS fallback only if CSS scroll-driven unsupported) */
  const bootProgress = () => {
    const bar = document.querySelector('.reading-progress');
    if (!bar) return;
    if (window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')) return;
    let ticking = false;
    const update = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + '%';
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  };

  /* Sticky Left Table of Contents Scrollspy ------------------------------- */
  const bootTocSpy = () => {
    const rail = document.querySelector('.reading-toc-rail');
    if (!rail) return;
    const links = Array.from(rail.querySelectorAll('a[href^="#"]'));
    const targets = links
      .map((a) => ({ link: a, el: document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))) }))
      .filter((item) => item.el);
    if (!targets.length) return;

    let currentId = '';
    const setActive = (id) => {
      if (id === currentId) return;
      currentId = id;
      links.forEach((a) => {
        const match = decodeURIComponent(a.getAttribute('href').slice(1)) === id;
        a.classList.toggle('is-current', match);
        if (match) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };

    let ticking = false;
    const update = () => {
      const threshold = 130;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      let active = targets[0].el.id;
      if (nearBottom) {
        active = targets[targets.length - 1].el.id;
      } else {
        for (let i = 0; i < targets.length; i++) {
          if (targets[i].el.getBoundingClientRect().top <= threshold) {
            active = targets[i].el.id;
          } else {
            break;
          }
        }
      }
      setActive(active);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    links.forEach((a) => {
      a.addEventListener('click', () => {
        setActive(decodeURIComponent(a.getAttribute('href').slice(1)));
      });
    });
    update();
  };

  /* Writing & Projects Archive Filters ------------------------------------ */
  const bootArchives = () => {
    document.querySelectorAll('[data-archive]').forEach((archive) => {
      const form = archive.querySelector('[data-controls]');
      const entries = Array.from(archive.querySelectorAll('[data-entry]'));
      if (!entries.length) return;
      const search = form ? form.querySelector('[data-search-input]') : null;
      const filters = form ? Array.from(form.querySelectorAll('[data-filter]')) : [];
      const tabButtons = Array.from(archive.querySelectorAll('[data-group-tab], [data-topic-tab]'));
      const isTopicTabs = tabButtons.some((b) => 'topicTab' in b.dataset);
      const tabParam = isTopicTabs ? 'topic' : 'group';
      const countEl = archive.querySelector('[data-count]');
      const emptyEl = archive.querySelector('[data-empty]');
      const unit = archive.dataset.unit || 'articles';
      let activeTabVal = '';

      const getTabVal = (btn) => (isTopicTabs ? btn.dataset.topicTab || '' : btn.dataset.groupTab || '');

      const syncTabs = () => {
        tabButtons.forEach((btn) => {
          const active = getTabVal(btn) === activeTabVal;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });
      };

      const readURL = () => {
        const params = new URLSearchParams(window.location.search);
        if (search) search.value = params.get('q') || '';
        filters.forEach((field) => {
          field.value = params.get(field.name) || '';
        });
        if (tabButtons.length) {
          activeTabVal = params.get(tabParam) || '';
          syncTabs();
        }
      };

      const update = (writeURL = true) => {
        const terms = search ? normalize(search.value.trim()).split(/\s+/).filter(Boolean) : [];
        let visibleCount = 0;

        entries.forEach((entry) => {
          const text = normalize(entry.dataset.search || entry.textContent);
          const matchesTerms = terms.every((t) => text.includes(t));
          const matchesFilters = filters.every(
            (field) => !field.value || entry.dataset[field.dataset.filter] === field.value
          );
          const entryTabVal = isTopicTabs ? entry.dataset.topic : entry.dataset.group;
          const matchesTab = !activeTabVal || entryTabVal === activeTabVal;
          const visible = matchesTerms && matchesFilters && matchesTab;
          entry.hidden = !visible;
          if (visible) visibleCount++;
        });

        archive.querySelectorAll('[data-project-group]').forEach((group) => {
          const anyVisible = Array.from(group.querySelectorAll('[data-entry]')).some((el) => !el.hidden);
          group.hidden = !anyVisible;
        });

        if (countEl) countEl.textContent = `${visibleCount} of ${entries.length} ${unit}`;
        if (emptyEl) emptyEl.hidden = visibleCount !== 0;

        if (writeURL) {
          const url = new URL(window.location.href);
          url.searchParams.delete('q');
          url.searchParams.delete(tabParam);
          filters.forEach((f) => url.searchParams.delete(f.name));
          if (search && search.value.trim()) url.searchParams.set('q', search.value.trim());
          filters.forEach((f) => {
            if (f.value) url.searchParams.set(f.name, f.value);
          });
          if (activeTabVal) url.searchParams.set(tabParam, activeTabVal);
          window.history.replaceState(null, '', url);
        }
      };

      const clearAll = () => {
        if (search) search.value = '';
        filters.forEach((f) => (f.value = ''));
        activeTabVal = '';
        syncTabs();
        update();
        if (search) search.focus();
      };

      if (form) {
        form.hidden = false;
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          update();
        });
        form.addEventListener('input', () => update());
        form.addEventListener('change', () => update());
        const resetBtn = form.querySelector('[data-reset]');
        if (resetBtn) resetBtn.addEventListener('click', clearAll);
      }

      tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTabVal = getTabVal(btn);
          syncTabs();
          update();
        });
      });

      const clearBtn = archive.querySelector('[data-clear]');
      if (clearBtn) clearBtn.addEventListener('click', clearAll);

      readURL();
      update(false);
      window.addEventListener('popstate', () => {
        readURL();
        update(false);
      });
    });
  };

  /* Copy Short Biography -------------------------------------------------- */
  const bootCopyBio = () => {
    const btn = document.querySelector('[data-copy-bio]');
    const source = document.querySelector('[data-biography]');
    const status = document.querySelector('[data-copy-status]');
    if (!btn || !source) return;
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        if (status) status.textContent = 'Biography copied.';
      } catch {
        if (status) status.textContent = 'Select the biography below to copy it.';
      }
    });
  };

  /* Cookie Consent Banner ------------------------------------------------- */
  const bootConsent = () => {
    const KEY = 'ac_consent_v1';
    const banner = document.getElementById('consent-banner');
    if (!banner) return;
    const prefs = document.getElementById('consent-prefs');
    const customizeBtn = document.getElementById('consent-customize');
    const analyticsBox = document.getElementById('consent-pref-analytics');
    const adsBox = document.getElementById('consent-pref-ads');

    const readConsent = () => {
      const m = document.cookie.match('(?:^|;\\s*)' + KEY + '=([^;]*)');
      if (!m) return null;
      try {
        return JSON.parse(decodeURIComponent(m[1]));
      } catch {
        return null;
      }
    };

    const writeConsent = (analytics, ads) => {
      const value = JSON.stringify({ v: 1, a: analytics ? 1 : 0, d: ads ? 1 : 0, t: Date.now() });
      document.cookie = `${KEY}=${encodeURIComponent(value)};path=/;max-age=31536000;SameSite=Lax`;
    };

    const applyConsent = (analytics, ads) => {
      if (typeof window.gtag !== 'function') return;
      window.gtag('consent', 'update', {
        analytics_storage: analytics ? 'granted' : 'denied',
        ad_storage: ads ? 'granted' : 'denied',
        ad_user_data: ads ? 'granted' : 'denied',
        ad_personalization: ads ? 'granted' : 'denied',
      });
    };

    const saveAndApply = (analytics, ads) => {
      writeConsent(analytics, ads);
      applyConsent(analytics, ads);
      banner.hidden = true;
      if (prefs) prefs.hidden = true;
      if (customizeBtn) customizeBtn.setAttribute('aria-expanded', 'false');
    };

    const openBanner = () => {
      const stored = readConsent();
      if (analyticsBox) analyticsBox.checked = !stored || !!stored.a;
      if (adsBox) adsBox.checked = !stored || !!stored.d;
      banner.hidden = false;
    };

    const existing = readConsent();
    if (existing) {
      applyConsent(!!existing.a, !!existing.d);
    } else {
      openBanner();
    }

    const acceptBtn = document.getElementById('consent-accept');
    const rejectBtn = document.getElementById('consent-reject');
    const saveBtn = document.getElementById('consent-save');
    const settingsBtn = document.getElementById('cookie-settings-btn');

    if (acceptBtn) acceptBtn.addEventListener('click', () => saveAndApply(true, true));
    if (rejectBtn) rejectBtn.addEventListener('click', () => saveAndApply(false, false));
    if (saveBtn) saveBtn.addEventListener('click', () => saveAndApply(!!analyticsBox?.checked, !!adsBox?.checked));
    if (customizeBtn && prefs) {
      customizeBtn.addEventListener('click', () => {
        const open = prefs.hidden;
        prefs.hidden = !open;
        customizeBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    if (settingsBtn) {
      settingsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openBanner();
      });
    }
  };

  /* Native <dialog> Command Palette (⌘K / Ctrl+K) ------------------------- */
  const bootCommandPalette = () => {
    const dialog = document.getElementById('cmd-palette');
    const trigger = document.querySelector('[data-cmd-open]');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const input = dialog.querySelector('[data-cmd-input]');
    const list = dialog.querySelector('[data-cmd-list]');
    const status = dialog.querySelector('[data-cmd-status]');

    const baseItems = [
      { title: 'Home', url: '/', kind: 'Page', search: 'home index arda akgul' },
      { title: 'Writing (20 essays)', url: '/blogs/', kind: 'Page', search: 'writing blogs essays articles' },
      { title: 'Projects (37 documented)', url: '/projects/', kind: 'Page', search: 'projects radiotedu monarch castle sdcofa' },
      { title: 'Publications (61 records)', url: '/publications/', kind: 'Page', search: 'publications bulletins stam erumag radiotedu scholar hitit armutlu' },
      { title: 'Google Scholar (Arda Akgül)', url: 'https://scholar.google.com/scholar?q=author%3A%22Arda+Akg%C3%BCl%22', kind: 'External', search: 'google scholar citations academic papers aziz armutlu' },
      { title: 'ORCID (0009-0007-9376-9933)', url: 'https://orcid.org/0009-0007-9376-9933', kind: 'External', search: 'orcid academic profile id' },
      { title: 'The Corporate & Commercial Aesthetic Index', url: '/aesthetic/', kind: 'Index', search: 'aesthetic corporate urban stroads sun belt sodium vapor mallsoft frutiger aero bloomberg' },
      { title: 'CV & short biography', url: '/cv/', kind: 'Page', search: 'cv resume pdf biography education' },
      { title: 'About Arda Akgül', url: '/about/', kind: 'Page', search: 'about bio research interests' },
      { title: 'Music', url: '/music/', kind: 'Page', search: 'music jazz classical lofi kenny g' },
      { title: 'Experience', url: '/experience/', kind: 'Page', search: 'experience roles tedustrc dasam' },
      { title: 'Practical guides', url: '/guides/', kind: 'Page', search: 'guides sustainability prepping tools' },
      { title: 'Frequently asked questions', url: '/faq/', kind: 'Page', search: 'faq questions citations' },
      { title: 'Contact', url: '/contact/', kind: 'Page', search: 'contact email linkedin github' },
      { title: 'Ekonomi Laboratuvarı (Simulation)', url: '/econ/', kind: 'App', search: 'ekonomi laboratuvari simulation game macroeconomics' },
      { title: 'Download CV (PDF)', url: '/downloads/arda-akgul-cv.pdf', kind: 'File', search: 'download cv pdf' },
      { title: 'Toggle Paper / Ink theme', action: 'theme', kind: 'Action', search: 'toggle theme dark light paper ink' },
    ];

    let allItems = [...baseItems];
    let loadedFeed = false;
    let activeIdx = 0;

    const loadFeed = async () => {
      if (loadedFeed) return;
      loadedFeed = true;
      try {
        const res = await fetch('/index.json');
        if (!res.ok) return;
        const data = await res.json();
        const seen = new Set(allItems.map((i) => i.url));
        (data.items || []).forEach((item) => {
          let path = item.url || '';
          try {
            path = new URL(path).pathname;
          } catch {}
          if (!path || seen.has(path)) return;
          seen.add(path);
          allItems.push({
            title: item.title,
            url: path,
            kind: path.startsWith('/publications/') ? 'Publication' : path.startsWith('/guides/') ? 'Guide' : 'Essay',
            search: `${item.title} ${item.summary || ''} ${(item.tags || []).join(' ')}`,
          });
        });
        render();
      } catch {}
    };

    const runItem = (item) => {
      dialog.close();
      if (item.action === 'theme') {
        const toggle = document.querySelector('[data-theme-toggle]');
        if (toggle) toggle.click();
      } else if (item.url) {
        window.location.href = item.url;
      }
    };

    const getMatches = () => {
      const q = normalize((input?.value || '').trim());
      if (!q) return allItems.slice(0, 12);
      const terms = q.split(/\s+/).filter(Boolean);
      return allItems.filter((item) => {
        const hay = normalize(`${item.title} ${item.kind} ${item.search || ''}`);
        return terms.every((t) => hay.includes(t));
      }).slice(0, 16);
    };

    const render = () => {
      const matches = getMatches();
      if (activeIdx >= matches.length) activeIdx = 0;
      list.innerHTML = '';
      if (!matches.length) {
        list.innerHTML = '<li class="cmd-palette__item" style="color:var(--ink-muted);cursor:default">No matching pages or essays.</li>';
        if (status) status.textContent = '0 results';
        return;
      }
      matches.forEach((item, idx) => {
        const li = document.createElement('li');
        const el = item.url ? document.createElement('a') : document.createElement('button');
        el.className = 'cmd-palette__item';
        el.setAttribute('aria-selected', String(idx === activeIdx));
        if (item.url) {
          el.href = item.url;
        } else {
          el.type = 'button';
          el.addEventListener('click', () => runItem(item));
        }
        el.innerHTML = `<span>${item.title.replace(/</g, '&lt;')}</span><span class="cmd-palette__kind">${item.kind}</span>`;
        el.addEventListener('mouseenter', () => {
          activeIdx = idx;
          syncSelection();
        });
        li.appendChild(el);
        list.appendChild(li);
      });
      if (status) status.textContent = `${matches.length} results`;
    };

    const syncSelection = () => {
      const items = list.querySelectorAll('.cmd-palette__item');
      items.forEach((el, i) => {
        const selected = i === activeIdx;
        el.setAttribute('aria-selected', String(selected));
        if (selected) el.scrollIntoView({ block: 'nearest' });
      });
    };

    const openPalette = () => {
      if (dialog.open) return;
      dialog.showModal();
      if (input) {
        input.value = '';
        input.focus();
      }
      activeIdx = 0;
      render();
      loadFeed();
    };

    if (trigger) trigger.addEventListener('click', openPalette);

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialog.open) dialog.close();
        else openPalette();
      }
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });

    if (input) {
      input.addEventListener('input', () => {
        activeIdx = 0;
        render();
      });
      input.addEventListener('keydown', (e) => {
        const matches = getMatches();
        if (e.key === 'ArrowDown' && matches.length) {
          e.preventDefault();
          activeIdx = (activeIdx + 1) % matches.length;
          syncSelection();
        } else if (e.key === 'ArrowUp' && matches.length) {
          e.preventDefault();
          activeIdx = (activeIdx - 1 + matches.length) % matches.length;
          syncSelection();
        } else if (e.key === 'Enter' && matches[activeIdx]) {
          e.preventDefault();
          runItem(matches[activeIdx]);
        }
      });
    }
  };

  /* Essay Reader Tools: Copy as Markdown & Web Speech Synthesis ----------- */
  const bootReaderTools = () => {
    const copyBtn = document.querySelector('[data-copy-md]');
    const mdStatus = document.querySelector('[data-reader-status]');
    if (copyBtn && navigator.clipboard?.writeText) {
      copyBtn.addEventListener('click', async () => {
        try {
          const res = await fetch(copyBtn.dataset.copyMd || 'index.md');
          if (!res.ok) throw new Error('missing');
          const text = await res.text();
          await navigator.clipboard.writeText(text);
          if (mdStatus) mdStatus.textContent = 'Markdown copied.';
        } catch {
          if (mdStatus) mdStatus.textContent = 'Open the Markdown link to view raw text.';
        }
      });
    }

    const speakBtn = document.querySelector('[data-speak-essay]');
    const prose = document.querySelector('.prose');
    if (!speakBtn || !prose || !('speechSynthesis' in window)) return;

    speakBtn.hidden = false;
    let speaking = false;
    const resetSpeak = () => {
      speaking = false;
      speakBtn.setAttribute('aria-pressed', 'false');
      speakBtn.textContent = 'Listen';
    };

    speakBtn.addEventListener('click', () => {
      if (speaking) {
        window.speechSynthesis.cancel();
        resetSpeak();
        if (mdStatus) mdStatus.textContent = 'Audio stopped.';
        return;
      }
      window.speechSynthesis.cancel();
      const text = prose.innerText.replace(/\s+/g, ' ').trim();
      if (!text) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = document.documentElement.lang || 'en-US';
      utter.rate = 1.0;
      utter.onend = () => {
        resetSpeak();
        if (mdStatus) mdStatus.textContent = '';
      };
      utter.onerror = resetSpeak;
      speaking = true;
      speakBtn.setAttribute('aria-pressed', 'true');
      speakBtn.textContent = 'Stop audio';
      if (mdStatus) mdStatus.textContent = 'Reading essay aloud…';
      window.speechSynthesis.speak(utter);
    });

    window.addEventListener('pagehide', () => {
      if (speaking) window.speechSynthesis.cancel();
    });
  };

  /* Expanded WebMCP (navigator.modelContext) Agent Tool Registration ------ */
  const bootWebMCP = () => {
    try {
      const mc = navigator.modelContext;
      if (!mc || typeof mc.registerTool !== 'function') return;
      mc.registerTool({
        name: 'search_writing',
        description: 'Search Arda Akgül essays and publications from arda-akgul.com/index.json by keyword.',
        inputSchema: {
          type: 'object',
          properties: { query: { type: 'string', description: 'Search terms' } },
          required: ['query'],
        },
        execute: async ({ query }) => {
          const res = await fetch('/index.json');
          const feed = await res.json();
          const terms = normalize(query).split(/\s+/).filter(Boolean);
          const hits = (feed.items || [])
            .filter((it) => terms.every((t) => normalize(`${it.title} ${it.summary || ''} ${it.content_text || ''}`).includes(t)))
            .slice(0, 10)
            .map((it) => ({ title: it.title, url: it.url, date: it.date_published, summary: it.summary }));
          return { count: hits.length, results: hits };
        },
      });
      mc.registerTool({
        name: 'get_page_markdown',
        description: 'Fetch the clean Markdown mirror for a route on arda-akgul.com (e.g. "/about/", "/cv/", "/projects/").',
        inputSchema: {
          type: 'object',
          properties: { path: { type: 'string', description: 'Site path starting with /' } },
          required: ['path'],
        },
        execute: async ({ path }) => {
          const clean = '/' + String(path || '').replace(/^\/+|\/+$/g, '') + '/index.md';
          const res = await fetch(clean);
          if (!res.ok) return { error: `No Markdown mirror at ${clean}` };
          return { path: clean, markdown: await res.text() };
        },
      });
    } catch {}
  };

  document.addEventListener('DOMContentLoaded', () => {
    bootTheme();
    bootMenu();
    bootProgress();
    bootTocSpy();
    bootCommandPalette();
    bootReaderTools();
    bootWebMCP();
    bootArchives();
    bootCopyBio();
    bootConsent();
  });
})();
