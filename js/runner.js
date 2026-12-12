/* In-lesson Python runner. Pyodide runs in a Web Worker so a stuck loop can be stopped
   without freezing the page. Each day shares one namespace, like a notebook. */
(function () {
  const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';

  const WORKER_SRC = `
importScripts('${CDN}pyodide.js');
let py, spaces = {};
const ready = (async () => {
  py = await loadPyodide({ indexURL: '${CDN}' });
  py.setStdout({ batched: s => postMessage({ t: 'out', s }) });
  py.setStderr({ batched: s => postMessage({ t: 'err', s }) });
  py.runPython(\`
import os, sys, warnings
os.environ['MPLBACKEND'] = 'AGG'
warnings.filterwarnings('ignore', message='.*non-interactive.*')
warnings.filterwarnings('ignore', category=DeprecationWarning)
def __ai90_figs():
    if 'matplotlib.pyplot' not in sys.modules: return []
    import matplotlib.pyplot as plt, io, base64
    out = []
    for n in plt.get_fignums():
        buf = io.BytesIO(); plt.figure(n).savefig(buf, format='png', dpi=110, bbox_inches='tight')
        out.append(base64.b64encode(buf.getvalue()).decode())
    plt.close('all')
    return out
def __ai90_patch_pandas():
    import pandas as pd
    if getattr(pd.read_csv, '_ai90', False): return
    from pyodide.http import open_url
    orig = pd.read_csv
    def rc(p, *a, **k):
        if isinstance(p, str) and p.startswith('http'): p = open_url(p)
        return orig(p, *a, **k)
    rc._ai90 = True
    pd.read_csv = rc
\`);
  postMessage({ t: 'ready' });
})();
const clean = msg => {
  // Keep only frames from the learner's code plus the final error line; drop library internals.
  const out = []; let keep = false;
  for (const l of String(msg).split('\\n')) {
    if (l.startsWith('Traceback')) continue;
    if (/^\\s+File "/.test(l)) { keep = l.includes('<exec>'); if (keep) out.push(l.trim().replace('File "<exec>"', 'Your code')); continue; }
    if (/^\\s/.test(l)) { if (keep) out.push(l); continue; }
    if (l.trim()) out.push(l);
  }
  return out.join('\\n').trim();
};
onmessage = async e => {
  const { t, id, code, ns, check } = e.data;
  await ready;
  if (t === 'reset') { delete spaces[ns]; return; }
  try {
    await py.loadPackagesFromImports(code + '\\n' + (check || ''), { messageCallback: s => postMessage({ t: 'status', s }) });
    const g = spaces[ns] || (spaces[ns] = py.globals.get('dict')());
    if (/\\bpandas\\b/.test(code)) py.runPython('__ai90_patch_pandas()');
    await py.runPythonAsync(code, { globals: g });
    let passed = null;
    if (check) { await py.runPythonAsync(check, { globals: g }); passed = true; }
    const figs = py.runPython('__ai90_figs()').toJs();
    postMessage({ t: 'done', id, ok: true, figs, passed });
  } catch (err) {
    let figs = [];
    try { figs = py.runPython('__ai90_figs()').toJs(); } catch (_) {}
    postMessage({ t: 'done', id, ok: false, error: clean(err.message), figs });
  }
};`;

  let worker = null, status = 'idle', loadingCb = null, pending = {}, seq = 0;
  const listeners = new Set();
  const setStatus = s => { status = s; listeners.forEach(f => f(s)); };

  function boot() {
    if (worker) return;
    setStatus('loading');
    worker = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })));
    worker.onmessage = e => {
      const m = e.data;
      if (m.t === 'ready') return setStatus('ready');
      const cur = Object.values(pending)[0];
      if (m.t === 'out' || m.t === 'err' || m.t === 'status') { if (cur) cur.onStream(m.t, m.s); return; }
      if (m.t === 'done' && pending[m.id]) { const p = pending[m.id]; delete pending[m.id]; p.resolve(m); }
    };
    worker.onerror = () => {
      setStatus('failed');
      Object.values(pending).forEach(p => p.resolve({ ok: false, error: 'Python could not load. The runner needs an internet connection the first time you use it. Check your connection, then press Run again.' }));
      pending = {}; worker = null;
    };
  }

  function run(code, ns, check, onStream) {
    boot();
    const id = ++seq;
    return new Promise(resolve => { pending[id] = { resolve, onStream }; worker.postMessage({ t: 'run', id, code, ns, check }); });
  }
  function stop() {
    if (worker) worker.terminate();
    worker = null;
    Object.values(pending).forEach(p => p.resolve({ ok: false, stopped: true }));
    pending = {};
    setStatus('idle');
  }
  const reset = ns => { if (worker) worker.postMessage({ t: 'reset', ns }); };

  /* Which snippets can run here: plain Python using libraries Pyodide ships. */
  const LOCAL_ONLY = /(^|\n)\s*(pip3?|python3?|export|source|cd|FROM|RUN|CMD|WORKDIR|COPY|uvicorn|jupyter)\s/;
  const NO_PKGS = /\b(import|from)\s+(torch|torchvision|anthropic|transformers|tiktoken|sentence_transformers|fastapi|mcp|chromadb|gradio|trl|peft|bertviz|transformer_lens)\b/;
  function runnable(code) {
    if (LOCAL_ONLY.test(code) || NO_PKGS.test(code)) return false;
    if (/\binput\(|\bclient\.|open\("data\.jsonl"\)|torch\.|nn\./.test(code)) return false;
    return true;
  }

  function hintFor(err) {
    let m = err.match(/NameError: name '(\w+)' is not defined/);
    if (m) return `<b>${m[1]}</b> doesn't exist yet. It may come from an earlier step: run that code first, or create <code>${m[1]}</code> yourself above.`;
    if (/ModuleNotFoundError/.test(err)) return 'This library isn\'t available in the browser. Run this one on your computer instead.';
    if (/IndentationError/.test(err)) return 'Check the spaces at the start of each line. Code inside <code>if</code>, <code>for</code> and <code>def</code> needs 4 spaces.';
    if (/SyntaxError/.test(err)) return 'Python couldn\'t read a line. Look for a missing <code>:</code>, bracket or quote near the line shown.';
    if (/NoneType/.test(err)) return 'Something is <code>None</code>. A function that ends without <code>return</code> gives back <code>None</code>: check that your function returns its result.';
    if (/AssertionError/.test(err)) return null;
    return null;
  }

  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  /* Mount an editable, runnable code cell. opts: { code, ns, check, runLabel, onPass } */
  function mount(host, opts) {
    const wrap = document.createElement('div');
    wrap.className = 'cell';
    wrap.innerHTML = `
      <textarea spellcheck="false" autocapitalize="off" aria-label="Python code, editable"></textarea>
      <div class="cell-bar">
        <button class="run">${opts.runLabel || 'Run'}</button>
        <button class="stop" hidden>Stop</button>
        <button class="undo" title="Put back the original code">Reset code</button>
        <span class="cell-status" aria-live="polite"></span>
      </div>
      <div class="cell-out" hidden></div>`;
    host.appendChild(wrap);
    const ta = wrap.querySelector('textarea'), out = wrap.querySelector('.cell-out'), st = wrap.querySelector('.cell-status');
    const bRun = wrap.querySelector('.run'), bStop = wrap.querySelector('.stop');
    ta.value = opts.code;
    const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
    ta.addEventListener('input', fit); requestAnimationFrame(fit);
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); fit(); }
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); }
      e.stopPropagation();
    });
    wrap.querySelector('.undo').onclick = () => { ta.value = opts.code; fit(); };
    const onStatus = s => { if (s === 'loading' && bRun.disabled) st.textContent = 'Starting Python (about 10 seconds the first time)'; };
    listeners.add(onStatus);

    async function go() {
      bRun.disabled = true; bStop.hidden = false; out.hidden = false; out.innerHTML = '';
      st.textContent = status === 'ready' ? 'Running' : 'Starting Python (about 10 seconds the first time)';
      const pre = document.createElement('pre'); pre.className = 'stdout'; out.appendChild(pre);
      const res = await run(ta.value, opts.ns, opts.check, (t, s) => {
        if (t === 'status') { st.textContent = s.replace(/\.\.\.$/, ''); return; }
        if (/building the font cache/.test(s)) return;
        st.textContent = 'Running';
        const span = document.createElement('span'); if (t === 'err') span.className = 'e'; span.textContent = s + '\n'; pre.appendChild(span);
      });
      bRun.disabled = false; bStop.hidden = true; st.textContent = '';
      if (!pre.textContent) pre.remove();
      (res.figs || []).forEach(b => { const img = new Image(); img.src = 'data:image/png;base64,' + b; img.alt = 'Plot made by your code'; out.appendChild(img); });
      if (res.stopped) { out.insertAdjacentHTML('beforeend', '<div class="note">Stopped. Python restarted, so variables from earlier cells were cleared.</div>'); return; }
      if (!res.ok) {
        const assertMsg = (res.error || '').match(/AssertionError:?\s*(.*)$/s);
        if (opts.check && assertMsg) {
          out.insertAdjacentHTML('beforeend', `<div class="verdict no"><b>Not yet.</b> ${esc(assertMsg[1] || 'One of the checks failed. Compare your result with the task.')}</div>`);
        } else {
          const h = hintFor(res.error || '');
          out.insertAdjacentHTML('beforeend', `<pre class="err">${esc(res.error)}</pre>${h ? `<div class="note">${h}</div>` : ''}`);
        }
        return;
      }
      if (res.passed) { out.insertAdjacentHTML('beforeend', '<div class="verdict yes"><b>Correct.</b> Every check passed.</div>'); opts.onPass && opts.onPass(); }
      if (!out.children.length) out.innerHTML = '<div class="note">Ran without output. Add <code>print(...)</code> to see values.</div>';
    }
    bRun.onclick = go;
    bStop.onclick = stop;
    return () => listeners.delete(onStatus);
  }

  window.PyRunner = { mount, runnable, reset };
})();
