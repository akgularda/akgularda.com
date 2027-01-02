/* ==========================================================================
   /aesthetic/ — Interactive 12-Pillar Atlas, Field Archive Lightbox,
   Then-vs-Now Switcher, and Copyable Specimen Bar
   Pure Vanilla JS · Zero Dependencies
   ========================================================================== */

(() => {
  'use strict';

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const boot = async () => {
    const root = document.getElementById('aesthetic-app');
    if (!root) return;

    let data;
    try {
      const res = await fetch('/aesthetic/aesthetics.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      data = await res.json();
    } catch {
      return;
    }

    const atlasGrid = document.getElementById('atlas-grid');
    const domainTabs = document.getElementById('atlas-domain-tabs');
    const eraTabs = document.getElementById('atlas-era-tabs');
    const atlasCount = document.getElementById('atlas-count');
    const atlasEmpty = document.getElementById('atlas-empty');
    const atlasReset = document.getElementById('atlas-reset');
    const dialog = document.getElementById('archetype-dialog');
    const plateDialog = document.getElementById('plate-dialog');
    const specimenBar = document.getElementById('specimen-bar');
    const specimenStatus = document.getElementById('specimen-status');
    const shiftTable = document.getElementById('shift-table');
    const archiveTabs = document.getElementById('archive-filter-tabs');
    const archiveCount = document.getElementById('archive-count');
    const fieldGrid = document.getElementById('field-grid');
    const essaysList = document.getElementById('connected-essays');
    const refsList = document.getElementById('theoretical-refs');

    let activeDomain = '';
    let activeEra = '';
    let activeArchiveDomain = '';
    let currentModalIdx = 0;
    let currentPlateList = [];
    let currentPlateIdx = 0;

    /* Copy Hex Helper ----------------------------------------------------- */
    const copyHex = async (hex, name, statusEl) => {
      try {
        await navigator.clipboard.writeText(hex);
        if (statusEl) statusEl.textContent = `Copied ${hex} (${name})`;
      } catch {
        if (statusEl) statusEl.textContent = `${name}: ${hex}`;
      }
    };

    /* 1. Dual-Axis Atlas Filter & Cards ----------------------------------- */
    const readURL = () => {
      const p = new URLSearchParams(window.location.search);
      activeDomain = p.get('domain') || '';
      activeEra = p.get('era') || '';
    };

    const writeURL = () => {
      const url = new URL(window.location.href);
      if (activeDomain) url.searchParams.set('domain', activeDomain);
      else url.searchParams.delete('domain');
      if (activeEra) url.searchParams.set('era', activeEra);
      else url.searchParams.delete('era');
      window.history.replaceState(null, '', url);
    };

    const renderTabs = () => {
      const makeBtn = (label, val, active, attr) =>
        `<button type="button" class="filter-tab${active ? ' is-active' : ''}" role="tab" aria-selected="${active}" data-${attr}="${esc(val)}">${esc(label)}</button>`;

      domainTabs.innerHTML =
        makeBtn('All domains', '', activeDomain === '', 'domain') +
        data.domains.map((d) => makeBtn(d, d, activeDomain === d, 'domain')).join('');

      eraTabs.innerHTML =
        makeBtn('All eras', '', activeEra === '', 'era') +
        data.eras.map((e) => makeBtn(e, e, activeEra === e, 'era')).join('');

      domainTabs.querySelectorAll('button').forEach((b) =>
        b.addEventListener('click', () => {
          activeDomain = b.dataset.domain || '';
          writeURL();
          renderTabs();
          renderAtlas();
        })
      );

      eraTabs.querySelectorAll('button').forEach((b) =>
        b.addEventListener('click', () => {
          activeEra = b.dataset.era || '';
          writeURL();
          renderTabs();
          renderAtlas();
        })
      );
    };

    const getFiltered = () =>
      data.archetypes.filter((a) => {
        const dOk = !activeDomain || a.domain === activeDomain;
        const eOk = !activeEra || a.era === activeEra;
        return dOk && eOk;
      });

    const renderAtlas = () => {
      const items = getFiltered();
      atlasCount.textContent = `${items.length} of ${data.archetypes.length} archetypes`;
      atlasEmpty.hidden = items.length !== 0;

      atlasGrid.innerHTML = items
        .map((a) => {
          const swatches = a.palette
            .map((s) => `<span style="background:${esc(s.hex)}" title="${esc(s.name)} (${esc(s.hex)})"></span>`)
            .join('');
          const brandPreview = a.iconic_brands.slice(0, 5).join(' · ');
          const thumbHtml = a.hero_image
            ? `<div class="atlas-card__thumb">
  <img src="${esc(a.hero_image)}" alt="${esc(a.hero_alt || a.title)}" loading="lazy" decoding="async">
  <span class="atlas-card__num-badge">PILLAR ${esc(a.index)}</span>
</div>`
            : '';

          return `<article class="atlas-card" data-archetype-id="${esc(a.id)}">
  ${thumbHtml}
  <div class="atlas-card__content">
    <div class="atlas-card__top">
      <span class="atlas-card__num">${esc(a.domain)}</span>
      <span class="atlas-card__period">${esc(a.period)}</span>
    </div>
    <h3>${esc(a.title)}</h3>
    <p class="atlas-card__tagline">${esc(a.tagline)}</p>
    <p class="atlas-card__brands">${esc(brandPreview)}</p>
    <div class="atlas-card__swatch-bar" aria-hidden="true">${swatches}</div>
    <div class="atlas-card__foot">
      <span class="tag">${esc(a.era)}</span>
      <button type="button" class="atlas-card__inspect" data-open-archetype="${esc(a.id)}">Inspect dossier</button>
    </div>
  </div>
</article>`;
        })
        .join('');

      atlasGrid.querySelectorAll('.atlas-card').forEach((card) => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('a')) return;
          openArchetype(card.dataset.archetypeId);
        });
      });
    };

    if (atlasReset) {
      atlasReset.addEventListener('click', () => {
        activeDomain = '';
        activeEra = '';
        writeURL();
        renderTabs();
        renderAtlas();
      });
    }

    /* 2. Native <dialog> Archetype Dossier -------------------------------- */
    const openArchetype = (id) => {
      const idx = data.archetypes.findIndex((a) => a.id === id);
      if (idx === -1 || !dialog) return;
      currentModalIdx = idx;
      renderDialogContent(data.archetypes[idx]);
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    };

    const renderDialogContent = (a) => {
      const heroHtml = a.hero_image
        ? `<figure class="archetype-dialog__hero">
            <img src="${esc(a.hero_image)}" alt="${esc(a.hero_alt || a.title)}">
            <figcaption>${esc(a.hero_caption || a.tagline)}</figcaption>
          </figure>`
        : '';

      const subErasHtml = a.sub_eras
        ? `<div class="archetype-dialog__section">
            <h3>Historical Identity Regimes</h3>
            <div class="archetype-dialog__suberas">
              ${a.sub_eras
                .map((se) => `<div class="subera-box"><strong>${esc(se.name)}</strong><p>${esc(se.detail)}</p></div>`)
                .join('')}
            </div>
          </div>`
        : '';

      const swatchesHtml = a.palette
        .map(
          (s) => `<button type="button" class="swatch-tile" data-copy-hex="${esc(s.hex)}" data-copy-name="${esc(s.name)}" title="Copy ${esc(s.hex)}">
            <span class="swatch-tile__color" style="background:${esc(s.hex)}"></span>
            <span class="swatch-tile__info">
              <span class="swatch-tile__name">${esc(s.name)}</span>
              <span class="swatch-tile__hex">${esc(s.hex)}</span>
            </span>
          </button>`
        )
        .join('');

      dialog.innerHTML = `<div class="archetype-dialog__head">
  <div>
    <span class="atlas-card__num">PILLAR ${esc(a.index)} · ${esc(a.period)} · ${esc(a.domain)}</span>
    <h2>${esc(a.title)}</h2>
  </div>
  <button type="button" class="btn" data-dialog-close aria-label="Close dossier">Close</button>
</div>
<div class="archetype-dialog__body">
  ${heroHtml}
  <div class="archetype-dialog__section">
    <h3>Definition</h3>
    <p>${esc(a.definition)}</p>
  </div>
  ${subErasHtml}
  <div class="archetype-dialog__section">
    <h3>Key Concepts</h3>
    <div class="archetype-dialog__chips">${a.concepts.map((c) => `<span class="tag">${esc(c)}</span>`).join('')}</div>
  </div>
  <div class="archetype-dialog__section">
    <h3>Visual Markers</h3>
    <ul class="archetype-dialog__list">${a.visual_markers.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
  </div>
  <div class="archetype-dialog__section">
    <h3>Iconic Brands &amp; Sites</h3>
    <div class="archetype-dialog__chips">${a.iconic_brands.map((b) => `<span class="tag tag--accent">${esc(b)}</span>`).join('')}</div>
  </div>
  <div class="archetype-dialog__section">
    <h3>Economic &amp; Spatial Logic — Why It Looks Like This</h3>
    <p>${esc(a.economic_logic)}</p>
  </div>
  <div class="archetype-dialog__section">
    <h3>Color &amp; Lighting Palette (click swatch to copy hex)</h3>
    <div class="archetype-dialog__swatches">${swatchesHtml}</div>
    <p class="label" id="dialog-copy-status" aria-live="polite" style="margin-top:0.5rem"></p>
  </div>
</div>
<div class="archetype-dialog__foot">
  <button type="button" class="btn" data-dialog-prev>← Previous pillar</button>
  <span class="label tabular-nums">${currentModalIdx + 1} / ${data.archetypes.length}</span>
  <button type="button" class="btn" data-dialog-next>Next pillar →</button>
</div>`;

      const statusEl = dialog.querySelector('#dialog-copy-status');
      dialog.querySelector('[data-dialog-close]').addEventListener('click', () => dialog.close());
      dialog.querySelector('[data-dialog-prev]').addEventListener('click', () => {
        currentModalIdx = (currentModalIdx - 1 + data.archetypes.length) % data.archetypes.length;
        renderDialogContent(data.archetypes[currentModalIdx]);
      });
      dialog.querySelector('[data-dialog-next]').addEventListener('click', () => {
        currentModalIdx = (currentModalIdx + 1) % data.archetypes.length;
        renderDialogContent(data.archetypes[currentModalIdx]);
      });
      dialog.querySelectorAll('[data-copy-hex]').forEach((btn) =>
        btn.addEventListener('click', () => copyHex(btn.dataset.copyHex, btn.dataset.copyName, statusEl))
      );
    };

    if (dialog) {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });
      dialog.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          currentModalIdx = (currentModalIdx - 1 + data.archetypes.length) % data.archetypes.length;
          renderDialogContent(data.archetypes[currentModalIdx]);
        } else if (e.key === 'ArrowRight') {
          currentModalIdx = (currentModalIdx + 1) % data.archetypes.length;
          renderDialogContent(data.archetypes[currentModalIdx]);
        }
      });
    }

    /* 3. Then vs. Now Comparison Module ----------------------------------- */
    if (shiftTable) {
      const rows = data.then_vs_now
        .map(
          (row) => `<div class="shift-row">
  <div class="shift-dim">${esc(row.dimension)}</div>
  <div class="shift-cell shift-col--then">
    <strong>${esc(row.then.label)}</strong>
    <p>${esc(row.then.detail)}</p>
  </div>
  <div class="shift-cell shift-col--now">
    <strong>${esc(row.now.label)}</strong>
    <p>${esc(row.now.detail)}</p>
  </div>
</div>`
        )
        .join('');
      shiftTable.innerHTML = `<div class="shift-head">
  <span>Dimension</span>
  <span class="shift-col--then">Pre-Corporate Minimalism (1995–2010)</span>
  <span class="shift-col--now">Corporate Minimalism &amp; Tech-Suburbia (2015–2027)</span>
</div>${rows}`;

      document.querySelectorAll('[data-shift-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.shiftMode;
          shiftTable.setAttribute('data-mode', mode);
          document.querySelectorAll('[data-shift-mode]').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', String(active));
          });
        });
      });
    }

    /* 4. Corporate Color & Lighting Specimen Bar -------------------------- */
    if (specimenBar) {
      specimenBar.innerHTML = data.specimens
        .map(
          (s) => `<button type="button" class="specimen" data-specimen-hex="${esc(s.hex)}" data-specimen-name="${esc(s.name)}" title="Copy ${esc(s.hex)}">
  <span class="specimen__chip" style="background:${esc(s.hex)}"></span>
  <span class="specimen__meta">
    <span class="specimen__name">${esc(s.name)}</span>
    <span class="specimen__hex">${esc(s.hex)}</span>
    <span class="specimen__note">${esc(s.note)}</span>
  </span>
</button>`
        )
        .join('');

      specimenBar.querySelectorAll('[data-specimen-hex]').forEach((btn) =>
        btn.addEventListener('click', () =>
          copyHex(btn.dataset.specimenHex, btn.dataset.specimenName, specimenStatus)
        )
      );
    }

    /* 5. Field Archive Gallery + Filter + Lightbox ------------------------ */
    const openPlate = (idx) => {
      if (!plateDialog || !currentPlateList.length) return;
      currentPlateIdx = idx;
      renderPlateDialog(currentPlateList[idx]);
      if (!plateDialog.open && typeof plateDialog.showModal === 'function') {
        plateDialog.showModal();
      }
    };

    const renderPlateDialog = (item) => {
      plateDialog.innerHTML = `<div class="archetype-dialog__head">
  <div>
    <span class="atlas-card__num">PLATE ${esc(item.code)} · ${esc(item.category)} · ${esc(item.era)}</span>
    <h2>${esc(item.location)}</h2>
  </div>
  <button type="button" class="btn" data-plate-close aria-label="Close plate">Close</button>
</div>
<div class="archetype-dialog__body">
  <div class="plate-dialog__media">
    <img src="${esc(item.image)}" alt="${esc(item.caption)}">
  </div>
  <p style="font-size:0.95rem;line-height:1.65;color:var(--ink-secondary)">${esc(item.caption)}</p>
  <div class="plate-dialog__meta-grid">
    <div><strong>Domain</strong>${esc(item.domain)}</div>
    <div><strong>Era</strong>${esc(item.era)}</div>
    <div><strong>Lighting</strong>${esc(item.lighting)}</div>
    <div><strong>Brands / Subject</strong>${esc(item.brands.join(', '))}</div>
    <div><strong>Source / Credit</strong>${esc(item.credit || 'Curated archive')}</div>
    <div><strong>Location / Context</strong>${esc(item.location)}</div>
  </div>
</div>
<div class="archetype-dialog__foot">
  <button type="button" class="btn" data-plate-prev>← Previous plate</button>
  <span class="label tabular-nums">${currentPlateIdx + 1} / ${currentPlateList.length}</span>
  <button type="button" class="btn" data-plate-next>Next plate →</button>
</div>`;

      plateDialog.querySelector('[data-plate-close]').addEventListener('click', () => plateDialog.close());
      plateDialog.querySelector('[data-plate-prev]').addEventListener('click', () => {
        currentPlateIdx = (currentPlateIdx - 1 + currentPlateList.length) % currentPlateList.length;
        renderPlateDialog(currentPlateList[currentPlateIdx]);
      });
      plateDialog.querySelector('[data-plate-next]').addEventListener('click', () => {
        currentPlateIdx = (currentPlateIdx + 1) % currentPlateList.length;
        renderPlateDialog(currentPlateList[currentPlateIdx]);
      });
    };

    if (plateDialog) {
      plateDialog.addEventListener('click', (e) => {
        if (e.target === plateDialog) plateDialog.close();
      });
      plateDialog.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          currentPlateIdx = (currentPlateIdx - 1 + currentPlateList.length) % currentPlateList.length;
          renderPlateDialog(currentPlateList[currentPlateIdx]);
        } else if (e.key === 'ArrowRight') {
          currentPlateIdx = (currentPlateIdx + 1) % currentPlateList.length;
          renderPlateDialog(currentPlateList[currentPlateIdx]);
        }
      });
    }

    const renderArchiveTabs = () => {
      if (!archiveTabs) return;
      const domains = Array.from(new Set(data.field_archive.map((p) => p.domain)));
      const makeBtn = (label, val, active) =>
        `<button type="button" class="filter-tab${active ? ' is-active' : ''}" role="tab" aria-selected="${active}" data-archive-domain="${esc(val)}">${esc(label)}</button>`;

      archiveTabs.innerHTML =
        makeBtn(`All plates (${data.field_archive.length})`, '', activeArchiveDomain === '') +
        domains
          .map((d) => {
            const count = data.field_archive.filter((p) => p.domain === d).length;
            return makeBtn(`${d} (${count})`, d, activeArchiveDomain === d);
          })
          .join('');

      archiveTabs.querySelectorAll('button').forEach((btn) =>
        btn.addEventListener('click', () => {
          activeArchiveDomain = btn.dataset.archiveDomain || '';
          renderArchiveTabs();
          renderArchive();
        })
      );
    };

    const renderArchive = () => {
      if (!fieldGrid) return;
      currentPlateList = data.field_archive.filter(
        (item) => !activeArchiveDomain || item.domain === activeArchiveDomain
      );
      if (archiveCount) {
        archiveCount.textContent = `${currentPlateList.length} of ${data.field_archive.length} Real Visual Specimens · Click any plate to inspect`;
      }

      fieldGrid.innerHTML = currentPlateList
        .map(
          (item, i) => `<figure class="field-plate" tabindex="0" role="button" aria-label="Inspect plate ${esc(item.code)}: ${esc(item.category)}" data-plate-idx="${i}">
  <div class="field-plate__media">
    <img src="${esc(item.image)}" alt="${esc(item.caption)}" loading="lazy" decoding="async">
    <span class="field-plate__code">PLATE ${esc(item.code)}</span>
  </div>
  <figcaption class="field-plate__body">
    <div class="field-plate__badges">
      <span class="tag tag--accent">${esc(item.category)}</span>
      <span class="tag">${esc(item.era)}</span>
    </div>
    <p class="field-plate__caption">${esc(item.caption)}</p>
    <div class="field-plate__meta">
      <span><strong>Location:</strong> ${esc(item.location)}</span>
      <span><strong>Brands:</strong> ${esc(item.brands.slice(0, 5).join(', '))}</span>
      <span class="field-plate__credit">${esc(item.credit || 'Curated archive')}</span>
    </div>
  </figcaption>
</figure>`
        )
        .join('');

      fieldGrid.querySelectorAll('.field-plate').forEach((el) => {
        const idx = Number(el.dataset.plateIdx);
        el.addEventListener('click', () => openPlate(idx));
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPlate(idx);
          }
        });
      });
    };

    /* 6. Connected Essays & Theoretical References ------------------------ */
    if (essaysList) {
      essaysList.innerHTML = data.connected_essays
        .map(
          (e) => `<article class="ledger-item">
  <time class="ledger-item__date">${esc(e.date)}</time>
  <div class="ledger-item__body">
    <h3 class="ledger-item__title"><a href="${esc(e.url)}">${esc(e.title)}</a></h3>
    <p class="ledger-item__desc">${esc(e.description)}</p>
  </div>
  <div class="ledger-item__meta"><a class="text-link" href="${esc(e.url)}">Read</a></div>
</article>`
        )
        .join('');
    }

    if (refsList) {
      refsList.innerHTML = data.references
        .map(
          (r) => `<li class="ref-item">
  <span class="ref-item__year">${esc(r.year)}</span>
  <div>
    <span class="ref-item__title">${esc(r.title)}</span>
    <span class="ref-item__author">— ${esc(r.author)}</span>
    <p class="ref-item__note">${esc(r.note)}</p>
  </div>
</li>`
        )
        .join('');
    }

    readURL();
    renderTabs();
    renderAtlas();
    renderArchiveTabs();
    renderArchive();
    window.addEventListener('popstate', () => {
      readURL();
      renderTabs();
      renderAtlas();
    });
  };

  document.addEventListener('DOMContentLoaded', boot);
})();
