/* AI Engineer 90 — app shell: router, progress, trail map, lessons */
(function () {
  const C = window.CURRICULUM;
  const $app = document.getElementById('app');
  const KEY = 'ai90-progress-v1';
  const state = JSON.parse(localStorage.getItem(KEY) || '{"done":{},"lastDay":1}');
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cleanups = [], lessonCleanup = null;
  const clean = () => { cleanups.forEach(f => { try { f && f(); } catch (e) {} }); cleanups = []; };

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DAYS = C.phases.flatMap(p => p.days.map(d => Object.assign(d, { phase: p })));
  const plain = t => { const x = t.replace(/^Project: /, ''); return x[0].toUpperCase() + x.slice(1); };
  const dayByNum = n => DAYS.find(d => d.day === n);
  const nextDay = () => DAYS.find(d => !state.done[d.day]) || DAYS[DAYS.length - 1];
  const doneCount = () => Object.keys(state.done).length;

  function streak() {
    const dates = new Set([...Object.values(state.done), ...Object.keys(state.revDays || {})]);
    let s = 0; const d = new Date();
    const iso = x => x.toISOString().slice(0, 10);
    if (!dates.has(iso(d))) d.setDate(d.getDate() - 1);
    while (dates.has(iso(d))) { s++; d.setDate(d.getDate() - 1); }
    document.getElementById('streak').innerHTML = s ? `<b>${s}</b> ${s === 1 ? 'day' : 'days'} in a row` : '';
    reviewBadge();
  }
  function reviewBadge() {
    const n = window.Review ? Review.dueCount(state, DAYS) : 0, a = document.getElementById('nav-review');
    if (a) a.innerHTML = 'Review' + (n ? ` <span class="badge" aria-label="${n} cards due">${n}</span>` : '');
  }

  /* ---------- Trail map (the hero) ---------- */
  function trailSVG() {
    const W = 1000, H = 330, n = DAYS.length;
    const pt = i => [40 + i * 900 / (n - 1), 280 - Math.pow(i / (n - 1), 1.15) * 220 + 16 * Math.sin(i * 0.33)];
    const P = DAYS.map((_, i) => pt(i));
    const curve = (a, b) => { // Catmull-Rom → Bézier through points a..b
      let d = `M${P[a][0].toFixed(1)},${P[a][1].toFixed(1)}`;
      for (let i = a; i < b; i++) {
        const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
        d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      }
      return d;
    };
    const cur = nextDay().day;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Trail map of the 90 days. You are on day ${cur}.">
      <defs><linearGradient id="mtn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--mtn)" stop-opacity="0"/><stop offset=".35" style="stop-color:var(--mtn)"/><stop offset="1" style="stop-color:var(--mtn)" stop-opacity="0"/></linearGradient></defs>
      <path d="M0,${H} L0,250 C180,230 300,200 420,170 C540,140 640,120 760,80 C840,52 900,30 960,22 L1000,40 L1000,${H} Z" fill="url(#mtn)"/>`;
    [0, 1, 2, 3].forEach(k => {
      s += `<path d="M0,${300 - k * 46} C220,${282 - k * 50} 420,${236 - k * 52} 620,${190 - k * 50} S900,${110 - k * 34} 1000,${92 - k * 30}" fill="none" style="stroke:var(--line)" stroke-width="1" stroke-dasharray="2 6"/>`;
    });
    s += `<path d="${curve(0, n - 1)}" fill="none" style="stroke:var(--trail-dot)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>`;
    let i0 = 0;
    C.phases.forEach((p, pi) => {
      const i1 = i0 + p.days.length - 1, end = Math.min(n - 1, i1 + 1);
      s += `<path class="${reduced ? '' : 'trail-draw'}" style="animation-delay:${0.2 + pi * 0.35}s" d="${curve(i0, end)}" fill="none" stroke="${p.color}" stroke-width="5" stroke-linecap="round"/>`;
      const seg = P.slice(i0, i1 + 1), lx = (seg[0][0] + seg[seg.length - 1][0]) / 2, ly = Math.max(...seg.map(q => q[1]));
      s += `<text x="${lx}" y="${ly + 30}" text-anchor="middle" fill="${p.color}" font-family="Bricolage Grotesque, system-ui" font-weight="700" font-size="15">${esc(p.name)}</text>`;
      i0 = i1 + 1;
    });
    DAYS.forEach((d, i) => {
      const [x, y] = P[i], c = d.phase.color, done = !!state.done[d.day];
      const r = d.project ? 6.5 : 4.5;
      const shape = d.project
        ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="2" style="fill:${done ? c : 'var(--paper-hi)'}" stroke="${c}" stroke-width="2.5"/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${done ? c : 'var(--paper-hi)'}" stroke="${c}" stroke-width="2.5"/>`;
      s += `<a class="stop" href="#/day/${d.day}"><title>Day ${d.day}: ${esc(d.title)}</title><circle cx="${x}" cy="${y}" r="11" fill="transparent"/>${shape}</a>`;
    });
    const [sx, sy] = P[n - 1];
    s += `<g transform="translate(${sx + 6},${sy - 4})"><line x1="0" y1="0" x2="0" y2="-34" style="stroke:var(--ink)" stroke-width="2.5"/><path d="M0,-34 L22,-27 L0,-20 Z" fill="#F2B134"/></g>
      <text x="${sx + 8}" y="${sy - 46}" text-anchor="end" font-family="Bricolage Grotesque, system-ui" font-weight="700" font-size="14" style="fill:var(--ink)">Job-ready</text>`;
    const [hx, hy] = P[cur - 1];
    s += `<circle class="${reduced ? '' : 'here-pulse'}" cx="${hx}" cy="${hy}" r="10" fill="#F2B134"/>
      <circle cx="${hx}" cy="${hy}" r="10" fill="#F2B134" style="stroke:var(--ink)" stroke-width="2.5"/>
      <g transform="translate(${Math.min(hx, 880)},${hy - 22})"><rect x="-58" y="-24" width="116" height="26" rx="13" style="fill:var(--ink)"/>
      <text x="0" y="-6" text-anchor="middle" style="fill:var(--paper)" font-family="Atkinson Hyperlegible, system-ui" font-weight="700" font-size="13">You are here</text></g>`;
    return s + '</svg>';
  }

  /* ---------- Dashboard ---------- */
  function dashboard() {
    const next = nextDay(), done = doneCount(), left = DAYS.length - done;
    const intro = done === 0
      ? ['Start your climb.', 'Ninety short days take you from your first line of Python to building agents. You learn every idea by playing with a picture first.']
      : left === 0
        ? ['You reached the top.', 'All 90 days are done. Review your projects, keep shipping, and start applying.']
        : [`${left} days to the summit.`, `You have finished ${done} ${done === 1 ? 'day' : 'days'}. Today's lesson takes about two hours, and you'll see each idea before you read about it.`];
    $app.innerHTML = `
      <div class="trail-hero">${trailSVG()}</div>
      <section class="today" style="--pc:${next.phase.color}">
        <div>
          <h1>${intro[0]}</h1>
          <p class="lede">${intro[1]}</p>
          <div class="progress-line" aria-hidden="true">${DAYS.map(d => `<i class="${state.done[d.day] ? 'done' : d.day === next.day ? 'cur' : ''}" style="--pc:${d.phase.color}"></i>`).join('')}</div>
          <div class="count"><b>${done}</b> of 90 days done</div>
        </div>
        <div class="next">
          <div class="k">Today, Day ${next.day}, in ${esc(next.phase.name)}</div>
          <h2>${esc(next.title)}</h2>
          <p>${next.goal}</p>
          <a class="btn" href="#/day/${next.day}">${done ? 'Continue' : 'Start'} Day ${next.day}</a>
        </div>
      </section>
      ${reviewCTA()}
      <div class="legs">
        ${C.phases.map(p => `
          <section class="leg" style="--pc:${p.color}">
            <h2>${p.id}. ${esc(p.name)}</h2>
            <div class="sub">Days ${p.days[0].day} to ${p.days[p.days.length - 1].day}: ${esc(p.tagline.toLowerCase())}</div>
            <ol>${p.days.map(d => `<li class="${state.done[d.day] ? 'done' : ''} ${d.day === next.day ? 'cur' : ''} ${d.project ? 'proj' : ''}">
              <a href="#/day/${d.day}"><b class="dot">${d.day}</b><span>${esc(plain(d.title))}</span></a></li>`).join('')}</ol>
          </section>`).join('')}
      </div>`;
    if (!reduced) $app.querySelectorAll('.trail-draw').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
  }

  function reviewCTA() {
    if (!window.Review) return '';
    const all = Review.deck(state, DAYS), n = Review.dueCount(state, DAYS);
    if (!all.length) return '';
    const mins = Math.max(1, Math.round(Math.min(n, 20) * 0.25));
    return `<section class="review-cta${n ? ' due' : ''}">
      <svg viewBox="0 0 120 64" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(b => { const c = all.filter(x => x.b === b).length, h = c ? 8 + Math.min(40, c * 3) : 3; return `<rect x="${4 + b * 16.5}" y="${58 - h}" width="12" height="${h}" rx="2" style="fill:${b ? 'var(--teal)' : '#F2B134'}" opacity="${b ? 0.35 + b * 0.1 : 1}"/>`; }).join('')}</svg>
      <div><h2>${n ? `${n} ${n === 1 ? 'card' : 'cards'} to review` : 'Review: all caught up'}</h2>
      <p>${n ? `About ${mins} ${mins === 1 ? 'minute' : 'minutes'}. Old ideas come back just before you'd forget them.` : `${all.length} cards in your memory boxes. New ones arrive the day after you finish a lesson.`}</p></div>
      <a class="btn ${n ? 'sun' : 'quiet'}" href="#/review">${n ? 'Start review' : 'Open review'}</a>
    </section>`;
  }

  /* ---------- Lesson ---------- */
  function lesson(n) {
    const d = dayByNum(n);
    if (!d) return dashboard();
    state.lastDay = n; save();
    const p = d.phase;
    let stepIdx = 0;
    const seen = new Set([0]);
    $app.style.setProperty('--pc', p.color);
    $app.innerHTML = `
      <div class="lesson-top"><a href="#/">Back to the trail</a><span>Week ${Math.ceil(n / 7)}, ${esc(p.name)}</span></div>
      <header class="lesson-head">
        <div class="k">Day ${n}${d.project ? ', project day' : ''}</div>
        <h1>${esc(plain(d.title))}</h1>
        <p class="goal">${d.goal}</p>
        <div class="meta">${d.steps.length} steps, then practice. About ${d.time || '2 to 3 hours'}.</div>
      </header>
      <nav class="steps-rail" id="rail" aria-label="Steps">${d.steps.map((s, i) => `<button data-i="${i}" aria-label="Step ${i + 1}: ${esc(s.t)}"><span>${esc(s.t)}</span></button>`).join('')}</nav>
      <div id="step" aria-live="polite"></div>
      <div class="step-nav">
        <button class="btn quiet" id="prev">Back</button>
        <span class="where" id="where"></span>
        <button class="btn" id="next">Next step</button>
      </div>
      <div id="extras"></div>`;

    const $step = document.getElementById('step');
    const renderStep = () => {
      clean();
      const s = d.steps[stepIdx];
      seen.add(stepIdx);
      document.querySelectorAll('#rail button').forEach((b, i) => {
        b.className = i === stepIdx ? 'on' : seen.has(i) ? 'seen' : '';
        b.setAttribute('aria-current', i === stepIdx ? 'step' : 'false');
      });
      document.getElementById('where').textContent = `Step ${stepIdx + 1} of ${d.steps.length}`;
      document.getElementById('prev').style.visibility = stepIdx ? 'visible' : 'hidden';
      document.getElementById('next').textContent = stepIdx < d.steps.length - 1 ? 'Next step' : 'Go to practice';
      const paras = (Array.isArray(s.p) ? s.p : [s.p]).filter(Boolean).map(x => `<p>${x}</p>`).join('');
      $step.innerHTML = `
        <div class="step ${s.viz ? '' : 'noviz'}">
          <div>
            <h2><span class="n">${stepIdx + 1}</span>${esc(s.t)}</h2>
            ${paras}
            ${s.a ? `<div class="analogy"><b>Think of it like this</b>${s.a}</div>` : ''}
            ${s.code ? (window.PyRunner && PyRunner.runnable(s.code)
              ? `<div id="cell"></div><p class="cell-hint">Edit the code and press Run (or Ctrl/⌘ + Enter). Cells on this day share variables, like a notebook.</p>`
              : `<pre><button class="copy">Copy</button><code>${esc(s.code)}</code></pre><p class="cell-hint">Run this one on your computer: it needs ${/torch|nn\./.test(s.code) ? 'PyTorch' : /anthropic|client\./.test(s.code) ? 'an API key' : /input\(/.test(s.code) ? 'keyboard input' : 'tools'} the browser doesn't have.</p>`) : ''}
          </div>
          ${s.viz ? `<div><div class="board" id="viz"></div>${s.cap ? `<p class="board-cap">${s.cap}</p>` : ''}</div>` : ''}
        </div>`;
      const cp = $step.querySelector('.copy');
      if (cp) cp.onclick = () => { navigator.clipboard.writeText(s.code); cp.textContent = 'Copied'; };
      const cell = document.getElementById('cell');
      if (cell) cleanups.push(PyRunner.mount(cell, { code: s.code, ns: 'day' + n }));
      if (s.viz) {
        const fn = window.VIZ[s.viz.type], box = document.getElementById('viz');
        if (fn) cleanups.push(fn(box, s.viz, p.color));
      }
    };
    document.getElementById('rail').onclick = e => { const b = e.target.closest('button'); if (b) { stepIdx = +b.dataset.i; renderStep(); } };
    document.getElementById('prev').onclick = () => { if (stepIdx > 0) { stepIdx--; renderStep(); } };
    document.getElementById('next').onclick = () => {
      if (stepIdx < d.steps.length - 1) { stepIdx++; renderStep(); document.getElementById('rail').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }
      else document.getElementById('extras').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    };
    const onKey = e => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') document.getElementById('next').click();
      if (e.key === 'ArrowLeft') document.getElementById('prev').click();
    };
    document.addEventListener('keydown', onKey);
    lessonCleanup = () => document.removeEventListener('keydown', onKey);
    renderStep();
    renderExtras(d);
  }

  function renderExtras(d) {
    const n = d.day, nx = dayByNum(n + 1), pv = dayByNum(n - 1), ex = (window.EXERCISES || {})[n];
    const quiz = (d.quiz || []).map((q, qi) => `
      <div class="q" data-q="${qi}"><b>${qi + 1}. ${q.q}</b>
        ${q.o.map((o, oi) => `<button class="opt" data-o="${oi}">${o}</button>`).join('')}
        <div class="why" hidden>${q.why || ''}</div></div>`).join('');
    document.getElementById('extras').innerHTML = `
      <div class="after">
        ${d.practice ? `<section class="practice"><h3>Hands-on practice</h3>${d.practice}${ex
          ? `<div class="exercise"><h4>Try it here${state.ex && state.ex[n] ? ' <span class="passed">Passed</span>' : ''}</h4><p>${ex.task}</p><div id="ex-cell"></div></div>`
          : n <= 63 ? `<button class="btn quiet scratch-open" id="scratch-open">Open a Python scratchpad</button><div id="scratch"></div>` : ''}</section>` : ''}
        ${quiz ? `<section class="quiz"><h3>Check yourself</h3>${quiz}</section>` : ''}
        ${d.interview ? `<section class="interview"><h3>Interview drill</h3><p>Answer out loud in under two minutes.</p><blockquote>${d.interview}</blockquote></section>` : ''}
        ${window.Notebook ? Notebook.lessonHTML(d, state) : ''}
        ${d.resources ? `<section class="deeper"><h3>Go deeper (optional)</h3><p>Nice to have. Use these when a topic is confusing or exciting.</p><ul>${d.resources.map(r => `<li><a href="${r[1]}" target="_blank" rel="noopener">${esc(r[0])}</a></li>`).join('')}</ul></section>` : ''}
      </div>
      <div class="finish">
        ${state.done[n]
          ? `<div><h3>Day ${n} is done</h3><p>Nice work. Keep the streak going tomorrow.</p></div>
             <div class="row">${nx ? `<a class="btn" href="#/day/${n + 1}">Start Day ${n + 1}</a>` : ''}<button class="btn quiet" id="done">Mark as not done</button></div>`
          : `<div><h3>Finished Day ${n}?</h3><p>Mark it done to move your marker up the trail.</p></div>
             <div class="row">${pv ? `<a class="btn quiet" href="#/day/${n - 1}">Day ${n - 1}</a>` : ''}<button class="btn sun" id="done">Mark Day ${n} done</button></div>`}
      </div>`;
    if (window.Notebook) Notebook.bind(d, state, save);
    const exCell = document.getElementById('ex-cell');
    if (exCell) PyRunner.mount(exCell, { code: ex.starter, ns: 'ex' + n, check: ex.check, runLabel: 'Check my answer',
      onPass: () => { state.ex = state.ex || {}; state.ex[n] = true; save(); const h = exCell.parentNode.querySelector('h4'); if (!h.querySelector('.passed')) h.insertAdjacentHTML('beforeend', ' <span class="passed">Passed</span>'); } });
    const so = document.getElementById('scratch-open');
    if (so) so.onclick = () => { so.remove(); PyRunner.mount(document.getElementById('scratch'), { code: '# Try anything here. numpy, pandas, matplotlib and scikit-learn all work.\nprint("hello")', ns: 'day' + n }); };
    document.querySelectorAll('.quiz .q').forEach(el => {
      const q = d.quiz[+el.dataset.q];
      el.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        b.classList.add(+b.dataset.o === q.a ? 'right' : 'wrong');
        el.querySelectorAll('.opt')[q.a].classList.add('right');
        el.querySelector('.why').hidden = false;
      });
    });
    document.getElementById('done').onclick = () => {
      if (state.done[n]) { delete state.done[n]; save(); streak(); renderExtras(d); return; }
      state.done[n] = new Date().toISOString().slice(0, 10);
      save(); streak(); renderExtras(d); celebrate(d);
    };
  }

  /* The one reward moment: a flag goes up on the day you finish. */
  function celebrate(d) {
    const box = document.getElementById('celebrate'), left = DAYS.length - doneCount(), nx = dayByNum(d.day + 1);
    const sparks = [...Array(14)].map((_, i) => {
      const a = i / 14 * Math.PI * 2, r = 60 + (i % 3) * 18;
      return `<circle class="spark" cx="90" cy="70" r="${3 + (i % 3)}" fill="${['#F2B134', d.phase.color, '#0F6E6E'][i % 3]}" style="--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r).toFixed(0)}px;animation-delay:.25s"/>`;
    }).join('');
    box.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="cel-h">
      <svg viewBox="0 0 180 140" aria-hidden="true">${sparks}
        <path d="M10,130 L70,60 L95,85 L125,40 L170,130 Z" fill="${d.phase.color}" opacity=".25"/>
        <g class="flag-pop"><line x1="125" y1="40" x2="125" y2="2" style="stroke:var(--ink)" stroke-width="3"/><path d="M125,2 L155,11 L125,20 Z" fill="#F2B134"/></g></svg>
      <h2 id="cel-h">Day ${d.day} done</h2>
      <p>${left ? `${left} ${left === 1 ? 'day' : 'days'} to the summit.${nx ? ` Next up: ${esc(nx.title)}.` : ''}` : 'You finished all 90 days.'}</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
        ${nx ? `<a class="btn" href="#/day/${d.day + 1}" data-close>Start Day ${d.day + 1}</a>` : ''}
        <a class="btn quiet" href="#/" data-close>Back to the trail</a></div></div>`;
    box.hidden = false;
    const close = () => { box.hidden = true; box.innerHTML = ''; document.removeEventListener('keydown', esc_); };
    const esc_ = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc_);
    box.onclick = e => { if (e.target === box || e.target.closest('[data-close]')) close(); };
    box.querySelector('.btn').focus();
  }

  /* ---------- Phases & glossary ---------- */
  function phases() {
    $app.innerHTML = `<h1 class="page-title">Six phases, one climb</h1>
      <p class="page-lede">What you'll be able to do after each phase, and the projects that prove it.</p>
      ${C.phases.map(p => `<section class="phase-row" style="--pc:${p.color}">
        <div class="num">${p.id}</div>
        <div><h2>${esc(p.name)}</h2><div style="color:var(--ink-soft);font-size:15px">Days ${p.days[0].day} to ${p.days[p.days.length - 1].day}</div>
        <p>${p.outcome}</p>
        <div class="projects">${p.days.filter(d => d.project).map(d => `<a href="#/day/${d.day}">Day ${d.day}: ${esc(plain(d.title))}</a>`).join('')}</div></div>
      </section>`).join('')}`;
  }
  function glossary() {
    const terms = DAYS.flatMap(d => (d.terms || []).map(t => [t[0], t[1], d.day])).sort((a, b) => a[0].localeCompare(b[0]));
    $app.innerHTML = `<h1 class="page-title">Glossary</h1><p class="page-lede">${terms.length} terms. Each one links to the day it's taught.</p>
      <dl class="gloss">${terms.map(t => `<div><dt>${esc(t[0])}<a href="#/day/${t[2]}">Day ${t[2]}</a></dt><dd>${t[1]}</dd></div>`).join('')}</dl>`;
  }

  function route() {
    clean(); if (lessonCleanup) { lessonCleanup(); lessonCleanup = null; }
    const cel = document.getElementById('celebrate'); if (!cel.hidden && !location.hash.startsWith('#/day')) { cel.hidden = true; }
    $app.style.removeProperty('--pc');
    const h = location.hash.slice(1) || '/';
    const m = h.match(/^\/day\/(\d+)/);
    document.querySelectorAll('.topbar nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + h));
    if (m) lesson(+m[1]);
    else if (h === '/map') phases();
    else if (h === '/glossary') glossary();
    else if (h === '/interview') Interview.page($app, { state, save, DAYS, cleanup: f => cleanups.push(f) });
    else if (h === '/interview/board') Interview.board($app, { state, save, DAYS, cleanup: f => cleanups.push(f) });
    else if (h === '/notebook') Notebook.page($app, { state, save, DAYS, KEY });
    else if (h === '/review') Review.page($app, { state, save, DAYS, onChange: streak, cleanup: f => cleanups.push(f) });
    else dashboard();
    window.scrollTo(0, 0);
  }
  /* ---------- Theme ---------- */
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    const b = document.getElementById('theme-btn');
    b.innerHTML = t === 'dark' ? SUN : MOON;
    b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    b.title = b.getAttribute('aria-label');
    document.getElementById('theme-color').content = t === 'dark' ? '#11191B' : '#E8EDE4';
  }
  applyTheme(document.documentElement.dataset.theme || 'light');
  document.getElementById('theme-btn').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('ai90-theme', t); applyTheme(t); };

  /* ---------- Offline app ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installPrompt = e; });

  window.addEventListener('hashchange', route);
  streak(); route();
})();
