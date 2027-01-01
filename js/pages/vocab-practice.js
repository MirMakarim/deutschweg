/* ============================================================
   VOCABULARY PRACTICE — games for words you have learned
   • Sort: drag words into boxes (der / die / das, word types, preposition cases)
   • Match: connect German and English
   • Build: put a sentence back in order
   • Verb forms: pick the right form
   • Speed round: 60 seconds, as many meanings as you can
   Drag and drop works with a mouse; on a phone tap a word, then tap a box.
   Used by js/pages/vocab.js (tab "Practice").
   ============================================================ */
DW.vpractice = (() => {
  const clean = w => w.w.replace(/\|/g, '');
  const full = w => (w.a ? w.a + ' ' : '') + clean(w);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const MODES = [['sort', '⇄ Sort into boxes', 'drag each word into the right box'], ['match', '⟷ Match pairs', 'connect German and English'],
    ['build', '▦ Build the sentence', 'put the words in order'], ['verb', '✎ Verb forms', 'pick the right form'], ['speed', '⏱ Speed round', '60 seconds']];
  const SCOPES = [['chapter', 'This chapter'], ['level', 'Whole level'], ['known', 'My known words'], ['still', 'Still learning']];
  const SORTS = [['art', 'der · die · das'], ['type', 'Word types'], ['case', 'Preposition cases']];
  const PREP = {}; (DW.data.lists.Prepositions.items || []).forEach(x => { PREP[x[0]] = /wo\?/.test(x[2]) ? 'Two-way' : x[2].replace(' (B1)', ''); });
  let ctx = null;   // the open practice page: { st, draw }

  /* ---------- word pool ---------- */
  function pool(st, get) {
    const sc = st.pscope || 'chapter', learned = DW.store.get('learned', {}), still = DW.store.get('still', {});
    let ws = sc === 'chapter' ? get('all') : get('lvl');
    if (sc === 'known') ws = ws.filter(w => learned[w.id]);
    if (sc === 'still') ws = ws.filter(w => still[w.id]);
    return ws;
  }

  /* ---------- make a new round ---------- */
  function newRound(st, ws) {
    const m = st.pmode || 'sort', r = { mode: m, done: false, sel: null };
    if (m === 'sort') {
      const k = st.psort || 'art'; r.kind = k;
      let cand, key;
      if (k === 'art') { cand = ws.filter(w => w.t === 'Noun' && /^(der|die|das)$/.test(w.a)); key = w => w.a; r.boxes = ['der', 'die', 'das']; }
      else if (k === 'type') { cand = ws.filter(w => ['Noun', 'Verb', 'Adjective', 'Adverb', 'Preposition'].includes(w.t)); key = w => w.t; r.boxes = ['Noun', 'Verb', 'Adjective', 'Adverb', 'Preposition']; }
      else {
        const inPool = ws.filter(w => w.t === 'Preposition' && PREP[clean(w)]).map(w => ({ id: w.id, w: clean(w), en: w.en, box: PREP[clean(w)] }));
        const extra = DW.data.lists.Prepositions.items.map((x, i) => ({ id: 'p' + i, w: x[0], en: x[1], box: PREP[x[0]] }));
        const seen = new Set(); r.items = pick(inPool.concat(extra).filter(x => !seen.has(x.w) && seen.add(x.w)), 10);
        r.boxes = ['Akkusativ', 'Dativ', 'Two-way', 'Genitiv'];
      }
      if (k !== 'case') {
        r.items = pick(cand, 10).map(w => ({ id: w.id, w: k === 'art' ? clean(w) : full(w), en: w.en, box: key(w) }));
        r.boxes = r.boxes.filter(b => r.items.some(x => x.box === b) || k === 'art');
      }
      r.placed = {};
    }
    if (m === 'match') {
      const items = pick(ws.filter(w => w.en && w.en.split(/[,;]/)[0].length < 40), 6);
      r.items = items.map(w => ({ id: w.id, de: full(w), en: w.en.split(/[,;]/)[0].replace(/^(hier|here):\s*/, '') }));
      r.right = shuffle(r.items.map(x => x.id)); r.ok = {}; r.bad = null; r.tries = 0;
    }
    if (m === 'build') {
      const exs = []; ws.forEach(w => (w.ex || []).forEach(e => { if (!e[2] && e[1]) { const n = e[0].split(/\s+/).length; if (n >= 3 && n <= 10) exs.push({ id: w.id, de: e[0], en: e[1] }); } }));
      r.list = pick(exs, 8); r.i = 0; r.score = 0; setBuild(r);
    }
    if (m === 'verb') {
      r.qs = pick(ws.filter(w => w.v && w.v[3] && w.v[4]), 10).map(w => {
        const rows = DW.conj.table(w.v), pi = Math.floor(Math.random() * rows.length), tense = ['pres', 'past', 'perf'][Math.floor(Math.random() * 3)];
        const right = rows[pi][tense], pers = /^sie/.test(rows[pi].p) ? 'sie (they)' : rows[pi].p.split(/[ /]/)[0];
        const wrong = new Set(); rows.forEach((x, i) => ['pres', 'past', 'perf'].forEach(t => { if (x[t] !== right && x[t] !== '–') wrong.add(x[t]); }));
        return { id: w.id, inf: clean(w), en: w.en, pers, tense, right, opts: shuffle([right].concat(pick([...wrong], 3))) };
      });
      r.i = 0; r.score = 0; r.ans = null;
    }
    if (m === 'speed') { r.started = false; r.score = 0; r.miss = 0; r.q = null; r.pool = ws.filter(w => w.en).map(w => w.id); }
    return r;
  }
  function setBuild(r) {
    const s = r.list[r.i]; if (!s) return;
    r.tokens = shuffle(s.de.split(/\s+/).map((t, i) => ({ k: i, t }))); r.line = []; r.checked = false;
  }
  function speedQ(r) {
    const all = r.pool.map(DW.wordById).filter(Boolean); if (all.length < 4) return null;
    const w = all[Math.floor(Math.random() * all.length)];
    const en = x => x.en.split(/[,;]/)[0].replace(/^(hier|here):\s*/, '');
    const others = new Set(); while (others.size < 3 && others.size < all.length - 1) { const o = all[Math.floor(Math.random() * all.length)]; if (o.id !== w.id && en(o) !== en(w)) others.add(en(o)); }
    return { id: w.id, de: full(w), right: en(w), opts: shuffle([en(w)].concat([...others])) };
  }

  /* ---------- views ---------- */
  const chip = (x, sel, extra = '') => `<button class="pchip${sel ? ' sel' : ''}" draggable="true" data-drag="${x.id}" data-act="psel" data-v="${x.id}" ${extra}>${DW.esc(x.w)}</button>`;
  function sortView(r) {
    const left = r.items.filter(x => !r.placed[x.id]);
    const right = r.items.filter(x => r.placed[x.id] === x.box).length;
    const BC = { der: 'var(--der)', die: 'var(--die)', das: 'var(--das)' };
    return `<div class="card"><div class="small muted" style="margin-bottom:8px">Drag each word into its box — or tap a word, then tap a box.</div>
      <div class="ppool" data-drop="pool">${left.length ? left.map(x => chip(x, r.sel === x.id)).join('') : '<span class="small muted">All words placed.</span>'}</div></div>
      <div class="pboxes" style="grid-template-columns:repeat(${r.boxes.length},minmax(0,1fr))">${r.boxes.map(b => `<div class="pbox" data-drop="${b}" data-act="pbox" data-v="${b}" style="--bc:${BC[b] || 'var(--violet)'}"><div class="pbox-h">${DW.esc(b)}</div>
        ${r.items.filter(x => r.placed[x.id] === b).map(x => `<button class="pchip${r.done ? (x.box === b ? ' ok' : ' bad') : ''}" draggable="${!r.done}" data-drag="${x.id}" data-act="punplace" data-v="${x.id}" title="${DW.esc(x.en)}">${DW.esc(x.w)}${r.done && x.box !== b ? ` <small>→ ${DW.esc(x.box)}</small>` : ''}</button>`).join('')}</div>`).join('')}</div>
      <div class="row">${r.done ? `<b style="color:${right === r.items.length ? 'var(--ok)' : 'var(--ink)'}">✓ ${right} of ${r.items.length} right</b><button class="btn primary" data-act="pnew">New round →</button>`
        : `<button class="btn primary" data-act="pcheck" ${left.length ? 'disabled' : ''}>Check</button><span class="small muted">${left.length} left to place</span>`}</div>`;
  }
  function matchView(r) {
    const done = Object.keys(r.ok).length === r.items.length;
    const byId = {}; r.items.forEach(x => byId[x.id] = x);
    return `<div class="card"><div class="small muted" style="margin-bottom:8px">Tap a German word, then its English meaning — or drag it onto the meaning.</div>
      <div class="pmatch"><div class="pcol">${r.items.map(x => `<button class="pchip big${r.ok[x.id] ? ' ok' : r.sel === x.id ? ' sel' : ''}${r.bad && r.bad[0] === x.id ? ' bad' : ''}" ${r.ok[x.id] ? 'disabled' : `draggable="true" data-drag="${x.id}" data-act="psel" data-v="${x.id}"`}>${DW.esc(x.de)}</button>`).join('')}</div>
      <div class="pcol">${r.right.map(id => `<button class="pchip big en${r.ok[id] ? ' ok' : ''}${r.bad && r.bad[1] === id ? ' bad' : ''}" ${r.ok[id] ? 'disabled' : `data-drop="${id}" data-act="pmatch" data-v="${id}"`}>${DW.esc(byId[id].en)}</button>`).join('')}</div></div></div>
      <div class="row">${done ? `<b style="color:var(--ok)">✓ All matched · ${r.tries} tries</b><button class="btn primary" data-act="pnew">New round →</button>` : `<span class="small muted">${Object.keys(r.ok).length} of ${r.items.length} matched</span><button class="btn ghost sm" data-act="pnew">New words</button>`}</div>`;
  }
  function buildView(r) {
    const s = r.list[r.i];
    if (!s) return `<div class="card empty">${r.list.length ? `Done! ✓ ${r.score} of ${r.list.length} sentences right.` : 'No example sentences in this selection.'} <button class="btn primary" data-act="pnew">New round →</button></div>`;
    const ans = r.line.map(k => r.tokens.find(t => t.k === k).t).join(' '), ok = ans === s.de;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="row between"><span class="kicker" style="color:var(--wine)">Sentence ${r.i + 1} of ${r.list.length}</span><span class="small muted">score ${r.score}</span></div>
      <div style="font-size:18px">${DW.esc(s.en)}</div>
      <div class="pline" data-drop="line">${r.line.length ? r.line.map(k => `<button class="pchip big${r.checked ? (ok ? ' ok' : ' bad') : ''}" data-act="pbunput" data-v="${k}">${DW.esc(r.tokens.find(t => t.k === k).t)}</button>`).join('') : '<span class="small muted">Tap or drag the words here in the right order</span>'}</div>
      <div class="ppool">${r.tokens.filter(t => !r.line.includes(t.k)).map(t => `<button class="pchip big" draggable="true" data-drag="b${t.k}" data-act="pbput" data-v="${t.k}">${DW.esc(t.t)}</button>`).join('')}</div>
      <div class="row">${r.checked ? `<b style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? '✓ Richtig!' : '✗ ' + DW.esc(s.de)}</b><button class="btn icon ghost" data-say="${DW.esc(s.de)}" aria-label="Listen">🔊</button><button class="btn primary" data-act="pbnext" style="margin-left:auto">Next →</button>`
        : `<button class="btn primary" data-act="pbcheck" ${r.line.length === r.tokens.length ? '' : 'disabled'}>Check</button><button class="btn ghost" data-act="pbclear">Clear</button>`}</div></div>`;
  }
  function verbView(r) {
    const q = r.qs[r.i];
    if (!q) return `<div class="card empty">${r.qs.length ? `Done! ✓ ${r.score} of ${r.qs.length} right.` : 'No verbs in this selection — choose “Whole level”.'} <button class="btn primary" data-act="pnew">New round →</button></div>`;
    const TN = { pres: 'Präsens (now)', past: 'Präteritum (was)', perf: 'Perfekt (spoken past)' };
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="row between"><span class="kicker" style="color:var(--wine)">Verb ${r.i + 1} of ${r.qs.length}</span><span class="small muted">score ${r.score}</span></div>
      <div style="font-size:24px"><b>${DW.esc(q.inf)}</b> <span class="small muted">${DW.esc(q.en)}</span></div>
      <div class="row" style="gap:8px"><span class="tag" style="background:var(--lilac);color:var(--ink);font-size:15px">${DW.esc(q.pers)}</span><span class="tag" style="background:var(--t-verb-bg);color:var(--t-verb);font-size:15px">${TN[q.tense]}</span></div>
      <div class="popts">${q.opts.map(o => `<button class="pchip big${r.ans ? (o === q.right ? ' ok' : o === r.ans ? ' bad' : '') : ''}" data-act="pvans" data-v="${DW.esc(o)}" ${r.ans ? 'disabled' : ''}>${DW.esc(q.pers.split(' ')[0])} ${DW.esc(o)}</button>`).join('')}</div>
      ${r.ans ? `<div class="row"><button class="btn icon ghost" data-say="${DW.esc(q.pers.split(' ')[0] + ' ' + q.right)}" aria-label="Listen">🔊</button><button class="btn primary" data-act="pvnext" style="margin-left:auto">Next →</button></div>` : ''}</div>`;
  }
  function speedView(r) {
    const best = DW.store.get('speedBest', 0);
    if (!r.started) return `<div class="card" style="display:flex;flex-direction:column;gap:12px;align-items:flex-start"><div style="font-size:18px">60 seconds. Pick the English meaning as fast as you can.</div><div class="small muted">Best score: ${best}</div>
      <button class="btn primary" data-act="pspeedgo" ${r.pool.length < 4 ? 'disabled' : ''}>Start ▶</button>${r.pool.length < 4 ? '<span class="small muted">Not enough words in this selection.</span>' : ''}</div>`;
    if (r.done) return `<div class="card empty">⏱ Time! ✓ ${r.score} right · ✗ ${r.miss} wrong${r.score >= best && r.score ? ' · new best!' : ''} <button class="btn primary" data-act="pnew">Again →</button></div>`;
    const q = r.q;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row between"><b id="ptime" style="font-size:22px">${Math.max(0, Math.ceil((r.end - Date.now()) / 1000))}s</b><span>✓ ${r.score} · ✗ ${r.miss}</span></div>
      <div style="font-size:28px;font-weight:600">${DW.esc(q.de)}</div>
      <div class="popts">${q.opts.map(o => `<button class="pchip big" data-act="pspeedans" data-v="${DW.esc(o)}">${DW.esc(o)}</button>`).join('')}</div></div>`;
  }

  function view(st, get) {
    const ws = pool(st, get);
    const key = [st.pmode || 'sort', st.pscope || 'chapter', st.psort || 'art', st.lv, st.ch].join('|');
    if (!st.pr || st.pr.key !== key) { st.pr = newRound(st, ws); st.pr.key = key; }
    const r = st.pr, m = st.pmode || 'sort';
    const head = `<div class="card" style="padding:12px 16px;display:flex;flex-direction:column;gap:10px">
      <div class="pmodes">${MODES.map(x => `<button class="${m === x[0] ? 'on' : ''}" data-act="pmode" data-v="${x[0]}"><b>${x[1]}</b><span class="small">${x[2]}</span></button>`).join('')}</div>
      <div class="row" style="gap:10px"><span class="small muted">Words from</span><div class="seg">${SCOPES.map(x => `<button class="${(st.pscope || 'chapter') === x[0] ? 'on' : ''}" data-act="pscope" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
        ${m === 'sort' ? `<span class="small muted" style="margin-left:8px">Sort by</span><div class="seg">${SORTS.map(x => `<button class="${(st.psort || 'art') === x[0] ? 'on' : ''}" data-act="psort" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>` : ''}
        <span class="small muted" style="margin-left:auto">${ws.length} words</span></div></div>`;
    let body;
    if (m === 'sort') body = r.items.length ? sortView(r) : '<div class="card empty">No words of this kind here — try “Whole level” or another sort.</div>';
    else if (m === 'match') body = r.items.length >= 2 ? matchView(r) : '<div class="card empty">Not enough words here — try “Whole level”.</div>';
    else if (m === 'build') body = buildView(r);
    else if (m === 'verb') body = verbView(r);
    else body = speedView(r);
    return head + body;
  }

  /* ---------- actions ---------- */
  function place(id, zone) {
    const r = ctx && ctx.st.pr; if (!r) return;
    if (r.mode === 'sort' && !r.done) { if (zone === 'pool') delete r.placed[id]; else if (r.boxes.includes(zone)) r.placed[id] = zone; r.sel = null; ctx.draw(); }
    if (r.mode === 'match') matchTry(r, id, zone);
    if (r.mode === 'build' && !r.checked && zone === 'line') { const k = +String(id).slice(1); if (!r.line.includes(k)) { r.line.push(k); ctx.draw(); } }
  }
  function matchTry(r, id, target) {
    if (!id || r.ok[id] || r.ok[target]) return;
    r.tries++;
    if (id === target) { r.ok[id] = 1; r.bad = null; r.sel = null; DW.markStudy(); }
    else { r.bad = [id, target]; r.sel = null; setTimeout(() => { if (ctx && ctx.st.pr === r) { r.bad = null; ctx.draw(); } }, 700); }
    ctx.draw();
  }
  let timer = null;
  function handlers(st, draw, set) {
    ctx = { st, draw };
    const R = () => st.pr;
    return {
      pmode: b => { clearInterval(timer); set({ pmode: b.dataset.v }); },
      pscope: b => { clearInterval(timer); set({ pscope: b.dataset.v }); },
      psort: b => set({ psort: b.dataset.v }),
      pnew: () => { clearInterval(timer); st.pr = null; draw(); },
      psel: b => { const r = R(); if (!r) return; r.sel = r.sel === b.dataset.v ? null : b.dataset.v; draw(); },
      pbox: b => { const r = R(); if (r && r.sel) place(r.sel, b.dataset.v); },
      punplace: b => { const r = R(); if (!r || r.done) return; if (r.sel) { place(r.sel, b.closest('[data-drop]').dataset.drop); return; } delete r.placed[b.dataset.v]; draw(); },
      pcheck: () => { const r = R(); r.done = true; DW.markStudy(); draw(); },
      pmatch: b => { const r = R(); if (r.sel) matchTry(r, r.sel, b.dataset.v); },
      pbput: b => { const r = R(); if (!r.checked) { r.line.push(+b.dataset.v); draw(); } },
      pbunput: b => { const r = R(); if (!r.checked) { r.line = r.line.filter(k => k !== +b.dataset.v); draw(); } },
      pbclear: () => { R().line = []; draw(); },
      pbcheck: () => { const r = R(), s = r.list[r.i]; r.checked = true; if (r.line.map(k => r.tokens.find(t => t.k === k).t).join(' ') === s.de) r.score++; DW.markStudy(); draw(); },
      pbnext: () => { const r = R(); r.i++; setBuild(r); draw(); },
      pvans: b => { const r = R(), q = r.qs[r.i]; r.ans = b.dataset.v; if (r.ans === q.right) r.score++; DW.markStudy(); draw(); },
      pvnext: () => { const r = R(); r.i++; r.ans = null; draw(); },
      pspeedgo: () => {
        const r = R(); r.started = true; r.end = Date.now() + 60000; r.q = speedQ(r); draw();
        clearInterval(timer); timer = setInterval(() => {
          const t = document.getElementById('ptime');
          if (!document.body.contains(t) && st.pr !== r) { clearInterval(timer); return; }
          if (Date.now() >= r.end) { clearInterval(timer); r.done = true; if (r.score > DW.store.get('speedBest', 0)) DW.store.set('speedBest', r.score); DW.markStudy(); if (st.pr === r) draw(); }
          else if (t) t.textContent = Math.ceil((r.end - Date.now()) / 1000) + 's';
        }, 250);
      },
      pspeedans: b => { const r = R(); if (r.done) return; if (b.dataset.v === r.q.right) r.score++; else { r.miss++; DW.toast(r.q.de + ' = ' + r.q.right); } r.q = speedQ(r); draw(); }
    };
  }

  /* mouse drag and drop (phones use tap → tap) */
  document.addEventListener('dragstart', e => { const d = e.target.closest && e.target.closest('[data-drag]'); if (!d) return; e.dataTransfer.setData('text/plain', d.dataset.drag); e.dataTransfer.effectAllowed = 'move'; d.classList.add('dragging'); });
  document.addEventListener('dragend', e => { const d = e.target.closest && e.target.closest('[data-drag]'); if (d) d.classList.remove('dragging'); document.querySelectorAll('.over').forEach(x => x.classList.remove('over')); });
  document.addEventListener('dragover', e => { const z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; document.querySelectorAll('.over').forEach(x => x !== z && x.classList.remove('over')); z.classList.add('over'); });
  document.addEventListener('drop', e => { const z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); z.classList.remove('over'); place(e.dataTransfer.getData('text/plain'), z.dataset.drop); });

  return { view, handlers };
})();
