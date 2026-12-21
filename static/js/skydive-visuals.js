/* Interactive research visuals for "The Rise of OpenAI Skydive and the Impact of Decision Models on the Workforce"
 * All benchmark data points match the verified paper figures exactly.
 * The confidence-band dot plot is explicitly marked as an illustrative simulation.
 */
(() => {
  "use strict";

  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function updateSegPill(group) {
    const pill = group.querySelector(".skv-seg-pill");
    const active = group.querySelector('button[aria-selected="true"]');
    if (!pill || !active) return;
    const gr = group.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    pill.style.width = `${ar.width}px`;
    pill.style.transform = `translateX(${ar.left - gr.left - 3}px)`;
  }

  function wireSeg(group, onChange) {
    const buttons = [...group.querySelectorAll("button")];
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        updateSegPill(group);
        onChange(btn.dataset.value);
      });
    });
    requestAnimationFrame(() => updateSegPill(group));
    window.addEventListener("resize", () => updateSegPill(group));
  }

  function observeOnce(node, cb) {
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
    io.observe(node);
  }

  /* ---------------------------------------------------------
     1. Architecture Motion Comparison
     --------------------------------------------------------- */
  function initArchWidget(root) {
    const seg = root.querySelector(".skv-seg");
    const panes = [...root.querySelectorAll(".skv-arch-pane")];
    const replayBtn = root.querySelector("[data-skv-arch-replay]");
    let currentTab = "copilot";
    let timers = [];

    function clearTimers() {
      timers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      timers = [];
    }

    function runCopilot() {
      clearTimers();
      const pane = root.querySelector('[data-pane="copilot"]');
      const nodes = [...pane.querySelectorAll(".skv-node")];
      const tokEl = pane.querySelector("[data-tok]");
      const parseEl = pane.querySelector("[data-parse]");
      const schemaEl = pane.querySelector("[data-schema]");
      const retryEl = pane.querySelector("[data-retry]");
      const actEl = pane.querySelector("[data-act]");
      const bar = pane.querySelector(".skv-track-fill");
      const lat = pane.querySelector("[data-lat]");

      nodes.forEach((n) => n.classList.remove("is-hot", "is-warn"));
      tokEl.textContent = "";
      parseEl.textContent = "waiting...";
      schemaEl.textContent = "waiting...";
      retryEl.textContent = "idle";
      actEl.textContent = "blocked";
      bar.style.width = "0%";
      lat.textContent = "0 ms";

      const sample = '{"route":"billing_t2","ok":tr';
      let i = 0;
      nodes[0].classList.add("is-hot");

      if (REDUCED) {
        tokEl.textContent = '{"route":"billing_t2"}';
        parseEl.textContent = "JSON parsed";
        schemaEl.textContent = "valid";
        retryEl.textContent = "1 retry";
        actEl.textContent = "queued";
        bar.style.width = "100%";
        lat.textContent = "~2,800 ms (var.)";
        return;
      }

      const typeTimer = setInterval(() => {
        i += 1;
        tokEl.innerHTML = sample.slice(0, i) + '<span class="skv-cursor"></span>';
        const ms = Math.round(i * 46);
        lat.textContent = `${ms} ms`;
        bar.style.width = `${Math.min(48, (i / sample.length) * 48)}%`;
        if (i >= sample.length) {
          clearInterval(typeTimer);
          nodes[0].classList.remove("is-hot");
          nodes[1].classList.add("is-hot");
          parseEl.textContent = "JSON.parse()...";
          timers.push(setTimeout(() => {
            nodes[1].classList.remove("is-hot");
            nodes[1].classList.add("is-warn");
            parseEl.textContent = "SyntaxError: EOF";
            nodes[2].classList.add("is-warn");
            schemaEl.textContent = "schema fail";
            nodes[3].classList.add("is-warn");
            retryEl.textContent = "retry #1...";
            bar.style.width = "72%";
            lat.textContent = "1,940 ms";
          }, 520));
          timers.push(setTimeout(() => {
            nodes.forEach((n) => n.classList.remove("is-warn", "is-hot"));
            tokEl.textContent = '{"route":"billing_t2","ok":true}';
            parseEl.textContent = "parsed OK";
            schemaEl.textContent = "valid";
            retryEl.textContent = "recovered";
            nodes[4].classList.add("is-hot");
            actEl.textContent = "dispatch (no conf.)";
            bar.style.width = "100%";
            lat.textContent = "2,820 ms";
          }, 1480));
        }
      }, 36);
      timers.push(typeTimer);
    }

    function initDecisionsDots() {
      const grid = root.querySelector(".skv-matrix-dots");
      if (!grid || grid.children.length) return;
      for (let i = 0; i < 64; i++) {
        const d = document.createElement("span");
        d.className = "skv-mdot";
        grid.appendChild(d);
      }
    }

    function runDecisions() {
      clearTimers();
      initDecisionsDots();
      const pane = root.querySelector('[data-pane="decisions"]');
      const dots = [...pane.querySelectorAll(".skv-mdot")];
      const pulses = [...pane.querySelectorAll(".skv-fan-pulse")];
      const prims = [...pane.querySelectorAll(".skv-prim")];
      const bars = [...pane.querySelectorAll(".skv-bar-fg")];
      const probs = [...pane.querySelectorAll(".skv-prob")];
      const lat = pane.querySelector("[data-dec-lat]");

      dots.forEach((d) => d.classList.remove("is-on"));
      pulses.forEach((p) => { p.classList.remove("is-firing"); void p.offsetWidth; });
      prims.forEach((p) => p.classList.remove("is-lit"));
      bars.forEach((b) => { b.style.width = "0%"; });
      probs.forEach((pr) => { pr.textContent = "0.00"; });
      lat.textContent = "0 ms";

      const targets = [
        { val: 0.96, txt: "0.96" },
        { val: 0.89, txt: "0.89" },
        { val: 0.82, txt: "0.82" },
      ];

      if (REDUCED) {
        dots.forEach((d) => d.classList.add("is-on"));
        prims.forEach((p) => p.classList.add("is-lit"));
        bars.forEach((b, idx) => { b.style.width = `${targets[idx].val * 100}%`; });
        probs.forEach((pr, idx) => { pr.textContent = targets[idx].txt; });
        lat.textContent = "~150 ms";
        return;
      }

      timers.push(setTimeout(() => {
        pulses.forEach((p) => p.classList.add("is-firing"));
        dots.forEach((d, idx) => {
          timers.push(setTimeout(() => d.classList.add("is-on"), (idx % 16) * 18));
        });
      }, 120));

      timers.push(setTimeout(() => {
        prims.forEach((p) => p.classList.add("is-lit"));
        bars.forEach((b, idx) => { b.style.width = `${targets[idx].val * 100}%`; });
        const start = performance.now();
        function tick(now) {
          const t = Math.min(1, (now - start) / 420);
          const ease = 1 - Math.pow(1 - t, 3);
          probs.forEach((pr, idx) => {
            pr.textContent = (targets[idx].val * ease).toFixed(2);
          });
          lat.textContent = `~${Math.round(150 * ease)} ms`;
          if (t < 1 && currentTab === "decisions") requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }, 360));
    }

    function runSkydive() {
      clearTimers();
      const pane = root.querySelector('[data-pane="skydive"]');
      const veil = pane.querySelector(".skv-blind-veil");
      const loopPtr = pane.querySelector("[data-ptr-loop]");
      const livePtr = pane.querySelector("[data-ptr-live]");
      const loopTarget = pane.querySelector("[data-tgt-loop]");
      const liveTarget = pane.querySelector("[data-tgt-live]");
      const loopSpin = pane.querySelector("[data-spin-loop]");
      const liveSpin = pane.querySelector("[data-spin-live]");
      const loopStatus = pane.querySelector("[data-st-loop]");
      const liveStatus = pane.querySelector("[data-st-live]");

      veil.classList.remove("is-on");
      loopTarget.classList.remove("is-err", "is-ok");
      liveTarget.classList.remove("is-err", "is-ok");
      loopSpin.classList.remove("is-done");
      liveSpin.classList.remove("is-done");
      loopStatus.textContent = "Loading...";
      liveStatus.textContent = "Waiting for spinner...";
      loopPtr.style.transform = "translate(36px, 28px)";
      livePtr.style.transform = "translate(36px, 28px)";

      if (REDUCED) {
        loopTarget.classList.add("is-err");
        loopStatus.textContent = "Misclick on stale frame";
        liveSpin.classList.add("is-done");
        liveTarget.classList.add("is-ok");
        liveStatus.textContent = "Clicked cleanly";
        return;
      }

      // Live WebRTC watches the spinner settle, then clicks cleanly
      timers.push(setTimeout(() => {
        livePtr.style.transform = "translate(150px, 118px)";
      }, 280));
      timers.push(setTimeout(() => {
        liveSpin.classList.add("is-done");
        liveTarget.classList.add("is-ok");
        liveStatus.textContent = "Ready -> submitted";
      }, 1550));

      // Screenshot loop goes blind between snaps and clicks too early
      timers.push(setTimeout(() => {
        veil.classList.add("is-on");
      }, 420));
      timers.push(setTimeout(() => {
        veil.classList.remove("is-on");
        loopPtr.style.transform = "translate(148px, 116px)";
        loopTarget.classList.add("is-err");
        loopStatus.textContent = "Premature click (spinner active)";
      }, 1100));
      timers.push(setTimeout(() => {
        veil.classList.add("is-on");
      }, 1820));
      timers.push(setTimeout(() => {
        veil.classList.remove("is-on");
        loopSpin.classList.add("is-done");
      }, 2550));
    }

    function activate(tab) {
      currentTab = tab;
      panes.forEach((p) => p.classList.toggle("is-active", p.dataset.pane === tab));
      if (tab === "copilot") runCopilot();
      else if (tab === "decisions") runDecisions();
      else runSkydive();
    }

    wireSeg(seg, activate);
    if (replayBtn) replayBtn.addEventListener("click", () => activate(currentTab));
    observeOnce(root, () => activate("copilot"));
  }

  /* ---------------------------------------------------------
     2. OSWorld Interactive Time Series Explorer
     --------------------------------------------------------- */
  const OSW_A = [
    { x: 2024.25, y: 12.24, label: "GPT-4V", date: "Apr 2024", approx: false, note: "OSWorld 1.0 launch" },
    { x: 2024.75, y: 22.0,  label: "Claude 3.5 Sonnet", date: "Oct 2024", approx: false, note: "Turn-based loop" },
    { x: 2025.00, y: 38.1,  label: "OpenAI Operator (CUA)", date: "Jan 2025", approx: false, note: "Computer-Using Agent" },
    { x: 2025.85, y: 66.3,  label: "Claude Opus 4.5", date: "Late 2025*", approx: true, note: "Approximate period in draft" },
    { x: 2026.10, y: 72.7,  label: "Claude Opus 4.6", date: "Early 2026*", approx: true, note: "Clears 72.36% human baseline" },
    { x: 2026.22, y: 75.0,  label: "GPT-5.4", date: "Early 2026*", approx: true, note: "Approximate period in draft" },
    { x: 2026.50, y: 86.0,  label: "Claude Fable 5", date: "Jul 2026", approx: false, note: "Saturates original suite" },
  ];

  const OSW_B = [
    { x: 0.0,  y: 65.7, label: "GPT-5.6 Sol", date: "Aug 2026", anchor: false, note: "OSWorld 2.0 partial credit" },
    { x: 1.0,  y: 72.6, label: "GPT-6 Astra", date: "Sep 2026†", anchor: true, note: "~40 min/task; 79.5% on 2.1 offline" },
    { x: 2.0,  y: 74.2, label: "GPT-6.1 Terra", date: "Oct 2026†", anchor: true, note: "~11 min loop; ~2 min on Skydive" },
    { x: 2.88, y: 87.2, label: "Claude Opus 5.5", date: "By Nov 2026", anchor: false, note: "Partial credit (Anthropic, 2026)" },
    { x: 3.12, y: 89.3, label: "Claude Fable 5.2", date: "Nov 2026", anchor: false, note: "Partial credit (Anthropic, 2026)" },
  ];

  function showTip(tip, container, clientX, clientY, html) {
    tip.innerHTML = html;
    tip.classList.add("is-show");
    const cr = container.getBoundingClientRect();
    let left = clientX - cr.left + 14;
    let top = clientY - cr.top - 14;
    const tw = tip.offsetWidth || 180;
    const th = tip.offsetHeight || 72;
    if (left + tw > cr.width - 6) left = clientX - cr.left - tw - 14;
    if (top < 6) top = 6;
    if (top + th > cr.height - 6) top = cr.height - th - 6;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function initOSWorld(root) {
    const grid = root.querySelector(".skv-osw-grid");
    const seg = root.querySelector(".skv-seg");
    const gapToggle = root.querySelector("[data-skv-gap-toggle]");
    const panelA = root.querySelector(".skv-osw-panel-a");
    const panelB = root.querySelector(".skv-osw-panel-b");

    // --- Render Panel A ---
    const svgA = panelA.querySelector("svg");
    const tipA = panelA.querySelector(".skv-tooltip");
    const W = 440, H = 265, pad = { l: 40, r: 16, t: 18, b: 34 };
    const xMinA = 2024.1, xMaxA = 2026.7;
    const sxA = (v) => pad.l + ((v - xMinA) / (xMaxA - xMinA)) * (W - pad.l - pad.r);
    const syA = (v) => pad.t + (1 - v / 100) * (H - pad.t - pad.b);

    [0, 25, 50, 75, 100].forEach((tick) => {
      const y = syA(tick);
      el("line", { x1: pad.l, x2: W - pad.r, y1: y, y2: y, stroke: "#e4ebf2", "stroke-width": 1 }, svgA);
      const t = el("text", { x: pad.l - 7, y: y + 3.5, "text-anchor": "end", fill: "#62707e", "font-size": 10 }, svgA);
      t.textContent = `${tick}%`;
    });
    [
      [2024.25, "Apr '24"],
      [2024.75, "Oct '24"],
      [2025.25, "Apr '25"],
      [2025.75, "Oct '25"],
      [2026.25, "Apr '26"],
    ].forEach(([xv, lbl]) => {
      const t = el("text", { x: sxA(xv), y: H - 10, "text-anchor": "middle", fill: "#62707e", "font-size": 10 }, svgA);
      t.textContent = lbl;
    });

    // Human baseline
    const hby = syA(72.36);
    el("line", { x1: pad.l, x2: W - pad.r, y1: hby, y2: hby, stroke: "#a33232", "stroke-width": 1.35, "stroke-dasharray": "5 4" }, svgA);
    const hbt = el("text", { x: pad.l + 4, y: hby - 6, fill: "#a33232", "font-size": 9.8, "font-style": "italic", "font-weight": 600 }, svgA);
    hbt.textContent = "Human baseline (72.36%)";

    // Area + line
    const dLineA = OSW_A.map((p, i) => `${i === 0 ? "M" : "L"}${sxA(p.x).toFixed(1)},${syA(p.y).toFixed(1)}`).join(" ");
    const dAreaA = `${dLineA} L${sxA(OSW_A[OSW_A.length - 1].x).toFixed(1)},${syA(0).toFixed(1)} L${sxA(OSW_A[0].x).toFixed(1)},${syA(0).toFixed(1)} Z`;
    const areaA = el("path", { d: dAreaA, fill: "rgba(24,58,97,0.07)", opacity: 0 }, svgA);
    areaA.style.transition = "opacity 0.9s ease 0.45s";
    const pathA = el("path", { d: dLineA, fill: "none", stroke: "#183a61", "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round", class: "skv-draw-line" }, svgA);

    // Crosshair + halo
    const crossA = el("line", { x1: 0, x2: 0, y1: pad.t, y2: H - pad.b, stroke: "#94a3b8", "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 }, svgA);
    const haloA = el("circle", { cx: 0, cy: 0, r: 9, fill: "rgba(43,108,176,0.18)", opacity: 0 }, svgA);

    const ptsA = OSW_A.map((p) => {
      const c = el("circle", {
        cx: sxA(p.x), cy: syA(p.y), r: 4.4,
        fill: p.approx ? "#ffffff" : "#183a61",
        stroke: "#183a61", "stroke-width": p.approx ? 2 : 1.5,
        class: "skv-pt", opacity: 0,
      }, svgA);
      return c;
    });

    // Subtle key endpoint labels
    const lblAStart = el("text", { x: sxA(2024.25), y: syA(12.24) - 10, fill: "#183a61", "font-size": 9.5, "font-weight": 700 }, svgA);
    lblAStart.textContent = "12.24%";
    const lblAEnd = el("text", { x: sxA(2026.50) - 2, y: syA(86.0) - 10, "text-anchor": "end", fill: "#183a61", "font-size": 9.8, "font-weight": 700 }, svgA);
    lblAEnd.textContent = "Fable 5 (86.0%)";

    // Transparent hover capture
    const hitA = el("rect", { x: pad.l, y: pad.t, width: W - pad.l - pad.r, height: H - pad.t - pad.b, fill: "transparent", style: "cursor:crosshair" }, svgA);
    hitA.addEventListener("mousemove", (ev) => {
      const rect = svgA.getBoundingClientRect();
      const mx = ((ev.clientX - rect.left) / rect.width) * W;
      let best = OSW_A[0], bd = Infinity;
      OSW_A.forEach((p) => {
        const d = Math.abs(sxA(p.x) - mx);
        if (d < bd) { bd = d; best = p; }
      });
      const bx = sxA(best.x), by = syA(best.y);
      crossA.setAttribute("x1", bx); crossA.setAttribute("x2", bx); crossA.setAttribute("opacity", 1);
      haloA.setAttribute("cx", bx); haloA.setAttribute("cy", by); haloA.setAttribute("opacity", 1);
      const diff = (best.y - 72.36).toFixed(1);
      const deltaStr = best.y >= 72.36 ? `+${diff} pp vs. human` : `${diff} pp vs. human`;
      showTip(tipA, panelA, ev.clientX, ev.clientY,
        `<div class="skv-tooltip-title">${best.label}</div>
         <div class="skv-tooltip-val">${Number(best.y) % 1 === 0 ? best.y.toFixed(1) : best.y}%</div>
         <div class="skv-tooltip-meta">${best.date} · ${deltaStr}</div>
         <div class="skv-tooltip-meta">${best.note}</div>`);
    });
    hitA.addEventListener("mouseleave", () => {
      crossA.setAttribute("opacity", 0);
      haloA.setAttribute("opacity", 0);
      tipA.classList.remove("is-show");
    });

    // --- Render Panel B ---
    const svgB = panelB.querySelector("svg");
    const tipB = panelB.querySelector(".skv-tooltip");
    const Wb = 410, padB = { l: 38, r: 12, t: 18, b: 34 };
    const xMinB = -0.35, xMaxB = 4.42;
    const sxB = (v) => padB.l + ((v - xMinB) / (xMaxB - xMinB)) * (Wb - padB.l - padB.r);
    const syB = (v) => padB.t + (1 - (v - 25) / 77) * (H - padB.t - padB.b);

    [30, 45, 60, 75, 90].forEach((tick) => {
      const y = syB(tick);
      el("line", { x1: padB.l, x2: Wb - padB.r, y1: y, y2: y, stroke: "#e4ebf2", "stroke-width": 1 }, svgB);
      const t = el("text", { x: padB.l - 7, y: y + 3.5, "text-anchor": "end", fill: "#62707e", "font-size": 10 }, svgB);
      t.textContent = `${tick}%`;
    });

    // Shaded Opus 5 strip
    const stripX = sxB(3.56);
    el("rect", { x: stripX, y: padB.t, width: Wb - padB.r - stripX, height: H - padB.t - padB.b, fill: "#f0f4f8", rx: 4 }, svgB);
    el("line", { x1: stripX, x2: stripX, y1: padB.t, y2: H - padB.b, stroke: "#d0dae5", "stroke-width": 1 }, svgB);
    const stLbl = el("text", { x: sxB(4.0), y: padB.t + 12, "text-anchor": "middle", fill: "#62707e", "font-size": 8.4, "font-weight": 700 }, svgB);
    stLbl.textContent = "Opus 5*";

    [[0, "Aug '26"], [1, "Sep '26†"], [2, "Oct '26†"], [3, "Nov '26"], [4.0, "Strict"]].forEach(([xv, lbl]) => {
      const t = el("text", { x: sxB(xv), y: H - 10, "text-anchor": "middle", fill: "#62707e", "font-size": 9.6 }, svgB);
      t.textContent = lbl;
    });

    const dLineB = OSW_B.map((p, i) => `${i === 0 ? "M" : "L"}${sxB(p.x).toFixed(1)},${syB(p.y).toFixed(1)}`).join(" ");
    const pathB = el("path", { d: dLineB, fill: "none", stroke: "#1d7a74", "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round", class: "skv-draw-line" }, svgB);

    // Astra 2.1 offline diamond
    const ax = sxB(1.0), ay = syB(79.5);
    el("line", { x1: ax, x2: ax, y1: syB(72.6), y2: ay, stroke: "#62707e", "stroke-width": 1, "stroke-dasharray": "2 2" }, svgB);
    const diamond = el("polygon", {
      points: `${ax},${ay - 5.5} ${ax + 5.5},${ay} ${ax},${ay + 5.5} ${ax - 5.5},${ay}`,
      fill: "#183a61", stroke: "#ffffff", "stroke-width": 1.2, class: "skv-pt", opacity: 0,
    }, svgB);
    const dLbl = el("text", { x: ax, y: ay - 10, "text-anchor": "middle", fill: "#183a61", "font-size": 8.8, "font-weight": 700 }, svgB);
    dLbl.textContent = "79.5% (2.1)";

    // Opus 5 partial vs strict gap group
    const gapGroup = el("g", { style: "transition:opacity 0.3s ease" }, svgB);
    const gx = sxB(4.0);
    el("line", { x1: gx, x2: gx, y1: syB(77.67), y2: syB(44.33), stroke: "#a33232", "stroke-width": 1.7, "stroke-dasharray": "4 3" }, gapGroup);
    el("circle", { cx: gx, cy: syB(77.67), r: 4.5, fill: "#1d7a74", stroke: "#ffffff", "stroke-width": 1.4 }, gapGroup);
    el("rect", { x: gx - 4.5, y: syB(44.33) - 4.5, width: 9, height: 9, rx: 1.5, fill: "#ffffff", stroke: "#a33232", "stroke-width": 2 }, gapGroup);
    const gpTop = el("text", { x: gx, y: syB(77.67) - 9, "text-anchor": "middle", fill: "#1d7a74", "font-size": 9, "font-weight": 700 }, gapGroup);
    gpTop.textContent = "77.67%";
    const gpBot = el("text", { x: gx, y: syB(44.33) + 17, "text-anchor": "middle", fill: "#a33232", "font-size": 9, "font-weight": 700 }, gapGroup);
    gpBot.textContent = "44.33%";
    const gpMid = el("text", { x: gx, y: syB(61.0) + 3, "text-anchor": "middle", fill: "#a33232", "font-size": 8.4, "font-weight": 700 }, gapGroup);
    gpMid.textContent = "-33.3 pp";

    const crossB = el("line", { x1: 0, x2: 0, y1: padB.t, y2: H - padB.b, stroke: "#94a3b8", "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 }, svgB);
    const haloB = el("circle", { cx: 0, cy: 0, r: 9, fill: "rgba(29,122,116,0.18)", opacity: 0 }, svgB);
    const ptsB = OSW_B.map((p) =>
      el("circle", {
        cx: sxB(p.x), cy: syB(p.y), r: 4.4,
        fill: p.anchor ? "#ffffff" : "#1d7a74",
        stroke: "#1d7a74", "stroke-width": p.anchor ? 2 : 1.5,
        class: "skv-pt", opacity: 0,
      }, svgB)
    );
    const lblBEnd = el("text", { x: sxB(3.12), y: syB(89.3) - 10, "text-anchor": "middle", fill: "#1d7a74", "font-size": 9.4, "font-weight": 700 }, svgB);
    lblBEnd.textContent = "Fable 5.2 (89.3%)";

    const hoverBItems = [
      ...OSW_B,
      { x: 1.0, y: 79.5, label: "GPT-6 Astra (2.1 offline)", date: "Sep 2026†", note: "~40 min/task average" },
      { x: 4.0, y: 77.67, label: "Claude Opus 5 (partial)", date: "Undated*", note: "OSWorld 2.0 v2.1 partial credit" },
      { x: 4.0, y: 44.33, label: "Claude Opus 5 (strict)", date: "Undated*", note: "Strict end-to-end (-33.34 pp gap)" },
    ];
    const hitB = el("rect", { x: padB.l, y: padB.t, width: Wb - padB.l - padB.r, height: H - padB.t - padB.b, fill: "transparent", style: "cursor:crosshair" }, svgB);
    hitB.addEventListener("mousemove", (ev) => {
      const rect = svgB.getBoundingClientRect();
      const mx = ((ev.clientX - rect.left) / rect.width) * Wb;
      const my = ((ev.clientY - rect.top) / rect.height) * H;
      let best = hoverBItems[0], bd = Infinity;
      hoverBItems.forEach((p) => {
        const dx = sxB(p.x) - mx;
        const dy = (syB(p.y) - my) * 0.6;
        const d = Math.hypot(dx, dy);
        if (d < bd) { bd = d; best = p; }
      });
      const bx = sxB(best.x), by = syB(best.y);
      crossB.setAttribute("x1", bx); crossB.setAttribute("x2", bx); crossB.setAttribute("opacity", 1);
      haloB.setAttribute("cx", bx); haloB.setAttribute("cy", by); haloB.setAttribute("opacity", 1);
      showTip(tipB, panelB, ev.clientX, ev.clientY,
        `<div class="skv-tooltip-title">${best.label}</div>
         <div class="skv-tooltip-val" style="color:${best.label.includes("strict") ? "#a33232" : "#1d7a74"}">${best.y}%</div>
         <div class="skv-tooltip-meta">${best.date}</div>
         <div class="skv-tooltip-meta">${best.note}</div>`);
    });
    hitB.addEventListener("mouseleave", () => {
      crossB.setAttribute("opacity", 0);
      haloB.setAttribute("opacity", 0);
      tipB.classList.remove("is-show");
    });

    // Draw-on animation setup
    function animateDraw() {
      const lenA = pathA.getTotalLength();
      const lenB = pathB.getTotalLength();
      if (REDUCED) {
        areaA.setAttribute("opacity", 1);
        ptsA.forEach((c) => c.setAttribute("opacity", 1));
        ptsB.forEach((c) => c.setAttribute("opacity", 1));
        diamond.setAttribute("opacity", 1);
        return;
      }
      pathA.style.strokeDasharray = `${lenA}`;
      pathA.style.strokeDashoffset = `${lenA}`;
      pathB.style.strokeDasharray = `${lenB}`;
      pathB.style.strokeDashoffset = `${lenB}`;
      requestAnimationFrame(() => {
        pathA.style.strokeDashoffset = "0";
        pathB.style.strokeDashoffset = "0";
        areaA.setAttribute("opacity", 1);
        ptsA.forEach((c, idx) => setTimeout(() => c.setAttribute("opacity", 1), 160 + idx * 140));
        ptsB.forEach((c, idx) => setTimeout(() => c.setAttribute("opacity", 1), 220 + idx * 160));
        setTimeout(() => diamond.setAttribute("opacity", 1), 540);
      });
    }

    wireSeg(seg, (mode) => {
      grid.classList.remove("mode-a", "mode-b");
      if (mode === "a") grid.classList.add("mode-a");
      if (mode === "b") grid.classList.add("mode-b");
    });

    if (gapToggle) {
      gapToggle.addEventListener("change", () => {
        gapGroup.style.opacity = gapToggle.checked ? "1" : "0.14";
      });
    }

    observeOnce(root, animateDraw);
  }

  /* ---------------------------------------------------------
     3. OSWorld Runtime Race (96 min -> 40 -> 11 -> 2 min)
     --------------------------------------------------------- */
  function initRace(root) {
    const playBtn = root.querySelector("[data-race-play]");
    const clockEl = root.querySelector("[data-race-clock]");
    const scrub = root.querySelector("[data-race-scrub]");
    const lanes = [...root.querySelectorAll(".skv-lane")].map((node) => ({
      node,
      target: Number(node.dataset.minutes),
      bar: node.querySelector(".skv-lane-bar"),
      status: node.querySelector(".skv-lane-status"),
    }));

    const MAX_MIN = 96;
    const DURATION_MS = 6800;
    let currentMin = 0;
    let rafId = null;
    let playing = false;
    let startTs = 0;
    let startMin = 0;

    function fmt(min) {
      const whole = Math.floor(min);
      const sec = Math.floor((min - whole) * 60);
      return `${String(whole).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    }

    function render(min) {
      currentMin = Math.max(0, Math.min(MAX_MIN, min));
      clockEl.textContent = fmt(currentMin);
      scrub.value = String(currentMin.toFixed(2));
      lanes.forEach((lane) => {
        const clamped = Math.min(currentMin, lane.target);
        const pct = (clamped / MAX_MIN) * 100;
        lane.bar.style.width = `${pct}%`;
        const done = currentMin >= lane.target - 0.02;
        lane.node.classList.toggle("is-finished", done);
        lane.status.textContent = done
          ? `DONE · ${lane.target}m`
          : `${clamped.toFixed(1)}m`;
      });
    }

    function stop() {
      playing = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      playBtn.textContent = currentMin >= MAX_MIN ? "Replay race" : "Play race";
    }

    function step(now) {
      if (!playing) return;
      const elapsed = now - startTs;
      const nextMin = startMin + (elapsed / DURATION_MS) * MAX_MIN;
      if (nextMin >= MAX_MIN) {
        render(MAX_MIN);
        stop();
        return;
      }
      render(nextMin);
      rafId = requestAnimationFrame(step);
    }

    function play() {
      if (playing) {
        stop();
        return;
      }
      if (currentMin >= MAX_MIN - 0.1) currentMin = 0;
      startMin = currentMin;
      startTs = performance.now();
      playing = true;
      playBtn.textContent = "Pause";
      rafId = requestAnimationFrame(step);
    }

    playBtn.addEventListener("click", play);
    scrub.addEventListener("input", () => {
      stop();
      render(Number(scrub.value));
    });

    if (REDUCED) {
      render(MAX_MIN);
    } else {
      render(0);
      observeOnce(root, () => {
        // Auto-play once gently when scrolled into view
        setTimeout(() => { if (currentMin === 0 && !playing) play(); }, 250);
      });
    }
  }

  /* ---------------------------------------------------------
     4. Illustrative Confidence Threshold Explorer
     --------------------------------------------------------- */
  function initThresholds(root) {
    const stage = root.querySelector(".skv-band-stage");
    const sRej = root.querySelector("[data-s-rej]");
    const sRev = root.querySelector("[data-s-rev]");
    const sApp = root.querySelector("[data-s-app]");
    const vRej = root.querySelector("[data-v-rej]");
    const vRev = root.querySelector("[data-v-rev]");
    const vApp = root.querySelector("[data-v-app]");
    const resetBtn = root.querySelector("[data-thresh-reset]");

    const zRej = root.querySelector('[data-zone="rej"]');
    const zMid = root.querySelector('[data-zone="mid"]');
    const zRev = root.querySelector('[data-zone="rev"]');
    const zApp = root.querySelector('[data-zone="app"]');
    const lRej = root.querySelector('[data-zlbl="rej"]');
    const lMid = root.querySelector('[data-zlbl="mid"]');
    const lRev = root.querySelector('[data-zlbl="rev"]');
    const lApp = root.querySelector('[data-zlbl="app"]');

    const kAuto = root.querySelector("[data-k-auto]");
    const kRev = root.querySelector("[data-k-rev]");
    const kMid = root.querySelector("[data-k-mid]");
    const kRej = root.querySelector("[data-k-rej]");

    // Deterministic seeded illustrative scores (60 cases, bimodal like real triage queues)
    const scores = [];
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 60; i++) {
      let p;
      const r = rand();
      if (r < 0.22) p = rand() * 0.09;
      else if (r < 0.42) p = 0.09 + rand() * 0.34;
      else if (r < 0.72) p = 0.42 + rand() * 0.51;
      else p = 0.93 + rand() * 0.07;
      scores.push({ p: Number(p.toFixed(3)), row: i % 5 });
    }

    const dots = scores.map((s) => {
      const d = document.createElement("span");
      d.className = "skv-case-dot";
      d.style.left = `${(s.p * 100).toFixed(2)}%`;
      d.title = `Illustrative case score: ${s.p.toFixed(2)}`;
      stage.appendChild(d);
      return { node: d, p: s.p, row: s.row };
    });

    function paint() {
      let r = Number(sRej.value);
      let m = Number(sRev.value);
      let a = Number(sApp.value);
      if (m < r + 0.05) { m = Math.min(0.85, r + 0.05); sRev.value = m.toFixed(2); }
      if (a < m + 0.05) { a = Math.min(0.99, m + 0.05); sApp.value = a.toFixed(2); }

      vRej.textContent = r.toFixed(2);
      vRev.textContent = m.toFixed(2);
      vApp.textContent = a.toFixed(2);

      const segs = [
        [zRej, lRej, 0, r * 100, "rgba(163,50,50,0.09)", "Auto-close", "Close"],
        [zMid, lMid, r * 100, (m - r) * 100, "rgba(100,116,139,0.07)", "Unassigned", "Gap"],
        [zRev, lRev, m * 100, (a - m) * 100, "rgba(168,100,24,0.10)", "Human review", "Review"],
        [zApp, lApp, a * 100, (1 - a) * 100, "rgba(29,122,116,0.11)", "Auto-run", "Auto"],
      ];
      segs.forEach(([z, l, left, width, bg, fullLbl, shortLbl]) => {
        z.style.left = `${left}%`;
        z.style.width = `${width}%`;
        z.style.background = bg;
        l.style.left = `${left}%`;
        l.style.width = `${width}%`;
        l.textContent = width >= 15 ? fullLbl : width >= 7.5 ? shortLbl : "";
      });

      let cRej = 0, cMid = 0, cRev = 0, cApp = 0;
      dots.forEach((d) => {
        let color, laneTop;
        if (d.p < r) { cRej++; color = "#a33232"; laneTop = 26 + d.row * 16; }
        else if (d.p < m) { cMid++; color = "#64748b"; laneTop = 30 + d.row * 15; }
        else if (d.p < a) { cRev++; color = "#b56a1e"; laneTop = 20 + d.row * 17; }
        else { cApp++; color = "#1d7a74"; laneTop = 26 + d.row * 16; }
        d.node.style.background = color;
        d.node.style.top = `${laneTop}px`;
      });

      const pct = (n) => `${Math.round((n / dots.length) * 100)}%`;
      kRej.textContent = pct(cRej);
      kMid.textContent = pct(cMid);
      kRev.textContent = pct(cRev);
      kAuto.textContent = pct(cApp);
    }

    [sRej, sRev, sApp].forEach((s) => s.addEventListener("input", paint));
    resetBtn.addEventListener("click", () => {
      sRej.value = "0.05";
      sRev.value = "0.40";
      sApp.value = "0.95";
      paint();
    });
    paint();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('[data-skv="arch"]').forEach(initArchWidget);
    document.querySelectorAll('[data-skv="osworld"]').forEach(initOSWorld);
    document.querySelectorAll('[data-skv="race"]').forEach(initRace);
    document.querySelectorAll('[data-skv="thresholds"]').forEach(initThresholds);
  });
})();
