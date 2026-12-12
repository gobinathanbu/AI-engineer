/* AI Engineer 90 — notes per day and a project tracker (portfolio). Stored in localStorage with the rest of progress. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STATUS = [['todo', 'Not started'], ['building', 'Building'], ['shipped', 'Shipped']];
  const projKey = d => (d.day >= 84 && d.day <= 86 ? 84 : d.day);           // capstone days share one project
  const projTitle = d => (projKey(d) === 84 ? 'Capstone project' : d.title.replace(/^Project: /, '').replace(/^./, c => c.toUpperCase()));
  const projects = DAYS => DAYS.filter(d => d.project && projKey(d) === d.day);
  const validUrl = s => !s || /^https?:\/\/[^\s.]+\.[^\s]+$/.test(s);
  const getP = (state, d) => Object.assign({ status: 'todo', repo: '', demo: '' }, (state.proj || {})[projKey(d)]);

  /* ---- inside a lesson ---- */
  function lessonHTML(d, state) {
    let h = '';
    if (d.project) {
      const p = getP(state, d);
      h += `<section class="tracker"><h3>Track this project${projKey(d) === 84 && d.day !== 84 ? ' (capstone)' : ''}</h3>
        <p>Every project should end up on GitHub with a README. It's what interviewers look at first.</p>
        <div class="seg" role="radiogroup" aria-label="Project status">${STATUS.map(([v, l]) => `<button role="radio" aria-checked="${p.status === v}" data-s="${v}" class="${p.status === v ? 'on ' + v : ''}">${l}</button>`).join('')}</div>
        <label>GitHub repository<input type="url" id="pj-repo" placeholder="https://github.com/you/project" value="${esc(p.repo)}"></label>
        <label>Live demo (optional)<input type="url" id="pj-demo" placeholder="https://…" value="${esc(p.demo)}"></label>
        <p class="pj-msg" id="pj-msg" aria-live="polite"></p></section>`;
    }
    h += `<section class="notes"><h3>My notes</h3>
      <p>Write what clicked, what confused you, and questions to look up. Explaining in your own words is how it sticks.</p>
      <textarea id="day-notes" rows="5" placeholder="Today I learned…">${esc((state.notes || {})[d.day] || '')}</textarea>
      <div class="note-meta"><span id="note-saved" aria-live="polite"></span><a href="#/notebook">All notes and projects</a></div></section>`;
    return h;
  }

  function bind(d, state, save) {
    const ta = document.getElementById('day-notes'), saved = document.getElementById('note-saved');
    let t;
    if (ta) ta.oninput = () => {
      clearTimeout(t); saved.textContent = 'Saving…';
      t = setTimeout(() => {
        state.notes = state.notes || {};
        const v = ta.value.trim(); if (v) state.notes[d.day] = ta.value; else delete state.notes[d.day];
        save(); saved.textContent = 'Saved on this device';
      }, 400);
    };
    if (!d.project) return;
    const k = projKey(d), msg = document.getElementById('pj-msg');
    const put = patch => { state.proj = state.proj || {}; state.proj[k] = Object.assign(getP(state, d), patch); save(); };
    document.querySelectorAll('.tracker .seg button').forEach(b => b.onclick = () => {
      put({ status: b.dataset.s });
      document.querySelectorAll('.tracker .seg button').forEach(x => { const on = x === b; x.className = on ? 'on ' + x.dataset.s : ''; x.setAttribute('aria-checked', on); });
      msg.textContent = b.dataset.s === 'shipped' ? 'Shipped! It now shows as done on your Notebook page.' : '';
    });
    ['repo', 'demo'].forEach(f => {
      const el = document.getElementById('pj-' + f);
      el.onchange = el.onblur = () => {
        const v = el.value.trim();
        if (!validUrl(v)) { el.classList.add('bad'); msg.textContent = 'That link should start with https:// so it opens properly.'; return; }
        el.classList.remove('bad'); msg.textContent = v ? 'Link saved.' : ''; put({ [f]: v });
      };
    });
  }

  /* ---- #/notebook ---- */
  function page(app, ctx) {
    const { state, DAYS } = ctx, P = projects(DAYS);
    const shipped = P.filter(d => getP(state, d).status === 'shipped').length;
    const noteDays = DAYS.filter(d => (state.notes || {})[d.day]);
    const card = d => {
      const p = getP(state, d);
      return `<li class="pj-card" style="--pc:${d.phase.color}"><a class="pj-day" href="#/day/${d.day}">Day ${d.day}${projKey(d) === 84 ? ' to 86' : ''}</a>
        <b>${esc(projTitle(d))}</b>
        <div class="pj-links">${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener">GitHub</a>` : '<span>No repo yet</span>'}${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener">Demo</a>` : ''}</div></li>`;
    };
    app.innerHTML = `<h1 class="page-title">Notebook</h1>
      <p class="page-lede">Your portfolio and your notes in one place. Everything stays in this browser.</p>
      <section class="portfolio">
        <div class="pf-head"><h2>Portfolio</h2>
          <div class="pf-meter" aria-label="${shipped} of ${P.length} projects shipped">${P.map(d => `<i class="${getP(state, d).status}" style="--pc:${d.phase.color}" title="${esc(projTitle(d))}"></i>`).join('')}</div>
          <span><b>${shipped}</b> of ${P.length} shipped</span>
          <button class="btn quiet" id="pf-copy">Copy as Markdown</button></div>
        <div class="kanban">${STATUS.map(([v, l]) => { const list = P.filter(d => getP(state, d).status === v);
          return `<div class="col ${v}"><h3>${l} <span>${list.length}</span></h3><ul>${list.map(card).join('') || '<li class="empty">None yet</li>'}</ul></div>`; }).join('')}</div>
      </section>
      <section class="allnotes"><div class="pf-head"><h2>Notes</h2><span>${noteDays.length} ${noteDays.length === 1 ? 'day' : 'days'}</span>
        ${noteDays.length ? '<input type="search" id="note-q" placeholder="Search your notes" aria-label="Search your notes">' : ''}</div>
        <div id="note-list">${noteDays.length ? '' : '<p class="empty">No notes yet. Every lesson has a "My notes" box at the bottom.</p>'}</div></section>
      <section class="datasec"><h2>Your data</h2>
        <p class="page-lede" style="margin:0">Progress, notes, reviews and boards live only in this browser. Download a backup now and then, and use it to move to another device or browser.</p>
        <div class="row"><button class="btn" id="dt-export">Download backup</button>
          <label class="btn quiet" for="dt-file" tabindex="0">Restore from backup<input type="file" id="dt-file" accept="application/json,.json" hidden></label>
          ${window.__installPrompt ? '<button class="btn quiet" id="dt-install">Install as an app</button>' : ''}
          <button class="btn danger" id="dt-reset">Reset everything</button></div>
        <p class="data-msg" id="dt-msg" aria-live="polite"></p></section>`;
    const list = document.getElementById('note-list');
    const renderNotes = q => {
      if (!noteDays.length) return;
      const hits = noteDays.filter(d => !q || (state.notes[d.day] + ' ' + d.title).toLowerCase().includes(q));
      const mark = s => q ? esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`) : esc(s);
      list.innerHTML = hits.map(d => `<article class="note-item" style="--pc:${d.phase.color}"><a href="#/day/${d.day}">Day ${d.day}: ${esc(d.title.replace(/^Project: /, '').replace(/^./, c => c.toUpperCase()))}</a><p>${mark(state.notes[d.day]).replace(/\n/g, '<br>')}</p></article>`).join('') || '<p class="empty">No notes match.</p>';
    };
    renderNotes('');
    const q = document.getElementById('note-q'); if (q) q.oninput = () => renderNotes(q.value.trim().toLowerCase());
    bindData(ctx);
    document.getElementById('pf-copy').onclick = e => {
      const md = '## AI engineering projects\n\n' + P.map(d => { const p = getP(state, d); return `- **${projTitle(d)}** (${STATUS.find(s => s[0] === p.status)[1].toLowerCase()})${p.repo ? `: [code](${p.repo})` : ''}${p.demo ? `, [demo](${p.demo})` : ''}`; }).join('\n') + '\n';
      navigator.clipboard.writeText(md).then(() => { e.target.textContent = 'Copied'; }, () => { e.target.textContent = 'Copy failed'; });
    };
  }

  /* Backup, restore, reset. A backup is the progress object wrapped with a format tag. */
  const validBackup = o => o && typeof o === 'object' && o.app === 'ai90' && o.data && typeof o.data.done === 'object' && !Array.isArray(o.data.done)
    && Object.entries(o.data.done).every(([k, v]) => /^\d+$/.test(k) && +k >= 1 && +k <= 90 && /^\d{4}-\d{2}-\d{2}$/.test(v));
  function bindData(ctx) {
    const { state, save, KEY } = ctx, msg = document.getElementById('dt-msg');
    const replace = data => { localStorage.setItem(KEY, JSON.stringify(data)); location.hash = '#/'; location.reload(); };
    document.getElementById('dt-export').onclick = () => {
      const blob = new Blob([JSON.stringify({ app: 'ai90', version: 1, exported: new Date().toISOString(), data: state }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ai-engineer-90-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      msg.textContent = 'Backup downloaded. Keep it somewhere safe.';
    };
    const file = document.getElementById('dt-file');
    file.parentNode.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } };
    file.onchange = () => {
      const f = file.files[0]; if (!f) return;
      if (f.size > 5e6) { msg.textContent = 'That file is too big to be a backup from this app.'; return; }
      f.text().then(t => {
        let o; try { o = JSON.parse(t); } catch (e) { o = null; }
        if (!validBackup(o)) { msg.textContent = 'That file isn\'t a backup from this app, so nothing was changed.'; file.value = ''; return; }
        const n = Object.keys(o.data.done).length;
        if (confirm(`Replace everything in this browser with the backup from ${String(o.exported || '').slice(0, 10) || 'an unknown date'} (${n} ${n === 1 ? 'day' : 'days'} done)? Your current progress here will be overwritten.`)) replace(o.data);
        else file.value = '';
      });
    };
    const inst = document.getElementById('dt-install');
    if (inst) inst.onclick = () => { window.__installPrompt.prompt(); window.__installPrompt.userChoice.finally(() => { window.__installPrompt = null; inst.remove(); }); };
    document.getElementById('dt-reset').onclick = () => {
      if (confirm('Delete all progress, notes, reviews, interview scores and boards in this browser? This can\'t be undone unless you have a backup.')) replace({ done: {}, lastDay: 1 });
    };
  }

  window.Notebook = { lessonHTML, bind, page, projects, getP };
})();
