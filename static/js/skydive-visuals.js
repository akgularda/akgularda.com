/* Flat, orthogonal OpenAI-research-style interactive visualizations.
 * Benchmark numbers match the verified paper exactly.
 */
(() => {
  "use strict";

  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs = {}, parent = null) {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) n.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(n);
    return n;
  }

  function updateInk(group) {
    const ink = group.querySelector(".oai-tab-ink");
    const active = group.querySelector('button[aria-selected="true"]');
    if (!ink || !active) return;
    const gr = group.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    ink.style.width = `${ar.width}px`;
    ink.style.transform = `translateX(${ar.left - gr.left}px)`;
  }

  function wireTabs(group, onChange) {
    const btns = [...group.querySelectorAll("button")];
    btns.forEach((b) => {
      b.addEventListener("click", () => {
        btns.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
        updateInk(group);
        onChange(b.dataset.value);
      });
    });
    requestAnimationFrame(() => updateInk(group));
    window.addEventListener("resize", () => updateInk(group));
  }

  function observeOnce(el, cb) {
    if (REDUCED || !("IntersectionObserver" in window)) {
      cb();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          cb();
        }
      },
      { threshold: 0.22 }
    );
    io.observe(el);
  }

  /* ---------------------------------------------------------
     FIG 01: Waterfall / 400-cell Matrix / Frame-Timeline
     --------------------------------------------------------- */
  function initArch(root) {
    const tabs = root.querySelector(".oai-tabs");
    const panes = [...root.querySelectorAll(".oai-pane")];
    const replay = root.querySelector("[data-oai-replay]");
    let active = "copilot";
    let timers = [];
    let rafs = [];

    function resetAll() {
      timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
      rafs.forEach((r) => cancelAnimationFrame(r));
      timers = [];
      rafs = [];
    }

    function runCopilot() {
      resetAll();
      const pane = root.querySelector('[data-pane="copilot"]');
      const spans = [...pane.querySelectorAll(".oai-wf-span")];
      const vals = [...pane.querySelectorAll(".oai-wf-val")];
      const msEl = pane.querySelector("[data-cop-ms]");
      const tokEl = pane.querySelector("[data-cop-tok]");
      const head = pane.querySelector("[data-cop-head]");

      spans.forEach((s) => s.classList.remove("is-on"));
      vals.forEach((v) => v.classList.remove("is-on"));
      msEl.textContent = "0 ms";
      tokEl.textContent = "";
      head.style.opacity = "0";

      const tokText = '{"route":"billing_t2","ok":tr  [EOF]  -> retry -> {"route":"billing_t2","ok":true}';
      if (REDUCED) {
        spans.forEach((s) => s.classList.add("is-on"));
        vals.forEach((v) => v.classList.add("is-on"));
        msEl.textContent = "2,820 ms";
        tokEl.textContent = tokText;
        return;
      }

      const schedule = [
        [0, 0], [920, 1], [1160, 2], [1980, 3], [2200, 4],
      ];
      schedule.forEach(([delay, idx]) => {
        timers.push(setTimeout(() => {
          spans[idx].classList.add("is-on");
          vals[idx].classList.add("is-on");
        }, delay));
      });

      const start = performance.now();
      const DUR = 2550;
      const track = pane.querySelector(".oai-wf-track");
      const wfBox = pane.querySelector(".oai-waterfall");
      function tick(now) {
        if (active !== "copilot") return;
        const p = Math.min(1, (now - start) / DUR);
        msEl.textContent = `${Math.round(p * 2820).toLocaleString()} ms`;
        tokEl.textContent = tokText.slice(0, Math.floor(p * tokText.length));
        if (track && wfBox) {
          const tr = track.getBoundingClientRect();
          const wr = wfBox.getBoundingClientRect();
          head.style.opacity = "0.85";
          head.style.left = `${(tr.left - wr.left) + p * tr.width}px`;
        }
        if (p < 1) rafs.push(requestAnimationFrame(tick));
      }
      rafs.push(requestAnimationFrame(tick));
    }

    function ensureMatrix() {
      const m = root.querySelector(".oai-matrix");
      if (!m || m.children.length) return;
      for (let i = 0; i < 400; i++) {
        const sq = document.createElement("span");
        sq.className = "oai-sq";
        m.appendChild(sq);
      }
    }

    function runDecisions() {
      resetAll();
      ensureMatrix();
      const pane = root.querySelector('[data-pane="decisions"]');
      const sqs = [...pane.querySelectorAll(".oai-sq")];
      const bus = [...pane.querySelectorAll(".oai-bus-hot")];
      const prims = [...pane.querySelectorAll(".oai-prim")];
      const fills = [...pane.querySelectorAll(".oai-meter-fill")];
      const probs = [...pane.querySelectorAll("[data-p]")];
      const msEl = pane.querySelector("[data-dec-ms]");
      const cntEl = pane.querySelector("[data-dec-cnt]");
      const targets = [0.96, 0.89, 0.82];

      sqs.forEach((s) => s.classList.remove("is-on"));
      bus.forEach((b) => b.classList.remove("is-on"));
      prims.forEach((p) => p.classList.remove("is-on"));
      fills.forEach((f) => { f.style.width = "0%"; });
      probs.forEach((p) => { p.textContent = "0.00"; });
      msEl.textContent = "0 ms";
      cntEl.textContent = "0 / 400";

      if (REDUCED) {
        sqs.forEach((s) => s.classList.add("is-on"));
        bus.forEach((b) => b.classList.add("is-on"));
        prims.forEach((p) => p.classList.add("is-on"));
        fills.forEach((f, i) => { f.style.width = `${targets[i] * 100}%`; });
        probs.forEach((p, i) => { p.textContent = targets[i].toFixed(2); });
        msEl.textContent = "~150 ms";
        cntEl.textContent = "400 / 400";
        return;
      }

      // Crisp column-sweep across all 400 cells
      for (let col = 0; col < 25; col++) {
        timers.push(setTimeout(() => {
          for (let row = 0; row < 16; row++) {
            sqs[row * 25 + col].classList.add("is-on");
          }
          cntEl.textContent = `${(col + 1) * 16} / 400`;
        }, col * 14));
      }

      timers.push(setTimeout(() => {
        bus.forEach((b) => b.classList.add("is-on"));
      }, 260));

      timers.push(setTimeout(() => {
        prims.forEach((p) => p.classList.add("is-on"));
        fills.forEach((f, i) => { f.style.width = `${targets[i] * 100}%`; });
        const start = performance.now();
        function tick(now) {
          if (active !== "decisions") return;
          const t = Math.min(1, (now - start) / 360);
          const e = 1 - Math.pow(1 - t, 3);
          probs.forEach((p, i) => { p.textContent = (targets[i] * e).toFixed(2); });
          msEl.textContent = `~${Math.round(150 * e)} ms`;
          if (t < 1) rafs.push(requestAnimationFrame(tick));
        }
        rafs.push(requestAnimationFrame(tick));
      }, 360));
    }

    function runSkydive() {
      resetAll();
      const pane = root.querySelector('[data-pane="skydive"]');
      const head = pane.querySelector("[data-sky-head]");
      const tEl = pane.querySelector("[data-sky-t]");
      const errEv = pane.querySelector("[data-ev-err]");
      const okEv = pane.querySelector("[data-ev-ok]");
      const track = pane.querySelector(".oai-tl-track");
      const wrap = pane.querySelector(".oai-timeline-wrap");

      errEv.classList.remove("is-on");
      okEv.classList.remove("is-on");
      tEl.textContent = "0.0 s";

      if (REDUCED) {
        errEv.classList.add("is-on");
        okEv.classList.add("is-on");
        tEl.textContent = "4.0 s";
        head.style.opacity = "0";
        return;
      }

      const start = performance.now();
      const DUR = 3200;
      function tick(now) {
        if (active !== "skydive") return;
        const p = Math.min(1, (now - start) / DUR);
        const sec = p * 4.0;
        tEl.textContent = `${sec.toFixed(1)} s`;
        if (track && wrap) {
          const tr = track.getBoundingClientRect();
          const wr = wrap.getBoundingClientRect();
          head.style.opacity = "0.9";
          head.style.left = `${(tr.left - wr.left) + p * tr.width}px`;
        }
        if (p >= 0.36) errEv.classList.add("is-on");
        if (p >= 0.54) okEv.classList.add("is-on");
        if (p < 1) rafs.push(requestAnimationFrame(tick));
      }
      rafs.push(requestAnimationFrame(tick));
    }

    function go(tab) {
      active = tab;
      panes.forEach((p) => p.classList.toggle("is-active", p.dataset.pane === tab));
      if (tab === "copilot") runCopilot();
      else if (tab === "decisions") runDecisions();
      else runSkydive();
    }

    wireTabs(tabs, go);
    replay.addEventListener("click", () => go(active));
    observeOnce(root, () => go("copilot"));
  }

  /* ---------------------------------------------------------
     FIG 02: Pure OpenAI Publication Chart (OSWorld)
     --------------------------------------------------------- */
  const OSW_A = [
    { x: 2024.25, y: 12.24, label: "GPT-4V", date: "Apr 2024", approx: false, note: "OSWorld 1.0 launch" },
    { x: 2024.75, y: 22.0,  label: "Claude 3.5 Sonnet", date: "Oct 2024", approx: false, note: "Turn-based loop" },
    { x: 2025.00, y: 38.1,  label: "OpenAI Operator (CUA)", date: "Jan 2025", approx: false, note: "Computer-Using Agent" },
    { x: 2025.85, y: 66.3,  label: "Claude Opus 4.5", date: "Late 2025*", approx: true, note: "Approx. period in draft" },
    { x: 2026.10, y: 72.7,  label: "Claude Opus 4.6", date: "Early 2026*", approx: true, note: "Above 72.36% baseline" },
    { x: 2026.22, y: 75.0,  label: "GPT-5.4", date: "Early 2026*", approx: true, note: "Approx. period in draft" },
    { x: 2026.50, y: 86.0,  label: "Claude Fable 5", date: "Jul 2026", approx: false, note: "Saturates original suite" },
  ];

  const OSW_B = [
    { x: 0.0,  y: 65.7, label: "GPT-5.6 Sol", date: "Aug 2026", anchor: false, note: "OSWorld 2.0 partial credit" },
    { x: 1.0,  y: 72.6, label: "GPT-6 Astra", date: "Sep 2026†", anchor: true, note: "~40 min/task; 79.5% offline" },
    { x: 2.0,  y: 74.2, label: "GPT-6.1 Terra", date: "Oct 2026†", anchor: true, note: "~11 min loop; ~2 min Skydive" },
    { x: 2.88, y: 87.2, label: "Claude Opus 5.5", date: "By Nov 2026", anchor: false, note: "Partial credit (Anthropic, 2026)" },
    { x: 3.12, y: 89.3, label: "Claude Fable 5.2", date: "Nov 2026", anchor: false, note: "Partial credit (Anthropic, 2026)" },
  ];

  const fmtPct = (v) => `${Number(v) % 1 === 0 ? v.toFixed(1) : v}%`;

  function showTip(tip, box, clientX, clientY, html) {
    tip.innerHTML = html;
    tip.classList.add("is-show");
    const br = box.getBoundingClientRect();
    let left = clientX - br.left + 12;
    let top = clientY - br.top - 12;
    const tw = tip.offsetWidth || 170;
    const th = tip.offsetHeight || 64;
    if (left + tw > br.width - 8) left = clientX - br.left - tw - 12;
    if (top < 6) top = 6;
    if (top + th > br.height - 6) top = br.height - th - 6;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function initOSWorld(root) {
    const grid = root.querySelector(".oai-osw-grid");
    const tabs = root.querySelector(".oai-tabs");
    const gapChk = root.querySelector("[data-oai-gap]");
    const pA = root.querySelector(".oai-osw-a");
    const pB = root.querySelector(".oai-osw-b");

    // Panel A
    const sA = pA.querySelector("svg"), tA = pA.querySelector(".oai-tip");
    const W = 440, H = 258, pad = { l: 38, r: 14, t: 18, b: 32 };
    const sxA = (v) => pad.l + ((v - 2024.1) / (2026.7 - 2024.1)) * (W - pad.l - pad.r);
    const syA = (v) => pad.t + (1 - v / 100) * (H - pad.t - pad.b);

    [0, 25, 50, 75, 100].forEach((k) => {
      const y = syA(k);
      svgEl("line", { x1: pad.l, x2: W - pad.r, y1: y, y2: y, stroke: k === 0 ? "#0d0d0d" : "#ededed", "stroke-width": 1 }, sA);
      const t = svgEl("text", { x: pad.l - 6, y: y + 3, "text-anchor": "end", fill: "#6e6e6e", "font-size": 9.5, "font-family": "ui-monospace, monospace" }, sA);
      t.textContent = `${k}%`;
    });
    [[2024.25, "Apr '24"], [2024.75, "Oct '24"], [2025.25, "Apr '25"], [2025.75, "Oct '25"], [2026.25, "Apr '26"]].forEach(([xv, lbl]) => {
      const t = svgEl("text", { x: sxA(xv), y: H - 10, "text-anchor": "middle", fill: "#6e6e6e", "font-size": 9.2, "font-family": "ui-monospace, monospace" }, sA);
      t.textContent = lbl;
    });

    const hy = syA(72.36);
    svgEl("line", { x1: pad.l, x2: W - pad.r, y1: hy, y2: hy, stroke: "#991b1b", "stroke-width": 1, "stroke-dasharray": "4 3" }, sA);
    const ht = svgEl("text", { x: pad.l + 3, y: hy - 5, fill: "#991b1b", "font-size": 8.6, "font-family": "ui-monospace, monospace", "font-weight": 700 }, sA);
    ht.textContent = "HUMAN BASELINE 72.36%";

    const dA = OSW_A.map((p, i) => `${i === 0 ? "M" : "L"}${sxA(p.x).toFixed(1)},${syA(p.y).toFixed(1)}`).join(" ");
    const lineA = svgEl("path", { d: dA, fill: "none", stroke: "#0d0d0d", "stroke-width": 2, class: "oai-draw" }, sA);
    const cxA = svgEl("line", { x1: 0, x2: 0, y1: pad.t, y2: H - pad.b, stroke: "#0d0d0d", "stroke-width": 0.8, "stroke-dasharray": "2 2", opacity: 0 }, sA);
    const ptsA = OSW_A.map((p) => svgEl("circle", {
      cx: sxA(p.x), cy: syA(p.y), r: 3.6,
      fill: p.approx ? "#ffffff" : "#0d0d0d", stroke: "#0d0d0d", "stroke-width": 1.6, opacity: 0,
    }, sA));
    svgEl("text", { x: sxA(2024.25), y: syA(12.24) - 9, fill: "#0d0d0d", "font-size": 9, "font-family": "ui-monospace, monospace", "font-weight": 700 }, sA).textContent = "12.24%";
    svgEl("text", { x: sxA(2026.5), y: syA(86.0) - 9, "text-anchor": "end", fill: "#0d0d0d", "font-size": 9, "font-family": "ui-monospace, monospace", "font-weight": 700 }, sA).textContent = "86.0%";

    const hitA = svgEl("rect", { x: pad.l, y: pad.t, width: W - pad.l - pad.r, height: H - pad.t - pad.b, fill: "transparent", style: "cursor:crosshair" }, sA);
    hitA.addEventListener("mousemove", (ev) => {
      const r = sA.getBoundingClientRect();
      const mx = ((ev.clientX - r.left) / r.width) * W;
      let best = OSW_A[0], bd = Infinity;
      OSW_A.forEach((p) => { const d = Math.abs(sxA(p.x) - mx); if (d < bd) { bd = d; best = p; } });
      cxA.setAttribute("x1", sxA(best.x)); cxA.setAttribute("x2", sxA(best.x)); cxA.setAttribute("opacity", 1);
      const diff = (best.y - 72.36).toFixed(1);
      showTip(tA, pA, ev.clientX, ev.clientY,
        `<div class="oai-tip-h">${best.label}</div>
         <div class="oai-tip-v">${fmtPct(best.y)}</div>
         <div class="oai-tip-m">${best.date} · ${best.y >= 72.36 ? "+" : ""}${diff} pp vs. human</div>
         <div class="oai-tip-m">${best.note}</div>`);
    });
    hitA.addEventListener("mouseleave", () => { cxA.setAttribute("opacity", 0); tA.classList.remove("is-show"); });

    // Panel B
    const sB = pB.querySelector("svg"), tB = pB.querySelector(".oai-tip");
    const Wb = 410, pb = { l: 36, r: 10, t: 18, b: 32 };
    const sxB = (v) => pb.l + ((v + 0.35) / (4.42 + 0.35)) * (Wb - pb.l - pb.r);
    const syB = (v) => pb.t + (1 - (v - 25) / 77) * (H - pb.t - pb.b);

    [30, 45, 60, 75, 90].forEach((k) => {
      const y = syB(k);
      svgEl("line", { x1: pb.l, x2: Wb - pb.r, y1: y, y2: y, stroke: "#ededed", "stroke-width": 1 }, sB);
      const t = svgEl("text", { x: pb.l - 6, y: y + 3, "text-anchor": "end", fill: "#6e6e6e", "font-size": 9.5, "font-family": "ui-monospace, monospace" }, sB);
      t.textContent = `${k}%`;
    });

    const sxStrip = sxB(3.55);
    svgEl("rect", { x: sxStrip, y: pb.t, width: Wb - pb.r - sxStrip, height: H - pb.t - pb.b, fill: "#fafafa" }, sB);
    svgEl("line", { x1: sxStrip, x2: sxStrip, y1: pb.t, y2: H - pb.b, stroke: "#d4d4d4", "stroke-width": 1 }, sB);
    svgEl("text", { x: sxB(4.0), y: pb.t + 11, "text-anchor": "middle", fill: "#6e6e6e", "font-size": 8, "font-family": "ui-monospace, monospace", "font-weight": 700 }, sB).textContent = "OPUS 5*";

    [[0, "Aug '26"], [1, "Sep '26†"], [2, "Oct '26†"], [3, "Nov '26"], [4.0, "Strict"]].forEach(([xv, lbl]) => {
      const t = svgEl("text", { x: sxB(xv), y: H - 10, "text-anchor": "middle", fill: "#6e6e6e", "font-size": 9, "font-family": "ui-monospace, monospace" }, sB);
      t.textContent = lbl;
    });

    const dB = OSW_B.map((p, i) => `${i === 0 ? "M" : "L"}${sxB(p.x).toFixed(1)},${syB(p.y).toFixed(1)}`).join(" ");
    const lineB = svgEl("path", { d: dB, fill: "none", stroke: "#0f766e", "stroke-width": 2, class: "oai-draw" }, sB);

    const ax = sxB(1.0), ay = syB(79.5);
    svgEl("line", { x1: ax, x2: ax, y1: syB(72.6), y2: ay, stroke: "#6e6e6e", "stroke-width": 1, "stroke-dasharray": "2 2" }, sB);
    const dia = svgEl("rect", { x: ax - 3.2, y: ay - 3.2, width: 6.4, height: 6.4, fill: "#0d0d0d", transform: `rotate(45 ${ax} ${ay})`, opacity: 0 }, sB);
    svgEl("text", { x: ax, y: ay - 9, "text-anchor": "middle", fill: "#0d0d0d", "font-size": 8.4, "font-family": "ui-monospace, monospace", "font-weight": 700 }, sB).textContent = "79.5% (2.1)";

    const gapG = svgEl("g", { style: "transition:opacity 0.25s ease" }, sB);
    const gx = sxB(4.0);
    svgEl("line", { x1: gx, x2: gx, y1: syB(77.67), y2: syB(44.33), stroke: "#991b1b", "stroke-width": 1.4, "stroke-dasharray": "3 2" }, gapG);
    svgEl("circle", { cx: gx, cy: syB(77.67), r: 3.6, fill: "#0f766e" }, gapG);
    svgEl("rect", { x: gx - 3.5, y: syB(44.33) - 3.5, width: 7, height: 7, fill: "#ffffff", stroke: "#991b1b", "stroke-width": 1.6 }, gapG);
    svgEl("text", { x: gx, y: syB(77.67) - 8, "text-anchor": "middle", fill: "#0f766e", "font-size": 8.5, "font-family": "ui-monospace, monospace", "font-weight": 700 }, gapG).textContent = "77.67%";
    svgEl("text", { x: gx, y: syB(44.33) + 15, "text-anchor": "middle", fill: "#991b1b", "font-size": 8.5, "font-family": "ui-monospace, monospace", "font-weight": 700 }, gapG).textContent = "44.33%";
    svgEl("text", { x: gx, y: syB(61.0) + 3, "text-anchor": "middle", fill: "#991b1b", "font-size": 7.8, "font-family": "ui-monospace, monospace", "font-weight": 700 }, gapG).textContent = "-33.3pp";

    const cxB = svgEl("line", { x1: 0, x2: 0, y1: pb.t, y2: H - pb.b, stroke: "#0d0d0d", "stroke-width": 0.8, "stroke-dasharray": "2 2", opacity: 0 }, sB);
    const ptsB = OSW_B.map((p) => svgEl("circle", {
      cx: sxB(p.x), cy: syB(p.y), r: 3.6,
      fill: p.anchor ? "#ffffff" : "#0f766e", stroke: "#0f766e", "stroke-width": 1.6, opacity: 0,
    }, sB));
    svgEl("text", { x: sxB(3.12), y: syB(89.3) - 9, "text-anchor": "middle", fill: "#0f766e", "font-size": 8.8, "font-family": "ui-monospace, monospace", "font-weight": 700 }, sB).textContent = "89.3%";

    const hB = [
      ...OSW_B,
      { x: 1.0, y: 79.5, label: "GPT-6 Astra (2.1 offline)", date: "Sep 2026†", note: "~40 min/task average" },
      { x: 4.0, y: 77.67, label: "Claude Opus 5 (partial)", date: "Undated*", note: "OSWorld 2.0 v2.1 partial credit" },
      { x: 4.0, y: 44.33, label: "Claude Opus 5 (strict)", date: "Undated*", note: "Strict end-to-end (-33.34 pp)" },
    ];
    const hitB = svgEl("rect", { x: pb.l, y: pb.t, width: Wb - pb.l - pb.r, height: H - pb.t - pb.b, fill: "transparent", style: "cursor:crosshair" }, sB);
    hitB.addEventListener("mousemove", (ev) => {
      const r = sB.getBoundingClientRect();
      const mx = ((ev.clientX - r.left) / r.width) * Wb;
      const my = ((ev.clientY - r.top) / r.height) * H;
      let best = hB[0], bd = Infinity;
      hB.forEach((p) => { const d = Math.hypot(sxB(p.x) - mx, (syB(p.y) - my) * 0.6); if (d < bd) { bd = d; best = p; } });
      cxB.setAttribute("x1", sxB(best.x)); cxB.setAttribute("x2", sxB(best.x)); cxB.setAttribute("opacity", 1);
      showTip(tB, pB, ev.clientX, ev.clientY,
        `<div class="oai-tip-h">${best.label}</div>
         <div class="oai-tip-v" style="color:${best.label.includes("strict") ? "#991b1b" : "#0f766e"}">${fmtPct(best.y)}</div>
         <div class="oai-tip-m">${best.date}</div>
         <div class="oai-tip-m">${best.note}</div>`);
    });
    hitB.addEventListener("mouseleave", () => { cxB.setAttribute("opacity", 0); tB.classList.remove("is-show"); });

    function draw() {
      const lA = lineA.getTotalLength(), lB = lineB.getTotalLength();
      if (REDUCED) {
        ptsA.forEach((p) => p.setAttribute("opacity", 1));
        ptsB.forEach((p) => p.setAttribute("opacity", 1));
        dia.setAttribute("opacity", 1);
        return;
      }
      lineA.style.strokeDasharray = `${lA}`; lineA.style.strokeDashoffset = `${lA}`;
      lineB.style.strokeDasharray = `${lB}`; lineB.style.strokeDashoffset = `${lB}`;
      requestAnimationFrame(() => {
        lineA.style.strokeDashoffset = "0";
        lineB.style.strokeDashoffset = "0";
        ptsA.forEach((p, i) => setTimeout(() => p.setAttribute("opacity", 1), 120 + i * 110));
        ptsB.forEach((p, i) => setTimeout(() => p.setAttribute("opacity", 1), 180 + i * 130));
        setTimeout(() => dia.setAttribute("opacity", 1), 460);
      });
    }

    wireTabs(tabs, (m) => {
      grid.classList.remove("mode-a", "mode-b");
      if (m === "a") grid.classList.add("mode-a");
      if (m === "b") grid.classList.add("mode-b");
    });
    gapChk.addEventListener("change", () => { gapG.style.opacity = gapChk.checked ? "1" : "0.12"; });
    observeOnce(root, draw);
  }

  /* ---------------------------------------------------------
     FIG 03: Telemetry Runtime Race
     --------------------------------------------------------- */
  function initRace(root) {
    const playBtn = root.querySelector("[data-race-play]");
    const clock = root.querySelector("[data-race-clock]");
    const scrub = root.querySelector("[data-race-scrub]");
    const pctEl = root.querySelector("[data-race-pct]");
    const lanes = [...root.querySelectorAll(".oai-lane")].map((node) => ({
      node,
      target: Number(node.dataset.minutes),
      fill: node.querySelector(".oai-lane-fill"),
      val: node.querySelector(".oai-lane-val"),
    }));

    const MAX = 96, DUR = 6200;
    let cur = 0, playing = false, raf = null, t0 = 0, m0 = 0;

    function fmt(m) {
      const w = Math.floor(m), s = Math.floor((m - w) * 60);
      return `${String(w).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function render(m) {
      cur = Math.max(0, Math.min(MAX, m));
      clock.textContent = fmt(cur);
      scrub.value = String(cur.toFixed(2));
      pctEl.textContent = `${Math.round((cur / MAX) * 100)}%`;
      lanes.forEach((l) => {
        const clamped = Math.min(cur, l.target);
        l.fill.style.width = `${(clamped / MAX) * 100}%`;
        const done = cur >= l.target - 0.02;
        l.node.classList.toggle("is-done", done);
        l.val.textContent = done ? `DONE ${l.target}m` : `${clamped.toFixed(1)}m`;
      });
    }

    function stop() {
      playing = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      playBtn.textContent = cur >= MAX ? "Replay" : "Play";
    }

    function step(now) {
      if (!playing) return;
      const next = m0 + ((now - t0) / DUR) * MAX;
      if (next >= MAX) { render(MAX); stop(); return; }
      render(next);
      raf = requestAnimationFrame(step);
    }

    function toggle() {
      if (playing) { stop(); return; }
      if (cur >= MAX - 0.1) cur = 0;
      m0 = cur; t0 = performance.now(); playing = true;
      playBtn.textContent = "Pause";
      raf = requestAnimationFrame(step);
    }

    playBtn.addEventListener("click", toggle);
    scrub.addEventListener("input", () => { stop(); render(Number(scrub.value)); });
    if (REDUCED) render(MAX);
    else {
      render(0);
      observeOnce(root, () => setTimeout(() => { if (cur === 0 && !playing) toggle(); }, 220));
    }
  }

  /* ---------------------------------------------------------
     FIG 04: Flat Confidence Band Explorer
     --------------------------------------------------------- */
  function initThresholds(root) {
    const dist = root.querySelector(".oai-dist");
    const sR = root.querySelector("[data-s-rej]");
    const sV = root.querySelector("[data-s-rev]");
    const sA = root.querySelector("[data-s-app]");
    const vR = root.querySelector("[data-v-rej]");
    const vV = root.querySelector("[data-v-rev]");
    const vA = root.querySelector("[data-v-app]");
    const reset = root.querySelector("[data-thresh-reset]");

    const scores = [];
    let seed = 4219;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 60; i++) {
      const r = rand();
      let p;
      if (r < 0.22) p = rand() * 0.09;
      else if (r < 0.42) p = 0.09 + rand() * 0.34;
      else if (r < 0.72) p = 0.42 + rand() * 0.51;
      else p = 0.93 + rand() * 0.07;
      scores.push({ p: Number(p.toFixed(3)), row: i % 6 });
    }

    const dots = scores.map((s) => {
      const d = document.createElement("span");
      d.className = "oai-case";
      d.style.left = `${(s.p * 100).toFixed(2)}%`;
      d.title = `Illustrative score: ${s.p.toFixed(2)}`;
      dist.appendChild(d);
      return { node: d, p: s.p, row: s.row };
    });

    function paint() {
      let r = Number(sR.value), m = Number(sV.value), a = Number(sA.value);
      if (m < r + 0.05) { m = Math.min(0.85, r + 0.05); sV.value = m.toFixed(2); }
      if (a < m + 0.05) { a = Math.min(0.99, m + 0.05); sA.value = a.toFixed(2); }
      vR.textContent = r.toFixed(2); vV.textContent = m.toFixed(2); vA.textContent = a.toFixed(2);

      const cuts = [["rej", r], ["rev", m], ["app", a]];
      cuts.forEach(([k, val]) => {
        root.querySelector(`[data-cut="${k}"]`).style.left = `${val * 100}%`;
        root.querySelector(`[data-cl="${k}"]`).textContent = val.toFixed(2);
      });

      const zones = [
        ["rej", 0, r * 100, "rgba(153,27,27,0.06)", "AUTO-CLOSE", "CLOSE"],
        ["mid", r * 100, (m - r) * 100, "rgba(0,0,0,0.025)", "POLICY GAP", "GAP"],
        ["rev", m * 100, (a - m) * 100, "rgba(180,83,9,0.07)", "HUMAN REVIEW", "REVIEW"],
        ["app", a * 100, (1 - a) * 100, "rgba(15,118,110,0.08)", "AUTO-RUN", "AUTO"],
      ];
      zones.forEach(([k, left, w, bg, full, short]) => {
        const z = root.querySelector(`[data-zone="${k}"]`);
        const l = root.querySelector(`[data-zlbl="${k}"]`);
        z.style.left = `${left}%`; z.style.width = `${w}%`; z.style.background = bg;
        l.style.left = `${left}%`; l.style.width = `${w}%`;
        l.textContent = w >= 16 ? full : w >= 8 ? short : "";
      });

      let cR = 0, cM = 0, cV = 0, cA = 0;
      dots.forEach((d) => {
        let col, top;
        if (d.p < r) { cR++; col = "#991b1b"; top = 16 + d.row * 16; }
        else if (d.p < m) { cM++; col = "#737373"; top = 22 + d.row * 15; }
        else if (d.p < a) { cV++; col = "#b45309"; top = 18 + d.row * 16; }
        else { cA++; col = "#0f766e"; top = 16 + d.row * 16; }
        d.node.style.background = col;
        d.node.style.top = `${top}px`;
      });

      const pct = (n) => `${Math.round((n / dots.length) * 100)}%`;
      root.querySelector("[data-k-rej]").textContent = pct(cR);
      root.querySelector("[data-k-mid]").textContent = pct(cM);
      root.querySelector("[data-k-rev]").textContent = pct(cV);
      root.querySelector("[data-k-auto]").textContent = pct(cA);
    }

    [sR, sV, sA].forEach((s) => s.addEventListener("input", paint));
    reset.addEventListener("click", () => { sR.value = "0.05"; sV.value = "0.40"; sA.value = "0.95"; paint(); });
    paint();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('[data-oai="arch"]').forEach(initArch);
    document.querySelectorAll('[data-oai="osworld"]').forEach(initOSWorld);
    document.querySelectorAll('[data-oai="race"]').forEach(initRace);
    document.querySelectorAll('[data-oai="thresholds"]').forEach(initThresholds);
  });
})();
