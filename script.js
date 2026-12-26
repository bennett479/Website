/* The Process Sheet: draws the career flow diagram and the scroll-linked
   highlighter on the sheet's spine.
   The career diagram uses the same dates for both languages. */

(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  /* ---------- Data: one unit per stop on the line, in chronological order ---------- */

  const { text, month, duration } = siteLanguage;
  let NODES;

  function careerStops() {
    const cad = ["CAD", text("CAD (Solid Edge and Fusion)", "CAD (Solid Edge und Fusion)")];
    const stops = [
      { id: "tub", tag: "B.Sc.", symbol: "vessel", name: "TU Berlin", role: text("Bachelor of Science - BS, Industrial Engineering", "Bachelor of Science (B.Sc.) in Wirtschaftsingenieurwesen"), from: "2023-10", to: "2027-10", code: "#15181c", href: "#education",
        instruments: [["LTX", "LaTeX"], ["C++", text("C and C++ basics", "C und C++ (Grundlagen)")], cad] },
      { id: "cct", tag: text("Consulting", "Beratung"), symbol: "mixer", name: "Company Consulting Team", role: "Student Consultant", from: "2024-06", to: "2026-06", code: "#1f5fbf", href: "#exp-cct",
        instruments: [["XLS", "Excel"]], bypassUntilBefore: "se", months: 25 },
      { id: "abb", tag: text("Engineering", "Technik"), symbol: "pump", name: "ABB", role: "Working Student in Industrial Engineering", from: "2024-10", to: "2025-07", code: "#2a8a4a", href: "#exp-abb",
        instruments: [cad], months: 10 },
      { id: "ucb", tag: text("Exchange", "Austausch"), symbol: "exchanger", name: "UC Berkeley", role: "Industrial Engineering & Operations Research (IEOR)", from: "2025-08", to: "2025-12", code: "#15181c", href: "#education", raised: true,
        instruments: [], months: 5 },
      { id: "ey", tag: text("Audit", "Wirtschaftsprüfung"), symbol: "filter", name: "EY", role: "Intern in Auditing", from: "2026-01", to: "2026-04", code: "#b8641b", href: "#exp-ey",
        instruments: [], months: 4 },
      { id: "se", tag: text("Current role", "Aktuelle Position"), symbol: "turbine", name: "Siemens Energy", role: "Working Student in Data Analytics & AI in Procurement", from: "2026-06", code: "#0e7c86", href: "#exp-se", current: true,
        instruments: [["PBI", "PowerBI"], ["PY", "Python"], ["ALT", "Alteryx"], ["PPT", "PowerPoint"]], months: 4 }
    ];
    return stops.map(stop => {
      const dates = month(stop.from) + " – " + (stop.to ? month(stop.to) : text("Present", "heute"));
      return { ...stop, dates, tenure: stop.months ? duration(stop.months) : dates };
    });
  }

  /* ---------- SVG helpers ---------- */

  function el(name, attrs, children) {
    const e = document.createElementNS(NS, name);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (children) for (const c of children) e.append(c);
    return e;
  }
  function txt(x, y, str, cls, anchor) {
    const t = el("text", { x, y, class: cls });
    if (anchor) t.setAttribute("text-anchor", anchor);
    t.textContent = str;
    return t;
  }
  function wrap(str, maxChars) {
    const words = str.split(" "), lines = [];
    let cur = "";
    for (const w of words) {
      if ((cur + " " + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; }
      else cur = (cur + " " + w).trim();
    }
    if (cur) lines.push(cur);
    return lines;
  }

  /* Equipment symbols, ISA/ISO 10628 flavored, each centered on 0,0 within about 60px. */
  const SYMBOLS = {
    vessel(g) {
      g.append(el("rect", { x: -20, y: -34, width: 40, height: 68, rx: 14 }));
      g.append(el("line", { x1: -20, y1: -8, x2: 20, y2: -8, class: "thin" }));
      g.append(el("line", { x1: -20, y1: 10, x2: 20, y2: 10, class: "thin" }));
    },
    mixer(g) {
      g.append(el("rect", { x: -20, y: -28, width: 40, height: 58, rx: 12 }));
      g.append(el("line", { x1: 0, y1: -40, x2: 0, y2: 12 }));
      g.append(el("path", { d: "M-13,12 H13 M-13,12 l-4,7 M13,12 l4,7" }));
      g.append(el("circle", { cx: 0, cy: -46, r: 9 }));
      g.append(txt(0, -42, "M", "sym-text"));
    },
    pump(g) {
      g.append(el("circle", { cx: 0, cy: 0, r: 27 }));
      g.append(el("polygon", { points: "-12,-15 20,0 -12,15", class: "solid" }));
      g.append(el("line", { x1: -22, y1: 32, x2: 22, y2: 32 }));
    },
    exchanger(g) {
      g.append(el("circle", { cx: 0, cy: 0, r: 27 }));
      g.append(el("path", { d: "M-27,0 H-15 L-9,-12 L-1,12 L7,-12 L15,0 H27", class: "thin" }));
    },
    filter(g) {
      g.append(el("rect", { x: -30, y: -20, width: 60, height: 40 }));
      g.append(el("path", { d: "M-30,-20 L30,20 M-30,20 L30,-20", class: "thin" }));
    },
    turbine(g) {
      g.append(el("polygon", { points: "-24,-15 24,-32 24,32 -24,15" }));
      g.append(el("line", { x1: -40, y1: 0, x2: -24, y2: 0 }));
      g.append(el("line", { x1: 24, y1: 0, x2: 40, y2: 0 }));
    }
  };

  function symbol(node, x, y) {
    const g = el("g", { class: "sym", transform: `translate(${x} ${y})` });
    SYMBOLS[node.symbol](g);
    return g;
  }
  function arrow(x, y, dir) {
    // dir: "r" right, "d" down
    const pts = dir === "d" ? `${x - 5},${y - 7} ${x + 5},${y - 7} ${x},${y + 5}` : `${x - 7},${y - 5} ${x - 7},${y + 5} ${x + 5},${y}`;
    return el("polygon", { points: pts, class: "arrow" });
  }
  function bubble(x, y, code, label, labelDy, r) {
    const g = el("g");
    g.append(el("circle", { cx: x, cy: y, r: r || 20, class: "bubble-c" }));
    g.append(txt(x, y + 4, code, "bubble-t"));
    const title = el("title"); title.textContent = label; g.append(title);
    if (labelDy) {
      wrap(label, 15).forEach((line, i) => g.append(txt(x, y + labelDy + i * 12, line, "bubble-l")));
    }
    return g;
  }
  function nodeLink(node) {
    const target = location.pathname.endsWith("career-flow.html") ? `index.html${node.href}` : node.href;
    const a = el("a", { class: "node", href: target, style: `--code:${node.code}` });
    a.setAttribute("aria-label", `${node.name}: ${node.role}, ${node.dates}. ${text("Jump to details.", "Zu den Details.")}`);
    return a;
  }

  /* ---------- Horizontal layout (desktop) ---------- */

  function buildHorizontal(svg) {
    const W = 1200, lineY = 280, raise = 118, top = 18, H = 494;
    svg.setAttribute("viewBox", `0 ${top} ${W} ${H - top}`);
    const xs = NODES.map((_, i) => 110 + i * 196);
    const ys = NODES.map(n => (n.raised ? lineY - raise : lineY));

    // One continuous main path. The raised unit gets a bump.
    let d = `M24,${lineY}`;
    NODES.forEach((n, i) => {
      if (n.raised) {
        d += ` H${xs[i] - 98} V${lineY - raise} H${xs[i] + 98} V${lineY}`;
      }
    });
    d += ` H${W - 24}`;

    const main = el("path", { d, class: "line-main" });
    svg.append(main);

    // Flow arrows between units
    NODES.forEach((n, i) => {
      if (i === NODES.length - 1) return;
      const mid = (xs[i] + xs[i + 1]) / 2;
      const raisedHere = NODES[i].raised || NODES[i + 1].raised;
      if (NODES[i + 1].raised) svg.append(arrow(xs[i + 1] - 98 - 40, lineY, "r"));
      else if (NODES[i].raised) svg.append(arrow(xs[i] + 98 + 40, lineY, "r"));
      if (!raisedHere) svg.append(arrow(mid, lineY, "r"));
    });

    // Bypass (parallel consulting line), dashed, above everything.
    NODES.forEach((n, i) => {
      if (!n.bypassUntilBefore) return;
      const j = NODES.findIndex(m => m.id === n.bypassUntilBefore);
      const x1 = xs[i] + 54, x2 = xs[j] - 98, yTop = 48;
      const bp = el("path", { d: `M${x1},${lineY} V${yTop} H${x2} V${lineY}`, class: "line-bypass", style: `--code:${n.code}` });
      svg.append(bp);
      svg.append(el("polygon", { points: `${x2 - 5},${lineY - 20} ${x2 + 5},${lineY - 20} ${x2},${lineY - 9}`, class: "arrow", style: `fill:${n.code}` }));
      const bl = txt((x1 + x2) / 2, yTop - 10, n.role + " · " + n.dates, "bypass-l", "middle");
      bl.style.setProperty("--code", n.code);
      svg.append(bl);
    });

    // Units
    NODES.forEach((n, i) => {
      const x = xs[i], y = ys[i];
      const a = nodeLink(n);
      a.append(el("circle", { cx: x, cy: y, r: 44, class: "focus-ring" }));
      a.append(symbol(n, x, y));

      // Tag + color swatch above the symbol
      const labelBelow = n.raised || n.id === "cct";
      if (!labelBelow) {
        // label block above: dates, role (1-2 lines), name, tag
        const roleLines = wrap(n.role, 30);
        a.append(txt(x, y - 62, n.tag, "node-tag", "middle"));
        a.append(el("line", { x1: x - 12, y1: y - 46, x2: x + 12, y2: y - 46, class: "code-swatch" }));
        const nameY = y - 62 - 20;
        a.append(txt(x, nameY, n.name, "node-name", "middle"));
        let ry = nameY - 20 - (roleLines.length - 1) * 15;
        roleLines.forEach((l, k) => a.append(txt(x, ry + k * 15, l, "node-role", "middle")));
        a.append(txt(x, ry - 18, n.dates, "node-dates", "middle"));
      } else {
        const below = y + (n.raised ? 40 : 50);
        a.append(el("line", { x1: x - 12, y1: below - 4, x2: x + 12, y2: below - 4, class: "code-swatch" }));
        a.append(txt(x, below + 11, n.tag, "node-tag", "middle"));
        a.append(txt(x, below + 30, n.name, "node-name", "middle"));
        const roleLines = wrap(n.role, 30);
        roleLines.forEach((l, k) => a.append(txt(x, below + 47 + k * 15, l, "node-role", "middle")));
        a.append(txt(x, below + 49 + roleLines.length * 15, n.dates, "node-dates", "middle"));
      }
      svg.append(a);

      // Instruments
      const insts = n.instruments;
      if (insts.length) {
        const above = labelBelow; // bubbles go opposite the label
        const by = above ? y - 88 : y + (n.current ? 108 : 88);
        const spacing = insts.some(p => p[1].length > 10) ? 78 : 48;
        const x0 = x - ((insts.length - 1) * spacing) / 2;
        const g = el("g");
        // leader from symbol edge to bubble bus
        const symEdge = above ? y - (n.symbol === "mixer" ? 56 : 36) : y + (n.current ? 70 : 36);
        const busY = above ? by + 22 : by - 22;
        g.append(el("path", { d: `M${x},${symEdge} V${busY} M${x0},${busY} H${x0 + (insts.length - 1) * spacing}`, class: "leader" }));
        insts.forEach((p, k) => {
          const bx = x0 + k * spacing;
          g.append(el("line", { x1: bx, y1: busY, x2: bx, y2: above ? by + 20 : by - 20, class: "leader" }));
          g.append(bubble(bx, by, p[0], p[1], above ? -28 : 36));
        });
        svg.append(g);
      }

      if (n.current) {
        const g = el("g");
        g.append(el("path", { d: `M${x},${y + 26} V${y + 46}`, class: "leader" }));
        g.append(el("rect", { x: x - 74, y: y + 46, width: 148, height: 24, class: "status-box" }));
        g.append(txt(x, y + 62, text("CURRENT ROLE", "AKTUELL") + " · " + n.from.split("-").reverse().join("/"), "status-t"));
        svg.append(g);
      }
    });

    // Dimension lines: tenure per unit, drawn the way a sheet dimensions a feature.
    const dimY = H - 8;
    NODES.forEach((n, i) => {
      if (!n.tenure) return;
      const x = xs[i], half = 84;
      const g = el("g", { class: "dim" });
      g.append(el("line", { x1: x - half, y1: dimY, x2: x + half, y2: dimY }));
      g.append(el("line", { x1: x - half, y1: dimY - 6, x2: x - half, y2: dimY + 6 }));
      g.append(el("line", { x1: x + half, y1: dimY - 6, x2: x + half, y2: dimY + 6 }));
      g.append(el("polygon", { points: `${x - half},${dimY} ${x - half + 9},${dimY - 3} ${x - half + 9},${dimY + 3}`, class: "dim-tick" }));
      g.append(el("polygon", { points: `${x + half},${dimY} ${x + half - 9},${dimY - 3} ${x + half - 9},${dimY + 3}`, class: "dim-tick" }));
      g.append(txt(x, dimY - 6, n.tenure, "dim-t", "middle"));
      svg.append(g);
    });

  }

  /* ---------- Vertical layout (phones) ---------- */

  function buildVertical(svg) {
    const W = 360, step = 150, lineX = 52, top = 30;
    const H = top + (NODES.length - 1) * step + 176;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const ys = NODES.map((_, i) => top + 40 + i * step);
    const xs = NODES.map(n => (n.raised ? lineX + 40 : lineX));

    let d = `M${lineX},${top - 20}`;
    NODES.forEach((n, i) => {
      if (n.raised) d += ` V${ys[i] - 70} H${lineX + 40} V${ys[i] + 70} H${lineX}`;
    });
    d += ` V${H - 10}`;
    svg.append(el("path", { d, class: "line-main" }));

    NODES.forEach((n, i) => {
      if (i === NODES.length - 1) return;
      if (!NODES[i].raised && !NODES[i + 1].raised) svg.append(arrow(lineX, (ys[i] + ys[i + 1]) / 2, "d"));
    });

    NODES.forEach((n, i) => {
      if (!n.bypassUntilBefore) return;
      const j = NODES.findIndex(m => m.id === n.bypassUntilBefore);
      const y1 = ys[i] + 40, y2 = ys[j] - 60, bx = 18;
      svg.append(el("path", { d: `M${lineX},${y1} H${bx} V${y2} H${lineX}`, class: "line-bypass", style: `--code:${n.code}` }));
      svg.append(el("polygon", { points: `${lineX - 16},${y2 - 5} ${lineX - 16},${y2 + 5} ${lineX - 5},${y2}`, class: "arrow", style: `fill:${n.code}` }));
      const t = txt(bx - 6, (y1 + y2) / 2, text("Consulting in parallel", "Parallel in der Beratung") + " · " + n.dates, "bypass-l", "middle");
      t.setAttribute("transform", `rotate(-90 ${bx - 6} ${(y1 + y2) / 2})`);
      t.style.setProperty("--code", n.code);
      svg.append(t);
    });

    NODES.forEach((n, i) => {
      const x = xs[i], y = ys[i];
      const a = nodeLink(n);
      a.append(el("circle", { cx: x, cy: y, r: 44, class: "focus-ring" }));
      a.append(symbol(n, x, y));
      const lx = x + 58;
      a.append(txt(lx, y - 34, n.tag, "node-tag"));
      a.append(el("line", { x1: lx, y1: y - 24, x2: lx + 24, y2: y - 24, class: "code-swatch" }));
      a.append(txt(lx, y - 4, n.name, "node-name"));
      const roleLines = wrap(n.role, 30);
      roleLines.forEach((l, k) => a.append(txt(lx, y + 14 + k * 15, l, "node-role")));
      a.append(txt(lx, y + 14 + roleLines.length * 15 + 2, n.dates, "node-dates"));
      svg.append(a);

      const insts = n.instruments;
      const rowY = y + 14 + roleLines.length * 15 + 30;
      if (insts.length) {
        const g = el("g");
        insts.forEach((p, k) => g.append(bubble(lx + 14 + k * 38, rowY, p[0], p[1], 0, 14)));
        svg.append(g);
      }
      if (n.current) {
        const g = el("g");
        g.append(el("rect", { x: lx, y: rowY + 23, width: 148, height: 24, class: "status-box" }));
        g.append(txt(lx + 74, rowY + 39, text("CURRENT ROLE", "AKTUELL") + " · " + n.from.split("-").reverse().join("/"), "status-t"));
        svg.append(g);
      }
    });

  }

  /* ---------- Build and rebuild on breakpoint change ---------- */

  const svg = document.querySelector(".pfd-svg");
  const mq = window.matchMedia("(max-width: 760px)");
  function build() {
    NODES = careerStops();
    const keep = Array.from(svg.children).filter(c => c.tagName === "title" || c.tagName === "desc");
    svg.replaceChildren(...keep);
    if (mq.matches) buildVertical(svg);
    else buildHorizontal(svg);
  }
  if (svg) {
    build();
    mq.addEventListener("change", build);
    document.addEventListener("site-language-change", build);
  }

  /* ---------- Revision cloud outline ---------- */

  function cloudPath(w, h, r) {
    const n = Math.max(2, Math.round(w / (2 * r))), m = Math.max(2, Math.round(h / (2 * r)));
    const sx = w / n, sy = h / m;
    let d = "M0,0";
    for (let i = 0; i < n; i++) d += ` A${sx / 2},${sx / 2} 0 0 1 ${((i + 1) * sx).toFixed(1)},0`;
    for (let i = 0; i < m; i++) d += ` A${sy / 2},${sy / 2} 0 0 1 ${w},${((i + 1) * sy).toFixed(1)}`;
    for (let i = 0; i < n; i++) d += ` A${sx / 2},${sx / 2} 0 0 1 ${(w - (i + 1) * sx).toFixed(1)},${h}`;
    for (let i = 0; i < m; i++) d += ` A${sy / 2},${sy / 2} 0 0 1 0,${(h - (i + 1) * sy).toFixed(1)}`;
    return d + "Z";
  }
  const cloud = document.querySelector(".rev-cloud");
  if (cloud) {
    const outline = cloud.querySelector(".cloud-outline");
    const path = outline.querySelector("path");
    const draw = () => {
      const w = cloud.offsetWidth, h = cloud.offsetHeight;
      outline.setAttribute("viewBox", `0 0 ${w} ${h}`);
      path.setAttribute("d", cloudPath(w, h, 11));
    };
    draw();
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(cloud);
    else window.addEventListener("resize", draw);
  }

  /* ---------- Scroll progress and ambient drafting marks ---------- */

  const sheet = document.querySelector('.sheet-body');
  const education = document.querySelector('#education');
  const spine = document.querySelector('.spine');
  const timeline = document.querySelector('.experience-list');
  const timelineFill = document.querySelector('.timeline-progress');
  const spineFill = document.querySelector('.spine-yellow');
  const cutouts = document.querySelectorAll('.experience-company, .experience-date, .campus-art');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let scrollTop = window.scrollY, viewportHeight = innerHeight;
  let exclusions = [], rails = [], progressFrame = 0;

  // Pause the sky and individual animated illustrations when they leave the viewport.
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('motion-paused', !entry.isIntersecting);
      }
    }, { rootMargin: '60px 0px' });
    document.querySelectorAll('.hero, .company-art').forEach(el => visibility.observe(el));
  }

  function paintProgress() {
    progressFrame = 0;
    const line = scrollTop + viewportHeight * .55;
    for (const rail of rails) {
      const value = Math.max(0, Math.min(1, (line - rail.top) / rail.height));
      if (value === rail.value) continue;
      rail.value = value;
      rail.fill.style.transform = rail.align + 'scaleY(' + value + ')';
    }
  }

  // Cache document coordinates together. Neither scrolling nor drawing a frame
  // needs to measure the cards, even when a role's details have just expanded.
  function measureSheet() {
    scrollTop = window.scrollY;
    viewportHeight = innerHeight;
    const list = timeline.getBoundingClientRect();
    const page = sheet.getBoundingClientRect();
    const start = education.getBoundingClientRect().top
      + parseFloat(getComputedStyle(education).paddingTop)
      + education.querySelector('.tag-bubble').offsetHeight / 2;
    exclusions = [];
    for (const element of cutouts) {
      if (mq.matches && element.classList.contains('experience-date')) continue;
      const rect = element.getBoundingClientRect();
      exclusions.push({
        x: rect.left - 1, y: rect.top + scrollTop - 1,
        w: rect.width + 2, h: rect.height + 2
      });
    }
    rails = [{ fill: timelineFill, top: list.top + scrollTop, height: list.height, align: 'translateX(-50%) ' }];
    if (!mq.matches) {
      spine.style.top = (start - page.top) + 'px';
      rails.push({ fill: spineFill, top: start + scrollTop, height: page.bottom - start, align: '' });
    }
    paintProgress();
  }

  if (timeline && sheet) {
    addEventListener('scroll', () => {
      scrollTop = window.scrollY;
      if (!progressFrame) progressFrame = requestAnimationFrame(paintProgress);
    }, { passive: true });
    addEventListener('resize', measureSheet);
    document.addEventListener("site-language-change", measureSheet);
    if ('ResizeObserver' in window) {
      const sizes = new ResizeObserver(measureSheet);
      document.querySelectorAll('.dwg-header, .hero, .resume-link, .sheet-body, .experience-list, .sheet-section')
        .forEach(el => sizes.observe(el));
    } else {
      sheet.addEventListener('toggle', measureSheet, true);
    }
    document.fonts?.ready.then(measureSheet);
    measureSheet();
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'ambient-drawing';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    let width = 0, height = 0, animation = 0, lastFrame = 0;
    let lastPointerMove = -Infinity;
    const pointer = { x: -1000, y: -1000 };
    const seeded = n => {
      const value = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return value - Math.floor(value);
    };
    let marks = [];
    const resize = () => {
      width = innerWidth; height = innerHeight;
      // Bound the pixel cost of the faint background on high-DPI screens.
      const ratio = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1800000 / (width * height)));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const columns = Math.max(2, Math.ceil(width / 170));
      const rows = Math.max(2, Math.ceil(height / 170));
      marks = Array.from({ length: columns * rows }, (_, i) => {
        const column = i % columns, row = Math.floor(i / columns);
        return {
          x: (column + .5 + (seeded(i * 2 + 1) - .5) * .24) * width / columns,
          y: (row + .5 + (seeded(i * 2 + 2) - .5) * .24) * height / rows,
          angle: i * 2.4, phase: i * .87, dx: 0, dy: 0
        };
      });
    };
    const draw = time => {
      animation = requestAnimationFrame(draw);
      // The drift needs fewer updates than the local pointer response.
      if (time - lastFrame < (time - lastPointerMove < 700 ? 32 : 49)) return;
      lastFrame = time;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      for (const rect of exclusions) {
        const y = rect.y - scrollTop;
        if (y < height && y + rect.h > 0) ctx.rect(rect.x, y, rect.w, rect.h);
      }
      ctx.clip('evenodd');
      ctx.strokeStyle = document.documentElement.dataset.theme === 'night' ? '#97c7ff' : '#616b7c';
      for (const mark of marks) {
        const x = mark.x + Math.sin(time / 1400 + mark.phase) * 18;
        const y = mark.y + Math.cos(time / 1800 + mark.phase) * 16;
        const dx = x - pointer.x, dy = y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - distance / 180);
        mark.dx += ((dx / (distance || 1)) * influence * 20 - mark.dx) * .07;
        mark.dy += ((dy / (distance || 1)) * influence * 20 - mark.dy) * .07;
        ctx.save(); ctx.translate(x + mark.dx, y + mark.dy);
        ctx.rotate(mark.angle + Math.sin(time / 2400 + mark.phase) * .24 + influence * .15);
        ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(0, 0); ctx.lineTo(10, -5);
        ctx.globalAlpha = .14 + influence * .30;
        ctx.lineWidth = influence > .15 ? 1.4 : 1.1; ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    };
    const restart = () => {
      cancelAnimationFrame(animation);
      if (document.hidden || motionPreference.matches) return;
      animation = requestAnimationFrame(draw);
    };
    addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      pointer.x = event.clientX; pointer.y = event.clientY;
      lastPointerMove = performance.now();
    }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1000; });
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', restart);
    motionPreference.addEventListener('change', restart);
    resize(); restart();
  }

  // Keep the decorative layers out of the phone's image preview and drag menu.
  const portrait = document.querySelector('.hero-portrait');
  portrait?.addEventListener('contextmenu', event => event.preventDefault());
  portrait?.addEventListener('dragstart', event => event.preventDefault());

  // Create the external booking frame only on explicit activation. The link
  // remains usable without JS, and closing destroys the embedded session.
  const meeting = document.querySelector(".meeting-dialog");
  if (meeting && meeting.showModal) {
    const launch = document.querySelector(".meeting-action");
    const calendar = meeting.querySelector(".meeting-calendar");
    const loading = calendar.querySelector('[role="status"]');
    launch.setAttribute("aria-haspopup", "dialog");
    launch.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (meeting.open) return;
      meeting.showModal();
      loading.hidden = false;
      const frame = document.createElement("iframe");
      frame.title = text("Book a 1:1 with Bennett on Zeeg", "1:1 mit Bennett bei Zeeg buchen");
      frame.referrerPolicy = "no-referrer";
      const url = new URL(launch.href);
      url.searchParams.set("isIframe", "1");
      url.searchParams.set("embed_layout", calendar.clientWidth >= 600 ? "desktop" : "mobile");
      url.searchParams.set("redirect_parent", "false");
      url.searchParams.set("hide_details", "1");
      url.searchParams.set("primary_color", document.documentElement.dataset.theme === "night" ? "275da6" : "983e26");
      frame.addEventListener("load", () => { loading.hidden = true; }, {once: true});
      frame.src = url.href;
      calendar.append(frame);
    });
    meeting.querySelector("button").addEventListener("click", () => meeting.close());
    meeting.addEventListener("click", event => {
      if (event.target === meeting) meeting.close();
    });
    meeting.addEventListener("close", () => calendar.querySelector("iframe")?.remove());
  }

  /* ---------- Password-gated project overview ---------- */
  const projectGate = document.querySelector("[data-project-gate]");
  if (projectGate) {
    const projectContent = document.querySelector("[data-project-content]");
    const form = projectGate.querySelector(".project-access-form");
    const input = projectGate.querySelector("#project-password");
    const status = projectGate.querySelector(".project-status");
    const expectedHash = projectGate.dataset.passwordHash;
    const sessionKey = "bennett-mende-project-overview-access";
    const hash = async value => {
      const bytes = new TextEncoder().encode(value);
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    };
    const page = document.querySelector(".projects-page");
    const showPassword = form.querySelector(".show-password");
    const unlock = form.querySelector('[type="submit"]');
    const request = form.querySelector(".request-access");
    // Keep active notices bilingual even when the language changes mid-request.
    const messages = new Map();
    function message(node, en, de) {
      if (en) messages.set(node, [en, de]);
      else messages.delete(node);
      node.textContent = en ? text(en, de) : "";
    }
    const changeVisibility = visible => {
      input.type = visible ? "text" : "password";
      showPassword.setAttribute("aria-label", visible ? text("Hide password", "Passwort ausblenden") : text("Show password", "Passwort anzeigen"));
    };
    changeVisibility(input.type === "text");
    showPassword.addEventListener("click", () => changeVisibility(input.type === "password"));
    const stage = page.querySelector(".project-stage");
    const wave = page.querySelector(".unlock-wave");
    const lock = page.querySelector(".summit-lock");
    const relock = projectContent.querySelector(".lock-projects");
    const shackle = lock.querySelector(".shackle");
    const check = lock.querySelector(".lock-check");
    const hole = lock.querySelector(".keyhole");
    const trail = page.querySelector(".lit-trail");
    let switching = false;

    // Index the category and its own projects together. No search terms leave this page.
    const search = projectContent.querySelector("#project-search");
    const feedback = projectContent.querySelector(".search-feedback");
    const normalize = value => value.toLowerCase().normalize("NFD")
      .replace(/\p{M}/gu, "").replace(/ß/g, "ss").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const folders = Array.from(projectContent.querySelectorAll(".folder-card"), card => {
      const indexText = node => normalize([node.textContent, node.dataset.de, node.dataset.keywords].join(" "));
      const category = indexText(card.querySelector("h3")) + " " + normalize(card.dataset.keywords || "");
      const projects = Array.from(card.querySelectorAll(".folder-projects li"), item =>
        ({item, terms: category + " " + indexText(item)}));
      return {card, category, projects};
    });
    function filterProjects() {
      const query = normalize(search.value);
      const words = query.split(" ");
      const matches = haystack => words.every(word => haystack.includes(word));
      let count = 0;
      for (const {card, category, projects} of folders) {
        for (const {item, terms} of projects) item.hidden = !matches(terms);
        card.hidden = !matches(category) && !projects.some(({item}) => !item.hidden);
        if (!card.hidden) count++;
      }
      feedback.textContent = !query ? "" : count === 0
        ? text("No matches. Try another project name or category.", "Keine Treffer. Versuche einen anderen Projektnamen oder eine andere Kategorie.")
        : count === 1 ? text("1 matching folder", "1 passender Ordner")
          : text(count + " matching folders", count + " passende Ordner");
    }
    search.addEventListener("input", filterProjects);
    document.addEventListener("site-language-change", filterProjects);

    function displayProjects(open, focus = true) {
      if (!open) search.value = "";
      filterProjects();
      page.classList.toggle("is-unlocked", open);
      projectGate.hidden = open;
      projectContent.hidden = !open;
      projectGate.inert = projectContent.inert = false;
      input.value = "";
      changeVisibility(false);
      message(status);
      unlock.disabled = request.disabled = showPassword.disabled = input.readOnly = false;
      if (focus) {
        const target = open ? document.querySelector("#project-content-title") : input;
        target.focus({preventScroll: true});
      }
    }

    // One timeline for the trail, latch and expanding wave. A session restore
    // calls displayProjects directly, so it never replays the opening sequence.
    async function switchProjects(open) {
      if (switching) return;
      switching = true;
      const animations = [];
      const finish = () => animations.forEach(animation => animation.finish());
      const play = (element, frames, delay, duration, easing = "ease-in-out") => {
        animations.push(element.animate(frames, { delay, duration, easing, fill: "both" }));
      };
      try {
        try {
          if (open) sessionStorage.setItem(sessionKey, "granted");
          else sessionStorage.removeItem(sessionKey);
        } catch (_) { /* Access also works for this page without session storage. */ }
        if (motionPreference.matches || !lock.animate) return;

        input.blur();
        input.value = "";
        changeVisibility(false);
        projectGate.inert = projectContent.inert = true;
        page.classList.toggle("is-unlocked", open);
        const shut = "translateY(0px) rotate(0deg)";
        const lifted = "translateY(-13px) rotate(-23deg)";
        const detached = "translateY(-15px) rotate(0deg)";
        const top = lock.getBoundingClientRect().top;
        const header = document.querySelector(".dwg-header");
        if (top < Math.max(42, header.getBoundingClientRect().bottom + 8)) {
          lock.scrollIntoView({block: "center", behavior: "smooth"});
        }

        if (open) {
          play(trail, {strokeDashoffset: [1, 0]}, 0, 900, "cubic-bezier(.36,0,.62,1)");
          play(hole, {opacity: [1, 0]}, 880, 110);
          play(lock, {transform: ["scale(1)", "scale(.94)", "scale(1.09)", "scale(1)"]}, 840, 480);
          play(shackle, {transform: [shut, detached, lifted]}, 900, 380, "cubic-bezier(.3,.1,.18,1.12)");
          play(check, [
            {opacity: 0, strokeDashoffset: 1},
            {opacity: 1, strokeDashoffset: .97, offset: .12},
            {opacity: 1, strokeDashoffset: 0}
          ], 1030, 270);
          projectContent.hidden = false;
          stage.classList.add("is-sweeping");
          wave.hidden = false;

          // Map the centre of the SVG lock into each layer's own coordinates.
          const halo = lock.querySelector("circle").getBoundingClientRect();
          const x = halo.left + halo.width / 2, y = halo.top + halo.height / 2;
          const area = stage.getBoundingClientRect();
          const reach = Math.hypot(Math.max(x - area.left, area.right - x), area.bottom - y) + 160;
          const start = 1040, travel = 1340;
          for (const layer of [wave, projectGate, projectContent]) {
            const box = layer.getBoundingClientRect();
            const origin = (x - box.left) + "px " + (y - box.top) + "px";
            layer.style.setProperty("--source", origin);
            play(layer, {"--reveal-distance": ["-85px", reach + "px"]}, start, travel,
              "cubic-bezier(.36,.08,.54,1)");
          }
          play(wave, [
            {opacity: 0}, {opacity: 1, offset: .18},
            {opacity: .94, offset: .67}, {opacity: 0}
          ], start, travel, "linear");
          play(projectGate, {opacity: [1, 0]}, start + 210, 340);
          play(projectContent, {opacity: [0, 1]}, start + 445, 330);
          play(projectContent, {transform: ["scale(1.035)", "scale(1)"]},
            start, travel, "cubic-bezier(.54,0,.22,1)");
        } else {
          // Remove the check completely before the keyhole can reappear.
          projectContent.hidden = true;
          projectGate.hidden = false;
          message(status);
          play(check, {strokeDashoffset: [0, 1], opacity: [1, 0]}, 0, 170);
          play(shackle, {transform: [lifted, detached, shut]}, 30, 310);
          play(hole, {opacity: [0, 1]}, 340, 125);
          play(lock, {transform: ["scale(1)", "scale(.94)", "scale(1)"]}, 235, 220);
          play(trail, {strokeDashoffset: [0, 1]}, 275, 405);
          play(projectGate, {opacity: [0, 1], transform: ["translateY(-10px)", "translateY(0px)"]}, 85, 370);
        }
        motionPreference.addEventListener("change", finish);
        window.addEventListener("orientationchange", finish);
        await Promise.allSettled(animations.map(animation => animation.finished));
      } finally {
        motionPreference.removeEventListener("change", finish);
        window.removeEventListener("orientationchange", finish);
        for (const animation of animations) animation.cancel();
        wave.hidden = true;
        stage.classList.remove("is-sweeping");
        for (const layer of [wave, projectGate, projectContent]) layer.style.removeProperty("--source");
        displayProjects(open);
        switching = false;
      }
    }
    relock.addEventListener("click", () => switchProjects(false));
    try {
      if (sessionStorage.getItem(sessionKey) === "granted") displayProjects(true, false);
    } catch (_) { /* storage may be disabled */ }
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (unlock.disabled || switching) return;
      message(status);
      input.removeAttribute("aria-invalid");
      unlock.disabled = true;
      let valid;
      try {
        valid = (await hash(input.value)) === expectedHash;
      } catch (_) {
        message(status, "Access could not be checked in this browser.", "Dieser Browser konnte das Passwort nicht prüfen.");
        unlock.disabled = false;
        return;
      }
      if (valid) {
        await switchProjects(true);
        return;
      }
      unlock.disabled = false;
      input.setAttribute("aria-invalid", "true");
      message(status, "That password is not correct.", "Das Passwort stimmt nicht.");
      input.select();
    });

    const dialog = document.querySelector("#request-dialog");
    const requestWindow = dialog.querySelector(".request-window");
    const dispatch = dialog.querySelector(".dispatch");
    const requestForm = dialog.querySelector(".request-form");
    const sent = dialog.querySelector(".request-sent");
    const notice = dialog.querySelector(".request-status");
    const fallback = dialog.querySelector(".request-fallback");
    const fields = requestForm.querySelectorAll("input[required], textarea[required]");
    const submit = requestForm.querySelector('[type="submit"]');
    request.addEventListener("click", () => {
      dialog.showModal();
      requestWindow.scrollTop = 0;
    });
    dialog.querySelector(".close-request").addEventListener("click", () => dialog.close());
    sent.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (!sent.hidden) {
        requestForm.hidden = false;
        sent.hidden = true;
      }
    });

    // Keep the native dialog in the top layer throughout. Its scrollable window
    // folds to the same size and position as the note inside the envelope.
    async function sendLetter() {
      const envelope = dispatch.querySelector(".envelope");
      const animations = [];
      const play = (element, frames, delay, duration, easing = "ease-in-out") => {
        animations.push(element.animate(frames, {delay, duration, easing, fill: "both"}));
      };
      const finish = () => animations.forEach(animation => animation.finish());
      const animate = dialog.open && !motionPreference.matches && !!envelope.animate;
      try {
        if (animate) {
          dialog.addEventListener("close", finish);
          motionPreference.addEventListener("change", finish);
          window.addEventListener("orientationchange", finish);
          requestWindow.inert = true;
          dispatch.hidden = false;
          const sheet = requestWindow.getBoundingClientRect();
          const letter = envelope.getBoundingClientRect();
          const folded = "translateY(" + (-letter.height * .38) + "px) scale(" +
            (letter.width * .86 / sheet.width) + "," + (letter.height * .9 / sheet.height) + ")";
          play(requestWindow, {transform: ["none", folded]}, 0, 530, "cubic-bezier(.55,0,.19,1)");
          play(dialog.querySelector(".request-panel"), {opacity: [1, 0]}, 40, 260);
          play(requestWindow, {opacity: [1, 0]}, 390, 140);
          play(envelope, {opacity: [0, 1]}, 290, 210);
          play(envelope, [
            {transform: "translateY(65%) scale(.78)", easing: "cubic-bezier(.2,.8,.24,1)"},
            {transform: "translateY(0) scale(1)", offset: .22},
            {transform: "translateY(0) scale(1)", offset: .59, easing: "ease-in-out"},
            {transform: "translate(-12%, 9%) rotate(-7deg) scale(1.04)", offset: .72, easing: "cubic-bezier(.45,0,.85,.58)"},
            {transform: "translate(65vw, -65vh) rotate(19deg) scale(.38)"}
          ], 280, 1610, "linear");
          play(envelope.querySelector(".envelope-note"), {transform: ["translateY(-53%)", "translateY(0)"]}, 530, 380);
          play(envelope.querySelector(".envelope-flap"), [
            {transform: "rotateX(177deg)", zIndex: 0},
            {transform: "rotateX(90deg)", zIndex: 0, offset: .49},
            {transform: "rotateX(89deg)", zIndex: 3, offset: .5},
            {transform: "rotateX(0deg)", zIndex: 3}
          ], 850, 390);
          play(envelope.querySelector(".envelope-seal"), [
            {opacity: 0, transform: "scale(1.6)"},
            {opacity: 1, transform: "scale(.92)", offset: .72},
            {opacity: 1, transform: "scale(1)"}
          ], 1150, 190);
          await Promise.allSettled(animations.map(animation => animation.finished));
        }
      } catch {
        // A missing animation feature must never turn a confirmed send into a retry.
      } finally {
        dialog.removeEventListener("close", finish);
        window.removeEventListener("orientationchange", finish);
        motionPreference.removeEventListener("change", finish);
        for (const animation of animations) animation.cancel();
        dispatch.hidden = true;
        requestWindow.inert = false;
        requestForm.reset();
        requestForm.hidden = true;
        sent.hidden = false;
        requestWindow.scrollTop = 0;
        if (dialog.open) {
          sent.querySelector("h3").focus({preventScroll: true});
        }
      }
    }
    const requiredMessage = () => text("Please fill in this field.", "Bitte fülle dieses Feld aus.");
    function validate(field) {
      field.setCustomValidity("");
      if (field.validity.valueMissing || (field !== input && !field.value.trim())) {
        field.setCustomValidity(requiredMessage());
      } else if (field.validity.typeMismatch) {
        field.setCustomValidity(text("Please enter a valid email address.", "Bitte gib eine gültige E-Mail-Adresse ein."));
      }
    }
    for (const field of [input, ...fields]) {
      field.addEventListener("input", () => field.setCustomValidity(""));
      field.addEventListener("invalid", () => validate(field));
    }
    document.addEventListener("site-language-change", () => {
      changeVisibility(input.type === "text");
      for (const [node, copy] of messages) node.textContent = text(...copy);
      for (const field of [input, ...fields]) {
        if (field.validity.customError) validate(field);
      }
    });
    requestForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (submit.disabled) return;
      if (requestForm.elements.botcheck.checked) return;
      // The public key selects the Mailiy form. Recipient routing stays in Mailiy.
      const payload = {
        access_key: requestForm.elements.access_key.value,
        subject: requestForm.elements.subject.value
      };
      for (const field of fields) {
        payload[field.name] = field.value.trim();
        if (!payload[field.name]) {
          field.setCustomValidity(requiredMessage());
          field.reportValidity();
          return;
        }
      }
      submit.disabled = true;
      fallback.hidden = true;
      for (const field of fields) field.readOnly = true;
      requestForm.setAttribute("aria-busy", "true");
      message(notice, "Sending request…", "Anfrage wird gesendet …");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      try {
        const response = await fetch(requestForm.action, {
          method: "POST", headers: {"Content-Type": "application/json", "Accept": "application/json"},
          credentials: "omit", referrerPolicy: "strict-origin-when-cross-origin",
          body: JSON.stringify(payload), signal: controller.signal, redirect: "error"
        });
        const result = await response.json();
        if (response.ok && result.success === true) {
          await sendLetter();
          message(notice);
        } else if (response.status === 429) {
          message(notice, "The request limit has been reached. Please try again later.", "Zu viele Anfragen. Bitte versuche es später erneut.");
        } else if (result.code === "origin_not_allowed") {
          message(notice, "Requests from this website address are not enabled.", "Von dieser Webadresse aus sind keine Anfragen möglich.");
        } else if (result.code === "missing_fields" || result.code === "invalid_body") {
          message(notice, "Please check your email address and complete all three fields.", "Bitte prüfe deine E-Mail-Adresse und fülle alle drei Felder aus.");
        } else {
          message(notice, "The form couldn’t accept your request. Please try again later.", "Die Anfrage konnte nicht angenommen werden. Bitte versuche es später erneut.");
        }
      } catch {
        message(notice, "We couldn’t confirm delivery. Please try again later.", "Wir konnten die Zustellung nicht bestätigen. Bitte versuche es später erneut.");
      } finally {
        clearTimeout(timer);
        submit.disabled = false;
        fallback.hidden = !notice.textContent;
        for (const field of fields) field.readOnly = false;
        requestForm.removeAttribute("aria-busy");
      }
    });
  }

  /* ---------- Collapsible navigation ---------- */

  const menu = document.querySelector(".site-menu");
  if (menu) {
    const toggle = menu.querySelector(".menu-toggle");
    const panel = menu.querySelector(".site-menu-panel");
    const setOpen = open => {
      toggle.setAttribute("aria-expanded", String(open));
      siteLanguage.updateControls();
      panel.hidden = !open;
      menu.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", () => setOpen(panel.hidden));
    panel.addEventListener("click", event => {
      if (event.target.closest("a, button")) setOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
        toggle.focus({preventScroll: true});
      }
    });
    document.addEventListener("click", event => {
      if (!menu.contains(event.target)) setOpen(false);
    });
  }
})();
