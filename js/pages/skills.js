/* ============================================================
   SKILLS PRACTICE — Reading, Writing, Listening, Speaking (+ Flashcards link)
   Exercises are built automatically from each chapter's example sentences,
   so every chapter A1–B1 has practice. 10 blocks per skill, 10 items each.
   Speaking prompts: SPEAK_PROMPTS below (edit freely).
   ============================================================ */
(() => {
  const SPEAK_PROMPTS = {
    A1: ['Stell dich vor: Name, Land, Wohnort, Sprachen.', 'Beschreibe deine Familie.', 'Was isst du gern zum Frühstück?', 'Beschreibe deinen Tagesablauf.', 'Was machst du am Wochenende?', 'Beschreibe deine Wohnung.', 'Bestelle im Café einen Kaffee und ein Brötchen.', 'Frag nach dem Weg zum Bahnhof.', 'Was hast du gestern gemacht?', 'Du bist krank. Ruf beim Arzt an.'],
    A2: ['Erzähl von deiner Schulzeit.', 'Was machst du online? Vor- und Nachteile?', 'Beschreibe eine Situation, in der du dich gefreut hast.', 'Wie ist das Leben in deiner Stadt?', 'Beschreibe deinen Arbeitsplatz.', 'Wie kommst du zur Arbeit? Warum?', 'Was hast du zuletzt gelernt und wie?', 'Welchen Sport machst du? Gib einem Freund einen Tipp.', 'Gibt es Probleme mit Nachbarn? Was kann man tun?', 'Welchen Film empfiehlst du? Warum?'],
    B1: ['Erzähl von deiner schönsten Reise.', 'Welches Gerät ist für dich unverzichtbar? Warum?', 'Wie hat sich dein Leben in den letzten Jahren verändert?', 'Was ist dir im Beruf wichtig?', 'Was tust du für die Umwelt?', 'Wo siehst du dich in fünf Jahren?', 'Wie löst du einen Streit mit Freunden?', 'Was tust du für deine Gesundheit?', 'Welche Kunst gefällt dir?', 'Stadt oder Land – wo möchtest du leben und warum?']
  };
  const TABS = [['read', 'Reading', 'choose the meaning'], ['write', 'Writing', 'build & translate'], ['listen', 'Listening', 'dictation & words'], ['speak', 'Speaking', 'shadow & talk']];
  const rnd = seed => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100000, 7);
  const norm = s => (s || '').toLowerCase().replace(/[.,!?;:„“"–-]/g, ' ').replace(/\s+/g, ' ').trim();

  const sameWords = (a, b) => norm(a).split(' ').sort().join(' ') === norm(b).split(' ').sort().join(' ');

  function pool(lv, ch) {
    let ws = DW.data.vocab[lv] || [];
    if (ch !== 'all') ws = ws.filter(w => String(w.ch) === ch);
    const sents = [], seen = new Set();
    ws.forEach(w => (w.ex || []).forEach(e => { if (!e[2] && !seen.has(e[0]) && e[0].split(' ').length >= 3 && e[0].split(' ').length <= 14) { seen.add(e[0]); sents.push({ de: e[0], en: e[1], w }); } }));
    return { ws, sents, withEn: sents.filter(s => s.en) };
  }
  function makeBlock(skill, lv, ch, b) {
    const r = rnd(hash(skill + lv + ch + b) + 1), P = pool(lv, ch), all = pool(lv, 'all');
    const items = [];
    if (skill === 'read') {
      const L = shuffle(P.withEn.length >= 4 ? P.withEn : all.withEn, rnd(hash(skill + lv + ch) + 1));
      [...Array(Math.min(10, L.length))].map((_, k) => L[(b * 10 + k) % L.length]).forEach(s => {
        const wrong = shuffle(all.withEn.filter(x => x.en !== s.en), r).slice(0, 2).map(x => x.en);
        items.push({ type: 'mc', q: s.de, opts: shuffle([s.en, ...wrong], r), a: s.en });
      });
    } else if (skill === 'listen') {
      shuffle(P.sents.length ? P.sents : all.sents, r).slice(0, 5).forEach(s => items.push({ type: 'dict', q: s.de, a: s.de }));
      shuffle(P.ws.filter(w => w.en), r).slice(0, 5).forEach(w => {
        const wrong = shuffle(all.ws.filter(x => x.en && x.en !== w.en), r).slice(0, 3).map(x => x.en);
        items.push({ type: 'hear', q: (w.a ? w.a + ' ' : '') + w.w.replace('|', ''), opts: shuffle([w.en, ...wrong], r), a: w.en });
      });
    } else if (skill === 'write') {
      shuffle(P.sents.length ? P.sents : all.sents, r).slice(0, 5).forEach(s => items.push({ type: 'order', q: shuffle(s.de.replace(/[.!?]$/, '').split(' '), r), a: s.de.replace(/[.!?]$/, ''), end: s.de.slice(-1) }));
      shuffle(P.withEn.length ? P.withEn : all.withEn, r).slice(0, 5).forEach(s => items.push({ type: 'trans', q: s.en, a: s.de }));
    } else {
      shuffle(P.sents.length ? P.sents : all.sents, r).slice(0, 8).forEach(s => items.push({ type: 'shadow', q: s.de, a: s.de }));
      const pr = SPEAK_PROMPTS[lv]; items.push({ type: 'talk', q: pr[(b + (ch === 'all' ? 0 : +ch)) % pr.length] }); items.push({ type: 'talk', q: pr[(b + 3 + (ch === 'all' ? 0 : +ch)) % pr.length] });
    }
    return items;
  }

  DW.page('skills', {
    title: 'Skills practice',
    render(el, params) {
      const cur = DW.current();
      const st = { tab: params.tab || 'read', lv: cur.lv, ch: String(cur.ch), b: 0, ans: {}, shown: {}, self: {}, src: params.src || 'KB', open: {} };
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      function draw() {
        const sb = DW.store.get('sblocks', {});
        const key = b => `${st.tab}-${st.lv}-${st.ch}-${b}`;
        const items = makeBlock(st.tab, st.lv, st.ch, st.b);
        el.innerHTML = DW.html`<div class="page">
          ${DW.shell.back()}
          <section class="band"><div class="kicker">Skills practice</div><h1>Read · Write · Listen · Speak</h1><div class="sub small">Book exercises sorted by skill, plus 10 app blocks per skill (Extra).</div></section>
          <div class="sticky-bar vbar"><div class="row">
            <div class="seg" title="Where the exercises come from">${[['KB', 'Kursbuch'], ['UB', 'Übungsbuch'], ['GA', 'Grammatik Aktiv'], ['X', 'Extra (app)']].map(s => `<button class="${st.src === s[0] ? 'on' : ''}" data-act="src" data-v="${s[0]}">${s[1]}</button>`).join('')}</div>
            <select class="in" data-onchange="slv" aria-label="Level" style="width:82px">${DW.LEVELS.map(l => `<option ${l === st.lv ? 'selected' : ''}>${l}</option>`).join('')}</select>
            <select class="in" data-onchange="ch" aria-label="Chapter" style="max-width:220px"><option value="all">Mixed (all chapters)</option>${(DW.data.chapters[st.lv] || []).map((t, i) => `<option value="${i + 1}" ${st.ch === String(i + 1) ? 'selected' : ''}>Kapitel ${i + 1} · ${DW.esc(t)}</option>`)}</select>
            <span data-trslot class="trslot"></span>
          </div></div>
          <div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">${TABS.map(t => `<button class="tabbtn ${st.tab === t[0] ? 'on' : ''}" data-act="tab" data-v="${t[0]}">${t[1]}<br><span class="small" style="font-weight:500">${t[2]}</span></button>`)}<a class="tabbtn" href="#/flash" style="display:flex;flex-direction:column;justify-content:center;align-items:center;color:var(--ink)">Flashcards ↗<span class="small" style="font-weight:500">vocab review</span></a></div>
          ${st.src === 'KB' || st.src === 'UB' ? (st.ch === 'all' ? '<div class="card empty">Choose a chapter to see the book exercises.</div>' : DW.bookList(st.lv, +st.ch, st.src, st, st.tab)) : st.src === 'GA' ? gaPart() : DW.html`
          <div class="grid" style="grid-template-columns:repeat(10,minmax(0,1fr));gap:6px">${[...Array(10)].map((_, b) => `<button class="tick ${sb[key(b)] ? 'on' : ''}" style="${b === st.b ? 'outline:2px solid var(--wine)' : ''}" data-act="blk" data-i="${b}">${sb[key(b)] ? '✓' : ''} ${b + 1}</button>`)}</div>
          <section class="card" style="display:flex;flex-direction:column;gap:4px">
            <div class="row between"><h2>Block ${st.b + 1}</h2><span class="small muted">${items.length} tasks</span></div>
            ${items.length ? items.map((it, i) => item(it, i)).join('') : '<div class="empty">Not enough sentences in this chapter — choose “Mixed”.</div>'}
            <div class="row" style="margin-top:10px"><button class="btn primary" data-act="check">Check</button><button class="btn ${sb[key(st.b)] ? 'primary' : 'ghost'}" data-act="blockdone">${sb[key(st.b)] ? '✓ Block done' : 'Mark block done'}</button></div>
          </section>`}</div>`;
      }
      function gaPart() {
        const sp = DW.books.ga(188);
        if (st.tab === 'listen' || st.tab === 'speak') return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>Grammatik Aktiv · Sprechtraining</b><div class="small muted">The appendix of Grammatik Aktiv has speaking and listening drills for every chapter (with audio in the book’s app).</div><div class="row"><a class="btn primary" href="${sp}" target="_blank">📕 Open Sprechtraining (p. 190)</a></div></div>`;
        if (st.tab === 'read') return `<div class="card small muted">Grammatik Aktiv has no reading texts. Use Kursbuch reading or the Extra blocks.</div>`;
        const ch = st.ch === 'all' ? 0 : +st.ch, gas = ch ? ((DW.data.chapinfo[st.lv] || {})[ch] || {}).ga || [] : [];
        if (!gas.length) return '<div class="card empty">Choose a chapter to see its Grammatik Aktiv chapters.</div>';
        return gas.map(n => { const g = DW.data.ga[n - 1], t = DW.data.topics['ga' + n];
          return `<div class="exlink"><b style="min-width:52px">GA ${n}</b><span style="flex:1">${DW.esc(t.t)} <span class="small muted">· ${DW.esc(g.h)}</span></span><a class="btn sm" href="${DW.books.ga(g.pdf + 1)}" target="_blank">📕 Exercises p. ${g.pdf + 3}</a><a class="btn sm ghost" href="${DW.books.ga(g.loes)}" target="_blank">✔ Answers</a><a class="btn sm ghost" href="#/grammar?lv=GA&n=${n}">Practise in app</a></div>`; }).join('');
      }
      function item(it, i) {
        const a = st.ans[i] || '', shown = st.shown[i];
        const res = ok => shown ? `<b style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? '✓' : '✗'}</b>` : '';
        const wrap = (inner) => `<div class="q" style="align-items:flex-start"><span class="small muted" style="width:24px;padding-top:8px">${i + 1}.</span><div style="flex:1;display:flex;flex-direction:column;gap:8px">${inner}</div></div>`;
        if (it.type === 'mc' || it.type === 'hear') return wrap(`${it.type === 'hear' ? `<div class="row"><button class="btn sm primary" data-say="${DW.esc(it.q)}">🔊 Listen</button><span class="small muted">What does the word mean?</span>${shown ? ' <b>' + DW.esc(it.q) + '</b>' : ''}</div>` : `<div class="row"><b style="font-weight:600">${DW.esc(it.q)}</b><button class="btn icon ghost sm" data-say="${DW.esc(it.q)}" aria-label="Listen">🔊</button></div>`}
          <div class="row" style="gap:6px">${it.opts.map(o => `<button class="chip ${a === o ? 'on' : ''}" data-act="pick" data-i="${i}" data-v="${DW.esc(o)}" style="${shown && o === it.a ? 'border-color:var(--ok);color:var(--ok)' : ''}">${DW.esc(o)}</button>`).join('')} ${res(a === it.a)}</div>`);
        if (it.type === 'dict') return wrap(`<div class="row"><button class="btn sm primary" data-say="${DW.esc(it.q)}">🔊 Play sentence</button><span class="small muted">Write what you hear</span></div><div class="row"><input class="in" style="flex:1" data-oninput="ans" data-i="${i}" value="${DW.esc(a)}" autocomplete="off">${res(norm(a) === norm(it.a))}</div>${shown && norm(a) !== norm(it.a) ? `<div class="small">✓ ${DW.esc(it.a)}</div>` : ''}`);
        if (it.type === 'order') return wrap(`<div class="small muted">Put the words in order:</div><div class="row" style="gap:6px">${it.q.map(t => `<span class="tag" style="background:var(--lilac);color:var(--wine);font-size:14px">${DW.esc(t)}</span>`).join('')}</div><div class="row"><input class="in" style="flex:1" data-oninput="ans" data-i="${i}" value="${DW.esc(a)}" autocomplete="off">${sameWords(a, it.a) && norm(a) !== norm(it.a) ? (shown ? '<b style="color:var(--warn)" title="All the words are there, but in another order">≈</b>' : '') : res(norm(a) === norm(it.a))}</div>${shown && norm(a) !== norm(it.a) ? `<div class="small">${sameWords(a, it.a) ? 'All words are there, in another order. It can still be right if the verb is in position 2. Model: ' : '✓ '}${DW.esc(it.a + it.end)}</div>` : ''}`);
        if (it.type === 'trans') return wrap(`<div><span class="small muted">Write in German:</span> <b style="font-weight:600">${DW.esc(it.q)}</b></div><div class="row"><input class="in" style="flex:1" data-oninput="ans" data-i="${i}" value="${DW.esc(a)}" autocomplete="off"></div>${shown ? `<div class="small">Model answer: <b>${DW.esc(it.a)}</b> <button class="btn icon ghost sm" data-say="${DW.esc(it.a)}">🔊</button> — similar meaning is fine. ${selfBtns(i)}</div>` : ''}`);
        if (it.type === 'shadow') return wrap(`<div class="row"><button class="btn sm primary" data-say="${DW.esc(it.q)}">🔊 Listen</button><b style="font-weight:600">${DW.esc(it.q)}</b></div><div class="row small">${SR ? `<button class="btn sm" data-act="rec" data-i="${i}">🎙️ Say it</button>` : '<span class="muted">Say it out loud 3 times.</span>'} ${st.heard && st.heard[i] ? `<span>I heard: “${DW.esc(st.heard[i][0])}” — <b style="color:${st.heard[i][1] > .7 ? 'var(--ok)' : 'var(--warn)'}">${Math.round(st.heard[i][1] * 100)}% match</b></span>` : ''} ${selfBtns(i)}</div>`);
        return wrap(`<div><span class="tag" style="background:var(--warn-soft);color:#78350F">Speak 1–2 minutes</span> <b style="font-weight:600">${DW.esc(it.q)}</b></div><div class="row small">${SR ? `<button class="btn sm" data-act="rec" data-i="${i}">🎙️ Record</button>` : ''}${st.heard && st.heard[i] ? `<span>“${DW.esc(st.heard[i][0])}”</span>` : ''}<textarea class="in" rows="2" placeholder="Optional: write notes or your answer" style="flex:1 1 100%" data-oninput="ans" data-i="${i}">${DW.esc(a)}</textarea>${selfBtns(i)}</div>`);
      }
      const selfBtns = i => `<span class="row" style="gap:4px;display:inline-flex">${['😕', '🙂', '😀'].map((e, k) => `<button class="chip ${st.self[i] === k ? 'on' : ''}" data-act="self" data-i="${i}" data-v="${k}" aria-label="Rate yourself ${k + 1}">${e}</button>`).join('')}</span>`;
      function sim(a, b) { const A = norm(a).split(' '), B = norm(b).split(' '); const hit = B.filter(w => A.includes(w)).length; return B.length ? hit / B.length : 0; }
      DW.bind(el, Object.assign(DW.bookHandlers(st, draw), {
        src: b => { st.src = b.dataset.v; draw(); },
        tab: b => { st.tab = b.dataset.v; st.b = 0; st.ans = {}; st.shown = {}; st.self = {}; st.heard = {}; draw(); },
        lv: b => { st.lv = b.dataset.v; st.ch = 'all'; st.ans = {}; st.shown = {}; draw(); },
        slv: s => { st.lv = s.value; st.ch = 'all'; st.ans = {}; st.shown = {}; draw(); },
        ch: s => { st.ch = s.value; st.b = 0; st.ans = {}; st.shown = {}; draw(); },
        blk: b => { st.b = +b.dataset.i; st.ans = {}; st.shown = {}; st.self = {}; st.heard = {}; draw(); },
        pick: b => { st.ans[b.dataset.i] = b.dataset.v; draw(); },
        ans: i => { st.ans[i.dataset.i] = i.value; },
        self: b => { st.self[b.dataset.i] = +b.dataset.v; draw(); },
        check: () => { makeBlock(st.tab, st.lv, st.ch, st.b).forEach((_, i) => st.shown[i] = true); DW.markStudy(); draw(); },
        blockdone: () => { DW.store.update('sblocks', s => { const k = `${st.tab}-${st.lv}-${st.ch}-${st.b}`; s[k] = s[k] ? 0 : 1; return s; }, {}); draw(); },
        rec: b => {
          const it = makeBlock(st.tab, st.lv, st.ch, st.b)[+b.dataset.i]; const r = new SR(); r.lang = 'de-DE'; r.interimResults = false;
          b.textContent = '● Listening…';
          r.onresult = e => { const t = e.results[0][0].transcript; st.heard = st.heard || {}; st.heard[b.dataset.i] = [t, it.type === 'shadow' ? sim(t, it.a) : 1]; draw(); };
          r.onerror = () => { DW.toast('Microphone or speech service not available'); draw(); };
          r.start();
        }
      }));
      draw();
    }
  });
})();
