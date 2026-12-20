/* ============================================================
   VOCABULARY — Memorize / Review (list + map) / Word lists / Write
   Data: data/vocab-*.js · Progress: store 'learned' {id: date}, 'still' {id: 1}
   ============================================================ */
(() => {
  const TYPES = ['Noun', 'Verb', 'Adjective', 'Adverb', 'Preposition', 'Pronoun', 'Conjunction', 'Question word', 'Number', 'Phrase'];
  const TC = { Noun: 'noun', Verb: 'verb', Adjective: 'adj', Adverb: 'adv', Preposition: 'prep' };
  const tcol = t => `var(--t-${TC[t] || 'other'})`, tbg = t => `var(--t-${TC[t] || 'other'}-bg)`;
  const artClass = a => a === 'der' ? 'der' : a === 'die' ? 'die' : a === 'das' ? 'das' : '';
  const clean = w => w.replace(/\|/g, '');
  const full = w => (w.a ? w.a + ' ' : '') + clean(w.w);
  const PAGE = 40;

  function formsLine(w) {
    if (w.t === 'Noun') return `<b>Plural:</b> ${DW.esc(w.pl || '–')}`;
    if (w.v) return `<b>er-form:</b> ${DW.esc(w.v[2])} · <b>Past:</b> ${DW.esc(w.v[3])} · <b>Perfekt:</b> ${w.v[5] === 'sein' ? 'ist' : 'hat'} ${DW.esc(w.v[4])}`;
    if (w.cmp) return `<b>Comparison:</b> ${DW.esc(w.cmp)}`;
    if (w.t === 'Adjective') return `<b>Comparison:</b> ${DW.esc(clean(w.w))}er · am ${DW.esc(clean(w.w))}${/[dtszß]$/.test(w.w) ? 'esten' : 'sten'}`;
    return '';
  }
  function tip(w) {
    if (w.t === 'Noun') return DW.rules.gender(w).text;
    if (w.v) {
      const t = [];
      if (w.v[1] && !w.v[1].includes(' ')) t.push(`Separable: “${w.v[1]}” goes to the end — er ${w.v[2]}.`);
      if (w.v[5] === 'sein') t.push('Perfekt with sein (movement / change).');
      if (w.v[6]) t.push('Reflexive: sich + verb (ich … mich).');
      if (/ieren$/.test(w.v[0])) t.push('-ieren verb: Partizip without ge-.');
      if (!t.length) t.push(/te( |$)/.test(w.v[3]) ? 'Regular verb.' : 'Irregular verb — learn its past forms.');
      return t.join(' ');
    }
    if (w.t === 'Preposition') { const L = DW.data.lists.Prepositions.items.find(x => x[0] === clean(w.w)); return L ? 'Takes ' + L[2] + '.' : ''; }
    if (w.t === 'Conjunction') { const L = DW.data.lists.Conjunctions.items.find(x => x[0] === clean(w.w)); return L ? L[2] + '.' : ''; }
    return w.nt ? 'Note: ' + w.nt : '';
  }
  function readAll(w) {
    const parts = [full(w)];
    if (w.t === 'Noun' && w.pl && w.pl.startsWith('die ')) parts.push(w.pl);
    if (w.v) parts.push('er ' + w.v[2], w.v[3], (w.v[5] === 'sein' ? 'ist ' : 'hat ') + w.v[4]);
    (w.ex || []).forEach(e => parts.push(e[0]));
    return parts.join('. ');
  }

  function speakerBar(sp) {
    const vs = DW.speech.voices();
    return DW.html`<section class="card row" aria-label="Speaker settings" style="padding:10px 16px">
      <span aria-hidden="true">🔊</span>
      <label class="row small" style="gap:8px;font-weight:600">Voice <select class="in" data-onchange="voice" style="max-width:280px"><option value="">Default German voice</option>${vs.map(v => `<option value="${DW.esc(v.name)}" ${v.name === sp.voice ? 'selected' : ''}>${DW.esc(v.name.replace(/Microsoft |Google /, ''))} (${v.lang})</option>`)}</select></label>
      <span class="row small" style="gap:6px;font-weight:600">Speed ${[['Slow', .6], ['Learner', .85], ['Normal', 1], ['Fast', 1.2]].map(r => `<button class="chip ${sp.rate === r[1] ? 'on' : ''}" data-act="rate" data-v="${r[1]}">${r[0]}</button>`)}</span>
      <span class="row small" style="gap:6px;font-weight:600">Pitch ${[['Low', .7], ['Normal', 1], ['High', 1.3]].map(r => `<button class="chip ${sp.pitch === r[1] ? 'on' : ''}" data-act="pitch" data-v="${r[1]}">${r[0]}</button>`)}</span>
      <button class="btn primary sm" data-say="Guten Appetit! Ich esse einen Apfel." style="margin-left:auto">Test voice</button>
      ${vs.length ? '' : '<div class="small muted" style="flex-basis:100%">No German voice found. Open the app in Microsoft Edge, or add German in Windows Settings → Time &amp; language → Speech.</div>'}
    </section>`;
  }

  function wordCard(w, n, showDetails, st) {
    const learned = !!st.learned[w.id], still = !!st.still[w.id];
    const fl = formsLine(w), tp = tip(w);
    return DW.html`<article class="wcard" style="border-left:8px solid ${tcol(w.t)}">
      <div class="whead" style="background:linear-gradient(90deg, ${tbg(w.t)}, #fff 70%)">
        <span class="num" style="background:${tcol(w.t)}">${n}</span>
        ${w.img ? `<span class="wpic" aria-hidden="true">${w.img}</span>` : ''}
        <button class="wmain" data-act="open" data-id="${w.id}" aria-expanded="${showDetails}">
          <span class="wtitle"><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))}</span>
          <span class="tag" style="background:${tcol(w.t)};color:#fff">${w.t}</span>
          <span class="mean">${DW.esc(w.en)}</span>
          <span class="small muted" style="margin-left:auto">${w.id.split('-')[0]} · ${w.ch ? 'K' + w.ch : 'Goethe'}${w.sec ? ' · ' + w.sec : ''}</span>
          ${fl ? `<span class="formline">${fl} &nbsp;·&nbsp; <b>Source:</b> ${DW.esc(w.src)}</span>` : `<span class="formline"><b>Source:</b> ${DW.esc(w.src)}</span>`}
          ${tp ? `<span class="why" style="flex-basis:100%">💡 ${DW.esc(tp)}</span>` : ''}
        </button>
        <div style="display:flex;flex-direction:column;gap:6px">
          <div class="row" style="gap:6px;flex-wrap:nowrap">
            <button class="btn sm ghost" data-say="${DW.esc(full(w))}" title="Say the word">🔊 Word</button>
            <button class="btn sm ghost" data-say="${DW.esc(readAll(w))}" title="Word, forms and examples">▶ Read all</button>
            <button class="btn sm icon ghost" data-act="copy" data-v="${DW.esc(full(w))}" title="Copy German word" aria-label="Copy">⧉</button>
            <button class="btn sm ghost" data-act="rules" data-id="${w.id}" title="Which rules does this word follow?">▦ Rules</button>
          </div>
          <div class="row" style="gap:6px;flex-wrap:nowrap">
            <button class="btn sm ${still ? 'soft' : 'ghost'}" data-act="still" data-id="${w.id}" style="flex:1">${still ? '⚑ Still learning' : '⚑ Still learning?'}</button>
            <button class="btn sm ${learned ? 'primary' : 'ghost'}" data-act="learn" data-id="${w.id}" style="flex:1">${learned ? '✓ Know it' : 'Know it'}</button>
          </div>
        </div>
      </div>
      ${showDetails ? DW.html`<div class="wbody">
        <div class="exbox"><div class="kicker" style="color:var(--violet)">Examples</div>
          ${(w.ex || []).length ? w.ex.map((e, i) => `<div class="exrow"><span class="exn">${i + 1}</span><span style="flex:1"><b style="font-weight:600">${DW.esc(e[0])}</b>${e[2] ? ' <span class="tag" style="background:#F2F0EB;color:#666">pattern</span>' : ''}<br><span class="small" style="color:var(--muted)">${e[1] ? DW.esc(e[1]) : '<i class="muted">English coming</i>'}</span> <a class="small" href="https://translate.google.com/?sl=de&tl=en&text=${encodeURIComponent(e[0])}" target="_blank" rel="noopener">Translate ↗</a></span><button class="btn icon ghost" data-say="${DW.esc(e[0])}" aria-label="Listen to example ${i + 1}">🔊</button></div>`) : '<div class="muted small">No example yet.</div>'}
          ${w.also ? `<div class="small muted" style="margin-top:6px">Also: ${w.also.map(DW.esc).join(' · ')}</div>` : ''}
        </div>
        ${w.v ? conjTable(w) : ''}
      </div>` : ''}
    </article>`;
  }
  function conjTable(w) {
    const rows = DW.conj.table(w.v);
    return DW.html`<div class="conj"><table class="t"><thead><tr style="background:var(--t-verb);"><th style="color:#fff">Person</th><th style="color:#fff">Präsens (now)</th><th style="color:#fff">Präteritum (was)</th><th style="color:#fff">Perfekt (spoken past)</th><th style="color:#fff">Futur I (will)</th><th><button class="btn sm" style="background:var(--card);color:var(--ink)" data-act="rules" data-id="${w.id}">▦ Which rules?</button></th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr style="background:${i % 2 ? 'var(--soft)' : 'var(--card)'}"><td style="font-weight:700;color:var(--t-verb)">${r.p}</td><td><b>${r.pres}</b></td><td>${r.past}</td><td>${r.perf}</td><td>${r.fut}</td><td><button class="btn icon ghost sm" data-say="${DW.esc([r.pres, r.past, r.perf, r.fut].map(x => r.p.split('/')[0] + ' ' + x).join('. '))}" aria-label="Listen to ${r.p}">🔊</button></td></tr>`)}</tbody></table></div>`;
  }

  /* ---------- Review: map + list ---------- */
  function reviewMap(ws, lv) {
    const byCh = {}; ws.forEach(w => (byCh[w.ch] = byCh[w.ch] || []).push(w));
    return `<div class="bubble-map">${Object.keys(byCh).sort((a, b) => a - b).map(ch => {
      const g = {}; byCh[ch].forEach(w => (g[w.t] = g[w.t] || []).push(w));
      return `<div class="bubble"><div class="center">${lv} · K${ch} · ${DW.esc(DW.chapterTitle(lv, +ch))} <span style="opacity:.75">(${byCh[ch].length})</span></div>
        ${Object.keys(g).map(t => `<div class="branch"><div class="bl" style="color:${tcol(t)}">● ${t} (${g[t].length})</div>${g[t].map(w => `<span class="leaf" style="background:${tbg(t)}" data-say="${DW.esc(full(w))}" title="${DW.esc(w.en)}"><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))} <span class="muted small">· ${DW.esc(w.en.split(',')[0])}</span></span>`).join('')}</div>`).join('')}</div>`; }).join('')}</div>`;
  }
  function reviewList(ws, lv) {
    let last = null;
    return `<div class="card" style="padding:8px 16px">${ws.map(w => { let h = ''; if (w.ch !== last) { last = w.ch; h = `<div class="kicker" style="margin:12px 0 4px;color:var(--wine)">${lv} · K${w.ch} · ${DW.esc(DW.chapterTitle(lv, w.ch))}</div>`; }
      return h + `<div class="row" style="padding:5px 0;border-top:1px solid var(--line);gap:10px"><span style="width:6px;height:22px;border-radius:3px;background:${tcol(w.t)}"></span><span class="small muted" style="width:42px">${DW.esc(w.sec || '')}</span><b style="min-width:220px"><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))}</b><span style="flex:1">${DW.esc(w.en)}</span><button class="btn icon ghost sm" data-say="${DW.esc(full(w))}">🔊</button></div>`; }).join('')}</div>`;
  }

  /* ---------- Word lists ---------- */
  function wordLists(st) {
    const L = DW.data.lists[st.list];
    const tabs = `<div class="row" style="gap:8px">${Object.keys(DW.data.lists).map(k => `<button class="chip ${k === st.list ? 'on' : ''}" data-act="list" data-v="${k}">${k}</button>`).join('')}</div>`;
    const lk = DW.store.get('listLearned', {});
    if (st.list === 'Adjectives') {
      const mode = st.adjMode || 'cards';
      const head = `<div class="row"><div class="seg">${[['cards', 'Opposite pairs'], ['flip', 'Flip cards'], ['match', 'Match opposites'], ['fill', 'Fill the form']].map(m => `<button class="${mode === m[0] ? 'on' : ''}" data-act="adjmode" data-v="${m[0]}">${m[1]}</button>`).join('')}</div><span class="small muted">${L.items.filter(x => lk['adj-' + x[0]]).length} of ${L.items.length} learned</span></div>`;
      if (mode === 'cards' || mode === 'flip') return tabs + head + `<div class="grid g4">${L.items.map(x => { const id = 'adj-' + x[0], fl = st.flipped && st.flipped[id];
        return `<div class="card" style="border-top:4px solid ${L.c};padding:14px 16px;cursor:pointer" ${mode === 'flip' ? `data-act="flip" data-id="${id}"` : ''}>
          <div class="row between"><b style="font-size:20px">${DW.esc(x[0])}</b><span class="small muted">↔ ${DW.esc(x[3] || '')}</span></div>
          ${mode === 'cards' || fl ? `<div>${DW.esc(x[1])}</div><div style="font-weight:600;color:${L.c}">${DW.esc(x[2] || '')}</div><div class="small muted">${DW.esc(x[4] || '')}</div>` : '<div class="small muted">tap to flip</div>'}
          <div class="row" style="gap:6px;margin-top:8px"><button class="btn icon ghost sm" data-say="${DW.esc([x[0]].concat((x[2] || '').split('·').map(s => s.trim()).filter(Boolean)).join(', '))}">🔊</button><button class="btn sm ${lk[id] ? 'primary' : 'ghost'}" data-act="listlearn" data-id="${id}">${lk[id] ? '✓ Learned' : 'Learned?'}</button></div></div>`; }).join('')}</div>`;
      if (mode === 'match') {
        const pairs = L.items.filter(x => x[3]).slice((st.mpage || 0) * 6, (st.mpage || 0) * 6 + 6);
        const right = pairs.map(x => x[3]).sort();
        return tabs + head + `<div class="card"><div class="small muted" style="margin-bottom:8px">Pick the opposite for each adjective.</div>${pairs.map((x, i) => `<div class="q"><b style="width:140px">${DW.esc(x[0])}</b>${right.map(r => `<button class="chip ${st.match && st.match[x[0]] === r ? 'on' : ''}" data-act="match" data-k="${DW.esc(x[0])}" data-v="${DW.esc(r)}">${DW.esc(r)}</button>`).join('')} ${st.match && st.match[x[0]] ? (st.match[x[0]] === x[3] ? '<b style="color:var(--ok)">✓</b>' : '<b style="color:var(--bad)">✗</b>') : ''}</div>`).join('')}<button class="btn ghost" data-act="mnext">Next set →</button></div>`;
      }
      const items = L.items.filter(x => x[2]).slice(0, 12);
      return tabs + head + `<div class="card">${items.map((x, i) => { const a = (st.fill || {})[i] || '', want = x[2].split('·')[0].trim(); return `<div class="q"><b style="width:140px">${DW.esc(x[0])}</b> → comparative: <input data-oninput="fillans" data-i="${i}" value="${DW.esc(a)}" style="min-width:160px"> ${st.fillChecked ? (a.trim().toLowerCase() === want.toLowerCase() ? '<b style="color:var(--ok)">✓</b>' : `<b style="color:var(--bad)">✗ ${DW.esc(want)}</b>`) : ''}</div>`; }).join('')}<button class="btn primary" data-act="fillcheck">Check</button></div>`;
    }
    if (st.list === 'Prepositions') {
      const groups = {}; L.items.forEach(x => (groups[x[2].replace(/wo\? Dativ · wohin\? Akkusativ/, 'Two-way (Wechselpräpositionen)')] = groups[x[2].replace(/wo\? Dativ · wohin\? Akkusativ/, 'Two-way (Wechselpräpositionen)')] || []).push(x));
      const GC = ['#2563EB', '#0E7490', '#7C3AED', '#B45309'];
      return tabs + Object.keys(groups).map((g, gi) => `<section class="card" style="border-left:6px solid ${GC[gi % 4]}"><h3 style="color:${GC[gi % 4]}">${DW.esc(g)}</h3><div class="grid g4" style="margin-top:8px">${groups[g].map(x => `<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div class="row between"><b style="font-size:18px">${DW.esc(x[0])}</b><button class="btn icon ghost sm" data-say="${DW.esc(x[4] || x[0])}">🔊</button></div><div>${DW.esc(x[1])}</div>${x[3] ? `<div class="small" style="color:${GC[gi % 4]}">${DW.esc(x[3])}</div>` : ''}${x[4] ? `<div class="small muted">${DW.esc(x[4])}</div>` : ''}</div>`).join('')}</div></section>`).join('');
    }
    return tabs + `<div class="grid g3">${L.items.map(x => `<div class="card" style="border-top:4px solid ${L.c};padding:14px 16px"><div class="row between"><b style="font-size:18px">${DW.esc(x[0])}</b><button class="btn icon ghost sm" data-say="${DW.esc((x[4] || x[0]).replace('?', ''))}" aria-label="Listen">🔊</button></div><div>${DW.esc(x[1])}</div><div class="small" style="color:${L.c};font-weight:600">${DW.esc(x[2])}</div>${x[4] ? `<div class="small muted">${DW.esc(x[4])}${x[5] ? ' — ' + DW.esc(x[5]) : ''}</div>` : ''}</div>`).join('')}</div>`;
  }

  /* ---------- Write test ---------- */
  function writeView(st, pool) {
    if (!pool.length) return '<div class="card empty">No words in this selection.</div>';
    const w = pool[st.wi % pool.length];
    const gap = st.wmode === 'gap';
    const ex = (w.ex || []).find(e => !e[2] && new RegExp(clean(w.w).split(' ')[0].slice(0, 4), 'i').test(e[0])) || (w.ex || [])[0];
    let prompt, target;
    if (gap && ex) {
      const tok = ex[0].split(/\s+/).find(t => t.toLowerCase().replace(/[^a-zäöüß]/g, '').startsWith(clean(w.w).toLowerCase().slice(0, 4))) || w.w;
      const c = tok.replace(/[.,!?;:„“"]/g, '');
      prompt = ex[0].replace(c, '_____'); target = c;
    } else { prompt = w.en; target = full(w); }
    const norm = x => (x || '').trim().replace(/\s+/g, ' ').replace(/[.!?]$/, '').toLowerCase();
    const ok = norm(st.ans) === norm(target);
    return DW.html`<div class="card" style="max-width:900px;display:flex;flex-direction:column;gap:14px">
      <div class="row between"><div class="seg"><button class="${!gap ? 'on' : ''}" data-act="wmode" data-v="word">English → German</button><button class="${gap ? 'on' : ''}" data-act="wmode" data-v="gap">Fill the sentence</button></div>
        <span class="small muted">Word ${st.wi % pool.length + 1} of ${pool.length} · score ${st.score}</span></div>
      <div style="background:var(--lilac);border-radius:14px;padding:18px 20px"><div class="kicker" style="color:var(--wine)">${gap ? 'Write the missing word' : 'Write in German' + (w.a ? ' with the article' : '') + ' · ' + w.t}</div>
        <div style="font-size:26px;font-weight:500;margin-top:4px">${DW.esc(prompt)}</div>${gap ? `<div class="small" style="margin-top:4px">Hint: ${DW.esc(w.en)}</div>` : ''}</div>
      <div class="row"><input class="in" id="wans" data-oninput="ans" data-onkeydown="key" value="${DW.esc(st.ans)}" placeholder="Type in German…" aria-label="Your answer" style="flex:1 1 280px;font-size:20px" autocomplete="off"><button class="btn primary" data-act="check">Check</button></div>
      <div class="row" style="gap:6px">${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(c => `<button class="btn icon ghost" data-act="uml" data-v="${c}">${c}</button>`)}</div>
      ${st.checked ? `<div class="row" style="border-radius:12px;padding:12px 16px;background:${ok ? 'var(--ok-soft)' : 'var(--bad-soft)'};color:${ok ? 'var(--ok)' : 'var(--bad)'}"><b>${ok ? '✓ Richtig!' : '✗ Answer:'}</b><span style="font-size:18px">${DW.esc(target)}</span><button class="btn icon ghost" data-say="${DW.esc(gap && ex ? ex[0] : target)}" aria-label="Listen">🔊</button><button class="btn primary sm" data-act="next" style="margin-left:auto">Next →</button></div>` : ''}
    </div>`;
  }

  DW.page('vocab', {
    title: 'Vocabulary',
    render(el, params) {
      const cur = DW.current();
      const st = Object.assign({ lv: cur.lv, ch: String(cur.ch), sec: 'all', src: 'all', type: 'All', sort: 'n', q: '', view: 'mem', list: 'Adjectives', still: false, rview: 'list', wi: 0, wmode: 'word', score: 0 },
        DW.store.get('vocabUI', {}), params.view ? { view: params.view } : {}, { open: {}, shown: PAGE, ans: '', checked: false, onlyStill: false });
      const save = () => DW.store.set('vocabUI', { lv: st.lv, ch: st.ch, src: st.src, type: st.type, sort: st.sort, view: st.view, list: st.list, wmode: st.wmode, rview: st.rview });

      function filtered(mode) {
        const learned = DW.store.get('learned', {}), still = DW.store.get('still', {});
        let ws = (DW.data.vocab[st.lv] || []).filter(w =>
          (st.ch === 'all' || String(w.ch) === st.ch) && (st.sec === 'all' || w.sec === st.sec) &&
          (st.src === 'all' || w.src.includes(st.src)) && (st.type === 'All' || w.t === st.type) &&
          (!st.onlyStill || still[w.id]) &&
          (!st.q || (w.w + ' ' + w.en).toLowerCase().includes(st.q.toLowerCase())));
        if (mode === 'rev') ws = ws.filter(w => learned[w.id]); else if (mode === 'mem') ws = ws.filter(w => !learned[w.id]);
        const sk = s => { const m = /^(\d+)([a-z]?)/.exec(s || ''); return m ? +m[1] * 10 + (m[2] ? m[2].charCodeAt(0) - 96 : 0) : 999; };
        const S = { az: (a, b) => clean(a.w).localeCompare(clean(b.w), 'de'), type: (a, b) => a.t.localeCompare(b.t), sec: (a, b) => a.ch - b.ch || sk(a.sec) - sk(b.sec) };
        if (mode === 'rev') ws.sort((a, b) => a.ch - b.ch || (S[st.sort] ? S[st.sort](a, b) : 0)); else if (S[st.sort]) ws.sort(S[st.sort]);
        return ws;
      }

      function draw() {
        st.learned = DW.store.get('learned', {}); st.still = DW.store.get('still', {});
        const sp = DW.store.get('speech', { voice: '', rate: .85, pitch: 1 });
        const lvWords = DW.data.vocab[st.lv] || [];
        const chCounts = {}; lvWords.forEach(w => { chCounts[w.ch] = chCounts[w.ch] || [0, 0]; chCounts[w.ch][0]++; if (st.learned[w.id]) chCounts[w.ch][1]++; });
        const secs = st.ch === 'all' ? [] : [...new Set(lvWords.filter(w => String(w.ch) === st.ch && w.sec).map(w => w.sec))].sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));
        const nLearned = Object.keys(st.learned).filter(k => k.startsWith(st.lv)).length, nStill = Object.keys(st.still).filter(k => k.startsWith(st.lv)).length;
        const tabs = [['mem', 'Memorize', 'new words'], ['rev', 'Review', nLearned + ' known'], ['list', 'Word lists', 'adjectives, prepositions…'], ['write', 'Write', 'type the word']];
        let body = '';
        if (st.view === 'list') body = wordLists(st);
        else if (st.view === 'write') body = writeView(st, filtered('all'));
        else if (st.view === 'rev') {
          const ws = filtered('rev');
          body = `<div class="row between"><div class="seg"><button class="${st.rview === 'list' ? 'on' : ''}" data-act="rview" data-v="list">☰ List</button><button class="${st.rview === 'map' ? 'on' : ''}" data-act="rview" data-v="map">◉ Map</button><button class="${st.rview === 'cards' ? 'on' : ''}" data-act="rview" data-v="cards">▤ Cards</button></div><span class="small muted">${ws.length} known words · tap a word to hear it</span></div>` +
            (ws.length ? (st.rview === 'map' ? reviewMap(ws, st.lv) : st.rview === 'list' ? reviewList(ws, st.lv) : ws.slice(0, st.shown).map((w, i) => wordCard(w, i + 1, !!st.open[w.id], st)).join('') + (ws.length > st.shown ? `<button class="btn ghost" data-act="more">Show more (${ws.length - st.shown} left)</button>` : ''))
              : '<div class="card empty">No known words here yet. Tap “Know it” in Memorize.</div>');
        } else {
          const ws = filtered('mem');
          body = ws.length ? ws.slice(0, st.shown).map((w, i) => wordCard(w, i + 1, true, st)).join('') + (ws.length > st.shown ? `<button class="btn ghost" data-act="more">Show ${Math.min(PAGE, ws.length - st.shown)} more (${ws.length - st.shown} left)</button>` : '')
            : '<div class="card empty">All words here are known. 🎉 Find them in Review.</div>';
        }
        const side = DW.store.get('colMini', false) ? DW.miniCol(st.lv, st.ch === 'all' ? '∑' : st.ch, 'Chapter') : `<aside style="flex:0 0 320px;display:flex;flex-direction:column;gap:12px;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto">
          ${DW.shell.back()}
          <div class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px;flex:none">
            <div class="row between"><b style="font-weight:500;font-size:17px">Chapters</b><span class="row" style="gap:8px"><span class="small muted">${nLearned} known</span><button class="btn icon ghost sm" data-act="colmini" title="Hide this column" aria-label="Hide chapter column">«</button></span></div>
            <div class="seg" style="display:grid;grid-template-columns:repeat(3,1fr)">${DW.LEVELS.map(l => `<button class="${l === st.lv ? 'on' : ''}" data-act="lv" data-v="${l}">${l}</button>`).join('')}</div>
            <div class="clist" style="display:flex;flex-direction:column;gap:6px">
              <a href="javascript:void 0" data-act="chsel" data-v="all" class="${st.ch === 'all' ? 'on' : ''}"><span class="cbadge" style="background:${st.ch === 'all' ? 'var(--wine)' : 'var(--canvas)'};color:${st.ch === 'all' ? 'var(--on-primary)' : 'var(--ink)'};border:1px solid var(--line)">∑</span><span><span style="display:block;font-weight:600;font-size:14px">All chapters</span><span class="small muted">${lvWords.length} words</span></span></a>
              ${(DW.data.chapters[st.lv] || []).map((t, i) => { const n = String(i + 1), on = st.ch === n, c = chCounts[i + 1] || [0, 0], full = c[0] && c[1] === c[0];
                return `<a href="javascript:void 0" data-act="chsel" data-v="${n}" class="${on ? 'on' : ''}"><span class="cbadge" style="background:${full ? 'var(--ok)' : on ? 'var(--wine)' : 'var(--canvas)'};color:${full ? '#fff' : on ? 'var(--on-primary)' : 'var(--ink)'};border:1px solid var(--line)">${full ? '✓' : n}</span><span style="min-width:0;flex:1"><span style="display:block;font-weight:600;font-size:14px;line-height:1.3">${DW.esc(t)}</span><span class="small muted" style="display:block;line-height:1.35">${DW.esc(((DW.data.chapinfo[st.lv] || {})[i + 1] || {}).line || '')}</span><span class="bar" style="display:block;margin-top:5px;height:5px"><i style="width:${c[0] ? Math.round(c[1] / c[0] * 100) : 0}%"></i></span></span><span class="small muted" style="white-space:nowrap">${c[1]}/${c[0]}</span></a>`; }).join('')}
              ${chCounts[0] ? `<a href="javascript:void 0" data-act="chsel" data-v="0" class="${st.ch === '0' ? 'on' : ''}"><span class="cbadge" style="background:var(--lilac);color:var(--ink);border:1px solid var(--line)">G</span><span><span style="display:block;font-weight:600;font-size:14px">Goethe extra words</span><span class="small muted">${chCounts[0][0]} words not in Netzwerk</span></span></a>` : ''}
            </div></div></aside>`;
        el.innerHTML = DW.html`<div class="page"><div style="display:flex;gap:24px;align-items:flex-start">${side}<main style="flex:1 1 640px;min-width:0;display:flex;flex-direction:column;gap:16px">
          <section class="band"><div class="kicker">${st.lv} · ${st.ch === 'all' ? 'all chapters' : 'Kapitel ' + st.ch + ' · ' + DW.esc(DW.chapterTitle(st.lv, +st.ch))}</div><h1 style="margin-top:4px">Vocabulary</h1>
            <div class="sub small">Netzwerk neu glossary + Goethe word list · ${lvWords.length} words in ${st.lv} · ${nLearned} known · ${nStill} still learning</div></section>
          <div class="sticky-bar">
            <div class="row">
              <select class="in" data-onchange="src" aria-label="Source">${[['all', 'All sources'], ['Goethe', 'In Goethe list'], ['Netzwerk', 'Netzwerk']].map(o => `<option value="${o[0]}" ${st.src === o[0] ? 'selected' : ''}>${o[1]}</option>`)}</select>
              <select class="in" data-onchange="sort" aria-label="Sort">${[['n', 'Book order'], ['sec', 'By section (1a, 1b…)'], ['az', 'A to Z'], ['type', 'Word type']].map(o => `<option value="${o[0]}" ${st.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`)}</select>
              <button class="chip ${st.onlyStill ? 'on' : ''}" data-act="onlystill">⚑ Still learning only</button>
              <input class="in" type="search" placeholder="Search German or English…" value="${DW.esc(st.q)}" data-oninput="q" aria-label="Search words" style="margin-left:auto;flex:1 1 420px;min-width:320px;font-size:16px">
            </div>
            ${secs.length ? `<div class="row" style="gap:6px"><span class="small muted" style="font-weight:700">Section</span><button class="chip ${st.sec === 'all' ? 'on' : ''}" data-act="sec" data-v="all">All</button>${secs.map(s => `<button class="chip ${st.sec === s ? 'on' : ''}" data-act="sec" data-v="${s}">${s}</button>`).join('')}</div>` : ''}
            <div class="row" style="gap:6px">${['All'].concat(TYPES).map(t => `<button class="typechip" data-act="type" data-v="${t}" style="border-color:${t === 'All' ? 'var(--ink)' : tcol(t)};${st.type === t ? `background:${t === 'All' ? 'var(--ink)' : tcol(t)};color:var(--card)` : `background:${t === 'All' ? 'var(--card)' : tbg(t)};color:${t === 'All' ? 'var(--ink)' : tcol(t)}`}">${t}</button>`)}
              <span class="small" style="margin-left:auto;display:flex;gap:12px"><b class="der">der</b> masculine <b class="die">die</b> feminine <b class="das">das</b> neuter</span></div>
          </div>
          ${speakerBar(sp)}
          <div role="tablist" class="grid g4">${tabs.map(t => `<button role="tab" class="tabbtn ${st.view === t[0] ? 'on' : ''}" data-act="view" data-v="${t[0]}">${t[1]}<br><span class="small" style="font-weight:500">${t[2]}</span></button>`)}</div>
          <div style="display:flex;flex-direction:column;gap:12px">${body}</div>
        </main></div></div>`;
        const a = el.querySelector('#wans'); if (a && st.focus) { a.focus(); a.setSelectionRange(a.value.length, a.value.length); st.focus = false; }
      }
      const set = patch => { Object.assign(st, patch); save(); draw(); };
      let qTimer;
      DW.bind(el, {
        lv: b => set({ lv: b.dataset.v, ch: 'all', sec: 'all', shown: PAGE }),
        ch: s => set({ ch: s.value, sec: 'all', shown: PAGE }),
        colmini: () => { DW.store.set('colMini', !DW.store.get('colMini', false)); draw(); },
        chsel: b => { set({ ch: b.dataset.v, sec: 'all', shown: PAGE }); window.scrollTo(0, 0); },
        sec: b => set({ sec: b.dataset.v, shown: PAGE }),
        src: s => set({ src: s.value, shown: PAGE }),
        sort: s => set({ sort: s.value }),
        type: b => set({ type: b.dataset.v, shown: PAGE }),
        onlystill: () => set({ onlyStill: !st.onlyStill, shown: PAGE }),
        q: i => { st.q = i.value; clearTimeout(qTimer); qTimer = setTimeout(() => { draw(); const n = el.querySelector('input[type=search]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); },
        view: b => set({ view: b.dataset.v, shown: PAGE, wi: 0, ans: '', checked: false }),
        rview: b => set({ rview: b.dataset.v }),
        list: b => set({ list: b.dataset.v }),
        adjmode: b => set({ adjMode: b.dataset.v, match: {}, fill: {}, fillChecked: false }),
        flip: b => { st.flipped = st.flipped || {}; st.flipped[b.dataset.id] = !st.flipped[b.dataset.id]; draw(); },
        listlearn: (b, e) => { e.stopPropagation(); DW.store.update('listLearned', l => { l[b.dataset.id] = !l[b.dataset.id]; return l; }, {}); draw(); },
        match: b => { st.match = st.match || {}; st.match[b.dataset.k] = b.dataset.v; draw(); },
        mnext: () => { st.mpage = ((st.mpage || 0) + 1) % 5; st.match = {}; draw(); },
        fillans: i => { st.fill = st.fill || {}; st.fill[i.dataset.i] = i.value; },
        fillcheck: () => { st.fillChecked = true; draw(); },
        more: () => set({ shown: st.shown + PAGE }),
        open: b => { if (st.view === 'rev') { st.open[b.dataset.id] = !st.open[b.dataset.id]; draw(); } },
        learn: b => { DW.store.update('learned', l => { if (l[b.dataset.id]) delete l[b.dataset.id]; else l[b.dataset.id] = Date.now(); return l; }, {}); DW.store.update('still', s => { delete s[b.dataset.id]; return s; }, {}); DW.markStudy(); draw(); },
        still: b => { DW.store.update('still', s => { if (s[b.dataset.id]) delete s[b.dataset.id]; else s[b.dataset.id] = 1; return s; }, {}); draw(); },
        copy: b => { (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.v) : Promise.reject()).then(() => DW.toast('Copied: ' + b.dataset.v), () => { const t = document.createElement('textarea'); t.value = b.dataset.v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); DW.toast('Copied: ' + b.dataset.v); }); },
        rules: b => { const w = DW.wordById(b.dataset.id); const r = DW.rules.forWord(w); DW.master.open(r.hi, r.why.map(DW.esc), full(w)); },
        voice: s => DW.store.update('speech', p => Object.assign(p, { voice: s.value }), { rate: .85, pitch: 1 }),
        rate: b => { DW.store.update('speech', p => Object.assign(p, { rate: +b.dataset.v }), { voice: '', pitch: 1 }); draw(); },
        pitch: b => { DW.store.update('speech', p => Object.assign(p, { pitch: +b.dataset.v }), { voice: '', rate: .85 }); draw(); },
        wmode: b => set({ wmode: b.dataset.v, ans: '', checked: false }),
        ans: i => { st.ans = i.value; if (st.checked) { st.checked = false; st.focus = true; draw(); } },
        key: (i, e) => { if (e.key === 'Enter') { e.preventDefault(); st.checked ? set({ wi: st.wi + 1, ans: '', checked: false, focus: true }) : check(); } },
        check: () => check(),
        uml: b => { st.ans += b.dataset.v; st.focus = true; draw(); },
        next: () => set({ wi: st.wi + 1, ans: '', checked: false, focus: true })
      });
      function check() {
        const before = st.checked; st.checked = true; st.focus = true; draw();
        const okEl = el.querySelector('.row b'); if (!before && okEl && okEl.textContent.includes('Richtig')) { st.score++; draw(); }
        DW.markStudy();
      }
      document.addEventListener('dw-voices', () => { if (location.hash.startsWith('#/vocab')) draw(); }, { once: true });
      draw();
    }
  });
})();
