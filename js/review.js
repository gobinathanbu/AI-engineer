/* AI Engineer 90 — spaced repetition.
   Every quiz question and glossary term from a finished day becomes a card.
   Cards live in memory boxes: answer right and a card moves up a box and comes back later;
   miss it and it drops to box 1 and comes back tomorrow. */
(function () {
  const INT = [1, 3, 7, 14, 30, 60];               // days until the card returns, for boxes 1..6
  const BOX_NAMES = ['New', '1 day', '3 days', '1 week', '2 weeks', '1 month', '2 months'];
  const SESSION = 20;
  const iso = d => d.toISOString().slice(0, 10);
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const when = s => { const t = today(); if (s <= t) return 'today'; if (s === addDays(t, 1)) return 'tomorrow'; return new Date(s + 'T00:00:00Z').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* All cards from days you've marked done, with their schedule. */
  function deck(state, DAYS) {
    const rev = state.rev || {}, out = [];
    DAYS.forEach(d => {
      const doneOn = state.done[d.day];
      if (!doneOn) return;
      const add = (id, card) => {
        const r = rev[id] || { b: 0, due: addDays(doneOn, 1) };
        out.push(Object.assign(card, { id, day: d.day, color: d.phase.color, b: r.b, due: r.due }));
      };
      (d.quiz || []).forEach((q, i) => add(`q:${d.day}:${i}`, { kind: 'quiz', q }));
      (d.terms || []).forEach((t, i) => add(`t:${d.day}:${i}`, { kind: 'term', term: t[0], def: t[1] }));
    });
    return out;
  }
  const dueCards = (state, DAYS) => deck(state, DAYS).filter(c => c.due <= today()).sort((a, b) => a.due.localeCompare(b.due) || a.b - b.b);
  const dueCount = (state, DAYS) => dueCards(state, DAYS).length;

  function grade(state, card, ok) {
    state.rev = state.rev || {};
    const b = ok ? Math.min(card.b + 1, 6) : 1;
    state.rev[card.id] = { b, due: addDays(today(), INT[b - 1]) };
    state.revDays = state.revDays || {};
    state.revDays[today()] = true;
    return b;
  }

  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* The memory-box strip: the visual heart of the page. */
  function boxesHTML(cards) {
    const counts = BOX_NAMES.map((_, b) => cards.filter(c => c.b === b).length), max = Math.max(1, ...counts);
    return `<div class="mboxes" aria-label="Memory boxes">${BOX_NAMES.map((n, b) => `
      <div class="mbox" data-b="${b}">
        <div class="stack"><i style="height:${(counts[b] ? Math.max(8, Math.round(counts[b] / max * 100)) : 0)}%"></i></div>
        <b>${counts[b]}</b><span>${n}</span></div>`).join('')}</div>`;
  }
  function refreshBoxes(host, cards) {
    const counts = BOX_NAMES.map((_, b) => cards.filter(c => c.b === b).length), max = Math.max(1, ...counts);
    host.querySelectorAll('.mbox').forEach((el, b) => { el.querySelector('i').style.height = (counts[b] ? Math.max(8, Math.round(counts[b] / max * 100)) : 0) + '%'; el.querySelector('b').textContent = counts[b]; });
  }
  function fly(host, from, to, ok) {
    const a = host.querySelector(`.mbox[data-b="${from}"] .stack`), z = host.querySelector(`.mbox[data-b="${to}"] .stack`);
    if (!a || !z || reduced) return Promise.resolve();
    const hr = host.getBoundingClientRect(), ar = a.getBoundingClientRect(), zr = z.getBoundingClientRect();
    const chip = document.createElement('div');
    chip.className = 'mchip ' + (ok ? 'ok' : 'miss');
    chip.style.left = (ar.left - hr.left + ar.width / 2 - 14) + 'px';
    chip.style.top = (ar.top - hr.top - 10) + 'px';
    host.appendChild(chip);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      chip.style.transform = `translate(${zr.left - ar.left}px, ${zr.top - ar.top}px) rotate(${ok ? 360 : -360}deg)`;
    }));
    return new Promise(r => setTimeout(() => { chip.remove(); r(); }, 700));
  }

  /* #/review */
  function page(app, ctx) {
    const { state, save, DAYS, onChange } = ctx;
    let all = deck(state, DAYS);
    if (!all.length) {
      app.innerHTML = `<h1 class="page-title">Review</h1>
        <p class="page-lede">Finish a day and its quiz questions and terms land here. They come back just before you'd forget them: tomorrow, then in 3 days, a week, two weeks, a month.</p>
        ${boxesHTML([])}<p><a class="btn" href="#/">Back to the trail</a></p>`;
      return;
    }
    let due = dueCards(state, DAYS), extra = false;
    if (!due.length) {
      const next = all.map(c => c.due).sort()[0];
      app.innerHTML = `<h1 class="page-title">All caught up</h1>
        <p class="page-lede">Nothing is due today. Your next cards come back ${when(next).replace(/^(?!today|tomorrow)/, 'on ')}. Practising early is fine; it just won't move cards up.</p>
        <div class="mwrap">${boxesHTML(all)}</div>
        <p style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn quiet" id="practise">Practise 10 random cards</button><a class="btn" href="#/">Back to the trail</a></p>`;
      document.getElementById('practise').onclick = () => { extra = true; start(shuffle(all.slice()).slice(0, 10)); };
      return;
    }
    start(due.slice(0, SESSION));

    function start(list) {
      const queue = extra ? list : shuffle(list.slice(0, Math.min(list.length, SESSION)));
      const missed = new Set();
      let i = 0, right = 0, wrong = 0, total = queue.length;
      app.innerHTML = `
        <div class="rv-top"><a href="#/">Back to the trail</a><span id="rv-count"></span></div>
        <h1 class="page-title">${extra ? 'Practice round' : 'Today\'s review'}</h1>
        <p class="page-lede">${extra ? 'These answers don\'t change your schedule.' : 'Answer right and a card climbs a box, so you see it less often. Miss it and it drops back to box 1.'}</p>
        <div class="mwrap" id="mwrap">${boxesHTML(all)}</div>
        <div class="rv-bar"><i id="rv-bar"></i></div>
        <div id="rv-card"></div>`;
      const $card = document.getElementById('rv-card'), $wrap = document.getElementById('mwrap');
      const onKey = e => {
        if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 9) { const b = $card.querySelectorAll('.opt:not([disabled])')[n - 1]; if (b) b.click(); }
        if (e.key === 'Enter' || e.key === ' ') { const b = $card.querySelector('[data-key]'); if (b) { e.preventDefault(); b.click(); } }
      };
      document.addEventListener('keydown', onKey);
      ctx.cleanup(() => document.removeEventListener('keydown', onKey));

      const show = () => {
        document.getElementById('rv-count').textContent = `Card ${Math.min(i + 1, queue.length)} of ${queue.length}`;
        document.getElementById('rv-bar').style.width = (i / queue.length * 100) + '%';
        if (i >= queue.length) return finish();
        const c = queue[i], again = missed.has(c.id) ? '<span>Second try</span>' : '';
        const tag = `<div class="rv-tag" style="--pc:${c.color}"><a href="#/day/${c.day}">Day ${c.day}</a><span>${c.kind === 'quiz' ? 'Quiz question' : 'Term'}</span><span>${BOX_NAMES[c.b]}${c.b ? ' box' : ''}</span>${again}</div>`;
        if (c.kind === 'quiz') {
          $card.innerHTML = `<div class="rv-card quiz">${tag}<h2>${c.q.q}</h2>
            ${c.q.o.map((o, k) => `<button class="opt" data-o="${k}"><kbd>${k + 1}</kbd>${o}</button>`).join('')}
            <div class="why" hidden></div><div class="rv-next"></div></div>`;
          $card.querySelectorAll('.opt').forEach(b => b.onclick = () => answer(c, +b.dataset.o === c.q.a, b));
        } else {
          $card.innerHTML = `<div class="rv-card term">${tag}<p class="rv-ask">What does this mean?</p><h2>${esc(c.term)}</h2>
            <p class="rv-hint">Say it in your own words first, out loud or in your head.</p>
            <div class="rv-next"><button class="btn" data-key>Show the meaning</button></div></div>`;
          $card.querySelector('[data-key]').onclick = () => {
            $card.querySelector('.rv-hint').outerHTML = `<p class="rv-def">${c.def}</p>`;
            $card.querySelector('.rv-next').innerHTML = `<button class="btn quiet" id="rv-no">Not yet</button><button class="btn sun" id="rv-yes" data-key>I knew it</button>`;
            document.getElementById('rv-no').onclick = () => answer(c, false);
            document.getElementById('rv-yes').onclick = () => answer(c, true);
          };
        }
      };

      const answer = async (c, ok, btn) => {
        const card = $card.querySelector('.rv-card');
        if (c.kind === 'quiz') {
          card.querySelectorAll('.opt').forEach(b => b.disabled = true);
          if (btn) btn.classList.add(ok ? 'right' : 'wrong');
          card.querySelectorAll('.opt')[c.q.a].classList.add('right');
          const w = card.querySelector('.why'); if (c.q.why) { w.innerHTML = c.q.why; w.hidden = false; }
        } else card.querySelectorAll('.rv-next button').forEach(b => b.disabled = true);
        const first = !missed.has(c.id);
        if (ok) right++; else wrong++;
        let moved = '';
        if (!extra && first) {
          const from = c.b, to = grade(state, c, ok);
          save(); onChange();
          c.b = to; const live = all.find(x => x.id === c.id); if (live) live.b = to;
          moved = ok ? `Moved up to the ${BOX_NAMES[to]} box. You'll see it again in ${BOX_NAMES[to]}.` : 'Back to the 1 day box. You\'ll see it again at the end of this round, and tomorrow.';
          fly($wrap, from, to, ok).then(() => refreshBoxes($wrap, all));
        } else if (!ok) moved = 'You\'ll see it once more at the end of this round.';
        if (!ok && !missed.has(c.id)) { missed.add(c.id); queue.push(c); }
        card.querySelector('.rv-next').innerHTML = `<p class="rv-moved ${ok ? 'ok' : 'miss'}">${ok ? 'Right.' : 'Not quite.'} ${moved}</p><button class="btn" data-key id="rv-go">Next card</button>`;
        document.getElementById('rv-go').onclick = () => { i++; show(); };
        document.getElementById('rv-go').focus();
      };

      const finish = () => {
        all = deck(state, DAYS);
        const left = dueCount(state, DAYS), nextDue = all.map(c => c.due).filter(d => d > today()).sort()[0];
        const firstTry = total - missed.size;
        $card.innerHTML = `<div class="rv-card done">
          <h2>${extra ? 'Practice done' : 'Review done'}</h2>
          <p class="rv-score"><b>${firstTry}</b> of ${total} right on the first try${missed.size ? `, and you went back over ${missed.size} you missed` : ''}.</p>
          <p>${left ? `${left} more ${left === 1 ? 'card is' : 'cards are'} due today.` : nextDue ? `Next review: ${when(nextDue)}, ${all.filter(c => c.due === nextDue).length} cards.` : ''}</p>
          <div class="rv-next">${left ? '<a class="btn" href="#/review" id="rv-more">Keep going</a>' : ''}<a class="btn ${left ? 'quiet' : ''}" href="#/">Back to the trail</a></div></div>`;
        const more = document.getElementById('rv-more'); if (more) more.onclick = e => { e.preventDefault(); page(app, ctx); };
        refreshBoxes($wrap, all);
        document.getElementById('rv-bar').style.width = '100%';
        document.getElementById('rv-count').textContent = 'Finished';
      };
      show();
    }
  }

  window.Review = { deck, dueCount, page, INT, BOX_NAMES };
})();
