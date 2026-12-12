/* AI Engineer 90 — animated, interactive visual library.
   Each widget: VIZ.name(box, opts, color) -> cleanup function. Pure SVG + JS, no deps. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const S = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const T = (parent, x, y, str, a = {}) => {
    const t = S('text', Object.assign({ x, y, fill: '#e8ebff', 'font-size': 13, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': 'inherit' }, a), parent);
    t.textContent = str; return t;
  };
  const mk = (box, h = 300, w = 500) => S('svg', { viewBox: `0 0 ${w} ${h}` }, box);
  const ctl = box => { const d = document.createElement('div'); d.className = 'vizctl'; box.appendChild(d); return d; };
  const slider = (c, label, min, max, step, val, on) => {
    const l = document.createElement('label'); l.textContent = label + ' ';
    const v = document.createElement('b'); v.textContent = val;
    const i = document.createElement('input'); Object.assign(i, { type: 'range', min, max, step, value: val });
    i.oninput = () => { v.textContent = i.value; on(+i.value); };
    c.append(l, i, v); return i;
  };
  const btn = (c, label, on) => { const b = document.createElement('button'); b.textContent = label; b.onclick = on; c.appendChild(b); return b; };
  const anim = fn => {
    let stop = false, id, t0 = performance.now();
    const f = t => { if (stop) return; fn(Math.max(0, t - t0) / 1000); id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f);
    return () => { stop = true; cancelAnimationFrame(id); };
  };
  const svgPt = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  const PAL = ['#7c9cff', '#ff8ad8', '#5be3a6', '#ffb86b', '#b18cff', '#ffe66b', '#7cc8ff', '#ff6b7f'];
  const grid = (svg, ox, oy, sc, w = 500, h = 300) => {
    const g = S('g', {}, svg);
    for (let x = ox % sc; x < w; x += sc) S('line', { x1: x, y1: 0, x2: x, y2: h, stroke: '#243150' }, g);
    for (let y = oy % sc; y < h; y += sc) S('line', { x1: 0, y1: y, x2: w, y2: y, stroke: '#243150' }, g);
    S('line', { x1: 0, y1: oy, x2: w, y2: oy, stroke: '#4a5290' }, g);
    S('line', { x1: ox, y1: 0, x2: ox, y2: h, stroke: '#4a5290' }, g);
    return g;
  };
  const arrowDefs = (svg) => {
    const d = S('defs', {}, svg);
    PAL.concat(['#e8ebff']).forEach((c, i) => {
      const m = S('marker', { id: 'ah' + i + svg.__id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, d);
      S('path', { d: 'M0,0 L10,5 L0,10 z', fill: c }, m);
    });
  };
  let sid = 0;
  const msvg = (box, h, w) => { const s = mk(box, h, w); s.__id = ++sid; arrowDefs(s); return s; };
  const ah = (svg, i) => `url(#ah${i}${svg.__id})`;
  const randn = () => { let u = 0, v = 0; while (!u) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  const VIZ = {};

  /* 1. Nested layers (AI > ML > DL > GenAI) */
  VIZ.layers = (box, o, col) => {
    const svg = mk(box, 300);
    const L = o.labels || ['Artificial Intelligence', 'Machine Learning', 'Deep Learning', 'Generative AI / LLMs'];
    const cs = L.map((l, i) => {
      const r = 140 - i * 32;
      const c = S('circle', { cx: 250, cy: 155, r, fill: PAL[i], 'fill-opacity': .12, stroke: PAL[i], 'stroke-width': 2 }, svg);
      T(svg, 250, 155 - r + 16, l, { fill: PAL[i], 'font-weight': 600, 'font-size': i === L.length - 1 ? 12 : 13 });
      return c;
    });
    return anim(t => cs.forEach((c, i) => c.setAttribute('fill-opacity', .08 + .12 * Math.max(0, Math.sin(t * 2 - i * .8)))));
  };

  /* 2. Flow / pipeline with travelling packets. o.nodes, o.desc, o.loop, o.cols */
  VIZ.flow = (box, o) => {
    const N = o.nodes, n = N.length, loop = o.loop;
    const h = loop ? 300 : (n > 5 ? 260 : 170);
    const svg = msvg(box, h);
    const pos = N.map((_, i) => {
      if (loop) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [250 + 170 * Math.cos(a), 150 + 110 * Math.sin(a)]; }
      if (n > 5) { const per = Math.ceil(n / 2), row = Math.floor(i / per), k = i % per, xs = 460 / per; return [row ? 480 - xs / 2 - k * xs + 10 : 20 + xs / 2 + k * xs, row ? 190 : 70]; }
      const xs = 480 / n; return [10 + xs / 2 + i * xs, 85];
    });
    const edges = [];
    for (let i = 0; i < n - (loop ? 0 : 1); i++) {
      const a = pos[i], b = pos[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, pad = 46;
      const p1 = [a[0] + ux * pad, a[1] + uy * (pad * .6)], p2 = [b[0] - ux * pad, b[1] - uy * (pad * .6)];
      S('line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: '#4a5290', 'stroke-width': 2, 'marker-end': ah(svg, 8) }, svg);
      edges.push([p1, p2]);
    }
    const info = T(svg, 250, h - 14, o.hint || 'Click any box to learn what it does', { fill: '#9aa3d6', 'font-size': 12 });
    const rects = N.map((lab, i) => {
      const g = S('g', { style: 'cursor:pointer' }, svg);
      const w = Math.min(92, 440 / Math.min(n, loop ? 4 : (n > 5 ? Math.ceil(n / 2) : n)) - 8);
      const r = S('rect', { x: pos[i][0] - w / 2, y: pos[i][1] - 24, width: w, height: 48, rx: 10, fill: '#26324f', stroke: PAL[i % 8], 'stroke-width': 2 }, g);
      const words = lab.split(' '); const lines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : words.length === 2 && lab.length > 11 ? words : [lab];
      lines.forEach((ln, k) => T(g, pos[i][0], pos[i][1] + (k - (lines.length - 1) / 2) * 14, ln, { 'font-size': 11.5 }));
      g.onclick = () => { info.textContent = o.desc ? o.desc[i] : lab; info.setAttribute('fill', PAL[i % 8]); rects.forEach(x => x.setAttribute('fill', '#26324f')); r.setAttribute('fill', '#34416a'); };
      return r;
    });
    if (o.desc && o.desc.some(d => d.length > 70)) info.setAttribute('font-size', 10.5);
    const dot = S('circle', { r: 6, fill: '#ffe66b' }, svg);
    return anim(t => {
      const tt = (t * 0.9) % edges.length, k = Math.floor(tt), f = tt - k, e = edges[k];
      dot.setAttribute('cx', e[0][0] + (e[1][0] - e[0][0]) * f); dot.setAttribute('cy', e[0][1] + (e[1][1] - e[0][1]) * f);
      rects.forEach((r, i) => r.setAttribute('stroke-width', i === (k + 1) % n && f > .85 ? 4 : 2));
    });
  };

  /* 3. Concept cards revealed one at a time. o.items [[emoji,title,desc]] */
  VIZ.cards = (box, o) => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid;gap:8px';
    box.appendChild(wrap);
    let i = 0;
    const c = ctl(box);
    const add = () => {
      if (i >= o.items.length) return;
      const [e, t, d] = o.items[i];
      const el = document.createElement('div');
      el.style.cssText = `display:flex;gap:12px;align-items:flex-start;background:#26324f;border-left:4px solid ${PAL[i % 8]};border-radius:10px;padding:8px 12px;animation:fade .4s`;
      el.innerHTML = `<div style="font-size:24px">${e}</div><div><b>${t}</b><div style="font-size:13.5px;color:#9aa3d6">${d}</div></div>`;
      wrap.appendChild(el); i++;
      b.textContent = i < o.items.length ? `Reveal next (${i}/${o.items.length})` : 'All revealed ✓';
    };
    const b = btn(c, 'Reveal', add);
    btn(c, 'Show all', () => { while (i < o.items.length) add(); });
    add();
    return () => {};
  };

  /* 4. Variables as labelled boxes. o.items [[name, value, type]] */
  VIZ.boxes = (box, o) => {
    const svg = mk(box, 260);
    const items = o.items;
    const w = 460 / items.length;
    const vals = items.map((it, i) => {
      const x = 20 + i * w + w / 2;
      S('rect', { x: x - w / 2 + 8, y: 110, width: w - 16, height: 80, rx: 8, fill: '#26324f', stroke: PAL[i % 8], 'stroke-width': 2 }, svg);
      T(svg, x, 210, it[0], { fill: PAL[i % 8], 'font-weight': 700, 'font-family': 'Menlo,monospace' });
      if (it[2]) T(svg, x, 232, it[2], { fill: '#9aa3d6', 'font-size': 11 });
      return T(svg, x, 0, it[1], { 'font-family': 'Menlo,monospace', 'font-size': 15 });
    });
    T(svg, 250, 30, 'A variable = a labelled box that holds a value', { fill: '#9aa3d6' });
    return anim(t => vals.forEach((v, i) => {
      const p = Math.min(1, Math.max(0, (t % 6) - i * .6));
      const e = 1 - Math.pow(1 - p, 3);
      v.setAttribute('y', 50 + e * 100); v.setAttribute('opacity', p > 0 ? 1 : 0);
    }));
  };

  /* 5. List with index pointer stepping through (a loop). o.items, o.label */
  VIZ.list = (box, o) => {
    const svg = mk(box, 240);
    const it = o.items, w = Math.min(70, 460 / it.length), x0 = 250 - it.length * w / 2;
    const cells = it.map((v, i) => {
      const r = S('rect', { x: x0 + i * w + 3, y: 90, width: w - 6, height: 56, rx: 8, fill: '#26324f', stroke: '#4a5290', 'stroke-width': 2 }, svg);
      T(svg, x0 + i * w + w / 2, 118, v, { 'font-family': 'Menlo,monospace', 'font-size': 14 });
      T(svg, x0 + i * w + w / 2, 165, i, { fill: '#9aa3d6', 'font-size': 12 });
      return r;
    });
    T(svg, x0 - 14, 165, 'index', { fill: '#9aa3d6', 'font-size': 11, 'text-anchor': 'end' });
    const ptr = S('path', { d: 'M-8,0 L8,0 L0,12 z', fill: '#ffe66b' }, svg);
    const out = T(svg, 250, 210, '', { fill: '#ffe66b', 'font-family': 'Menlo,monospace' });
    T(svg, 250, 30, o.label || 'for item in my_list:  → visits each box in order', { fill: '#9aa3d6', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    return anim(t => {
      const k = Math.floor(t / 1.1) % (it.length + 1);
      cells.forEach((c, i) => { c.setAttribute('stroke', i === k ? '#ffe66b' : '#4a5290'); c.setAttribute('fill', i < k ? '#2e3b60' : '#26324f'); });
      if (k < it.length) { ptr.setAttribute('transform', `translate(${x0 + k * w + w / 2},68)`); out.textContent = `item = ${it[k]}   (my_list[${k}])`; }
      else out.textContent = 'loop finished ✓';
    });
  };

  /* 6. Function machine: input → f → output. o.name, o.pairs [[in,out]] */
  VIZ.machine = (box, o) => {
    const svg = mk(box, 240);
    S('rect', { x: 185, y: 70, width: 130, height: 90, rx: 14, fill: '#26324f', stroke: '#ff8ad8', 'stroke-width': 3 }, svg);
    T(svg, 250, 105, o.name || 'f(x)', { 'font-family': 'Menlo,monospace', 'font-size': 15, fill: '#ff8ad8' });
    const gear = T(svg, 250, 135, '⚙', { 'font-size': 22 });
    S('line', { x1: 40, y1: 115, x2: 180, y2: 115, stroke: '#4a5290', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, svg);
    S('line', { x1: 320, y1: 115, x2: 460, y2: 115, stroke: '#4a5290', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, svg);
    T(svg, 80, 60, 'input', { fill: '#9aa3d6' }); T(svg, 420, 60, 'output (return)', { fill: '#9aa3d6' });
    const inb = T(svg, 0, 115, '', { 'font-family': 'Menlo,monospace', fill: '#7c9cff', 'font-size': 15 });
    const outb = T(svg, 0, 115, '', { 'font-family': 'Menlo,monospace', fill: '#5be3a6', 'font-size': 15 });
    const log = T(svg, 250, 205, '', { fill: '#9aa3d6', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    return anim(t => {
      const P = o.pairs, cyc = 3, k = Math.floor(t / cyc) % P.length, f = (t % cyc) / cyc;
      inb.textContent = P[k][0]; outb.textContent = P[k][1];
      inb.setAttribute('x', 40 + Math.min(1, f * 2.2) * 140); inb.setAttribute('opacity', f < .45 ? 1 : 0);
      outb.setAttribute('x', 320 + Math.max(0, (f - .55) * 2.2) * 140); outb.setAttribute('opacity', f > .55 ? 1 : 0);
      gear.setAttribute('transform', `rotate(${f > .4 && f < .6 ? t * 720 : 0} 250 133)`);
      log.textContent = `${o.name ? o.name.replace(/\(.*\)/, '') : 'f'}(${P[k][0]}) → ${P[k][1]}`;
    });
  };

  /* 7. Draggable vectors. o.add -> shows a+b */
  VIZ.vector = (box, o) => {
    const svg = msvg(box, 300), ox = 250, oy = 150, sc = 25;
    grid(svg, ox, oy, sc);
    const V = [[4, 2], [1, 3]];
    const lines = [0, 1].map(i => S('line', { x1: ox, y1: oy, stroke: PAL[i], 'stroke-width': 3, 'marker-end': ah(svg, i) }, svg));
    const sum = o.add ? S('line', { x1: ox, y1: oy, stroke: PAL[2], 'stroke-width': 3, 'stroke-dasharray': '6 4', 'marker-end': ah(svg, 2) }, svg) : null;
    const ghost = o.add ? S('line', { stroke: PAL[1], 'stroke-width': 1.5, 'stroke-dasharray': '3 3', opacity: .6 }, svg) : null;
    const handles = [0, 1].map(i => S('circle', { r: 9, fill: PAL[i], 'fill-opacity': .35, stroke: PAL[i], style: 'cursor:grab' }, svg));
    const lab = T(svg, 10, 18, '', { 'text-anchor': 'start', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    const lab2 = T(svg, 10, 36, '', { 'text-anchor': 'start', 'font-family': 'Menlo,monospace', 'font-size': 12, fill: PAL[1] });
    const lab3 = T(svg, 10, 54, '', { 'text-anchor': 'start', 'font-family': 'Menlo,monospace', 'font-size': 12, fill: PAL[2] });
    T(svg, 490, 290, 'drag the dots', { 'text-anchor': 'end', fill: '#9aa3d6', 'font-size': 11 });
    const draw = () => {
      V.forEach((v, i) => {
        if (!o.add && i === 1) { lines[1].style.display = handles[1].style.display = 'none'; return; }
        lines[i].setAttribute('x2', ox + v[0] * sc); lines[i].setAttribute('y2', oy - v[1] * sc);
        handles[i].setAttribute('cx', ox + v[0] * sc); handles[i].setAttribute('cy', oy - v[1] * sc);
      });
      const L = Math.hypot(...V[0]).toFixed(2);
      lab.setAttribute('fill', PAL[0]);
      lab.textContent = `a = [${V[0]}]   length ‖a‖ = √(${V[0][0]}²+${V[0][1]}²) = ${L}`;
      if (o.add) {
        const s = [V[0][0] + V[1][0], V[0][1] + V[1][1]];
        sum.setAttribute('x2', ox + s[0] * sc); sum.setAttribute('y2', oy - s[1] * sc);
        ghost.setAttribute('x1', ox + V[0][0] * sc); ghost.setAttribute('y1', oy - V[0][1] * sc); ghost.setAttribute('x2', ox + s[0] * sc); ghost.setAttribute('y2', oy - s[1] * sc);
        lab2.textContent = `b = [${V[1]}]`; lab3.textContent = `a + b = [${s}]  (tip-to-tail)`;
      }
    };
    let drag = -1;
    handles.forEach((h, i) => h.onpointerdown = e => { drag = i; h.setPointerCapture(e.pointerId); });
    svg.onpointermove = e => { if (drag < 0) return; const p = svgPt(svg, e); V[drag] = [Math.round((p.x - ox) / sc), Math.round((oy - p.y) / sc)]; draw(); };
    svg.onpointerup = () => drag = -1;
    draw(); return () => {};
  };

  /* 8. Dot product & cosine similarity with draggable vectors */
  VIZ.dot = (box) => {
    const svg = msvg(box, 300), ox = 250, oy = 170, sc = 25;
    grid(svg, ox, oy, sc);
    const V = [[4, 1], [2, 4]];
    const proj = S('line', { stroke: '#ffe66b', 'stroke-width': 5, opacity: .5 }, svg);
    const drop = S('line', { stroke: '#ffe66b', 'stroke-dasharray': '3 3' }, svg);
    const lines = V.map((_, i) => S('line', { x1: ox, y1: oy, stroke: PAL[i], 'stroke-width': 3, 'marker-end': ah(svg, i) }, svg));
    const hs = V.map((_, i) => S('circle', { r: 9, fill: PAL[i], 'fill-opacity': .35, stroke: PAL[i], style: 'cursor:grab' }, svg));
    const l1 = T(svg, 10, 16, '', { 'text-anchor': 'start', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    const l2 = T(svg, 10, 34, '', { 'text-anchor': 'start', 'font-family': 'Menlo,monospace', 'font-size': 12, fill: '#ffe66b' });
    const l3 = T(svg, 10, 52, '', { 'text-anchor': 'start', 'font-size': 12, fill: '#5be3a6' });
    const draw = () => {
      V.forEach((v, i) => { lines[i].setAttribute('x2', ox + v[0] * sc); lines[i].setAttribute('y2', oy - v[1] * sc); hs[i].setAttribute('cx', ox + v[0] * sc); hs[i].setAttribute('cy', oy - v[1] * sc); });
      const [a, b] = V, d = a[0] * b[0] + a[1] * b[1], na = Math.hypot(...a) || 1, nb = Math.hypot(...b) || 1, cos = d / na / nb;
      const k = d / (na * na), px = a[0] * k, py = a[1] * k;
      proj.setAttribute('x1', ox); proj.setAttribute('y1', oy); proj.setAttribute('x2', ox + px * sc); proj.setAttribute('y2', oy - py * sc);
      drop.setAttribute('x1', ox + b[0] * sc); drop.setAttribute('y1', oy - b[1] * sc); drop.setAttribute('x2', ox + px * sc); drop.setAttribute('y2', oy - py * sc);
      l1.textContent = `a=[${a}]  b=[${b}]`;
      l2.textContent = `a·b = ${a[0]}×${b[0]} + ${a[1]}×${b[1]} = ${d}`;
      l3.textContent = `cosine similarity = ${cos.toFixed(2)}  → ${cos > .8 ? 'very similar direction 😍' : cos > .2 ? 'somewhat similar' : cos > -.2 ? 'unrelated (perpendicular)' : 'opposite ↔'}`;
    };
    let drag = -1;
    hs.forEach((h, i) => h.onpointerdown = e => { drag = i; h.setPointerCapture(e.pointerId); });
    svg.onpointermove = e => { if (drag < 0) return; const p = svgPt(svg, e); V[drag] = [Math.round((p.x - ox) / sc), Math.round((oy - p.y) / sc)]; draw(); };
    svg.onpointerup = () => drag = -1;
    draw(); return () => {};
  };

  /* 9. Matrix multiplication, animated row × column */
  VIZ.matmul = (box, o) => {
    const A = o.A || [[1, 2], [3, 4], [5, 6]], B = o.B || [[7, 8, 9], [10, 11, 12]];
    const R = A.length, K = B.length, Cc = B[0].length, cs = 34;
    const svg = mk(box, 300);
    const C = A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
    const drawM = (M, x, y, name, color) => {
      T(svg, x + M[0].length * cs / 2, y - 14, name, { fill: color, 'font-weight': 700 });
      return M.map((r, i) => r.map((v, j) => {
        const rect = S('rect', { x: x + j * cs, y: y + i * cs, width: cs - 3, height: cs - 3, rx: 5, fill: '#26324f', stroke: color, 'stroke-opacity': .5 }, svg);
        const tx = T(svg, x + j * cs + cs / 2 - 1.5, y + i * cs + cs / 2 - 1.5, v, { 'font-family': 'Menlo,monospace', 'font-size': 12 });
        return { rect, tx };
      }));
    };
    const ax = 20, ay = 120, bx = 30 + K * cs + 50, by = 40, cx = bx, cy = 120 + Math.max(0, by + K * cs - 120) + 10;
    const MA = drawM(A, ax, ay, `A (${R}×${K})`, PAL[0]), MB = drawM(B, bx, by, `B (${K}×${Cc})`, PAL[1]);
    const MC = drawM(C.map(r => r.map(() => '')), bx + Cc * cs + 40, ay, `C = A·B (${R}×${Cc})`, PAL[2]);
    const eq = T(svg, 250, 280, '', { 'font-family': 'Menlo,monospace', 'font-size': 12, fill: '#ffe66b' });
    return anim(t => {
      const step = Math.floor(t / 1.6), total = R * Cc, s = step % (total + 2);
      MA.flat().forEach(c => c.rect.setAttribute('fill', '#26324f')); MB.flat().forEach(c => c.rect.setAttribute('fill', '#26324f'));
      MC.forEach((r, i) => r.forEach((c, j) => { const idx = i * Cc + j; c.tx.textContent = idx < s ? C[i][j] : ''; c.rect.setAttribute('fill', idx === s - 1 ? '#3a4a20' : '#26324f'); }));
      if (s < total) {
        const i = Math.floor(s / Cc), j = s % Cc;
        MA[i].forEach(c => c.rect.setAttribute('fill', '#2b3a7a')); MB.forEach(r => r[j].rect.setAttribute('fill', '#5a2b5a'));
        eq.textContent = `C[${i}][${j}] = ` + A[i].map((v, k) => `${v}×${B[k][j]}`).join(' + ') + ` = ${C[i][j]}`;
      } else eq.textContent = 'Each cell = dot product of a row of A with a column of B ✓';
    });
  };

  /* plotting helper: function plot area */
  const plotArea = (svg, xr, yr, box = [40, 20, 480, 260]) => {
    const [x0, y0, x1, y1] = box;
    const X = x => x0 + (x - xr[0]) / (xr[1] - xr[0]) * (x1 - x0);
    const Y = y => y1 - (y - yr[0]) / (yr[1] - yr[0]) * (y1 - y0);
    S('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: '#18213a', stroke: '#34416a' }, svg);
    if (yr[0] < 0 && yr[1] > 0) S('line', { x1: x0, x2: x1, y1: Y(0), y2: Y(0), stroke: '#4a5290' }, svg);
    if (xr[0] < 0 && xr[1] > 0) S('line', { x1: X(0), x2: X(0), y1: y0, y2: y1, stroke: '#4a5290' }, svg);
    const path = (f, a = {}) => {
      let d = ''; for (let i = 0; i <= 200; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / 200, y = f(x); d += (i ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(Math.max(yr[0] - 5, Math.min(yr[1] + 5, y))).toFixed(1); }
      return S('path', Object.assign({ d, fill: 'none', stroke: '#7c9cff', 'stroke-width': 2.5 }, a), svg);
    };
    return { X, Y, path, inv: px => xr[0] + (px - x0) / (x1 - x0) * (xr[1] - xr[0]) };
  };

  /* 10. Tangent / derivative explorer */
  VIZ.tangent = (box, o) => {
    const svg = mk(box, 280);
    const f = x => x * x * x / 6 - x + 1, df = x => x * x / 2 - 1;
    const P = plotArea(svg, [-4, 4], [-4, 6]);
    P.path(f);
    const tan = S('line', { stroke: '#ff8ad8', 'stroke-width': 2 }, svg);
    const dot = S('circle', { r: 6, fill: '#ffe66b' }, svg);
    const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    const lab2 = T(svg, 50, 52, '', { 'text-anchor': 'start', 'font-size': 12, fill: '#ff8ad8' });
    let x = -3, auto = true;
    const draw = () => {
      const y = f(x), m = df(x);
      dot.setAttribute('cx', P.X(x)); dot.setAttribute('cy', P.Y(y));
      tan.setAttribute('x1', P.X(x - 1.5)); tan.setAttribute('y1', P.Y(y - 1.5 * m)); tan.setAttribute('x2', P.X(x + 1.5)); tan.setAttribute('y2', P.Y(y + 1.5 * m));
      lab.textContent = `x = ${x.toFixed(2)}   f(x) = ${y.toFixed(2)}`;
      lab2.textContent = `slope (derivative) = ${m.toFixed(2)}  ${m > .05 ? '↗ going up' : m < -.05 ? '↘ going down' : '→ flat! (min or max)'}`;
    };
    const c = ctl(box);
    const s = slider(c, 'x', -4, 4, .05, x, v => { auto = false; x = v; draw(); });
    btn(c, '▶ auto', () => auto = true);
    return anim(t => { if (auto) { x = -3.6 + 7.2 * (0.5 - 0.5 * Math.cos(t * .6)); s.value = x; } draw(); });
  };

  /* 11. Chain rule: nested gears */
  VIZ.chain = (box) => {
    const svg = mk(box, 260);
    const G = [[110, 130, 60, 'x', '#7c9cff'], [250, 130, 40, 'u = 3x', '#ff8ad8'], [370, 130, 25, 'y = u²', '#5be3a6']];
    const gs = G.map(([x, y, r, l, c]) => {
      const g = S('g', {}, svg);
      for (let i = 0; i < 12; i++) S('rect', { x: x - 4, y: y - r - 8, width: 8, height: 12, fill: c, transform: `rotate(${i * 30} ${x} ${y})` }, g);
      S('circle', { cx: x, cy: y, r, fill: '#26324f', stroke: c, 'stroke-width': 4 }, g);
      S('line', { x1: x, y1: y, x2: x, y2: y - r + 6, stroke: c, 'stroke-width': 3 }, g);
      T(svg, x, y + r + 26, l, { fill: c, 'font-family': 'Menlo,monospace' });
      return g;
    });
    T(svg, 250, 28, 'Turn x a little → u turns 3× → y turns 2u× more', { fill: '#9aa3d6' });
    T(svg, 250, 235, 'dy/dx = dy/du · du/dx = 2u · 3   (multiply the gear ratios)', { fill: '#ffe66b', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    return anim(t => { gs[0].setAttribute('transform', `rotate(${t * 30} 110 130)`); gs[1].setAttribute('transform', `rotate(${-t * 90} 250 130)`); gs[2].setAttribute('transform', `rotate(${t * 220} 370 130)`); });
  };

  /* 12. Gradient descent: ball rolling down a loss curve */
  VIZ.gd = (box, o) => {
    const svg = mk(box, 280);
    const bumpy = o.bumpy;
    const f = bumpy ? x => .15 * x * x + Math.sin(x * 1.6) * .8 + 1.2 : x => .25 * x * x + .3;
    const df = bumpy ? x => .3 * x + 1.28 * Math.cos(x * 1.6) : x => .5 * x;
    const P = plotArea(svg, [-6, 6], [0, 8]);
    P.path(f);
    const trail = S('path', { fill: 'none', stroke: '#ffe66b', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, svg);
    const ball = S('circle', { r: 8, fill: '#ff8ad8' }, svg);
    const arrow = S('line', { stroke: '#5be3a6', 'stroke-width': 2.5, 'marker-end': '' }, svg);
    const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    let lr = o.lr || 0.3, x = -5.2, pts = [], last = 0, steps = 0;
    const c = ctl(box);
    slider(c, 'learning rate', 0.05, bumpy ? 2 : 4.2, 0.05, lr, v => lr = v);
    const reset = () => { x = bumpy ? -5.5 + Math.random() * 11 : -5.2; pts = []; steps = 0; };
    btn(c, '↺ restart', reset);
    return anim(t => {
      if (t - last > 0.45) {
        last = t; pts.push([P.X(x), P.Y(f(x))]);
        const g = df(x); x = x - lr * g; steps++;
        if (Math.abs(x) > 7 || steps > 40) reset();
        trail.setAttribute('d', pts.map((p, i) => (i ? 'L' : 'M') + p).join(''));
        lab.textContent = `step ${steps}: x = ${x.toFixed(2)}, loss = ${f(x).toFixed(3)}, gradient = ${g.toFixed(2)}`;
      }
      ball.setAttribute('cx', P.X(x)); ball.setAttribute('cy', P.Y(f(x)) - 8);
      const g = df(x); arrow.setAttribute('x1', P.X(x)); arrow.setAttribute('y1', P.Y(f(x)) + 14); arrow.setAttribute('x2', P.X(x - Math.sign(g) * Math.min(1.5, Math.abs(g)))); arrow.setAttribute('y2', P.Y(f(x)) + 14);
    });
  };

  /* 13. Softmax / probabilities with temperature */
  VIZ.softmax = (box, o) => {
    const svg = mk(box, 270);
    const L = o.labels || ['cat', 'dog', 'bird', 'fish'], Z = o.logits || [2.0, 1.0, 0.1, -1];
    let temp = 1;
    T(svg, 250, 18, 'raw scores (logits) → softmax → probabilities that sum to 1', { fill: '#9aa3d6', 'font-size': 12 });
    const w = 400 / L.length;
    const bars = L.map((l, i) => {
      const x = 60 + i * w;
      T(svg, x + w / 2 - 8, 250, l, { fill: PAL[i % 8] });
      T(svg, x + w / 2 - 8, 40, 'z=' + Z[i], { fill: '#9aa3d6', 'font-size': 11, 'font-family': 'Menlo,monospace' });
      return { r: S('rect', { x: x, width: w - 16, rx: 6, fill: PAL[i % 8] }, svg), t: T(svg, x + w / 2 - 8, 0, '', { 'font-family': 'Menlo,monospace', 'font-size': 12 }) };
    });
    const draw = () => {
      const e = Z.map(z => Math.exp(z / temp)), s = e.reduce((a, b) => a + b, 0);
      e.forEach((v, i) => { const p = v / s, h = p * 180; bars[i].r.setAttribute('y', 235 - h); bars[i].r.setAttribute('height', h); bars[i].t.setAttribute('y', 225 - h); bars[i].t.textContent = (p * 100).toFixed(1) + '%'; });
    };
    const c = ctl(box);
    slider(c, 'temperature', 0.1, 5, 0.1, 1, v => { temp = v; draw(); });
    draw(); return () => {};
  };

  /* 14. Normal distribution + sampling histogram */
  VIZ.normal = (box) => {
    const svg = mk(box, 280);
    const P = plotArea(svg, [-6, 6], [0, .85]);
    let mu = 0, sd = 1;
    const bins = new Array(48).fill(0); let n = 0;
    const rects = bins.map((_, i) => S('rect', { x: P.X(-6 + i * .25), width: (P.X(.25) - P.X(0)) - 1, fill: '#7c9cff', opacity: .45 }, svg));
    let curve = P.path(() => 0, { stroke: '#ff8ad8' });
    const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-size': 12, 'font-family': 'Menlo,monospace' });
    const draw = () => {
      curve.remove(); curve = P.path(x => Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI)), { stroke: '#ff8ad8' });
      rects.forEach((r, i) => { const h = n ? bins[i] / n / .25 : 0; r.setAttribute('y', P.Y(h)); r.setAttribute('height', P.Y(0) - P.Y(h)); });
      lab.textContent = `mean μ=${mu}  std σ=${sd}  samples=${n}  (68% fall within μ±σ)`;
    };
    const c = ctl(box);
    slider(c, 'μ', -3, 3, .5, 0, v => { mu = v; bins.fill(0); n = 0; draw(); });
    slider(c, 'σ', .4, 2.5, .1, 1, v => { sd = v; bins.fill(0); n = 0; draw(); });
    let running = true;
    btn(c, '⏯ sampling', () => running = !running);
    draw();
    return anim(() => { if (!running || n > 3000) return; for (let k = 0; k < 8; k++) { const v = mu + sd * randn(), i = Math.floor((v + 6) / .25); if (i >= 0 && i < 48) bins[i]++; n++; } draw(); });
  };

  /* 15. Linear regression fitting via gradient descent */
  VIZ.regression = (box) => {
    const svg = mk(box, 280);
    const P = plotArea(svg, [0, 10], [0, 10]);
    let pts = Array.from({ length: 18 }, () => { const x = Math.random() * 9 + .5; return [x, Math.max(.3, Math.min(9.7, .7 * x + 1.5 + randn() * .8))]; });
    const g = S('g', {}, svg);
    const res = S('g', {}, svg);
    const drawPts = () => { g.innerHTML = ''; pts.forEach(p => S('circle', { cx: P.X(p[0]), cy: P.Y(p[1]), r: 5, fill: '#7c9cff' }, g)); };
    drawPts();
    const line = S('line', { stroke: '#ff8ad8', 'stroke-width': 3 }, svg);
    const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-size': 12, 'font-family': 'Menlo,monospace' });
    let w = -0.5, b = 8, it = 0;
    svg.onclick = e => { const p = svgPt(svg, e); pts.push([P.inv(p.x), 10 - (p.y - 20) / 24]); drawPts(); };
    const c = ctl(box);
    btn(c, '↺ restart fit', () => { w = -0.5; b = 8; it = 0; });
    const span = document.createElement('span'); span.textContent = 'click the plot to add points'; c.appendChild(span);
    return anim(() => {
      let gw = 0, gb = 0, loss = 0;
      pts.forEach(([x, y]) => { const e = w * x + b - y; gw += e * x; gb += e; loss += e * e; });
      const n = pts.length; w -= 0.01 * gw / n; b -= 0.03 * gb / n; it++;
      line.setAttribute('x1', P.X(0)); line.setAttribute('y1', P.Y(b)); line.setAttribute('x2', P.X(10)); line.setAttribute('y2', P.Y(w * 10 + b));
      res.innerHTML = ''; pts.forEach(([x, y]) => S('line', { x1: P.X(x), x2: P.X(x), y1: P.Y(y), y2: P.Y(w * x + b), stroke: '#ffe66b', 'stroke-opacity': .5 }, res));
      lab.textContent = `y = ${w.toFixed(2)}·x + ${b.toFixed(2)}   MSE loss = ${(loss / n).toFixed(3)}   step ${it}`;
    });
  };

  /* 16. Logistic classification: decision boundary learns */
  VIZ.classify = (box) => {
    const svg = mk(box, 280);
    const P = plotArea(svg, [-5, 5], [-5, 5]);
    const pts = [];
    for (let i = 0; i < 40; i++) { const c = i % 2; pts.push([randn() * 1.2 + (c ? 1.6 : -1.6), randn() * 1.2 + (c ? 1.2 : -1.2), c]); }
    const bg = S('g', {}, svg);
    pts.forEach(p => S('circle', { cx: P.X(p[0]), cy: P.Y(p[1]), r: 5, fill: p[2] ? '#ff8ad8' : '#7cc8ff', stroke: '#0d1020' }, svg));
    const line = S('line', { stroke: '#ffe66b', 'stroke-width': 3 }, svg);
    const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-size': 12, 'font-family': 'Menlo,monospace' });
    let w1 = -1, w2 = .3, b = 0, it = 0;
    const sig = z => 1 / (1 + Math.exp(-z));
    const c = ctl(box); btn(c, '↺ retrain', () => { w1 = -1; w2 = .3; b = 0; it = 0; });
    return anim(() => {
      if (it < 600) {
        let g1 = 0, g2 = 0, gb = 0, acc = 0;
        pts.forEach(([x, y, c]) => { const p = sig(w1 * x + w2 * y + b); g1 += (p - c) * x; g2 += (p - c) * y; gb += p - c; acc += (p > .5) === !!c; });
        w1 -= .02 * g1 / 4; w2 -= .02 * g2 / 4; b -= .02 * gb / 4; it++;
        // boundary: w1 x + w2 y + b = 0
        const y = x => -(w1 * x + b) / (w2 || 1e-6);
        line.setAttribute('x1', P.X(-5)); line.setAttribute('y1', P.Y(y(-5))); line.setAttribute('x2', P.X(5)); line.setAttribute('y2', P.Y(y(5)));
        lab.textContent = `step ${it}  accuracy ${(acc / pts.length * 100).toFixed(0)}%  boundary: ${w1.toFixed(2)}x + ${w2.toFixed(2)}y + ${b.toFixed(2)} = 0`;
      }
    });
  };

  /* 17. Over/underfitting: polynomial degree slider */
  VIZ.overfit = (box) => {
    const svg = mk(box, 280);
    const P = plotArea(svg, [-1, 1], [-1.6, 1.6]);
    const truth = x => Math.sin(x * 3);
    const tr = Array.from({ length: 12 }, (_, i) => { const x = -0.95 + i * 1.9 / 11; return [x, truth(x) + randn() * .2]; });
    const te = Array.from({ length: 12 }, () => { const x = Math.random() * 1.9 - .95; return [x, truth(x) + randn() * .2]; });
    tr.forEach(p => S('circle', { cx: P.X(p[0]), cy: P.Y(p[1]), r: 5, fill: '#7c9cff' }, svg));
    te.forEach(p => S('rect', { x: P.X(p[0]) - 4, y: P.Y(p[1]) - 4, width: 8, height: 8, fill: '#5be3a6' }, svg));
    let curve = null;
    const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-size': 12, 'font-family': 'Menlo,monospace' });
    const fit = deg => { // least squares via normal equations + tiny ridge
      const n = deg + 1, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
      tr.forEach(([x, y]) => { for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += x ** (i + j); A[i][n] += y * x ** i; } });
      for (let i = 0; i < n; i++) A[i][i] += 1e-9;
      for (let i = 0; i < n; i++) { let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k;[A[i], A[m]] = [A[m], A[i]]; for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
      const c = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let j = i + 1; j < n; j++) s -= A[i][j] * c[j]; c[i] = s / A[i][i]; }
      return x => c.reduce((s, ci, i) => s + ci * x ** i, 0);
    };
    const draw = d => {
      const f = fit(d); if (curve) curve.remove(); curve = P.path(f, { stroke: '#ff8ad8' });
      const mse = D => D.reduce((s, [x, y]) => s + (f(x) - y) ** 2, 0) / D.length;
      const a = mse(tr), b = mse(te);
      lab.textContent = `degree ${d}: train err ${a.toFixed(3)} | test err ${b.toFixed(3)} → ${d < 3 ? 'UNDERFIT 😴' : b > a * 3 && d > 6 ? 'OVERFIT 🤪 (memorized noise)' : 'GOOD FIT 👌'}`;
    };
    const c = ctl(box);
    slider(c, 'model complexity (degree)', 1, 11, 1, 1, draw);
    const span = document.createElement('span'); span.innerHTML = '● train ■ test'; c.appendChild(span);
    draw(1); return () => {};
  };

  /* 18. K-means clustering animation */
  VIZ.kmeans = (box) => {
    const svg = mk(box, 280);
    const P = plotArea(svg, [0, 10], [0, 10]);
    let pts, cents, phase;
    const g = S('g', {}, svg), cg = S('g', {}, svg);
    const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-size': 12 });
    const init = () => {
      const C = [[2.5, 3], [7, 7.5], [7.5, 2.5]];
      pts = []; C.forEach(c => { for (let i = 0; i < 20; i++) pts.push({ x: c[0] + randn() * .9, y: c[1] + randn() * .9, k: -1 }); });
      cents = [0, 1, 2].map(() => ({ x: Math.random() * 10, y: Math.random() * 10 })); phase = 0;
    };
    init();
    const draw = () => {
      g.innerHTML = ''; cg.innerHTML = '';
      pts.forEach(p => S('circle', { cx: P.X(p.x), cy: P.Y(p.y), r: 4.5, fill: p.k < 0 ? '#9aa3d6' : PAL[p.k] }, g));
      cents.forEach((c, i) => { S('path', { d: `M${P.X(c.x) - 9},${P.Y(c.y)} h18 M${P.X(c.x)},${P.Y(c.y) - 9} v18`, stroke: PAL[i], 'stroke-width': 4 }, cg); S('circle', { cx: P.X(c.x), cy: P.Y(c.y), r: 12, fill: 'none', stroke: '#fff', 'stroke-width': 1.5 }, cg); });
    };
    let last = 0;
    const c = ctl(box); btn(c, '↺ new data', init);
    return anim(t => {
      if (t - last < 1.2) return; last = t;
      if (phase % 2 === 0) { pts.forEach(p => { let b = 0, bd = 1e9; cents.forEach((c, i) => { const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2; if (d < bd) { bd = d; b = i; } }); p.k = b; }); lab.textContent = `Iteration ${phase / 2 + 1} · Step A: color each point by its nearest center`; }
      else { cents.forEach((c, i) => { const m = pts.filter(p => p.k === i); if (m.length) { c.x = m.reduce((s, p) => s + p.x, 0) / m.length; c.y = m.reduce((s, p) => s + p.y, 0) / m.length; } }); lab.textContent = `Iteration ${(phase + 1) / 2} · Step B: move each center to the middle of its points`; }
      phase++; if (phase > 12) init(); draw();
    });
  };

  /* 19. Confusion matrix with threshold */
  VIZ.confusion = (box) => {
    const svg = mk(box, 290);
    const P = plotArea(svg, [0, 1], [0, 4.2], [30, 20, 290, 200]);
    const neg = Array.from({ length: 200 }, () => Math.min(.99, Math.max(.01, .35 + randn() * .13)));
    const pos = Array.from({ length: 200 }, () => Math.min(.99, Math.max(.01, .65 + randn() * .13)));
    const pdf = (m, s) => x => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * 2.5066);
    P.path(pdf(.35, .13), { stroke: '#7cc8ff' }); P.path(pdf(.65, .13), { stroke: '#ff8ad8' });
    T(svg, 90, 212, 'actual NO', { fill: '#7cc8ff', 'font-size': 11 }); T(svg, 230, 212, 'actual YES', { fill: '#ff8ad8', 'font-size': 11 });
    T(svg, 160, 232, 'model score →', { fill: '#9aa3d6', 'font-size': 11 });
    const th = S('line', { y1: 20, y2: 200, stroke: '#ffe66b', 'stroke-width': 3 }, svg);
    const cells = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => { S('rect', { x: 330 + j * 75, y: 50 + i * 65, width: 70, height: 60, rx: 8, fill: i === j ? '#1f4a3a' : '#4a1f2f' }, svg); return T(svg, 365 + j * 75, 80 + i * 65, '', { 'font-size': 18, 'font-weight': 700 }); });
    T(svg, 365, 38, 'pred NO', { 'font-size': 11, fill: '#9aa3d6' }); T(svg, 440, 38, 'pred YES', { 'font-size': 11, fill: '#9aa3d6' });
    T(svg, 322, 80, 'NO', { 'font-size': 11, fill: '#7cc8ff', 'text-anchor': 'end' }); T(svg, 322, 145, 'YES', { 'font-size': 11, fill: '#ff8ad8', 'text-anchor': 'end' });
    const sub = ['TN', 'FP', 'FN', 'TP'];
    const m1 = T(svg, 405, 205, '', { 'font-size': 12, 'font-family': 'Menlo,monospace' }), m2 = T(svg, 405, 225, '', { 'font-size': 12, 'font-family': 'Menlo,monospace' }), m3 = T(svg, 405, 245, '', { 'font-size': 12, 'font-family': 'Menlo,monospace' });
    const draw = t => {
      th.setAttribute('x1', P.X(t)); th.setAttribute('x2', P.X(t));
      const TN = neg.filter(v => v < t).length, FP = 200 - TN, TP = pos.filter(v => v >= t).length, FN = 200 - TP;
      [TN, FP, FN, TP].forEach((v, i) => cells[i].textContent = sub[i] + ' ' + v);
      m1.textContent = `accuracy  ${((TP + TN) / 4).toFixed(1)}%`;
      m2.textContent = `precision ${(TP / Math.max(1, TP + FP) * 100).toFixed(1)}%`;
      m3.textContent = `recall    ${(TP / 2).toFixed(1)}%`;
    };
    const c = ctl(box); slider(c, 'decision threshold', .05, .95, .01, .5, draw);
    draw(.5); return () => {};
  };

  /* 20. Tree (decision tree / taxonomy). o.tree {l, c:[...]} */
  VIZ.tree = (box, o) => {
    const svg = mk(box, 290);
    const depth = n => 1 + Math.max(0, ...(n.c || []).map(depth));
    const leaves = n => n.c ? n.c.reduce((s, c) => s + leaves(c), 0) : 1;
    const D = depth(o.tree), L = leaves(o.tree), dy = 250 / D;
    const nodes = []; let li = 0;
    const lay = (n, d) => { let x; if (!n.c) { x = 20 + (li + .5) * 460 / L; li++; } else { const xs = n.c.map(c => lay(c, d + 1)); x = (xs[0] + xs[xs.length - 1]) / 2; } nodes.push({ n, x, y: 30 + d * dy, d }); n._x = x; n._y = 30 + d * dy; return x; };
    lay(o.tree, 0);
    const els = [];
    nodes.forEach(({ n }) => (n.c || []).forEach((c, i) => {
      const e = S('path', { d: `M${n._x},${n._y + 16} C${n._x},${(n._y + c._y) / 2} ${c._x},${(n._y + c._y) / 2} ${c._x},${c._y - 16}`, fill: 'none', stroke: '#4a5290', 'stroke-width': 2, opacity: 0 }, svg);
      if (c.e) T(svg, (n._x + c._x) / 2 + (i ? 10 : -10), (n._y + c._y) / 2, c.e, { 'font-size': 10.5, fill: '#ffe66b', opacity: 1 });
      els.push([e, nodes.find(x => x.n === c).d]);
    }));
    nodes.forEach(({ n, x, y, d }) => {
      const w = Math.max(56, n.l.length * 6.6 + 14), g = S('g', { opacity: 0 }, svg);
      S('rect', { x: x - w / 2, y: y - 15, width: w, height: 30, rx: 8, fill: n.c ? '#26324f' : '#1f3a33', stroke: PAL[d % 8], 'stroke-width': 2 }, g);
      T(g, x, y, n.l, { 'font-size': 11 });
      els.push([g, d]);
    });
    return anim(t => els.forEach(([e, d]) => e.setAttribute('opacity', Math.min(1, Math.max(0, (t % 10) * 1.2 - d)))));
  };

  /* 21. Single neuron */
  VIZ.neuron = (box) => {
    const svg = msvg(box, 280);
    let X = [1, .5, -1], W = [.8, -.4, .6], b = .1;
    const ins = X.map((_, i) => [70, 60 + i * 80]);
    const edges = ins.map((p, i) => S('line', { x1: p[0] + 20, y1: p[1], x2: 250, y2: 140 }, svg));
    const wl = ins.map((p, i) => T(svg, 160, (p[1] + 140) / 2 - 10, '', { 'font-size': 11, 'font-family': 'Menlo,monospace', fill: '#ffe66b' }));
    const inl = ins.map(p => { S('circle', { cx: p[0], cy: p[1], r: 20, fill: '#26324f', stroke: '#7c9cff', 'stroke-width': 2 }, svg); return T(svg, p[0], p[1], '', { 'font-size': 12 }); });
    S('circle', { cx: 270, cy: 140, r: 34, fill: '#26324f', stroke: '#ff8ad8', 'stroke-width': 3 }, svg);
    const sl = T(svg, 270, 132, '', { 'font-size': 11, 'font-family': 'Menlo,monospace' }); T(svg, 270, 150, 'Σ → σ', { 'font-size': 12, fill: '#ff8ad8' });
    const out = S('line', { x1: 305, y1: 140, x2: 400, y2: 140, 'stroke-width': 3, 'marker-end': ah(svg, 2), stroke: '#5be3a6' }, svg);
    const ol = T(svg, 445, 140, '', { 'font-size': 16, 'font-weight': 700, fill: '#5be3a6' });
    T(svg, 270, 260, 'output = sigmoid( w₁x₁ + w₂x₂ + w₃x₃ + b )', { fill: '#9aa3d6', 'font-family': 'Menlo,monospace', 'font-size': 12 });
    const draw = () => {
      const z = X.reduce((s, x, i) => s + x * W[i], b), a = 1 / (1 + Math.exp(-z));
      edges.forEach((e, i) => { e.setAttribute('stroke', W[i] >= 0 ? '#5be3a6' : '#ff6b7f'); e.setAttribute('stroke-width', 1 + Math.abs(W[i]) * 5); });
      wl.forEach((l, i) => l.textContent = 'w=' + W[i]); inl.forEach((l, i) => l.textContent = X[i]);
      sl.textContent = 'z=' + z.toFixed(2); ol.textContent = a.toFixed(3); out.setAttribute('stroke-width', 1 + a * 6);
    };
    const c = ctl(box);
    [0, 1, 2].forEach(i => slider(c, 'w' + (i + 1), -2, 2, .1, W[i], v => { W[i] = v; draw(); }));
    slider(c, 'x1', -2, 2, .1, X[0], v => { X[0] = v; draw(); });
    draw(); return () => {};
  };

  /* 22. Activation functions */
  VIZ.activation = (box) => {
    const svg = mk(box, 270);
    const P = plotArea(svg, [-5, 5], [-1.5, 3]);
    const F = { ReLU: x => Math.max(0, x), Sigmoid: x => 1 / (1 + Math.exp(-x)), Tanh: Math.tanh, GELU: x => .5 * x * (1 + Math.tanh(.7978 * (x + .044715 * x ** 3))) };
    const D = { ReLU: 'max(0,x): kills negatives. Fast. The default for years.', Sigmoid: 'squashes to 0..1 — great for probabilities.', Tanh: 'squashes to −1..1, centered at 0.', GELU: 'smooth ReLU — used in GPT & most transformers.' };
    let cur = null; const lab = T(svg, 50, 34, '', { 'text-anchor': 'start', 'font-size': 12 });
    const show = k => { if (cur) cur.remove(); cur = P.path(F[k], { stroke: '#ff8ad8', 'stroke-width': 3 }); lab.textContent = k + ': ' + D[k]; };
    const c = ctl(box); Object.keys(F).forEach(k => btn(c, k, () => show(k)));
    show('ReLU'); return () => {};
  };

  /* 23. Neural network forward / backward pulses. o.layers */
  VIZ.network = (box, o) => {
    const svg = mk(box, 290);
    const Ls = o.layers || [3, 5, 5, 2], X = Ls.map((_, i) => 60 + i * 380 / (Ls.length - 1));
    const N = Ls.map((n, i) => Array.from({ length: n }, (_, j) => [X[i], 145 + (j - (n - 1) / 2) * Math.min(48, 230 / n)]));
    const E = [];
    for (let i = 0; i < Ls.length - 1; i++) N[i].forEach(a => N[i + 1].forEach(b => E.push([a, b, i, S('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#36457a', 'stroke-width': 1 + Math.random() * 1.5 }, svg)])));
    const circles = N.map((l, i) => l.map(p => S('circle', { cx: p[0], cy: p[1], r: 13, fill: '#26324f', stroke: PAL[i], 'stroke-width': 2 }, svg)));
    const names = o.names || ['input', ...Ls.slice(1, -1).map((_, i) => 'hidden ' + (i + 1)), 'output'];
    names.forEach((n, i) => T(svg, X[i], 278, n, { fill: PAL[i], 'font-size': 11 }));
    const pulses = E.map(() => S('circle', { r: 3, fill: '#ffe66b', opacity: 0 }, svg));
    let back = false;
    const lab = T(svg, 250, 14, '', { 'font-size': 12, fill: '#9aa3d6' });
    const c = ctl(box);
    btn(c, '→ forward pass', () => back = false);
    btn(c, '← backpropagation', () => back = true);
    const nL = Ls.length - 1;
    return anim(t => {
      const ph = (t * .8) % (nL + .6);
      lab.textContent = back ? 'Backward: error flows from the output back, telling each weight how to change' : 'Forward: numbers flow left → right, each layer transforms them';
      E.forEach((e, k) => {
        const layer = back ? nL - 1 - e[2] : e[2], f = ph - layer;
        const p = pulses[k];
        if (f >= 0 && f <= 1) { const a = back ? e[1] : e[0], b = back ? e[0] : e[1]; p.setAttribute('cx', a[0] + (b[0] - a[0]) * f); p.setAttribute('cy', a[1] + (b[1] - a[1]) * f); p.setAttribute('opacity', 1); p.setAttribute('fill', back ? '#ff6b7f' : '#ffe66b'); }
        else p.setAttribute('opacity', 0);
      });
      circles.forEach((l, i) => { const li = back ? nL - i : i; const on = ph > li - .1 && ph < li + .5; l.forEach(cc => cc.setAttribute('fill', on ? (back ? '#4a1f2f' : '#3a3a20') : '#26324f')); });
    });
  };

  /* 24. Optimizers on a 2D loss surface: SGD vs Momentum vs Adam */
  VIZ.optim = (box) => {
    const svg = mk(box, 290);
    const f = (x, y) => .08 * x * x + 1.2 * y * y, g = (x, y) => [.16 * x, 2.4 * y];
    const X = x => 250 + x * 22, Y = y => 145 - y * 50;
    for (let k = 1; k <= 9; k++) { const lv = k * k * .25; S('ellipse', { cx: 250, cy: 145, rx: Math.sqrt(lv / .08) * 22, ry: Math.sqrt(lv / 1.2) * 50, fill: 'none', stroke: '#36457a' }, svg); }
    S('circle', { cx: 250, cy: 145, r: 4, fill: '#5be3a6' }, svg);
    const names = ['SGD', 'Momentum', 'Adam'], cols = ['#7cc8ff', '#ffb86b', '#ff8ad8'];
    let S0;
    const init = () => S0 = names.map(() => ({ x: -9.5, y: 2.2, v: [0, 0], m: [0, 0], s: [0, 0], t: 0, path: [] }));
    init();
    const paths = cols.map(c => S('path', { fill: 'none', stroke: c, 'stroke-width': 2 }, svg));
    const dots = cols.map(c => S('circle', { r: 6, fill: c }, svg));
    names.forEach((n, i) => { S('rect', { x: 20 + i * 100, y: 268, width: 12, height: 12, fill: cols[i] }, svg); T(svg, 38 + i * 100, 274, n, { 'text-anchor': 'start', 'font-size': 12 }); });
    let last = 0;
    const c = ctl(box); btn(c, '↺ race again', init);
    return anim(t => {
      if (t - last < .12) return; last = t;
      S0.forEach((s, i) => {
        if (s.t > 120) return;
        const gr = g(s.x, s.y); s.t++;
        if (i === 0) { s.x -= .38 * gr[0]; s.y -= .38 * gr[1]; }
        if (i === 1) { s.v = s.v.map((v, k) => .9 * v - .06 * gr[k]); s.x += s.v[0]; s.y += s.v[1]; }
        if (i === 2) { s.m = s.m.map((m, k) => .9 * m + .1 * gr[k]); s.s = s.s.map((v, k) => .999 * v + .001 * gr[k] ** 2); const mh = s.m.map(m => m / (1 - .9 ** s.t)), vh = s.s.map(v => v / (1 - .999 ** s.t)); s.x -= .35 * mh[0] / (Math.sqrt(vh[0]) + 1e-8); s.y -= .35 * mh[1] / (Math.sqrt(vh[1]) + 1e-8); }
        s.path.push(X(s.x) + ',' + Y(s.y)); paths[i].setAttribute('d', 'M' + s.path.join('L'));
        dots[i].setAttribute('cx', X(s.x)); dots[i].setAttribute('cy', Y(s.y));
      });
    });
  };

  /* 25. Convolution kernel sliding over an image */
  VIZ.conv = (box) => {
    const svg = mk(box, 280);
    const n = 8, cs = 24, img = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j >= 3 && j <= 4) || (i === 2 && j > 1 && j < 6) ? 1 : 0));
    const K = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], m = n - 2;
    img.forEach((r, i) => r.forEach((v, j) => S('rect', { x: 20 + j * cs, y: 40 + i * cs, width: cs - 2, height: cs - 2, fill: v ? '#e8ebff' : '#26324f' }, svg)));
    T(svg, 20 + n * cs / 2, 24, 'input image (8×8)', { fill: '#9aa3d6', 'font-size': 12 });
    const win = S('rect', { width: cs * 3, height: cs * 3, fill: 'rgba(255,230,107,.15)', stroke: '#ffe66b', 'stroke-width': 3 }, svg);
    T(svg, 270, 60, 'kernel (vertical edge detector)', { fill: '#ffe66b', 'font-size': 11 });
    K.forEach((r, i) => r.forEach((v, j) => { S('rect', { x: 240 + j * 22, y: 74 + i * 22, width: 20, height: 20, fill: '#2a2a10', stroke: '#ffe66b' }, svg); T(svg, 250 + j * 22, 84 + i * 22, v, { 'font-size': 11 }); }));
    const out = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += img[i + a][j + b] * K[a][b]; return s; }));
    const oc = out.map((r, i) => r.map((v, j) => S('rect', { x: 340 + j * 22, y: 70 + i * 22, width: 20, height: 20, fill: '#26324f' }, svg)));
    T(svg, 340 + m * 11, 54, 'feature map (6×6)', { fill: '#9aa3d6', 'font-size': 12 });
    const lab = T(svg, 250, 262, '', { 'font-size': 12, 'font-family': 'Menlo,monospace', fill: '#5be3a6' });
    return anim(t => {
      const k = Math.floor(t * 2.5) % (m * m + 6), i = Math.floor(k / m), j = k % m;
      if (k < m * m) { win.setAttribute('x', 20 + j * cs - 1); win.setAttribute('y', 40 + i * cs - 1); lab.textContent = `slide → multiply 9 pairs → sum = ${out[i][j]}`; }
      oc.forEach((r, a) => r.forEach((c, b) => { const idx = a * m + b, v = out[a][b]; c.setAttribute('fill', idx <= k && k < m * m || k >= m * m ? (v > 0 ? `rgba(91,227,166,${v / 3})` : v < 0 ? `rgba(255,107,127,${-v / 3})` : '#2f3c62') : '#26324f'); }));
      if (k >= m * m) lab.textContent = 'Done: the map lights up where vertical edges are!';
    });
  };

  /* 26. Embedding space: words as points, analogies as arrows */
  VIZ.embed = (box, o) => {
    const svg = msvg(box, 300);
    const W = o.words || [['king', 7.5, 7.8, 0], ['queen', 8.6, 5.6, 0], ['man', 3.2, 6.6, 0], ['woman', 4.3, 4.4, 0], ['prince', 6.6, 7, 0], ['apple', 1.5, 1.7, 1], ['banana', 2.4, 1.1, 1], ['mango', 1.2, 2.6, 1], ['car', 8, 1.5, 2], ['truck', 9, 2.2, 2], ['bus', 8.4, 2.8, 2]];
    const X = x => 30 + x * 44, Y = y => 280 - y * 30;
    S('rect', { x: 20, y: 10, width: 460, height: 280, fill: '#18213a', stroke: '#34416a' }, svg);
    W.forEach(([w, x, y, c], i) => { const g = S('g', { opacity: 0 }, svg); S('circle', { cx: X(x), cy: Y(y), r: 6, fill: PAL[c] }, g); T(g, X(x), Y(y) - 13, w, { 'font-size': 12 }); W[i].g = g; });
    const a1 = S('line', { stroke: '#ffe66b', 'stroke-width': 2.5, 'marker-end': ah(svg, 5), opacity: 0 }, svg);
    const a2 = S('line', { stroke: '#ffe66b', 'stroke-width': 2.5, 'marker-end': ah(svg, 5), opacity: 0, 'stroke-dasharray': '5 4' }, svg);
    const lab = T(svg, 250, 28, 'Similar meanings live close together', { fill: '#9aa3d6', 'font-size': 12 });
    const get = n => W.find(w => w[0] === n);
    const [m, wo, k, q] = ['man', 'woman', 'king', 'queen'].map(get);
    if (m && wo && k && q) { a1.setAttribute('x1', X(m[1])); a1.setAttribute('y1', Y(m[2])); a1.setAttribute('x2', X(wo[1])); a1.setAttribute('y2', Y(wo[2])); a2.setAttribute('x1', X(k[1])); a2.setAttribute('y1', Y(k[2])); a2.setAttribute('x2', X(q[1])); a2.setAttribute('y2', Y(q[2])); }
    return anim(t => {
      const tt = t % 12;
      W.forEach((w, i) => w.g.setAttribute('opacity', Math.min(1, Math.max(0, tt * 3 - i * .4))));
      const sh = tt > 6;
      a1.setAttribute('opacity', sh ? 1 : 0); a2.setAttribute('opacity', tt > 7.5 ? 1 : 0);
      lab.textContent = !sh ? 'Similar meanings live close together (each word = a list of numbers)' : 'king − man + woman ≈ queen : directions carry meaning!';
    });
  };

  /* 27. Tokenizer: live text → tokens → IDs */
  VIZ.tokens = (box, o) => {
    const c = ctl(box);
    const inp = document.createElement('input'); inp.type = 'text'; inp.value = o.text || 'Tokenization is unbelievably important for LLMs!'; c.appendChild(inp);
    const out = document.createElement('div'); out.style.cssText = 'margin-top:14px;line-height:2.3;font-family:Menlo,monospace;font-size:14px'; box.appendChild(out);
    const ids = document.createElement('div'); ids.style.cssText = 'margin-top:8px;font-family:Menlo,monospace;font-size:12px;color:#9aa3d6;word-break:break-all'; box.appendChild(ids);
    const stat = document.createElement('div'); stat.style.cssText = 'margin-top:10px;font-size:13px;color:#ffe66b'; box.appendChild(stat);
    const SUF = ['ization', 'ation', 'tion', 'ably', 'ing', 'ness', 'ment', 'able', 'ed', 'ly', 'er', 'est', 's'], PRE = ['un', 're', 'pre', 'dis'];
    const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 50257; return h; };
    const split = w => {
      if (w.length <= 4) return [w];
      const out = []; let core = w;
      const p = PRE.find(p => core.toLowerCase().startsWith(p) && core.length - p.length > 3); if (p) { out.push(core.slice(0, p.length)); core = core.slice(p.length); }
      const tail = []; let s;
      while (core.length > 4 && (s = SUF.find(x => core.toLowerCase().endsWith(x) && core.length - x.length >= 3))) { tail.unshift(core.slice(-s.length)); core = core.slice(0, -s.length); }
      while (core.length > 6) { out.push(core.slice(0, 5)); core = core.slice(5); }
      return out.concat([core], tail);
    };
    const run = () => {
      const parts = inp.value.match(/\s*[A-Za-z]+|\s*\d{1,3}|\s*[^\sA-Za-z\d]|\s+/g) || [];
      const toks = parts.flatMap(p => { const sp = p.match(/^\s*/)[0], w = p.trim(); if (!w) return [p]; const s = split(w); s[0] = sp + s[0]; return s; });
      out.innerHTML = toks.map((t, i) => `<span style="background:${PAL[i % 8]}33;border:1px solid ${PAL[i % 8]};border-radius:5px;padding:3px 2px;margin:1px;white-space:pre;animation:fade .3s ${i * .04}s both">${t.replace(/ /g, '·').replace(/</g, '&lt;')}</span>`).join('');
      ids.textContent = 'IDs: [' + toks.map(hash).join(', ') + ']';
      stat.textContent = `${inp.value.length} characters → ${toks.length} tokens  (≈ ${(inp.value.length / Math.max(1, toks.length)).toFixed(1)} chars/token; · = space)`;
    };
    inp.oninput = run; run(); return () => {};
  };

  /* 28. Attention: hover a word to see what it attends to */
  VIZ.attention = (box, o) => {
    const words = o.words || ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'];
    const links = o.links || { 7: { 1: .62, 5: .14, 7: .1 }, 10: { 1: .45, 7: .3, 10: .1 }, 3: { 1: .4, 5: .35 }, 5: { 3: .5, 4: .2 } };
    const n = words.length;
    const Wm = words.map((_, i) => { const r = words.map((_, j) => (i === j ? .25 : Math.abs(i - j) === 1 ? .12 : .03)); if (links[i]) for (const j in links[i]) r[j] = links[i][j]; const s = r.reduce((a, b) => a + b, 0); return r.map(v => v / s); });
    const svg = mk(box, 290);
    const xs = words.map((_, i) => 30 + i * 440 / (n - 1));
    const top = words.map((w, i) => T(svg, xs[i], 40, w, { 'font-size': 12.5, style: 'cursor:pointer' }));
    words.forEach((w, i) => T(svg, xs[i], 250, w, { 'font-size': 12.5, fill: '#9aa3d6' }));
    T(svg, 8, 40, 'Q', { fill: '#ff8ad8', 'font-weight': 700 }); T(svg, 8, 250, 'K', { fill: '#7cc8ff', 'font-weight': 700 });
    const lines = words.map((_, j) => S('path', { fill: 'none', stroke: '#ff8ad8', 'stroke-linecap': 'round' }, svg));
    const lab = T(svg, 250, 280, 'Hover / tap a word on top. Thicker line = more attention.', { fill: '#ffe66b', 'font-size': 12 });
    const order = Object.keys(links).map(Number).filter(i => i < n);
    let sel = order.length ? order[0] : 0, user = false;
    const show = i => {
      top.forEach((t, k) => t.setAttribute('fill', k === i ? '#ffe66b' : '#e8ebff'));
      lines.forEach((l, j) => { const w = Wm[i][j]; l.setAttribute('d', `M${xs[i]},52 C${xs[i]},150 ${xs[j]},150 ${xs[j]},238`); l.setAttribute('stroke-width', w * 22); l.setAttribute('opacity', .15 + w * 1.5); });
      const best = Wm[i].map((v, j) => [v, j]).filter(x => x[1] !== i).sort((a, b) => b[0] - a[0])[0];
      lab.textContent = `"${words[i]}" looks most at "${words[best[1]]}" (${(best[0] * 100).toFixed(0)}%)`;
    };
    top.forEach((t, i) => { t.onmouseenter = t.onclick = () => { user = true; sel = i; show(i); }; });
    show(sel);
    let last = 0, k = 0;
    return anim(t => { if (!user && order.length && t - last > 2.5) { last = t; sel = order[k++ % order.length]; show(sel); } });
  };

  /* 29. Next-token sampling with temperature & top-p */
  VIZ.sampling = (box, o) => {
    const prompt = o.prompt || 'The best way to learn AI is to';
    const C = o.cands || [['build', 3.1], ['practice', 2.6], ['read', 2.2], ['start', 1.9], ['code', 1.7], ['experiment', 1.2], ['dance', -.5], ['banana', -1.5]];
    let temp = 1, topp = 1, text = prompt;
    const svg = mk(box, 250);
    const txt = document.createElement('div'); txt.style.cssText = 'font-size:15px;margin:4px 4px 8px;min-height:44px'; box.insertBefore(txt, svg);
    const bw = 440 / C.length;
    const bars = C.map((c, i) => {
      T(svg, 40 + i * bw + bw / 2, 235, c[0], { 'font-size': 11 });
      return { r: S('rect', { x: 40 + i * bw + 4, width: bw - 8, rx: 5 }, svg), t: T(svg, 40 + i * bw + bw / 2, 0, '', { 'font-size': 11, 'font-family': 'Menlo,monospace' }) };
    });
    let probs = [];
    const draw = hi => {
      const e = C.map(c => Math.exp(c[1] / temp)), s = e.reduce((a, b) => a + b, 0); let p = e.map(v => v / s);
      const idx = p.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); let cum = 0; const keep = new Set();
      idx.forEach(([v, i]) => { if (cum < topp || !keep.size) keep.add(i); cum += v; });
      const ks = [...keep].reduce((a, i) => a + p[i], 0); probs = p.map((v, i) => keep.has(i) ? v / ks : 0);
      probs.forEach((v, i) => { const h = v * 190; bars[i].r.setAttribute('y', 220 - h); bars[i].r.setAttribute('height', Math.max(1, h)); bars[i].r.setAttribute('fill', i === hi ? '#ffe66b' : keep.has(i) ? PAL[i % 8] : '#333a66'); bars[i].t.setAttribute('y', 210 - h); bars[i].t.textContent = keep.has(i) ? (v * 100).toFixed(0) + '%' : 'cut'; });
      txt.innerHTML = `<span style="color:#9aa3d6">${text}</span> <span style="color:#ffe66b">▍</span>`;
    };
    const c = ctl(box);
    slider(c, 'temperature', .1, 3, .1, 1, v => { temp = v; draw(); });
    slider(c, 'top-p', .1, 1, .05, 1, v => { topp = v; draw(); });
    btn(c, '🎲 sample next token', () => { let r = Math.random(), i = 0; while (i < probs.length - 1 && (r -= probs[i]) > 0) i++; text = prompt + ' <b style="color:#5be3a6">' + C[i][0] + '</b>'; draw(i); });
    draw(); return () => {};
  };

  /* 30. Timeline / ladder of milestones. o.items [[label, sub]] */
  VIZ.ladder = (box, o) => {
    const svg = mk(box, 300);
    const it = o.items, n = it.length;
    const g = it.map(([l, s], i) => {
      const x = 40 + i * 420 / (n - 1), y = 250 - i * 200 / (n - 1);
      const gg = S('g', { opacity: 0 }, svg);
      if (i) S('line', { x1: 40 + (i - 1) * 420 / (n - 1), y1: 250 - (i - 1) * 200 / (n - 1), x2: x, y2: y, stroke: '#4a5290', 'stroke-width': 3 }, gg);
      S('circle', { cx: x, cy: y, r: 10, fill: PAL[i % 8] }, gg);
      T(gg, x, y - 22, l, { 'font-size': 11.5, 'font-weight': 600, fill: PAL[i % 8] });
      if (s) T(gg, x, y + 24, s, { 'font-size': 10, fill: '#9aa3d6' });
      return gg;
    });
    return anim(t => g.forEach((e, i) => e.setAttribute('opacity', Math.min(1, Math.max(0, (t % (n * .8 + 4)) * 1.5 - i * 1.2)))));
  };

  VIZ._h = { S, T, mk, msvg, ah, ctl, slider, btn, anim, PAL, plotArea, randn };
  window.VIZ = VIZ;
  window.CURRICULUM = { phases: [] };
  window.addPhase = p => window.CURRICULUM.phases.push(p);
})();
