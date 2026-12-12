/* AI Engineer 90 — second widget set: transformers, LLM apps, production.
   Same contract as viz.js: VIZ.name(box, opts, color) -> cleanup. */
(function () {
  const VIZ = window.VIZ, { S, T, mk, msvg, ah, ctl, slider, btn, anim, PAL, plotArea } = VIZ._h;
  const html = (box, s) => { const d = document.createElement('div'); d.innerHTML = s; box.appendChild(d); return d; };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const MUTED = '#AEB8D3';

  /* 1. BPE merges, step by step */
  VIZ.bpe = (box, o) => {
    const corpus = o.words || { low: 5, lower: 2, newest: 6, widest: 3 };
    let words, merges, timer = null;
    const view = html(box, '');
    view.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;font-size:14px';
    const reset = () => { words = Object.entries(corpus).map(([w, n]) => ({ toks: [...w], n })); merges = []; draw(); };
    const counts = () => {
      const c = new Map();
      words.forEach(w => { for (let i = 0; i < w.toks.length - 1; i++) { const k = w.toks[i] + '\u0000' + w.toks[i + 1]; c.set(k, (c.get(k) || 0) + w.n); } });
      return [...c.entries()].sort((a, b) => b[1] - a[1]);
    };
    const draw = (hi) => {
      const top = counts().slice(0, 5), max = top.length ? top[0][1] : 1;
      const vocab = new Set(words.flatMap(w => w.toks));
      view.innerHTML = `
        <div>
          <div style="color:${MUTED};margin-bottom:6px">Words (× how often they appear)</div>
          ${words.map(w => `<div style="margin:6px 0;display:flex;gap:4px;align-items:center;flex-wrap:wrap">${w.toks.map((t, i) => {
            const isNew = hi && t === hi;
            return `<span style="background:${isNew ? '#F2B134' : PAL[t.length % 8] + '33'};color:${isNew ? '#1B2540' : '#fff'};border:1px solid ${PAL[t.length % 8]};border-radius:5px;padding:2px 6px;font-family:Menlo,monospace;transition:all .3s">${esc(t)}</span>`;
          }).join('')}<span style="color:${MUTED};margin-left:4px">× ${w.n}</span></div>`).join('')}
          <div style="margin-top:10px;color:${MUTED}">Merges so far: <span style="color:#fff;font-family:Menlo,monospace">${merges.map(esc).join('  ') || 'none yet'}</span></div>
        </div>
        <div>
          <div style="color:${MUTED};margin-bottom:6px">Most frequent pairs</div>
          ${top.map(([k, n], i) => { const [a, b] = k.split('\u0000'); return `<div style="display:flex;align-items:center;gap:6px;margin:5px 0">
            <span style="width:70px;font-family:Menlo,monospace;color:${i ? '#fff' : '#F2B134'}">${esc(a)} + ${esc(b)}</span>
            <span style="height:14px;width:${n / max * 100}px;background:${i ? '#4A5AA8' : '#F2B134'};border-radius:3px"></span><span>${n}</span></div>`; }).join('') || '<div>No pairs left to merge.</div>'}
          <div style="margin-top:12px">Vocabulary size: <b style="font-size:20px">${vocab.size}</b></div>
          <div style="color:${MUTED}">Tokens to write the corpus: <b style="color:#fff">${words.reduce((s, w) => s + w.toks.length * w.n, 0)}</b></div>
        </div>`;
    };
    const step = () => {
      const top = counts()[0];
      if (!top || top[1] < 2) { stopAuto(); return; }
      const [a, b] = top[0].split('\u0000');
      words.forEach(w => { const out = []; for (let i = 0; i < w.toks.length; i++) { if (w.toks[i] === a && w.toks[i + 1] === b) { out.push(a + b); i++; } else out.push(w.toks[i]); } w.toks = out; });
      merges.push(a + b); draw(a + b);
    };
    const stopAuto = () => { clearInterval(timer); timer = null; autoB.textContent = 'Auto'; };
    const c = ctl(box);
    btn(c, 'Next merge', () => { stopAuto(); step(); });
    const autoB = btn(c, 'Auto', () => { if (timer) return stopAuto(); autoB.textContent = 'Pause'; timer = setInterval(step, 1300); });
    btn(c, 'Reset', () => { stopAuto(); reset(); });
    reset();
    return () => clearInterval(timer);
  };

  /* small heatmap helper for matrix widgets */
  const heat = (svg, M, x, y, cs, label, opts = {}) => {
    const g = S('g', {}, svg);
    if (label) T(g, x + (M[0].length * cs) / 2, y - 12, label, { fill: opts.color || '#fff', 'font-size': 12, 'font-weight': 700 });
    const mx = opts.max || Math.max(...M.flat().filter(Number.isFinite).map(Math.abs), 1e-9);
    M.forEach((r, i) => r.forEach((v, j) => {
      const masked = !Number.isFinite(v);
      const a = masked ? 0 : Math.min(1, Math.abs(v) / mx);
      const fill = masked ? '#111827' : v >= 0 ? `rgba(255,138,216,${0.15 + a * 0.8})` : `rgba(124,200,255,${0.15 + a * 0.8})`;
      S('rect', { x: x + j * cs, y: y + i * cs, width: cs - 2, height: cs - 2, rx: 3, fill, stroke: masked ? '#374151' : 'none' }, g);
      T(g, x + j * cs + cs / 2 - 1, y + i * cs + cs / 2 - 1, masked ? '−∞' : (opts.pct ? Math.round(v * 100) + '%' : v.toFixed(1)), { 'font-size': cs > 30 ? 11 : 9.5, 'font-family': 'Menlo,monospace', fill: masked ? '#6B7280' : '#fff' });
    }));
    if (opts.rows) opts.rows.forEach((t, i) => T(g, x - 6, y + i * cs + cs / 2, t, { 'text-anchor': 'end', 'font-size': 11, fill: MUTED }));
    if (opts.cols) opts.cols.forEach((t, j) => T(g, x + j * cs + cs / 2, y + M.length * cs + 10, t, { 'font-size': 10, fill: MUTED }));
    return g;
  };
  const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const tr = A => A[0].map((_, j) => A.map(r => r[j]));

  /* 2. Self-attention, one stage at a time */
  VIZ.qkv = (box) => {
    const toks = ['I', 'love', 'learning', 'AI'];
    const X = [[1, 0.2, -0.5], [0.3, 1, 0.4], [-0.2, 0.8, 1], [0.9, -0.3, 0.6]];
    const Wq = [[0.8, -0.2, 0.3], [0.1, 0.9, -0.4], [0.4, 0.2, 0.7]];
    const Wk = [[0.6, 0.3, -0.1], [-0.3, 0.8, 0.2], [0.2, -0.1, 0.9]];
    const Wv = [[0.5, 0.1, 0.4], [0.2, 0.7, -0.3], [-0.1, 0.3, 0.8]];
    const Q = mm(X, Wq), K = mm(X, Wk), V = mm(X, Wv);
    const sc = mm(Q, tr(K)).map(r => r.map(v => v / Math.sqrt(3)));
    const masked = sc.map((r, i) => r.map((v, j) => (j > i ? -Infinity : v)));
    const W = masked.map(r => { const m = Math.max(...r.filter(Number.isFinite)); const e = r.map(v => (Number.isFinite(v) ? Math.exp(v - m) : 0)); const s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); });
    const O = mm(W, V);
    const stages = [
      ['Each token starts as a vector (its embedding). Here: 4 tokens × 3 numbers.', svg => heat(svg, X, 210, 60, 40, 'X: token vectors', { rows: toks })],
      ['Multiply by learned matrices to get a Query ("what am I looking for?") and a Key ("what do I contain?") for every token.', svg => { heat(svg, Q, 90, 60, 36, 'Q = X·Wq', { rows: toks, color: '#ff8ad8' }); heat(svg, K, 320, 60, 36, 'K = X·Wk', { color: '#7cc8ff' }); }],
      ['Score every pair: Q·Kᵀ / √3. Row = the token asking, column = the token being looked at.', svg => heat(svg, sc, 190, 60, 44, 'scores = Q·Kᵀ / √d', { rows: toks, cols: toks })],
      ['Causal mask: a token may not look at the future. Those scores become −∞.', svg => heat(svg, masked, 190, 60, 44, 'masked scores', { rows: toks, cols: toks })],
      ['Softmax each row: the scores become attention weights that add up to 100%.', svg => heat(svg, W, 190, 60, 44, 'attention weights', { rows: toks, cols: toks, pct: true, max: 1 })],
      ['Blend the Values with those weights. Each token\'s output now carries information from the tokens it attended to.', svg => { heat(svg, W, 40, 70, 34, 'weights', { rows: toks, pct: true, max: 1 }); T(svg, 200, 140, '×', { 'font-size': 22 }); heat(svg, V, 222, 70, 34, 'V = X·Wv', { color: '#5be3a6' }); T(svg, 346, 140, '=', { 'font-size': 22 }); heat(svg, O, 366, 70, 34, 'output', { color: '#F2B134' }); }]
    ];
    let i = 0, user = false, last = 0;
    const svg = mk(box, 270);
    const cap = html(box, ''); cap.style.cssText = 'min-height:44px;font-size:14px;margin-top:4px';
    const draw = () => {
      svg.innerHTML = '';
      T(svg, 12, 18, `Stage ${i + 1} of ${stages.length}`, { 'text-anchor': 'start', fill: MUTED, 'font-size': 12 });
      stages[i][1](svg); cap.textContent = stages[i][0];
    };
    const c = ctl(box);
    btn(c, 'Previous', () => { user = true; i = (i + stages.length - 1) % stages.length; draw(); });
    btn(c, 'Next stage', () => { user = true; i = (i + 1) % stages.length; draw(); });
    draw();
    return anim(t => { if (!user && t - last > 4) { last = t; i = (i + 1) % stages.length; draw(); } });
  };

  /* 3. LoRA: frozen W plus a small trainable B·A */
  VIZ.lora = (box) => {
    const svg = mk(box, 270);
    const d = 4096;
    const g = S('g', {}, svg);
    const info = html(box, ''); info.style.cssText = 'font-size:14px;margin-top:2px';
    const draw = r => {
      g.innerHTML = '';
      const W = 150, px = Math.max(3, r * 2.2);
      S('rect', { x: 20, y: 60, width: W, height: W, rx: 6, fill: '#26324f', stroke: '#5a6a96', 'stroke-dasharray': '4 3' }, g);
      T(g, 95, 135, 'W (frozen)', { fill: MUTED }); T(g, 95, 152, '4096 × 4096', { fill: MUTED, 'font-size': 11 });
      T(g, 95, 48, '🔒 not trained', { 'font-size': 12, fill: MUTED });
      T(g, 192, 135, '+', { 'font-size': 26 });
      S('rect', { x: 215, y: 60, width: px, height: W, rx: 3, fill: '#ff8ad8', class: 'lora-pulse' }, g);
      T(g, 215 + px / 2, 228, 'B', { fill: '#ff8ad8', 'font-weight': 700 });
      T(g, 230 + px + 10, 135, '×', { 'font-size': 22 });
      S('rect', { x: 260 + px, y: 60, width: W, height: px, rx: 3, fill: '#5be3a6' }, g);
      T(g, 260 + px + W / 2, 60 + px + 16, 'A', { fill: '#5be3a6', 'font-weight': 700 });
      T(g, 300, 30, `rank r = ${r}: only B and A are trained`, { 'font-size': 13, fill: '#F2B134' });
      const full = d * d, lo = 2 * d * r;
      info.innerHTML = `Full fine-tuning: <b>${full.toLocaleString()}</b> numbers. LoRA: <b style="color:#F2B134">${lo.toLocaleString()}</b> (${(lo / full * 100).toFixed(2)}%).
        <div style="display:flex;gap:2px;margin-top:6px;height:12px"><span style="flex:${full};background:#3A4A78;border-radius:3px"></span></div>
        <div style="height:12px;margin-top:3px;width:${Math.max(0.6, lo / full * 100)}%;background:#F2B134;border-radius:3px"></div>`;
    };
    const c = ctl(box);
    const R = [1, 2, 4, 8, 16, 32, 64];
    slider(c, 'rank step', 0, 6, 1, 3, v => draw(R[v]));
    draw(8);
    return () => {};
  };

  /* 4. KV cache during generation */
  VIZ.kvcache = (box) => {
    const toks = ['The', 'cat', 'sat', 'on', 'the', 'mat', '.'];
    let cache = true;
    const svg = mk(box, 280);
    const c = ctl(box);
    const b1 = btn(c, 'With KV cache', () => { cache = true; mark(); });
    const b2 = btn(c, 'Without cache', () => { cache = false; mark(); });
    const mark = () => { b1.style.background = cache ? '#F2B134' : ''; b1.style.color = cache ? '#1B2540' : ''; b2.style.background = !cache ? '#F2B134' : ''; b2.style.color = !cache ? '#1B2540' : ''; };
    mark();
    let last = -1;
    return anim(t => {
      const step = Math.floor(t / 1.1) % (toks.length + 2), n = Math.min(step + 1, toks.length);
      if (step === last) return; last = step;
      svg.innerHTML = '';
      T(svg, 250, 18, cache ? 'Cache on: only the newest token\'s K and V are computed' : 'Cache off: every step recomputes K and V for all tokens', { fill: '#F2B134', 'font-size': 12.5 });
      toks.slice(0, n).forEach((w, i) => {
        const x = 40 + i * 62, fresh = i === n - 1 || !cache;
        T(svg, x + 22, 48, w, { 'font-size': 13 });
        ['K', 'V'].forEach((kv, r) => {
          S('rect', { x, y: 62 + r * 50, width: 44, height: 40, rx: 6, fill: fresh && step < toks.length ? (kv === 'K' ? '#7cc8ff' : '#5be3a6') : '#26324f', stroke: kv === 'K' ? '#7cc8ff' : '#5be3a6' }, svg);
          T(svg, x + 22, 82 + r * 50, kv, { 'font-size': 12, fill: fresh && step < toks.length ? '#1B2540' : '#fff', 'font-weight': 700 });
        });
      });
      const withOps = n, withoutOps = (n * (n + 1)) / 2;
      [['With cache', withOps, '#F2B134'], ['Without cache', withoutOps, '#ff6b7f']].forEach(([lab, v, col], k) => {
        T(svg, 20, 200 + k * 34, lab, { 'text-anchor': 'start', 'font-size': 12, fill: MUTED });
        S('rect', { x: 130, y: 190 + k * 34, width: v * 11, height: 20, rx: 4, fill: col }, svg);
        T(svg, 138 + v * 11, 200 + k * 34, `${v} K/V computations`, { 'text-anchor': 'start', 'font-size': 12 });
      });
    });
  };

  /* 5. RAG retrieval: query → scored chunks → prompt */
  const STOP = new Set('a an the is are do does i my me to of for in on and or how what when can it be per with you your we our this that much many get'.split(' '));
  const words = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(w => w.replace(/(ies)$/, 'y').replace(/s$/, ''));
  const cos = (a, b) => { const A = new Map(), B = new Map(); a.forEach(w => A.set(w, (A.get(w) || 0) + 1)); b.forEach(w => B.set(w, (B.get(w) || 0) + 1)); let d = 0; A.forEach((v, k) => { d += v * (B.get(k) || 0); }); const n = x => Math.sqrt([...x.values()].reduce((s, v) => s + v * v, 0)) || 1; return d / n(A) / n(B); };
  VIZ.rag = (box, o) => {
    const docs = o.docs || [
      ['Vacation policy', 'Full-time staff get 20 days a year.'],
      ['Vacation policy', 'Unused days can be carried over, up to 5 days.'],
      ['Expenses', 'Submit receipts within 30 days through the expenses portal.'],
      ['Remote work', 'You may work from home up to three days a week.'],
      ['Laptops', 'Request a new laptop every three years through IT.'],
      ['Sick leave', 'Sick days are separate and do not reduce your vacation balance; tell your manager on the first morning.']
    ];
    let k = 2, ctx = !!o.context;
    const c = ctl(box);
    const inp = document.createElement('input'); inp.type = 'text'; inp.value = o.query || 'How many vacation days do I get each year?'; c.appendChild(inp);
    const out = html(box, ''); out.style.cssText = 'margin-top:10px;font-size:13.5px';
    const c2 = ctl(box);
    slider(c2, 'top-k', 1, 4, 1, k, v => { k = v; run(); });
    if (o.contextToggle) { const b = btn(c2, '', () => { ctx = !ctx; b.textContent = ctx ? 'Chunk context: on' : 'Chunk context: off'; run(); }); b.textContent = ctx ? 'Chunk context: on' : 'Chunk context: off'; }
    const run = () => {
      const q = words(inp.value);
      const ranked = docs.map(([title, text], i) => ({ i, title, text, s: cos(q, words((ctx ? title + ' ' : '') + text)) })).sort((a, b) => b.s - a.s);
      out.innerHTML = ranked.map((d, r) => `<div style="display:grid;grid-template-columns:1fr 90px;gap:8px;align-items:center;padding:6px 8px;margin:4px 0;border-radius:8px;background:${r < k ? 'rgba(91,227,166,.16)' : '#26324f'};border-left:3px solid ${r < k ? '#5be3a6' : 'transparent'};transition:all .3s">
          <div>${ctx ? `<span style="color:#F2B134">[${esc(d.title)}]</span> ` : ''}${esc(d.text)}</div>
          <div><div style="height:8px;background:#3A4A78;border-radius:4px"><div style="height:8px;width:${Math.round(d.s * 100)}%;background:${r < k ? '#5be3a6' : '#7c9cff'};border-radius:4px"></div></div><div style="color:${MUTED};font-size:12px">similarity ${d.s.toFixed(2)}</div></div></div>`).join('')
        + `<div style="margin-top:8px;padding:8px 10px;border:1px dashed #5a6a96;border-radius:8px;font-family:Menlo,monospace;font-size:12px;color:${MUTED}">Prompt sent to the LLM:<br>&lt;documents&gt; ${ranked.slice(0, k).map(d => `[doc ${d.i + 1}]`).join(' ')} &lt;/documents&gt;<br>Question: ${esc(inp.value)}</div>`;
    };
    inp.oninput = run; run();
    return () => {};
  };

  /* 6. Agent trace replayer */
  VIZ.agent = (box, o) => {
    const trace = o.trace || [
      ['think', 'The user wants the 3 newest LoRA papers. I should search, then check dates.'],
      ['tool', 'web_search({"query": "LoRA fine-tuning paper 2026"})'],
      ['result', '10 results: titles, links, publication dates'],
      ['think', 'Two results look like blog posts. Keep only papers, then confirm the dates.'],
      ['tool', 'fetch_page({"url": "arxiv.org/abs/…"})'],
      ['result', 'Abstract and submission date: 2026-11-02'],
      ['think', 'I have three verified papers. Time to answer with links.'],
      ['answer', 'Here are the 3 newest LoRA papers, each with its link and date…']
    ];
    const STY = { think: ['#B18CFF', 'Think'], tool: ['#F2B134', 'Act: tool call'], result: ['#7cc8ff', 'Observe: result'], answer: ['#5be3a6', 'Answer'], blocked: ['#ff6b7f', 'Guardrail'] };
    const list = html(box, ''); list.style.cssText = 'display:grid;gap:6px;min-height:230px;font-size:13.5px';
    const meta = html(box, ''); meta.style.cssText = `font-size:13px;color:${MUTED};margin-top:8px`;
    let i = 0, timer = null;
    const render = () => {
      list.innerHTML = trace.slice(0, i).map(([type, text], k) => { const [col, lab] = STY[type]; return `<div style="display:grid;grid-template-columns:118px 1fr;gap:8px;padding:6px 8px;border-radius:8px;background:#26324f;border-left:4px solid ${col};${k === i - 1 ? 'animation:fade .35s' : ''}">
        <b style="color:${col};font-size:12.5px">${lab}</b><span style="${type === 'tool' ? 'font-family:Menlo,monospace;font-size:12px' : ''}">${esc(text)}</span></div>`; }).join('');
      const tools = trace.slice(0, i).filter(s => s[0] === 'tool').length;
      meta.innerHTML = `Step ${i} of ${trace.length} · tool calls: <b style="color:#fff">${tools}</b> · loop turns: <b style="color:#fff">${trace.slice(0, i).filter(s => s[0] === 'think').length}</b>`.replace(/ · /g, '&nbsp;&nbsp;|&nbsp;&nbsp;');
    };
    const stop = () => { clearInterval(timer); timer = null; pb.textContent = 'Play'; };
    const c = ctl(box);
    const pb = btn(c, 'Play', () => { if (timer) return stop(); if (i >= trace.length) i = 0; pb.textContent = 'Pause'; timer = setInterval(() => { i++; render(); if (i >= trace.length) stop(); }, 1400); });
    btn(c, 'Step', () => { stop(); if (i < trace.length) { i++; render(); } });
    btn(c, 'Reset', () => { stop(); i = 0; render(); });
    i = 1; render();
    return () => clearInterval(timer);
  };

  /* 7. Eval dashboard with confidence intervals */
  VIZ.evals = (box) => {
    const cats = ['Refunds', 'Shipping', 'Account', 'Tricky edge cases'];
    const rates = { v1: [0.8, 0.7, 0.9, 0.3], v2: [0.9, 0.8, 0.9, 0.7] };
    const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
    let ver = 'v1', n = 40;
    const svg = mk(box, 280);
    const draw = () => {
      svg.innerHTML = '';
      const per = 10;
      T(svg, 12, 16, `Prompt ${ver}: 40 test cases (green = pass, red = fail)`, { 'text-anchor': 'start', 'font-size': 12, fill: MUTED });
      let pass = 0;
      cats.forEach((cat, ci) => {
        T(svg, 128, 42 + ci * 26, cat, { 'text-anchor': 'end', 'font-size': 11.5, fill: MUTED });
        for (let j = 0; j < per; j++) {
          const ok = rnd(ci * 10 + j) < rates[ver][ci]; pass += ok;
          S('rect', { x: 138 + j * 22, y: 32 + ci * 26, width: 18, height: 18, rx: 4, fill: ok ? '#5be3a6' : '#ff6b7f', opacity: ok ? 0.9 : 0.85 }, svg);
        }
      });
      // confidence intervals for both versions at sample size n
      const wilson = (p, n) => { const z = 1.96, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - h, c + h]; };
      const X = v => 140 + v * 330;
      T(svg, 12, 160, `Pass rate with 95% confidence interval (if you had ${n} test cases)`, { 'text-anchor': 'start', 'font-size': 12, fill: MUTED });
      [0.5, 0.75, 1].forEach(v => { S('line', { x1: X(v), x2: X(v), y1: 172, y2: 240, stroke: '#34416a' }, svg); T(svg, X(v), 252, Math.round(v * 100) + '%', { 'font-size': 10, fill: MUTED }); });
      const ivs = ['v1', 'v2'].map((v, k) => {
        const p = rates[v].reduce((a, b) => a + b, 0) / 4, [lo, hi] = wilson(p, n), y = 186 + k * 30;
        T(svg, 128, y, 'Prompt ' + v, { 'text-anchor': 'end', 'font-size': 12, fill: v === ver ? '#fff' : MUTED });
        S('line', { x1: X(Math.max(0.4, lo)), x2: X(Math.min(1, hi)), y1: y, y2: y, stroke: k ? '#F2B134' : '#7cc8ff', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
        S('circle', { cx: X(p), cy: y, r: 6, fill: '#fff' }, svg);
        return [lo, hi];
      });
      const overlap = ivs[0][1] > ivs[1][0];
      T(svg, 250, 272, overlap ? 'The ranges overlap: you can\'t claim v2 is better yet. Add test cases.' : 'No overlap: v2 is very likely better.', { 'font-size': 12.5, fill: overlap ? '#F2B134' : '#5be3a6' });
    };
    const c = ctl(box);
    btn(c, 'Prompt v1', () => { ver = 'v1'; draw(); });
    btn(c, 'Prompt v2', () => { ver = 'v2'; draw(); });
    slider(c, 'test cases', 20, 400, 20, n, v => { n = v; draw(); });
    draw();
    return () => {};
  };

  /* 8. Residual connections keep gradients alive */
  VIZ.residual = (box) => {
    const svg = mk(box, 280);
    let on = true;
    S('rect', { x: 170, y: 40, width: 120, height: 46, rx: 10, fill: '#26324f', stroke: '#B18CFF', 'stroke-width': 2 }, svg);
    T(svg, 230, 63, 'layer f(x)', { 'font-size': 13 });
    S('line', { x1: 60, y1: 63, x2: 168, y2: 63, stroke: '#5a6a96', 'stroke-width': 2 }, svg);
    S('line', { x1: 292, y1: 63, x2: 370, y2: 63, stroke: '#5a6a96', 'stroke-width': 2 }, svg);
    const skip = S('path', { d: 'M90,63 C90,10 380,10 380,50', fill: 'none', stroke: '#F2B134', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, svg);
    S('circle', { cx: 385, cy: 63, r: 13, fill: '#26324f', stroke: '#F2B134', 'stroke-width': 2 }, svg); T(svg, 385, 63, '+', { 'font-size': 16 });
    T(svg, 40, 63, 'x', { 'font-size': 14 }); T(svg, 440, 63, 'x + f(x)', { 'font-size': 13 });
    const lab = T(svg, 250, 112, '', { 'font-size': 12.5, fill: '#F2B134' });
    const bars = S('g', {}, svg);
    const dots = [S('circle', { r: 5, fill: '#B18CFF' }, svg), S('circle', { r: 5, fill: '#F2B134' }, svg)];
    const draw = () => {
      skip.style.display = on ? '' : 'none';
      bars.innerHTML = '';
      T(bars, 20, 135, 'How much learning signal (gradient) reaches each layer, from the last layer back to the first:', { 'text-anchor': 'start', 'font-size': 11.5, fill: MUTED });
      for (let k = 0; k < 16; k++) {
        const g = on ? 0.92 + 0.08 * Math.cos(k) : Math.pow(0.7, k);
        const h = g * 90;
        S('rect', { x: 30 + (15 - k) * 28, y: 250 - h, width: 20, height: Math.max(1, h), rx: 3, fill: g > 0.1 ? '#5be3a6' : '#ff6b7f' }, bars);
      }
      T(bars, 40, 266, 'layer 1', { 'font-size': 10, fill: MUTED }); T(bars, 460, 266, 'layer 16', { 'font-size': 10, fill: MUTED });
      lab.textContent = on ? 'With the skip path, early layers still get a strong signal.' : 'Without it, the signal shrinks layer by layer and early layers barely learn.';
    };
    const c = ctl(box);
    btn(c, 'Residual on', () => { on = true; draw(); });
    btn(c, 'Residual off', () => { on = false; draw(); });
    draw();
    return anim(t => {
      const f = (t * 0.6) % 1;
      dots[0].setAttribute('cx', 60 + f * 320); dots[0].setAttribute('cy', 63);
      dots[1].style.display = on ? '' : 'none';
      const a = f, x = (1 - a) ** 3 * 90 + 3 * (1 - a) ** 2 * a * 90 + 3 * (1 - a) * a * a * 380 + a ** 3 * 380, y = (1 - a) ** 3 * 63 + 3 * (1 - a) ** 2 * a * 10 + 3 * (1 - a) * a * a * 10 + a ** 3 * 50;
      dots[1].setAttribute('cx', x); dots[1].setAttribute('cy', y);
    });
  };

  /* 9. Scaling laws on log-log axes */
  VIZ.scaling = (box) => {
    const svg = mk(box, 280);
    const P = plotArea(svg, [18, 26], [1.6, 4.2], [50, 30, 480, 240]);
    const L = lc => 1.69 + 2.3 * Math.pow(10, -(lc - 18) * 0.12);
    P.path(L, { stroke: '#ff8ad8' });
    [18.5, 19.5, 20.5, 21.5, 22.5].forEach(x => S('circle', { cx: P.X(x), cy: P.Y(L(x) + (Math.sin(x * 7) * 0.05)), r: 5, fill: '#7cc8ff' }, svg));
    for (let e = 18; e <= 26; e += 2) T(svg, P.X(e), 254, `1e${e}`, { 'font-size': 10, fill: MUTED });
    T(svg, 265, 270, 'training compute (FLOPs, log scale)', { 'font-size': 11, fill: MUTED });
    T(svg, 14, 135, 'loss', { 'font-size': 11, fill: MUTED, transform: 'rotate(-90 14 135)' });
    T(svg, 60, 22, '● small runs you actually did   — fitted power law', { 'text-anchor': 'start', 'font-size': 11.5, fill: MUTED });
    const g = S('g', {}, svg);
    const draw = x => {
      g.innerHTML = '';
      S('line', { x1: P.X(x), x2: P.X(x), y1: 30, y2: 240, stroke: '#F2B134', 'stroke-dasharray': '4 4' }, g);
      S('circle', { cx: P.X(x), cy: P.Y(L(x)), r: 7, fill: '#F2B134' }, g);
      T(g, Math.min(P.X(x) + 8, 400), P.Y(L(x)) - 16, `predicted loss ${L(x).toFixed(2)}`, { 'text-anchor': 'start', 'font-size': 12, fill: '#F2B134' });
    };
    const c = ctl(box);
    slider(c, 'big run compute (log₁₀)', 22, 26, 0.5, 25, draw);
    draw(25);
    return () => {};
  };

  /* 10. Streaming vs waiting, with token cost */
  VIZ.stream = (box, o) => {
    const text = o.text || 'Gradient descent is like walking down a foggy hill: you feel which way slopes down, take a small step, and repeat until you reach the bottom.';
    const toks = text.match(/\S+\s*/g);
    const wrap = html(box, `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;font-size:14px">
      <div><div style="color:${MUTED};font-size:12.5px;margin-bottom:4px">Without streaming</div><div class="a" style="background:#26324f;border-radius:8px;padding:10px;min-height:150px"></div></div>
      <div><div style="color:${MUTED};font-size:12.5px;margin-bottom:4px">With streaming</div><div class="b" style="background:#26324f;border-radius:8px;padding:10px;min-height:150px"></div></div></div>
      <div class="m" style="margin-top:8px;font-size:13px;color:${MUTED}"></div>`);
    const A = wrap.querySelector('.a'), B = wrap.querySelector('.b'), M = wrap.querySelector('.m');
    const inTok = 412, outTok = toks.length;
    const cost = (inTok * 3 + outTok * 15) / 1e6;
    return anim(t => {
      const cyc = toks.length * 0.12 + 2.5, tt = t % cyc, k = Math.min(toks.length, Math.floor(tt / 0.12));
      B.textContent = toks.slice(0, k).join('');
      A.innerHTML = k < toks.length ? `<span style="color:${MUTED}">Waiting… ${tt.toFixed(1)} s</span>` : esc(text);
      M.innerHTML = `Same total time, but streaming shows the first words after ~0.1 s. Tokens: ${inTok} in, ${outTok} out → about $${cost.toFixed(5)} at example prices of $3 / $15 per million.`;
    });
  };

  /* 11. GPU memory for training vs inference */
  VIZ.gpumem = (box) => {
    const svg = mk(box, 270);
    const sizes = [1, 3, 7, 13, 34, 70, 180, 405];
    let si = 2, train = true;
    const draw = () => {
      svg.innerHTML = '';
      const N = sizes[si] * 1e9;
      const parts = train
        ? [['weights (bf16)', 2 * N, '#7c9cff'], ['gradients (bf16)', 2 * N, '#ff8ad8'], ['Adam states + fp32 copy', 12 * N, '#B18CFF']]
        : [['weights (bf16)', 2 * N, '#7c9cff'], ['KV cache (rough)', 0.3 * 2 * N, '#5be3a6']];
      const total = parts.reduce((s, p) => s + p[1], 0), GB = total / 1e9, gpus = Math.ceil(GB / 80);
      const scale = 430 / Math.max(GB, 80);
      T(svg, 20, 24, `${sizes[si]}B-parameter model, ${train ? 'training' : 'inference'}`, { 'text-anchor': 'start', 'font-size': 14, 'font-weight': 700 });
      let x = 30;
      parts.forEach(([lab, b, col], k) => {
        const w = Math.max(2, (b / 1e9) * scale);
        S('rect', { x, y: 60, width: w, height: 46, fill: col }, svg);
        T(svg, 30, 136 + k * 22, `■ ${lab}: ${(b / 1e9).toFixed(0)} GB`, { 'text-anchor': 'start', 'font-size': 12, fill: col });
        x += w;
      });
      S('line', { x1: 30 + 80 * scale, x2: 30 + 80 * scale, y1: 46, y2: 118, stroke: '#F2B134', 'stroke-width': 2.5 }, svg);
      T(svg, 30 + 80 * scale, 40, 'one 80 GB GPU', { 'font-size': 11, fill: '#F2B134' });
      T(svg, 30, 232, `Total ≈ ${GB.toFixed(0)} GB → at least ${gpus} GPU${gpus > 1 ? 's' : ''}${gpus > 1 ? ', so the model must be split across them' : ''}.`, { 'text-anchor': 'start', 'font-size': 13, fill: gpus > 1 ? '#ff8ad8' : '#5be3a6' });
    };
    const c = ctl(box);
    slider(c, 'model size', 0, sizes.length - 1, 1, si, v => { si = v; draw(); });
    btn(c, 'Training', () => { train = true; draw(); });
    btn(c, 'Inference', () => { train = false; draw(); });
    draw();
    return () => {};
  };
})();
