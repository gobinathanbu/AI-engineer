/* AI Engineer 90 — interview mode: timed mock rounds and a system-design whiteboard. */
(function () {
  const I = window.INTERVIEW;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const qid = q => q.day + (q.q ? 'x' : '');
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, Math.ceil(s) % 60)).padStart(2, '0')}`;

  function bank(DAYS) {
    return I.qs.map(q => {
      const d = DAYS.find(x => x.day === q.day);
      return Object.assign({}, q, { id: qid(q), text: q.q || d.interview, color: d.phase.color, dayTitle: d.title.replace(/^Project: /, '') });
    });
  }

  /* ---------- #/interview ---------- */
  function page(app, ctx) {
    const { state, save, DAYS } = ctx;
    state.iv = state.iv || { hist: [], best: {} };
    const all = bank(DAYS), studied = Object.keys(state.done).length > 0;
    let cat = 'mixed', len = 5, onlyStudied = studied;
    const pool = () => all.filter(q => (cat === 'mixed' || q.cat === cat) && (!onlyStudied || state.done[q.day]));
    const weak = all.filter(q => state.iv.best[q.id] !== undefined && state.iv.best[q.id] < 0.6);
    const hist = state.iv.hist.slice(-12);

    app.innerHTML = `<h1 class="page-title">Interview practice</h1>
      <p class="page-lede">Answer out loud against the clock, like the real thing. Then check yourself against what a strong answer covers.</p>
      <div class="iv-grid">
        <section class="iv-setup">
          <h2>Mock interview</h2>
          <div class="iv-label">Round</div>
          <div class="chips" id="iv-cat">${Object.entries(I.cats).map(([k, v]) => `<button data-k="${k}" class="${k === cat ? 'on' : ''}">${v}</button>`).join('')}</div>
          <div class="iv-label">Questions</div>
          <div class="chips" id="iv-len">${[3, 5, 8].map(n => `<button data-n="${n}" class="${n === len ? 'on' : ''}">${n}</button>`).join('')}</div>
          <label class="iv-check"><input type="checkbox" id="iv-studied" ${onlyStudied ? 'checked' : ''} ${studied ? '' : 'disabled'}> Only topics from days I've finished${studied ? '' : ' (finish a day first)'}</label>
          <p class="iv-pool" id="iv-pool"></p>
          <div class="iv-actions"><button class="btn sun" id="iv-go">Start the round</button>
          ${weak.length ? `<button class="btn quiet" id="iv-weak">Retry my ${weak.length} weak ${weak.length === 1 ? 'answer' : 'answers'}</button>` : ''}</div>
        </section>
        <aside class="iv-side">
          <a class="iv-board-card" href="#/interview/board">
            <svg viewBox="0 0 160 80" aria-hidden="true"><rect x="4" y="8" width="40" height="18" rx="4"/><rect x="60" y="30" width="40" height="18" rx="4"/><rect x="116" y="54" width="40" height="18" rx="4"/><rect x="116" y="8" width="40" height="18" rx="4"/><path d="M44,17 L60,39 M100,39 L116,63 M100,39 L116,17"/></svg>
            <b>System-design whiteboard</b><span>Drag boxes and arrows to sketch an AI system, with a 30-minute clock and a checklist of what interviewers look for.</span></a>
          <div class="iv-hist"><h3>Your recent rounds</h3>
            ${hist.length ? `<div class="bars">${hist.map(h => `<i style="height:${Math.max(6, h.score * 100)}%" title="${esc(h.date)}: ${Math.round(h.score * 100)}%"></i>`).join('')}</div><p>Last score: <b>${Math.round(hist[hist.length - 1].score * 100)}%</b>. Aim for 80%+ consistently.</p>` : '<p class="empty">No rounds yet. Scores show up here as bars.</p>'}
          </div>
        </aside>
      </div>`;
    const upd = () => { const n = pool().length; document.getElementById('iv-pool').textContent = `${n} ${n === 1 ? 'question' : 'questions'} to draw from.`; document.getElementById('iv-go').disabled = !n; };
    document.getElementById('iv-cat').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.k; document.querySelectorAll('#iv-cat button').forEach(x => x.classList.toggle('on', x === b)); upd(); };
    document.getElementById('iv-len').onclick = e => { const b = e.target.closest('button'); if (!b) return; len = +b.dataset.n; document.querySelectorAll('#iv-len button').forEach(x => x.classList.toggle('on', x === b)); };
    document.getElementById('iv-studied').onchange = e => { onlyStudied = e.target.checked; upd(); };
    document.getElementById('iv-go').onclick = () => run(app, ctx, shuffle(pool()).slice(0, len), I.cats[cat]);
    const w = document.getElementById('iv-weak'); if (w) w.onclick = () => run(app, ctx, shuffle(weak).slice(0, 8), 'Weak spots');
    upd();
  }

  function run(app, ctx, qs, roundName) {
    const { state, save } = ctx;
    const scores = [];
    let i = 0, timer = null;
    const stopTimer = () => { if (timer) timer(); timer = null; };
    ctx.cleanup(stopTimer);
    const homeLinks = () => app.querySelectorAll('a[href="#/interview"]').forEach(l => l.onclick = e => { e.preventDefault(); stopTimer(); page(app, ctx); window.scrollTo(0, 0); });

    const ask = () => {
      stopTimer();
      if (i >= qs.length) return summary();
      const q = qs[i], total = q.design ? 300 : 120, think = 15;
      const R = 54, C = 2 * Math.PI * R;
      app.innerHTML = `<div class="rv-top"><a href="#/interview">Leave the round</a><span>${esc(roundName)}: question ${i + 1} of ${qs.length}</span></div>
        <div class="rv-bar"><i style="width:${i / qs.length * 100}%"></i></div>
        <div class="iv-q">
          <div class="iv-ring" aria-hidden="true"><svg viewBox="0 0 128 128"><circle cx="64" cy="64" r="${R}" class="track"/><circle cx="64" cy="64" r="${R}" class="prog" id="iv-prog" style="stroke-dasharray:${C};stroke-dashoffset:0"/></svg>
            <div><b id="iv-time">${mmss(think)}</b><span id="iv-phase">Think</span></div></div>
          <div class="iv-qbody">
            <div class="rv-tag" style="--pc:${q.color}"><a href="#/day/${q.day}">Day ${q.day}: ${esc(q.dayTitle)}</a><span>${esc(I.cats[q.cat])}</span>${q.design ? '<span>Design question, 5 minutes</span>' : '<span>2 minutes</span>'}</div>
            <h2>${esc(q.text)}</h2>
            <p class="iv-tip" id="iv-tip">Take 15 seconds to plan: what are your 3 main points? Then answer out loud as if someone is listening.</p>
            <textarea id="iv-notes" rows="3" placeholder="Optional: jot your key points while you talk"></textarea>
            <div class="rv-next"><button class="btn quiet" id="iv-skip">Start answering now</button><button class="btn" id="iv-done">I'm done</button>${q.design ? '<a class="btn quiet" href="#/interview/board" target="_blank" rel="noopener">Open the whiteboard</a>' : ''}</div>
          </div></div>`;
      homeLinks();
      let phase = 'think', t0 = performance.now();
      const ring = document.getElementById('iv-prog'), time = document.getElementById('iv-time'), ph = document.getElementById('iv-phase');
      const toAnswer = () => { phase = 'answer'; t0 = performance.now(); ph.textContent = 'Answer'; document.getElementById('iv-skip').remove(); document.getElementById('iv-tip').textContent = 'Structure helps: headline answer first, then the details, then an example or trade-off.'; };
      document.getElementById('iv-skip').onclick = toAnswer;
      let raf = 0, alive = true;
      const tick = now => {
        if (!alive) return;
        const el = (now - t0) / 1000, dur = phase === 'think' ? think : total, left = dur - el;
        if (phase === 'think' && left <= 0) toAnswer();
        else {
          time.textContent = left > 0 ? mmss(left) : '+' + mmss(-left);
          ring.style.strokeDashoffset = String(C * Math.min(1, el / dur));
          ring.classList.toggle('late', phase === 'answer' && left < 20);
          ring.classList.toggle('think', phase === 'think');
          if (phase === 'answer' && left <= 0) ph.textContent = 'Time! Wrap up';
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      timer = () => { alive = false; cancelAnimationFrame(raf); };
      document.getElementById('iv-done').onclick = () => { const used = phase === 'answer' ? (performance.now() - t0) / 1000 : 0; stopTimer(); check(q, used, document.getElementById('iv-notes').value); };
    };

    const check = (q, used, notes) => {
      app.querySelector('.iv-qbody').innerHTML = `<div class="rv-tag" style="--pc:${q.color}"><a href="#/day/${q.day}">Day ${q.day}</a><span>${used ? `You spoke for ${mmss(used)}` : ''}</span></div>
        <h2>${esc(q.text)}</h2>
        ${notes.trim() ? `<p class="iv-yournotes"><b>Your notes:</b> ${esc(notes)}</p>` : ''}
        <h3 class="iv-h">What a strong answer covers. Tick what you said.</h3>
        <ul class="iv-pts">${q.pts.map((p, k) => `<li><label><input type="checkbox" data-k="${k}"><span>${esc(p)}</span></label></li>`).join('')}</ul>
        <div class="iv-score"><div class="meter"><i id="iv-meter"></i></div><b id="iv-pct">0%</b></div>
        <div class="rv-next"><button class="btn" id="iv-next">${i < qs.length - 1 ? 'Next question' : 'See my results'}</button><a href="#/day/${q.day}">Revisit Day ${q.day}</a></div>`;
      const box = app.querySelectorAll('.iv-pts input');
      const pct = () => [...box].filter(b => b.checked).length / box.length;
      box.forEach(b => b.onchange = () => { const p = pct(); document.getElementById('iv-meter').style.width = p * 100 + '%'; document.getElementById('iv-pct').textContent = Math.round(p * 100) + '%'; document.getElementById('iv-meter').className = p >= 0.8 ? 'good' : p >= 0.5 ? 'ok' : ''; });
      const ring = document.getElementById('iv-prog'); if (ring) ring.style.strokeDashoffset = '0';
      document.getElementById('iv-phase').textContent = 'Check';
      document.getElementById('iv-time').textContent = used ? mmss(used) : '–';
      document.getElementById('iv-next').onclick = () => {
        const s = pct(); scores.push([q, s]);
        state.iv.best[q.id] = s;   // latest attempt; under 60% counts as a weak answer
        save(); i++; ask();
      };
    };

    const summary = () => {
      const avg = scores.reduce((a, [, s]) => a + s, 0) / scores.length;
      state.iv.hist.push({ date: new Date().toISOString().slice(0, 10), round: roundName, score: avg, n: scores.length });
      save();
      app.innerHTML = `<div class="rv-top"><a href="#/interview">Back to interview practice</a><span>${esc(roundName)}</span></div>
        <h1 class="page-title">Round complete</h1>
        <p class="page-lede">${avg >= 0.8 ? 'Strong round. Try a harder category or a design question next.' : avg >= 0.5 ? 'Solid base. Revisit the days for the lower bars, then retry your weak answers.' : 'Good that you practised. Reread the linked days, then try this round again tomorrow.'}</p>
        <div class="iv-total"><b>${Math.round(avg * 100)}%</b><span>average coverage</span></div>
        <ul class="iv-results">${scores.map(([q, s]) => `<li style="--pc:${q.color}"><a href="#/day/${q.day}">${esc(q.text)}</a><div class="meter"><i class="${s >= 0.8 ? 'good' : s >= 0.5 ? 'ok' : ''}" style="width:${s * 100}%"></i></div><b>${Math.round(s * 100)}%</b></li>`).join('')}</ul>
        <p><a class="btn" href="#/interview">Another round</a></p>`;
      homeLinks(); window.scrollTo(0, 0);
    };
    ask();
  }

  /* ---------- #/interview/board ---------- */
  const KINDS = { user: '#56656A', service: '#2C6E8F', llm: '#7A4FA0', data: '#2F7D6D', tool: '#B07A12', safety: '#B4413A', ops: '#4A5AA8' };
  const PALETTE = [['User', 'user'], ['API / backend', 'service'], ['LLM', 'llm'], ['Embedding model', 'llm'], ['Vector DB', 'data'], ['Database', 'data'], ['Cache', 'data'], ['Retriever', 'service'], ['Reranker', 'service'], ['Router', 'service'], ['Queue', 'service'], ['Tool / external API', 'tool'], ['Guardrails', 'safety'], ['Human review', 'safety'], ['Logs & evals', 'ops'], ['Monitoring', 'ops']];
  const CRITERIA = ['Clarified requirements and scale (users, QPS, latency target)', 'Named the core components and the data flow', 'How you evaluate it (offline and online)', 'Safety: guardrails, prompt injection, PII, human review', 'Cost and latency: caching, model routing, streaming', 'Failure modes and fallbacks (timeouts, outages, bad retrieval)', 'What you\'d build first, and what later'];
  const N = (id, label, kind, x, y) => ({ id, label, kind, x, y });
  const REF = {
    68: { nodes: [N(1, 'User', 'user', 90, 300), N(2, 'API / backend', 'service', 280, 300), N(3, 'Retriever (hybrid)', 'service', 480, 200), N(4, 'Vector DB + BM25', 'data', 480, 70), N(5, 'Reranker', 'service', 680, 200), N(6, 'LLM + citations', 'llm', 680, 380), N(7, 'Guardrails', 'safety', 480, 470), N(8, 'Docs + permissions', 'data', 90, 70), N(9, 'Chunk + embed', 'llm', 280, 70), N(10, 'Logs & evals', 'ops', 880, 470)],
      edges: [[1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 2], [8, 9], [9, 4], [6, 10]] },
    88: { nodes: [N(1, 'Customer', 'user', 80, 280), N(2, 'Chat API', 'service', 250, 280), N(3, 'Router / intent', 'service', 430, 280), N(4, 'Policy RAG', 'data', 620, 120), N(5, 'Order & refund tools', 'tool', 620, 440), N(6, 'LLM agent', 'llm', 800, 280), N(7, 'Guardrails + PII filter', 'safety', 430, 470), N(8, 'Human agent', 'safety', 250, 470), N(9, 'Monitoring & evals', 'ops', 800, 470), N(10, 'Cache (FAQ)', 'data', 430, 100)],
      edges: [[1, 2], [2, 3], [3, 10], [3, 6], [6, 4], [6, 5], [6, 7], [7, 2], [3, 8], [6, 9]] },
    '84x': { nodes: [N(1, 'Prompt/model change', 'user', 100, 120), N(2, 'CI pipeline', 'service', 300, 120), N(3, 'Eval runner', 'service', 500, 250), N(4, 'Versioned datasets', 'data', 300, 330), N(5, 'Model API', 'llm', 720, 120), N(6, 'Judge LLM (calibrated)', 'llm', 720, 330), N(7, 'Report + CIs', 'ops', 500, 450), N(8, 'Regression gate', 'safety', 300, 470), N(9, 'Production logs', 'ops', 100, 330)],
      edges: [[1, 2], [2, 3], [4, 3], [3, 5], [3, 6], [6, 7], [7, 8], [9, 4]] }
  };

  function board(app, ctx) {
    const { state, save, DAYS } = ctx;
    const prompts = bank(DAYS).filter(q => q.design).concat([{ id: 'blank', text: 'Blank board: practise any design you like.' }]);
    state.boards = state.boards || {};
    let pid = prompts[0].id, data, sel = null, connect = false, from = null, clock = 30 * 60, running = false, last = 0, raf = 0;
    app.innerHTML = `<div class="rv-top"><a href="#/interview">Back to interview practice</a><span>System-design whiteboard</span></div>
      <div class="wb">
        <aside class="wb-side">
          <label class="iv-label" for="wb-prompt">Design prompt</label>
          <select id="wb-prompt">${prompts.map(p => `<option value="${p.id}">${esc(p.text.length > 70 ? p.text.slice(0, 68) + '…' : p.text)}</option>`).join('')}</select>
          <p class="wb-q" id="wb-q"></p>
          <div class="wb-clock"><b id="wb-time">30:00</b><button class="btn quiet" id="wb-start">Start 30 min</button></div>
          <h3>Interviewers look for</h3>
          <ul class="wb-crit">${CRITERIA.map((c, k) => `<li><label><input type="checkbox" data-k="${k}"> ${esc(c)}</label></li>`).join('')}</ul>
        </aside>
        <div class="wb-main">
          <div class="wb-tools">
            <div class="wb-pal">${PALETTE.map(([l, k]) => `<button data-l="${l}" data-k="${k}" style="--kc:${KINDS[k]}">${l}</button>`).join('')}</div>
            <div class="wb-acts"><button class="btn quiet" id="wb-connect">Connect: off</button><button class="btn quiet" id="wb-rename">Rename</button><button class="btn quiet" id="wb-del">Delete</button><button class="btn quiet" id="wb-ref">Show a reference design</button><button class="btn quiet" id="wb-clear">Clear</button></div>
          </div>
          <p class="wb-help" id="wb-help">Click a component to add it. Drag boxes to move them. Turn on Connect, then click two boxes to draw an arrow. Double-click a box to rename it.</p>
          <svg class="wb-canvas" id="wb" viewBox="0 0 1000 560" role="img" aria-label="Whiteboard">
            <defs><pattern id="wb-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" style="fill:var(--line)"/></pattern>
            <marker id="wb-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-soft)"/></marker></defs>
            <rect width="1000" height="560" fill="url(#wb-dots)"/><g id="wb-e"></g><g id="wb-n"></g></svg>
        </div>
      </div>`;
    const svg = document.getElementById('wb'), gE = document.getElementById('wb-e'), gN = document.getElementById('wb-n');
    const persist = () => { state.boards[pid] = data; save(); };
    const load = () => {
      data = JSON.parse(JSON.stringify(state.boards[pid] || { nodes: [], edges: [] }));
      sel = null; from = null;
      const p = prompts.find(x => x.id === pid);
      document.getElementById('wb-q').textContent = p.text;
      document.getElementById('wb-ref').hidden = !REF[pid];
      draw();
    };
    const W = 136, H = 46;
    const clip = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y; const t = Math.min(dx ? (W / 2 + 6) / Math.abs(dx) : 1e9, dy ? (H / 2 + 6) / Math.abs(dy) : 1e9, 0.5); return [a.x + dx * t, a.y + dy * t]; };
    const draw = () => {
      const byId = Object.fromEntries(data.nodes.map(n => [n.id, n]));
      gE.innerHTML = data.edges.map((e, k) => { const a = byId[e[0]], b = byId[e[1]]; if (!a || !b) return ''; const [x1, y1] = clip(a, b), [x2, y2] = clip(b, a);
        return `<g class="wb-edge ${sel && sel.e === k ? 'sel' : ''}" data-e="${k}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="hit"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln ${reduced ? '' : 'flow'}" marker-end="url(#wb-ah)"/></g>`; }).join('');
      gN.innerHTML = data.nodes.map(n => `<g class="wb-node ${sel && sel.n === n.id ? 'sel' : ''} ${from === n.id ? 'from' : ''}" data-n="${n.id}" transform="translate(${n.x - W / 2},${n.y - H / 2})" style="--kc:${KINDS[n.kind] || '#56656A'}">
        <rect width="${W}" height="${H}" rx="10"/><rect width="6" height="${H}" rx="3" class="kind"/><text x="${W / 2 + 3}" y="${H / 2 + 5}" text-anchor="middle">${esc(n.label.length > 20 ? n.label.slice(0, 19) + '…' : n.label)}</text><title>${esc(n.label)}</title></g>`).join('');
    };
    const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    let drag = null;
    svg.onpointerdown = e => {
      const g = e.target.closest('.wb-node'), ed = e.target.closest('.wb-edge');
      if (g) {
        const id = +g.dataset.n, n = data.nodes.find(x => x.id === id);
        if (connect) {
          if (from === null) from = id;
          else if (from !== id) { if (!data.edges.some(x => x[0] === from && x[1] === id)) data.edges.push([from, id]); from = null; persist(); }
          draw(); return;
        }
        sel = { n: id }; const p = pt(e); drag = { n, dx: p.x - n.x, dy: p.y - n.y, moved: false };
        svg.setPointerCapture(e.pointerId); draw();
      } else if (ed) { sel = { e: +ed.dataset.e }; draw(); }
      else { sel = null; from = null; draw(); }
    };
    svg.onpointermove = e => { if (!drag) return; const p = pt(e); drag.n.x = Math.max(W / 2, Math.min(1000 - W / 2, p.x - drag.dx)); drag.n.y = Math.max(H / 2, Math.min(560 - H / 2, p.y - drag.dy)); drag.moved = true; draw(); };
    svg.onpointerup = () => { if (drag && drag.moved) persist(); drag = null; };
    const rename = () => { if (!sel || sel.n === undefined) return; const n = data.nodes.find(x => x.id === sel.n); const v = prompt('Name this component', n.label); if (v && v.trim()) { n.label = v.trim().slice(0, 40); persist(); draw(); } };
    svg.ondblclick = e => { const g = e.target.closest('.wb-node'); if (g) { sel = { n: +g.dataset.n }; rename(); } };
    const del = () => {
      if (!sel) return;
      if (sel.n !== undefined) { data.nodes = data.nodes.filter(n => n.id !== sel.n); data.edges = data.edges.filter(x => x[0] !== sel.n && x[1] !== sel.n); }
      else data.edges.splice(sel.e, 1);
      sel = null; persist(); draw();
    };
    document.querySelector('.wb-pal').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const id = Math.max(0, ...data.nodes.map(n => n.id)) + 1, k = data.nodes.length;
      data.nodes.push(N(id, b.dataset.l, b.dataset.k, 120 + (k % 6) * 150, 70 + Math.floor(k / 6) % 4 * 120 + (k % 2) * 30));
      sel = { n: id }; persist(); draw();
    };
    const cb = document.getElementById('wb-connect');
    cb.onclick = () => { connect = !connect; from = null; cb.textContent = connect ? 'Connect: on' : 'Connect: off'; cb.classList.toggle('on', connect); document.getElementById('wb-help').textContent = connect ? 'Connect is on: click the box the arrow starts from, then the box it points to.' : 'Click a component to add it. Drag boxes to move them. Turn on Connect, then click two boxes to draw an arrow. Double-click a box to rename it.'; draw(); };
    document.getElementById('wb-rename').onclick = rename;
    document.getElementById('wb-del').onclick = del;
    document.getElementById('wb-clear').onclick = () => { if (data.nodes.length && !confirm('Clear this board?')) return; data = { nodes: [], edges: [] }; persist(); draw(); };
    document.getElementById('wb-ref').onclick = () => { if (data.nodes.length && !confirm('Replace your board with the reference design? Try your own first!')) return; data = JSON.parse(JSON.stringify(REF[pid])); persist(); draw(); };
    document.getElementById('wb-prompt').onchange = e => { pid = e.target.value; load(); };
    const onKey = e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); del(); } };
    document.addEventListener('keydown', onKey);
    const tick = now => { if (running) { clock -= (now - last) / 1000; last = now; const t = document.getElementById('wb-time'); if (!t) return; t.textContent = clock > 0 ? mmss(clock) : 'Time!'; t.classList.toggle('late', clock < 300); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    document.getElementById('wb-start').onclick = e => { running = !running; last = performance.now(); e.target.textContent = running ? 'Pause' : 'Resume'; };
    ctx.cleanup(() => { document.removeEventListener('keydown', onKey); cancelAnimationFrame(raf); });
    load();
  }

  window.Interview = { page, board, bank };
})();
