/* ============================================================
   GRAMMAR — Netzwerk chapters (Learn · Grammatik Aktiv · Exercises)
   and the Grammatik Aktiv section (80 chapters).
   Content: data/topics-*.js (explanations), data/nwgram.js (chapter → topics, GA list),
            data/exercises.js (book exercises), data/answers-*.js, data/links.js.
   Progress: 'chap' (chapter ticks), 'xblocks' (Extra blocks), 'exdone' (book exercises), 'gadone'.
   ============================================================ */
(() => {
  const T = () => DW.data.topics, LVI = { A1: 1, A2: 2, B1: 3 };
  const SKC = { listen: ['🎧 Listening', '#047857'], read: ['📖 Reading', '#1D4ED8'], write: ['✍️ Writing', '#BE185D'], speak: ['🎙️ Speaking', '#C2410C'], video: ['🎬 Video', '#6D28D9'], practice: ['🧩 Practice', '#475569'] };
  const skillTag = s => `<span class="skill" style="background:${SKC[s][1]}1A;color:${SKC[s][1]}">${SKC[s][0]}</span>`;
  const lvTag = (lv, extra = '') => `<span class="tag" style="background:${lv === 'A1' ? '#DCFCE7' : lv === 'A2' ? '#DBEAFE' : '#F3E8FF'};color:#1F2937">${lv}${extra}</span>`;
  const mmss = s => (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0');

  // unique topics of a chapter, keeping every book topic name that points to them
  function chapterTopics(lv, ch) {
    const list = (DW.data.nwgram[lv] || {})[ch] || [], map = new Map();
    list.forEach(([name, id]) => { if (!T()[id]) return; if (!map.has(id)) map.set(id, []); map.get(id).push(name); });
    return [...map].map(([id, names]) => ({ id, names, t: T()[id] }));
  }
  const gaOf = n => DW.data.ga[n - 1];

  const REL = { moegen: 5, vakk: 16, datum: 37, man: 1, werwenwem: 9, genname: 63, wasfuer: 19, obwohl: 42, konsekutiv: 41, brauchenzu: 6, nichtpos: 15, artpron: 18, kompnomen: 39 };
  const gaNum = id => /^ga\d+$/.test(id) ? +id.slice(2) : (T()[id] || {}).ga || REL[id] || 0;
  // where a Grammatik Aktiv chapter is taught in Netzwerk: [[lv, ch, book topic name]]
  function nwFor(n) {
    const out = [], seen = new Set(), G = DW.data.nwgram;
    DW.LEVELS.forEach(l => Object.keys(G[l] || {}).sort((a, b) => a - b).forEach(c => (G[l][c] || []).forEach(([name, id]) => {
      if (gaNum(id) !== n) return; const k = l + '-' + c + '-' + name; if (seen.has(k)) return; seen.add(k); out.push([l, +c, name]); })));
    ((gaOf(n) || {}).nw || []).forEach(r => { const [l, c] = r.split('-'); if (!out.some(x => x[0] === l && x[1] === +c)) out.push([l, +c, '']); });
    return out.sort((a, b) => LVI[a[0]] - LVI[b[0]] || a[1] - b[1]);
  }
  const memOf = () => DW.store.get('gmem', {});
  const ago = ts => { const d = Math.floor((Date.now() - ts) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };

  /* ---------- one topic: explanation card ---------- */
  function topicCard(id, names, chLv, idx) {
    const t = T()[id], ga = t.ga ? gaOf(t.ga) : REL[id] ? gaOf(REL[id]) : null, related = !t.ga && !!ga, sh = DW.data.links.shakil[id];
    const ahead = chLv && LVI[t.lv] > LVI[chLv];
    const acc = `var(--acc-${((idx || 1) - 1) % 6 + 1})`, mem = memOf()[id];
    const nwl = /^ga\d+$/.test(id) ? nwFor(+id.slice(2)) : [];
    return DW.html`<section class="card topic${mem ? ' tmem' : ''}" style="--acc:${acc};padding:0;overflow:clip;border-left:8px solid ${acc}" id="t-${id}">
      <div class="topic-head row between" style="align-items:flex-start">
        <div style="flex:1 1 400px;display:flex;gap:14px;align-items:flex-start">${idx ? `<span class="topic-num">${idx}</span>` : ''}<div><div class="kicker" style="color:${acc}">${idx ? 'Topic ' + idx : 'Grammar'} · ${DW.esc(t.de)}</div><h2 style="margin-top:1px;font-size:21px">${DW.esc(t.t)}</h2>
          ${names && names.length ? `<div class="small" style="margin-top:2px">In the book: <b>${names.map(DW.esc).join('</b> · <b>')}</b></div>` : ''}
          ${nwl.length ? `<div class="nwlinks"><span class="small muted">In Netzwerk:</span>${nwl.map(([l, c, nm]) => `<a class="nwl" href="#/grammar?lv=${l}&ch=${c}" title="Open Netzwerk ${l} Kapitel ${c} · ${DW.esc(DW.chapterTitle(l, c))}"><b>${l} K${c}</b>${nm ? ' · ' + DW.esc(nm) : ' · ' + DW.esc(DW.chapterTitle(l, c))}</a>`).join('')}</div>` : /^ga\d+$/.test(id) ? '<div class="nwlinks"><span class="small muted">Not taught in Netzwerk — extra from Grammatik Aktiv</span></div>' : ''}
</div></div>
        <div class="th-right"><div class="row" style="gap:6px;justify-content:flex-end"><button class="gmem-btn${mem ? ' on' : ''}" data-act="gmem" data-id="${id}" title="${mem ? 'Memorised ' + ago(mem) + ' · click to undo' : 'I have memorised this rule'}" aria-pressed="${mem ? 'true' : 'false'}">✓ ${mem ? 'Memorised' : 'Memorised?'}</button>${lvTag(t.lv)}${ahead ? `<span class="tag" style="background:#FEF3C7;color:#92400E" title="Netzwerk teaches this earlier than Grammatik Aktiv’s level">⚡ ahead of level</span>` : ''}${ga ? `<a class="tag" style="background:var(--lilac);color:var(--ink)" href="#/grammar?lv=GA&n=${ga.n}">GA ${ga.n}</a>` : ''}</div>
<div class="tlinks tl-right">        ${ga && names ? `<a class="btn sm primary" href="#/grammar?lv=GA&n=${ga.n}" title="Open Grammatik Aktiv ${ga.n} in the app${related ? ' (related)' : ''}: ${DW.esc(T()['ga' + ga.n].t)}">→ GA ${ga.n}</a>` : ''}
        ${ga ? `<a class="btn sm" href="${DW.books.ga(ga.pdf)}" target="_blank" title="Grammatik Aktiv ${ga.n} in your book">📕 p. ${ga.pdf + 2}</a><a class="btn sm ghost" href="${DW.books.ga(ga.loes)}" target="_blank" title="Grammatik Aktiv answers">✔ Answers</a>` : ''}
        ${sh ? `<a class="btn sm ghost" href="#/notes?lv=${sh[0]}&s=${encodeURIComponent(sh[1])}" title="Open your notes, section “${DW.esc(sh[1])}”">📝 Notes</a><a class="btn sm ghost" href="${DW.data.links.shakilVideo[sh[0]]}&t=${sh[2]}s" target="_blank" title="Shakil video at ${mmss(sh[2])}">▶ ${mmss(sh[2])}</a>` : ''}</div></div>
      </div>
      <div class="tbody" style="padding:18px 22px 20px;display:flex;flex-direction:column;gap:16px">
      ${DW.ruleView(t.en)}
      <div class="row" style="gap:6px"><span class="small muted" style="font-weight:700">Listen:</span>
        <button class="btn sm ghost" data-say="${DW.esc(t.en)}" data-lang="en">🔊 English</button>
        <button class="btn sm ghost" data-say="${DW.esc(t.ex.map(e => e[0]).join(' '))}">🔊 Deutsch (examples)</button>
        <button class="btn sm ghost" data-act="mt" data-v="${(t.mt || []).join(',')}" style="margin-left:auto">▦ In my master table</button></div>
      ${t.table ? `<div style="overflow-x:auto"><table class="t"><thead><tr>${t.table[0].map(h => `<th>${DW.esc(h)}</th>`).join('')}</tr></thead><tbody>${t.table.slice(1).map(r => `<tr>${r.map((c, i) => `<td style="${i === 0 ? 'color:var(--muted);font-weight:600' : ''}">${DW.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
      <div class="topic-sec"><h3 style="margin-bottom:6px">Examples</h3>${t.ex.map(e => `<div class="row" style="gap:8px;padding:4px 0"><button class="btn icon ghost sm" data-say="${DW.esc(e[0])}" aria-label="Listen">🔊</button><b style="font-weight:600">${DW.esc(e[0])}</b><span class="muted">${DW.esc(e[1])}</span></div>`).join('')}</div>
      ${t.miss ? `<div class="topic-sec"><h3 style="margin-bottom:6px">⚠ Watch out</h3><div class="grid g2">${t.miss.map(m => `<div class="mistake"><s>${DW.esc(m[0])}</s> <b style="color:var(--ok)">✓ ${DW.esc(m[1])}</b><div class="small muted">${DW.esc(m[2])}</div></div>`).join('')}</div></div>` : ''}
      </div>
    </section>`;
  }

  /* ---------- practice sets ---------- */
  function extraBlocks(lv, ch) {
    const tops = chapterTopics(lv, ch), ws = DW.gen.words(lv, ch), seed = LVI[lv] * 100 + ch;
    const tq = DW.quiz.shuffle([].concat(...tops.map(x => x.t.q)), seed);
    const pool = {
      art: DW.quiz.shuffle(DW.gen.articles(ws), seed + 1), pl: DW.quiz.shuffle(DW.gen.plurals(ws), seed + 2),
      pres: DW.quiz.shuffle(DW.gen.presens(ws), seed + 3), perf: DW.quiz.shuffle(DW.gen.perfekt(ws), seed + 4),
      prt: DW.quiz.shuffle(DW.gen.prateritum(ws), seed + 5), mean: DW.quiz.shuffle(DW.gen.meaning(ws), seed + 6)
    };
    const earlier = [];
    for (const l of DW.LEVELS) for (let c = 1; c <= 12; c++) { if (LVI[l] > LVI[lv] || (l === lv && c >= ch)) continue; chapterTopics(l, c).forEach(x => earlier.push(...x.t.q)); }
    const take = (arr, n, from = 0) => arr.slice(from, from + n);
    const B = [];
    const g = Math.ceil(tq.length / 4);
    for (let i = 0; i < 4 && i * g < tq.length; i++) B.push({ t: 'Grammar mix ' + (i + 1), kind: 'this chapter’s grammar', q: take(tq, Math.min(10, g), i * g) });
    B.push({ t: 'der, die or das?', kind: 'articles from this chapter', q: take(pool.art, 10) });
    B.push({ t: 'Plurals', kind: 'die … (plural)', q: take(pool.pl, 10) });
    B.push({ t: 'Verbs: er-form', kind: 'Präsens', q: take(pool.pres, 10) });
    B.push({ t: LVI[lv] >= 2 ? 'Past tense' : 'Perfekt', kind: LVI[lv] >= 2 ? 'Perfekt + Präteritum' : 'hat / ist + Partizip', q: LVI[lv] >= 2 ? take(pool.perf, 5).concat(take(pool.prt, 5)) : take(pool.perf, 10) });
    B.push({ t: 'Words in German', kind: 'English → German', q: take(pool.mean, 10) });
    B.push({ t: 'Mixed test', kind: 'everything from this chapter', q: DW.quiz.shuffle(take(tq, 4, 2).concat(take(pool.art, 2, 10), take(pool.pres, 2, 10), take(pool.mean, 2, 10)), seed + 9) });
    return { blocks: B.filter(b => b.q.length >= 4), earlier };
  }
  function reviewQuiz(lv, ch, earlier, k) {
    const own = [].concat(...chapterTopics(lv, ch).map(x => x.t.q));
    const mix = DW.quiz.shuffle(earlier, k * 7 + 3).slice(0, 6).concat(DW.quiz.shuffle(own, k * 5 + 1).slice(0, 4));
    return DW.quiz.shuffle(mix, k + 11);
  }

  /* ---------- book exercises (Kursbuch / Übungsbuch) ---------- */
  function bookList(lv, ch, book, st, skill) {
    const ex = (((DW.data.ex[lv] || {})[ch] || {})[book] || []).filter(x => !skill || x[2] === skill || (skill === 'listen' && x[2] === 'video'));
    const ansKey = book === 'UB' ? 'ÜB' : 'KB';
    const A = {}; (((DW.data.answers[lv] || {})[ch] || {})[ansKey] || []).forEach(a => DW.ansLabels(a[0]).forEach(k => { if (!A[k]) A[k] = a[1]; }));
    const done = DW.store.get('exdone', {}), over = DW.store.get('expage', {});
    const trP = ((DW.data.transcripts[lv] || {})[book] || {})[ch];
    const tr = DW.books.nw(lv, book + 'tr', trP);
    const noPdf = ex.length && ex.every(x => x[1] == null);
    const nDone = ex.filter(x => done[`${lv}-${ch}-${book}-${x[0]}`]).length;
    return DW.html`${DW.audio ? DW.audio.strip(lv, ch, book) : ''}${!ex.length ? `<div class="card empty">No ${skill ? SKC[skill][0].slice(3) + ' ' : ''}exercises found for this chapter in the ${book === 'KB' ? 'Kursbuch' : 'Übungsbuch'} — most book tasks are tagged “Practice”.</div>` : ''}<div class="row between"><div class="small muted">${ex.length} exercises · ${ex.filter(x => A[x[0]]).length} with answers in the book · ${nDone} done · “Book p.” is the page number printed in your book</div>
      <div class="row" style="gap:6px">${tr ? `<a class="btn sm ghost" href="${tr}" target="_blank">🎧 Transcripts Kapitel ${ch}</a>` : ''}${lv !== 'A1' && DW.books.files[lv].VID ? `<a class="btn sm ghost" href="${DW.books.nw(lv, 'VID', ((DW.data.transcripts[lv] || {}).VID || {})[ch])}" target="_blank">🎬 Film transcript</a>` : ''}
      <a class="btn sm ghost" href="${DW.books.nw(lv, book + 'ans')}" target="_blank">✔ Answer PDF</a></div></div>
      ${noPdf ? `<div class="card" style="background:var(--warn-soft)">${DW.books.extra && DW.books.extra[lv + book + '2'] ? `The page links stop at chapter 6, but the second half of the book is here: <a class="btn sm" href="${DW.books.url(DW.books.extra[lv + book + '2'])}" target="_blank">📘 Open Übungsbuch A2.2</a>` : `Your ${lv} Übungsbuch PDF ends after chapter 6 (A2.1), so there are no page links here. Answers and listening work.`} In the complete printed A2 book this chapter should be on pages ${[86, 98, 110, 126, 138, 150][ch - 7]}–${[97, 109, 121, 137, 149, 161][ch - 7]} (same layout as the A1 book).${DW.user && DW.user.owner && !(DW.books.extra && DW.books.extra[lv + book + '2']) ? ' If you get the A2.2 PDF, name it A2_Ub2.pdf, put it in Netzwerk/A2 and upload the folder again — it will open from here.' : ''}</div>` : ''}
      <div style="display:flex;flex-direction:column;gap:8px">${ex.map(x => { const k = `${lv}-${ch}-${book}-${x[0]}`, pg = over[k] || x[1], open = st.open[k];
        return `<div class="exlink" style="flex-direction:column;align-items:stretch;${done[k] ? 'background:var(--ok-soft);border-color:var(--ok)' : ''}">
          <div class="row" style="gap:10px"><button class="btn icon sm ${done[k] ? 'primary' : 'ghost'}" data-act="exdone" data-k="${k}" aria-label="Done">${done[k] ? '✓' : ''}</button>
            <b style="min-width:42px">${DW.esc(x[0])}</b>${skillTag(x[2])}<span class="small muted" style="flex:1">${DW.esc(x[3] || '')}</span>
            ${pg ? `<a class="btn sm" href="${DW.books.nw(lv, book, pg)}" target="_blank" title="PDF page ${pg}">📘 Book p. ${pg - DW.data.pageOffset[lv][book]}</a><button class="btn icon ghost sm" data-act="expage" data-k="${k}" data-v="${pg}" title="Wrong page? Correct it">✎</button>${st.editPg === k ? `<label class="row small" style="gap:6px">Printed page <input class="in" type="number" min="1" style="width:90px" value="${pg - DW.data.pageOffset[lv][book]}" data-onchange="expageset" data-k="${k}"></label>` : ''}` : ''}
            ${x[5] && DW.audio ? DW.audio.btn(lv, book, x[5]) : ''}
            ${lv === 'A1' && book === 'KB' && pg ? `<a class="btn sm ghost" href="${DW.books.allango(pg - 1)}" target="_blank" title="Digital book on allango">allango</a>` : ''}
            ${A[x[0]] ? `<button class="btn sm ${open ? 'soft' : 'ghost'}" data-act="exans" data-k="${k}">${open ? 'Hide answer' : 'Answer'}</button>` : `<span class="small muted" title="The book's answer key has nothing for this one — it is an open task (speaking, writing or your own answer)">open task · no key</span>`}
            ${x[2] === 'listen' && tr && !x[5] ? `<a class="btn sm ghost" href="${tr}" target="_blank">Transcript</a>` : ''}</div>
          ${open && A[x[0]] ? `<pre class="ans" style="white-space:pre-wrap;margin:8px 0 0;font-family:inherit;background:var(--soft);border-radius:10px;padding:10px 12px">${DW.ansHtml(A[x[0]])}</pre>` : ''}</div>`; }).join('')}</div>`;
  }

  DW.bookList = bookList;
  DW.bookHandlers = (st, draw) => ({
    exdone: b => { DW.store.update('exdone', d => { d[b.dataset.k] ? delete d[b.dataset.k] : d[b.dataset.k] = 1; return d; }, {}); DW.markStudy(); draw(); },
    exans: b => { st.open[b.dataset.k] = !st.open[b.dataset.k]; draw(); },
    expage: b => { st.editPg = st.editPg === b.dataset.k ? null : b.dataset.k; draw(); },
    expageset: i => { const [lv, , bk] = i.dataset.k.split('-'), off = DW.data.pageOffset[lv][bk], v = +i.value; if (v > 0) DW.store.update('expage', d => { d[i.dataset.k] = v + off; return d; }, {}); st.editPg = null; draw(); }
  });

  /* ---------- left column ---------- */
  function sidebar(st) {
    const chap = DW.store.get('chap', {}), gad = DW.store.get('gadone', {});
    const lvSeg = `<div class="seg" style="display:grid;grid-template-columns:repeat(4,1fr)">${DW.LEVELS.concat('GA').map(l => `<button class="${l === st.lv ? 'on' : ''}" data-act="lv" data-v="${l}" title="${l === 'GA' ? 'Grammatik Aktiv' : l}">${l}</button>`).join('')}</div>`;
    let list;
    if (st.lv === 'GA') {
      list = DW.LEVELS.map(l => `<div class="kicker" style="margin:10px 0 2px">${l}</div>` + DW.data.ga.filter(g => g.lv === l).map(g => { const on = g.n === st.n, d = gad[g.n];
        return `<a href="#/grammar?lv=GA&n=${g.n}" class="${on ? 'on' : ''}"><span class="cbadge" style="background:${d ? 'var(--ok)' : on ? 'var(--wine)' : 'var(--canvas)'};color:${d ? '#fff' : on ? 'var(--on-primary)' : 'var(--ink)'};border:1px solid var(--line)">${d ? '✓' : g.n}</span><span style="min-width:0"><span style="display:block;font-weight:600;font-size:14px;line-height:1.3">${DW.esc(T()['ga' + g.n].t)}</span><span class="small muted">${DW.esc(g.h)}${g.extra ? ' · extra' : ''}</span></span></a>`; }).join('')).join('');
    } else {
      list = (DW.data.chapters[st.lv] || []).map((t, i) => { const n = i + 1, d = chap[`${st.lv}-${n}-g`], on = n === st.ch && !st.n, info = (DW.data.chapinfo[st.lv] || {})[n] || {};
        return `<a href="#/grammar?lv=${st.lv}&ch=${n}" class="${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''}><span class="cbadge" style="background:${d ? 'var(--ok)' : on ? 'var(--wine)' : 'var(--canvas)'};color:${d ? '#fff' : on ? 'var(--on-primary)' : 'var(--ink)'};border:1px solid var(--line)">${d ? '✓' : n}</span><span style="min-width:0"><span style="display:block;font-weight:600;font-size:14px;line-height:1.3">${DW.esc(t)}</span><span class="small muted" style="display:block;line-height:1.35">${DW.esc(info.line || '')}</span></span></a>`; }).join('');
    }
    const extras = st.lv === 'GA' ? '' : `<div class="card" style="padding:14px 16px;display:flex;flex-direction:column;gap:6px;border-top:4px solid var(--acc-5);flex:none"><b style="font-size:16px">Extra · Grammatik Aktiv</b><div class="small muted">Not in Netzwerk — word building, particles, adverbs</div><div class="clist" style="display:flex;flex-direction:column;gap:6px">${DW.data.ga.filter(g => g.extra).map(g => `<a href="#/grammar?lv=GA&n=${g.n}"><span class="cbadge" style="background:var(--lilac);color:var(--ink);border:1px solid var(--line)">${g.n}</span><span><span style="display:block;font-weight:600;font-size:14px">${DW.esc(T()['ga' + g.n].t)}</span><span class="small muted">${g.lv}</span></span></a>`).join('')}</div></div>`;
    const done = st.lv === 'GA' ? Object.keys(gad).length + ' of 80 done' : [...Array(12)].filter((_, i) => chap[`${st.lv}-${i + 1}-g`]).length + ' of 12 done';
    return `
      <div class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px;flex:none">
        <div class="row between"><b style="font-weight:500;font-size:17px">${st.lv === 'GA' ? 'Grammatik Aktiv' : 'Netzwerk chapters'}</b><span class="row" style="gap:8px"><span class="small muted">${done}</span></span></div>
        ${lvSeg}
        <div class="clist" style="display:flex;flex-direction:column;gap:6px">${list}</div>
      </div>${extras}`;
  }


  /* filter box at the top of every grammar page (same pattern as Vocabulary) */
  const KINDS = [['Verbs', ['verb', 'rules-verb', 'modal', 'imp', 'konj', 'passiv', 'vprep']], ['Nouns & articles', ['noun', 'art']], ['Pronouns', ['pron', 'refl', 'rel']],
    ['Adjectives & comparison', ['adj', 'comp']], ['Prepositions', ['prep']], ['Sentences & conjunctions', ['sent', 'conn']]];
  const kindOf = t => { const m = (t && t.mt || [])[0]; const k = KINDS.find(x => x[1].includes(m)); return k ? k[0] : 'Other'; };
  const overview = st => (st.src === 'ga' && st.tab !== 'ex') || st.ch === 'all' || st.lv === 'all';
  const KC = ['#7C3AED', '#2563EB', '#4F46E5', '#BE185D', '#0E7490', '#B45309', '#475569'];
  function kindChips(list, st) {
    const kc = {}; list.forEach(x => { const k = kindOf(x.t); kc[k] = (kc[k] || 0) + 1; });
    const cur = st.kind || 'all';
    const kb = (k, nm, n, col) => `<button class="typechip ${cur === k ? 'on' : ''}" data-act="gkindc" data-v="${k}" style="border-color:${col};${cur === k ? `background:${col};color:#fff` : `background:color-mix(in srgb, ${col} 10%, var(--card));color:var(--ink)`}">${nm} <b>${n}</b></button>`;
    return `<div class="card vfbar"><div class="vf-row2">${kb('all', 'All', list.length, '#334155')}${KINDS.map(k => k[0]).concat('Other').map((k, i) => kc[k] ? kb(k, k, kc[k], KC[i]) : '').join('')}</div></div>`;
  }
  function gbar(st, tabs) {
    // every control is always there; the ones that do nothing in this view are dimmed
    const { lv, ch } = st, ga = st.src === 'ga', ov = overview(st), learn = st.tab === 'learn' || ov, ex = !ov && st.tab === 'ex';
    tabs = [['learn', '① Learn'], ['ex', '② Exercises']];
    const seg = (act, cur, opts, title, on = true) => `<div class="seg${on ? '' : ' gdim'}" title="${title}"${on ? '' : ' aria-disabled="true"'}>${opts.map(o => `<button class="${on && cur === o[0] ? 'on' : ''}" data-act="${act}" data-v="${o[0]}"${on ? '' : ' disabled tabindex="-1"'}>${o[1]}</button>`).join('')}</div>`;
    const dis = on => on ? '' : ' disabled';
    return `
      <div class="sticky-bar vbar"><div class="row">
        ${seg('gsrc', ga ? 'ga' : 'nw', [['nw', 'Netzwerk'], ['ga', 'G. Aktiv']], 'Which book: Netzwerk neu or Grammatik Aktiv')}
        ${true ? `<div class="seg" title="Learn the rules, or practise with exercises from Kursbuch, Übungsbuch, Grammatik Aktiv or the app">${[['learn', '📖 Learn'], ['KB', '✏️ KB'], ['UB', 'ÜB'], ['GA', 'GA'], ['X', 'Extra']].map(o => `<button title="${{ learn: 'Learn the rules', KB: 'Exercises · Kursbuch', UB: 'Exercises · Übungsbuch', GA: 'Exercises · Grammatik Aktiv', X: 'Extra exercises in the app' }[o[0]]}" class="${(st.mode || 'topics') !== 'topics' ? '' : (o[0] === 'learn' ? st.tab !== 'ex' : st.tab === 'ex' && st.sub === o[0]) ? 'on' : ''}" data-act="gtab" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`
          : seg('gtab', 'learn', [['learn', '📖 Learn'], ['KB', '✏️ KB'], ['UB', 'ÜB'], ['GA', 'GA'], ['X', 'Extra']], 'Choose one Netzwerk chapter to use these', false)}
        <button class="chip${st.gcomp ? ' on' : ''}${learn || st.mode === 'review' ? '' : ' gdim'}" data-act="gcomp" data-v="${st.gcomp ? '0' : '1'}" title="Compact shows only the rules"${dis(learn || st.mode === 'review')}>${st.gcomp ? '▭ Compact' : '▤ Full'}</button>
        <button class="chip${!ga && ov ? '' : ' gdim'}" data-act="gby" data-v="${st.gby === 'kind' ? 'chapter' : 'kind'}" title="Group the topics by chapter or by kind (with All chapters / All levels)"${dis(!ga && ov)}>${st.gby === 'kind' ? '◫ by kind' : '☰ by chapter'}</button>
        <select class="in" data-onchange="glv" aria-label="Level">${DW.LEVELS.map(l => `<option ${l === lv ? 'selected' : ''}>${l}</option>`).join('')}<option value="all" ${lv === 'all' ? 'selected' : ''}>All levels</option></select>
        <select class="in${lv === 'all' ? ' gdim' : ''}" data-onchange="gch" aria-label="Chapter"${dis(lv !== 'all')}><option value="all" ${ch === 'all' || lv === 'all' ? 'selected' : ''}>All chapters</option>${(DW.data.chapters[lv] || []).map((t, i) => `<option value="${i + 1}" ${ch === i + 1 ? 'selected' : ''}>Kapitel ${i + 1} · ${DW.esc(t)}</option>`).join('')}</select>
        <input class="in${learn ? '' : ' gdim'}" type="search" placeholder="Search topics…" value="${DW.esc(st.gq || '')}" data-oninput="gq" aria-label="Search topics"${dis(learn)}>
        <span data-trslot class="trslot"></span>
      </div></div>`;
  }


  /* ---------- the topics on screen (level / chapter / book / kind) ---------- */
  function scopeTopics(st) {
    const lvs = st.lv === 'all' ? DW.LEVELS : [st.lv], ga = st.src === 'ga', seen = new Set();
    let items = [];
    if (DW.LEVELS.includes(st.lv) && st.ch !== 'all') {
      if (ga) items = DW.data.ga.filter(g => g.nw.includes(`${st.lv}-${st.ch}`) && T()['ga' + g.n]).map(g => ({ id: 'ga' + g.n, t: T()['ga' + g.n], lvl: g.lv }));
      else items = chapterTopics(st.lv, st.ch).map(x => Object.assign({ lvl: st.lv, ch: st.ch }, x));
    } else if (ga) items = DW.data.ga.filter(g => lvs.includes(g.lv) && T()['ga' + g.n]).map(g => ({ id: 'ga' + g.n, t: T()['ga' + g.n], lvl: g.lv }));
    else lvs.forEach(l => { for (let c = 1; c <= 12; c++) chapterTopics(l, c).forEach(x => { if (!seen.has(x.id)) { seen.add(x.id); items.push(Object.assign({ ch: c, lvl: l }, x)); } }); });
    if (st.kind && st.kind !== 'all') items = items.filter(x => kindOf(x.t) === st.kind);
    return items;
  }
  const allTopicIds = () => Object.keys(T()).filter(id => T()[id] && T()[id].t);
  function modeTabs(st) {
    const n = Object.keys(memOf()).filter(id => T()[id]).length, m = st.mode || 'topics';
    const tabs = [['topics', '📖 Topics', 'learn & exercises'], ['review', '🔁 Review', (d => d ? '⏰ ' + d + ' due · ' : '')(Object.keys(memOf()).filter(id => T()[id] && DW.srs.isDue('g:' + id, memOf()[id])).length) + n + ' memorised'], ['prac', '🧩 Practice', 'quiz yourself']];
    return `<div role="tablist" class="vtabs gtabs">${tabs.map(t => `<button role="tab" class="tabbtn ${m === t[0] ? 'on' : ''}" data-act="gmode" data-v="${t[0]}">${t[1]}<br><span class="small" style="font-weight:500">${t[2]}</span></button>`).join('')}</div>`;
  }
  // questions for one topic: fill the gap (all topics) + choose the form / word order (Grammatik Aktiv sets)
  function topicQs(id, kind) {
    const t = T()[id] || {}, n = gaNum(id), S = n ? DW.quiz.gaSets(n) : { mc: [], wo: [] };
    return kind === 'fill' ? (t.q || []) : kind === 'mc' ? S.mc : kind === 'wo' ? S.wo : (t.q || []).concat(S.mc, S.wo);
  }
  // where each Netzwerk topic is taught: id -> [[lv, ch, book name]]
  let NWIDX = null;
  const nwIdx = () => { if (NWIDX) return NWIDX; NWIDX = {}; const G = DW.data.nwgram;
    DW.LEVELS.forEach(l => Object.keys(G[l] || {}).sort((a, b) => a - b).forEach(c => (G[l][c] || []).forEach(([name, id]) => { (NWIDX[id] = NWIDX[id] || []).push([l, +c, name]); })));
    return NWIDX; };
  // which book a memorised topic belongs to: where you pressed the button (old ticks: Netzwerk if Netzwerk teaches it)
  const memSrc = id => DW.store.get('gmemsrc', {})[id] || (nwIdx()[id] ? 'nw' : 'ga');
  const brief = t => { const s = String(t.en || '').replace(/\s+/g, ' ').trim(), m = s.match(/^.*?[.!?](?=\s|$)/); return (m ? m[0] : s).slice(0, 220); };
  function reviewBody(st) {
    const mem = memOf(), ids = Object.keys(mem).filter(id => T()[id]);
    if (!ids.length) return `<div class="card empty">Nothing memorised yet. Open a topic and press <b>✓ Memorised?</b> when you know the rule — a short summary of it comes here for review.</div>`;
    const nw = ids.filter(id => memSrc(id) === 'nw').sort((a, b) => { const x = (nwIdx()[a] || [['B1', 99]])[0], y = (nwIdx()[b] || [['B1', 99]])[0]; return LVI[x[0]] - LVI[y[0]] || x[1] - y[1]; });
    const ga = ids.filter(id => memSrc(id) === 'ga').sort((a, b) => gaNum(a) - gaNum(b));
    const dueFirst = l => l.filter(id => DW.srs.isDue('g:' + id, mem[id])).concat(l.filter(id => !DW.srs.isDue('g:' + id, mem[id])));
    nw.splice(0, nw.length, ...dueFirst(nw)); ga.splice(0, ga.length, ...dueFirst(ga));
    const nDue = ids.filter(id => DW.srs.isDue('g:' + id, mem[id])).length;
    const card = (id, book) => { const t = T()[id], open = st.open['rv-' + id], n = gaNum(id), where = nwIdx()[id] || [], due = DW.srs.isDue('g:' + id, mem[id]);
      const tags = book === 'nw' ? where.slice(0, 3).map(([l, c]) => `<span class="rv-ch">${l} K${c}</span>`).join('') : n ? `<span class="rv-ch">GA ${n}</span>` : '';
      return `<section class="card rvrow${open ? ' open' : ''}">
        <button class="rv-head" data-act="rvopen" data-id="${id}" aria-expanded="${open ? 'true' : 'false'}">
          <span class="rv-title"><b>${DW.esc(t.t)}</b> <span class="small muted">${DW.esc(t.de)}</span></span>
          <span class="rv-tags">${due ? '<span class="rv-due">⏰ due</span>' : `<span class="small muted">${DW.srs.label('g:' + id, mem[id])}</span>`}${lvTag(t.lv)}${tags}<span class="rv-arrow">${open ? '▴' : '▾'}</span></span>
          <span class="rv-brief">${DW.esc(brief(t))}</span>
          ${t.ex && t.ex[0] ? `<span class="rv-ex">${DW.esc(t.ex[0][0])} <i>— ${DW.esc(t.ex[0][1])}</i></span>` : ''}
        </button>
        ${open ? `<div class="rv-full">${topicCard(id, book === 'nw' ? where.map(x => x[2]) : null, null, 0)}
          <div class="row rv-srs"><span class="small muted">Did you still know this rule?</span><button class="btn sm primary" data-act="gsrsok" data-id="${id}">✓ I knew it</button><button class="btn sm" data-act="gsrsbad" data-id="${id}">✗ Not really</button></div></div>` : ''}</section>`; };
    const part = (title, sub, list, book, col) => `<div class="rv-part" style="--c:${col}"><h3 class="rv-ph">${title} <span class="small muted">${list.length} memorised · ${sub}</span></h3>
      ${list.length ? list.map(id => card(id, book)).join('') : `<div class="card empty small">No ${book === 'nw' ? 'Netzwerk' : 'Grammatik Aktiv'} rules memorised yet.</div>`}</div>`;
    return `<div class="small muted">A short summary of every rule you memorised. Click one to open the full rule. ${nDue ? `<b class="rv-due">⏰ ${nDue} due today</b> — they are at the top; open one and say if you still knew it.` : 'Nothing is due today — rules come back after 1, 3, 7, 14, 30 and 90 days.'}</div>
      ${part('📘 Netzwerk', 'in chapter order', nw, 'nw', 'var(--acc-2)')}
      ${part('📕 Grammatik Aktiv', 'in book order', ga, 'ga', 'var(--acc-5)')}`;
  }
  // Practice pool: Netzwerk topics + the Grammatik Aktiv chapters for the same chapters, both books together
  function chaptersOf(st) {
    const lvs = st.lv === 'all' ? DW.LEVELS : DW.LEVELS.includes(st.lv) ? [st.lv] : ['A1'], out = [];
    lvs.forEach(l => { if (st.ch !== 'all' && st.lv !== 'all') out.push([l, +st.ch]); else for (let c = 1; c <= (DW.data.chapters[l] || []).length; c++) out.push([l, c]); });
    return out;
  }
  function unionIds(st) {
    const chs = chaptersOf(st), keys = new Set(chs.map(([l, c]) => l + '-' + c)), ids = new Set();
    chs.forEach(([l, c]) => chapterTopics(l, c).forEach(x => ids.add(x.id)));
    DW.data.ga.forEach(g => { if (!T()['ga' + g.n]) return; if (g.nw.some(k => keys.has(k)) || (st.ch === 'all' || st.lv === 'all') && chs.some(([l]) => l === g.lv)) ids.add('ga' + g.n); });
    let list = [...ids];
    if (st.kind && st.kind !== 'all') list = list.filter(id => kindOf(T()[id]) === st.kind);
    return list;
  }
  const XC = new Map();
  function extraQs(st) {   // the app's Extra blocks: articles, plurals, verb forms, words
    return [].concat(...chaptersOf(st).map(([l, c]) => { const k = l + '-' + c;
      if (!XC.has(k)) XC.set(k, [].concat(...extraBlocks(l, c).blocks.filter(b => !/^Grammar mix|^Mixed test/.test(b.t)).map(b => b.q)));
      return XC.get(k); }));
  }
  function pracBody(st) {
    const scope = st.pscope === 'mem' ? 'mem' : 'all', kind = st.pkind || 'mix', mem = memOf();
    const memIds = Object.keys(mem).filter(id => T()[id]), ids = scope === 'mem' ? memIds : unionIds(st);
    let pool = kind === 'extra' ? [] : [].concat(...ids.map(id => topicQs(id, kind)));
    if (scope === 'all' && (kind === 'mix' || kind === 'extra')) { const xq = extraQs(st); pool = pool.concat(kind === 'mix' ? DW.quiz.shuffle(xq, 5).slice(0, Math.max(10, Math.round(pool.length / 3))) : xq); }
    const qs = DW.quiz.shuffle(pool, (st.pk || 0) * 17 + ids.length + kind.length).slice(0, 10);
    st._pq = qs;
    const K = [['mix', '🎲 Mixed'], ['fill', '✏️ Fill the gap'], ['mc', '🔘 Choose the form'], ['wo', '🔀 Word order'], ['extra', '📚 Words & forms']];
    const where = st.lv === 'all' ? 'all levels' : st.ch === 'all' ? st.lv + ' · all chapters' : `${st.lv} · Kapitel ${st.ch}`;
    return `<div class="row between" style="gap:8px">
        <div class="seg"><button class="${scope === 'all' ? 'on' : ''}" data-act="pscope" data-v="all" title="Netzwerk topics + the Grammatik Aktiv chapters for them + the app's Extra exercises">📚 Netzwerk + GA + Extra · ${where}</button><button class="${scope === 'mem' ? 'on' : ''}" data-act="pscope" data-v="mem">✓ Memorised · ${memIds.length}</button></div>
        <div class="seg">${K.filter(k => scope === 'all' || k[0] !== 'extra').map(k => `<button class="${kind === k[0] ? 'on' : ''}" data-act="pkind" data-v="${k[0]}">${k[1]}</button>`).join('')}</div></div>
      <section class="card" style="display:flex;flex-direction:column;gap:8px"><div class="row between"><h3>🧩 ${K.find(k => k[0] === kind)[1].slice(3)} · ${qs.length} questions <span class="small muted">from ${pool.length} questions · ${ids.length} grammar topic${ids.length === 1 ? '' : 's'}${scope === 'all' ? ' (Netzwerk + Grammatik Aktiv) + Extra' : ''}</span></h3><button class="btn sm primary" data-act="pnew">New set</button></div>
        ${qs.length ? DW.quiz.view('Q' + (st.pk || 0) + kind + scope, qs, st) : `<div class="card empty">${scope === 'mem' && !ids.length ? 'Nothing memorised yet — press ✓ Memorised? on a topic first.' : 'No questions of this type here.'}${kind !== 'mix' ? ' <button class="btn sm primary" data-act="pkind" data-v="mix">Try Mixed</button>' : ''}</div>`}
        <div class="small muted">Pick level and chapter above. Kursbuch and Übungsbuch tasks are in your books (Topics → KB / ÜB, with answers) — here you get the app's own questions for the same chapter.</div></section>`;
  }

  /* ---------- overview: Grammatik Aktiv in book order, or Netzwerk topics by chapter / by kind ---------- */
  function allMain(st) {
    const lvs = st.lv === 'all' ? DW.LEVELS : [st.lv], ga = st.src === 'ga', seen = new Set();
    let items = [];
    const gaCh = ga && st.lv !== 'all' && st.ch !== 'all' ? `${st.lv}-${st.ch}` : '';
    if (ga) items = DW.data.ga.filter(g => (gaCh ? g.nw.includes(gaCh) : lvs.includes(g.lv)) && T()['ga' + g.n]).map(g => ({ id: 'ga' + g.n, names: null, t: T()['ga' + g.n], lvl: g.lv, n: g.n }));
    else lvs.forEach(l => { const n = (DW.data.chapters[l] || []).length; for (let c = 1; c <= n; c++) chapterTopics(l, c).forEach(x => { if (!seen.has(x.id)) { seen.add(x.id); items.push(Object.assign({ ch: c, lvl: l }, x)); } }); });
    const total = items.length, kindRow = kindChips(items, st);
    if (st.kind && st.kind !== 'all') items = items.filter(x => kindOf(x.t) === st.kind);
    const groups = [];
    if (ga && gaCh) { if (items.length) groups.push([`Grammatik Aktiv for ${st.lv} · Kapitel ${st.ch}`, items]); }
    else if (ga) lvs.forEach(l => { const g = items.filter(x => x.lvl === l); if (g.length) groups.push([`${l} · Grammatik Aktiv ${g[0].n}–${g[g.length - 1].n}`, g]); });
    else if (st.gby === 'kind') KINDS.map(k => k[0]).concat('Other').forEach(k => { const g = items.filter(x => kindOf(x.t) === k); if (g.length) groups.push([k, g]); });
    else lvs.forEach(l => { for (let c = 1; c <= 12; c++) { const g = items.filter(x => x.lvl === l && x.ch === c); if (g.length) groups.push([`${l} · Kapitel ${c} · ${DW.chapterTitle(l, c)}`, g]); } });
    let i = 0;
    const body = groups.length ? groups.map(([h, g]) => `<h3 class="gsec">${DW.esc(h)} <span class="small muted">${g.length} topic${g.length > 1 ? 's' : ''}</span></h3>` + g.map(x => topicCard(x.id, x.names, x.lvl, ga ? x.n : ++i)).join('')).join('')
      : '<div class="card empty">No topics of this kind here.</div>';
    const title = ga ? `Grammatik Aktiv · ${st.lv === 'all' ? 'all levels' : st.lv}` : `${st.lv === 'all' ? 'All levels' : st.lv} · All chapters`;
    const cs = st.lv === 'all' ? '' : `<a class="vb-ic" href="#/cheats?lv=${st.lv}" title="Cheat sheet for ${st.lv}" aria-label="Cheat sheet">📄</a>`;
    const lvInfo = st.lv === 'all' ? '' : `<button type="button" class="vb-info" onclick="var p=this.closest('.band').querySelector('.vb-pop');p.hidden=!p.hidden">ⓘ What's in ${st.lv}</button>`;
    const pop = st.lv === 'all' ? '' : `<div class="vb-pop" hidden><div class="row" style="gap:6px">${(DW.data.chapters[st.lv] || []).map((t, i) => `<a class="bandtopic" style="text-decoration:none" href="#/grammar?${ga ? 'src=ga&' : ''}lv=${st.lv}&ch=${i + 1}">K${i + 1} · ${DW.esc(t)}</a>`).join('')}</div></div>`;
    const band = gaCh ? DW.chapterBand(st.lv, +st.ch, 'grammar').replace('<h1>', '<h1>GA · ')
      : `<section class="band vband" data-slim="1"><h1>${title}</h1><span class="vb-count">${items.length === total ? total : items.length + ' of ' + total} topics</span><span class="vb-right">${lvInfo}${cs}</span>${pop}</section>`;
    const mode = st.mode || 'topics';
    return DW.html`${band}
      ${gbar(st, [['learn', '① Learn'], ['ga', '② Grammatik Aktiv'], ['ex', '③ Exercises']])}
      ${kindRow}
      ${modeTabs(st)}
      <div style="display:flex;flex-direction:column;gap:16px">${mode === 'review' ? reviewBody(st) : mode === 'prac' ? pracBody(st) : body}</div>`;
  }

  /* ---------- Netzwerk chapter page ---------- */
  function chapterMain(st) {
    const { lv, ch } = st, chap = DW.store.get('chap', {}), xb = DW.store.get('xblocks', {});
    const tops = chapterTopics(lv, ch), info = (DW.data.chapinfo[lv] || {})[ch] || {};
    const gaList = [...new Set(tops.map(x => x.t.ga).filter(Boolean).concat(info.ga || []))].sort((a, b) => a - b);
    const tabs = [['learn', '① Learn'], ['ga', '② Grammatik Aktiv'], ['ex', '③ Exercises']];
    let body = ''; st._subseg = '';
    if (st.tab === 'learn') {
      const L = DW.data.links;
      const kt = st.kind && st.kind !== 'all' ? tops.filter(x => kindOf(x.t) === st.kind) : tops;
      body = (kt.length ? '' : '<div class="card empty">No topic of this kind in this chapter. <button class="btn sm primary" data-act="gkindc" data-v="all">Show all</button></div>') + kt.map((x, i) => topicCard(x.id, x.names, lv, i + 1)).join('') + `<section class="grid g2">
        <a class="card" href="${L.nicosweg[lv]}" target="_blank" rel="noopener"><span class="tag" style="background:#E11D48;color:#fff">DW</span> <b>Nicos Weg ${lv}</b><div class="small muted">Free video course by Deutsche Welle ↗</div></a>
        <a class="card" href="${L.vhs}" target="_blank" rel="noopener"><span class="tag" style="background:#0369A1;color:#fff">VHS</span> <b>VHS Lernportal</b><div class="small muted">Sign in first, then open Deutsch ${lv} ↗</div></a></section>`;
    } else if (st.tab === 'ga') {
      body = `<div class="small muted">Grammatik Aktiv chapters that match Kapitel ${ch}. Read the explanation in the app, then do the book pages.</div>` + gaList.map(n => { const g = gaOf(n), t = T()['ga' + n];
        return `<div class="card row" style="gap:14px;align-items:flex-start"><span class="cbadge" style="background:var(--lilac);color:var(--wine);width:44px;height:44px;font-size:16px">${n}</span>
          <div style="flex:1 1 360px"><div class="row" style="gap:8px"><b style="font-size:17px">${DW.esc(t.t)}</b>${lvTag(g.lv)}${LVI[g.lv] > LVI[lv] ? '<span class="tag" style="background:#FEF3C7;color:#92400E">⚡ Netzwerk is ahead here</span>' : ''}</div>
            <div class="small muted">Book chapter: “${DW.esc(g.h)}” · ${DW.esc(t.de)}</div><div style="margin-top:6px">${DW.esc(t.en.split('. ').slice(0, 2).join('. '))}.</div></div>
          <div style="display:flex;flex-direction:column;gap:6px"><a class="btn sm primary" href="#/grammar?lv=GA&n=${n}">Open in app</a><a class="btn sm" href="${DW.books.ga(g.pdf)}" target="_blank">📕 Book p. ${g.pdf + 2}</a><a class="btn sm ghost" href="${DW.books.ga(g.loes)}" target="_blank">✔ Answers</a></div></div>`; }).join('');
    } else {
      const subs = [['KB', 'Kursbuch'], ['UB', 'Übungsbuch'], ['GA', 'Grammatik Aktiv'], ['X', 'Extra (app practice)']];
      let sub = '';
      if (st.sub === 'KB' || st.sub === 'UB') sub = bookList(lv, ch, st.sub, st);
      else if (st.sub === 'GA') sub = gaList.map(n => { const g = gaOf(n), t = T()['ga' + n], id = 'ga-' + n;
        return `<section class="card" style="display:flex;flex-direction:column;gap:8px"><div class="row between"><h3>GA ${n} · ${DW.esc(t.t)}</h3><span class="row" style="gap:6px"><a class="btn sm" href="${DW.books.ga(g.pdf + 1)}" target="_blank">📕 Exercises p. ${g.pdf + 3}</a><a class="btn sm ghost" href="${DW.books.ga(g.loes)}" target="_blank">✔ Answers p. ${g.loes + 2}</a></span></div>
          <div class="small muted">Do the book page first, then check yourself here:</div>${DW.quiz.view(id, t.q, st)}</section>`; }).join('');
      else {
        const X = extraBlocks(lv, ch); st._blocks = X.blocks; st._earlier = X.earlier;
        const done = X.blocks.filter((b, i) => xb[`${lv}-${ch}-${i}`]).length, B = X.blocks[st.blk] || X.blocks[0];
        sub = `<div class="row between"><b>${done} of ${X.blocks.length} blocks done</b><button class="btn sm ${st.blk === 'R' ? 'primary' : ''}" data-act="blk" data-i="R">🔁 Review quiz (mixes older chapters)</button></div>
          <div class="grid g5">${X.blocks.map((b, i) => { const d = xb[`${lv}-${ch}-${i}`]; return `<button class="block ${d ? 'done' : ''} ${i === st.blk ? 'on' : ''}" data-act="blk" data-i="${i}"><div class="row between small"><b>BLOCK ${i + 1}</b><b>${d ? '✓' : ''}</b></div><div style="font-weight:700">${DW.esc(b.t)}</div><div class="small muted">${b.q.length} q · ${DW.esc(b.kind)}</div></button>`; }).join('')}</div>
          <div style="background:var(--soft);border-radius:14px;padding:14px 18px">${st.blk === 'R'
            ? `<h3>Review quiz ${st.rk + 1}</h3><div class="small muted">6 questions from earlier chapters + 4 from this one. <button class="btn sm ghost" data-act="rnew">New set</button></div>${DW.quiz.view('R' + st.rk, reviewQuiz(lv, ch, X.earlier, st.rk), st)}`
            : `<h3>Block ${st.blk + 1} · ${DW.esc(B.t)}</h3>${DW.quiz.view('x' + st.blk, B.q, st)}`}</div>`;
      }
      body = sub;
    }
    return DW.html`${DW.chapterBand(lv, ch, 'grammar')}
      ${gbar(st, tabs)}
      ${st.tab === 'learn' || (st.mode || 'topics') !== 'topics' ? kindChips(st.src === 'ga' ? scopeTopics(Object.assign({}, st, { kind: 'all' })) : tops, st) : kindChips(tops, st).replace('class="card vfbar"', 'class="card vfbar gdim" aria-disabled="true"')}
      ${modeTabs(st)}
      <div style="display:flex;flex-direction:column;gap:16px">${st.mode === 'review' ? reviewBody(st) : st.mode === 'prac' ? pracBody(st) : body}</div>`;
  }

  /* ---------- Grammatik Aktiv chapter page ---------- */
  function gaMain(st) {
    const g = gaOf(st.n), id = 'ga' + st.n, t = T()[id], d = DW.store.get('gadone', {})[st.n];
    return DW.html`<section class="band vband" data-slim="1"><h1>${DW.esc(t.t)}</h1><span class="vb-count">GA ${g.n} · ${g.lv}${g.extra ? ' · extra' : ''}</span>
        <span class="vb-right"><button type="button" class="vb-info" onclick="var p=this.closest('.band').querySelector('.vb-pop');p.hidden=!p.hidden">ⓘ Info</button><a class="vb-ic" href="${DW.books.ga(g.pdf)}" target="_blank" title="Open in book (p. ${g.pdf + 2})" aria-label="Open in book">📕</a><a class="vb-ic" href="${DW.books.ga(g.loes)}" target="_blank" title="Answers (p. ${g.loes + 2})" aria-label="Answers">✔</a><button class="vb-ic${d ? ' on' : ''}" data-act="gadone" title="${d ? 'Done — click to undo' : 'Mark done'}" aria-label="Mark done">✓</button></span>
        <div class="vb-pop" hidden><div>Book: “${DW.esc(g.h)}” — ${DW.esc(t.de)}</div><div class="row" style="gap:6px;margin-top:6px">${g.nw.map(r => { const [l, c] = r.split('-'); return `<a class="bandtopic" style="text-decoration:none" href="#/grammar?lv=${l}&ch=${c}">Netzwerk ${l} K${c}</a>`; }).join('')}</div></div></section>
      ${topicCard(id, null, null, 0)}
      <section class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row between"><h2>Practice</h2><span class="row" style="gap:6px"><a class="btn sm" href="${DW.books.ga(g.pdf + 1)}" target="_blank">📕 Book exercises (p. ${g.pdf + 3})</a><a class="btn sm ghost" href="${DW.books.ga(g.loes)}" target="_blank">✔ Book answers (p. ${g.loes + 2})</a></span></div>
        <div class="small muted">Do the book page first, then these three sets — they are my own exercises in the same style, checked here.</div>
        <div class="tabs2">${[['ga', '① Fill the gap'], ['gm', '② Choose the right form'], ['gw', '③ Word order & rewrite']].map(x => `<button class="${(st.gset || 'ga') === x[0] ? 'on' : ''}" data-act="gset" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
        ${(() => { const k = st.gset || 'ga', S = DW.quiz.gaSets(st.n); return DW.quiz.view(k + '-' + st.n, k === 'ga' ? t.q : k === 'gm' ? S.mc : S.wo, st); })()}</section>
      <div class="row between"><a class="btn ghost" href="#/grammar?lv=GA&n=${Math.max(1, st.n - 1)}">← GA ${Math.max(1, st.n - 1)}</a><a class="btn ghost" href="#/grammar?lv=GA&n=${Math.min(80, st.n + 1)}">GA ${Math.min(80, st.n + 1)} →</a></div>`;
  }

  DW.page('grammar', {
    title: 'Grammar',
    render(el, params) {
      const cur = DW.current(), ui = DW.store.get('grammarUI', {});
      let jump = null; if (params.tab && params.tab.includes('#')) { [params.tab, jump] = params.tab.split('#'); }
      const st = { lv: params.lv || (params.src ? ui.lv : '') || ui.lv || cur.lv, ch: params.ch === 'all' || params.lv === 'all' ? 'all' : +(params.ch || cur.ch), gby: ui.gby || 'chapter', gcomp: !!ui.gcomp, src: params.src === 'ga' ? 'ga' : 'nw', kind: ui.kind || 'all', n: +(params.n || ui.n || 0), tab: ((params.tab || ui.tab) === 'ex' ? 'ex' : 'learn'), sub: params.sub || ui.sub || 'KB', blk: 0, rk: 0, ans: {}, checked: {}, open: {}, mode: params.mode || ui.mode || 'topics', rscope: ui.rscope || 'sel', pscope: ui.pscope || 'sel', pkind: ui.pkind || 'mix', pk: 0 };
      if (st.src === 'ga' && (st.lv === 'GA' || !st.lv)) st.lv = 'A1';
      if (st.lv === 'GA' && !st.n) st.n = 1;
      if (st.lv !== 'GA') st.n = 0;
      const save = () => DW.store.set('grammarUI', { lv: st.lv === 'GA' ? ui.lv : st.lv, n: st.n, tab: st.tab, sub: st.sub, gby: st.gby, kind: st.kind, gcomp: st.gcomp, mode: st.mode, rscope: st.rscope, pscope: st.pscope, pkind: st.pkind });
      function draw() {
        save();
        const g = st.lv === 'GA' ? DW.data.ga[st.n - 1] : null;
        const ov = st.lv !== 'GA' && overview(st);
        const head = DW.colHead(g ? { book: 'Grammatik Aktiv', kind: 'Level ' + g.lv, num: st.n, name: (T()['ga' + st.n] || {}).t } : ov ? { book: st.src === 'ga' ? 'Grammatik Aktiv' : 'Netzwerk neu', kind: 'Grammar', num: '', name: 'Overview' } : { book: 'Netzwerk neu ' + st.lv, kind: 'Grammar', num: st.ch, name: DW.chapterTitle(st.lv, st.ch) });
        const sideSt = Object.assign({}, st, { lv: st.src === 'ga' ? 'GA' : st.lv === 'all' ? 'A1' : st.lv });
        el.innerHTML = DW.withCol(head, DW.colMini() ? '' : sidebar(sideSt), st.lv === 'GA' ? gaMain(st) : ov ? allMain(st) : chapterMain(st));
        el.classList.toggle('gcompact', !!st.gcomp);
      }
      const qsFor = id => {
        if (id.startsWith('Q')) return st._pq || [];
        if (id.startsWith('V')) return st._rq || [];
        if (id.startsWith('T-')) return topicQs(id.slice(2), 'mix');
        if (id.startsWith('ga-')) return T()['ga' + id.slice(3)].q;
        if (id.startsWith('gm-')) return DW.quiz.gaSets(+id.slice(3)).mc;
        if (id.startsWith('gw-')) return DW.quiz.gaSets(+id.slice(3)).wo;
        if (id.startsWith('R')) return reviewQuiz(st.lv, st.ch, st._earlier || [], +id.slice(1));
        return (st._blocks[+id.slice(1)] || {}).q || [];
      };
      DW.bind(el, Object.assign(DW.bookHandlers(st, draw), DW.quiz.handlers(st, draw, qsFor, id => {
        if (id.startsWith('x')) DW.store.update('xblocks', g => { g[`${st.lv}-${st.ch}-${id.slice(1)}`] = 1; return g; }, {});
        if (/^g[amw]-/.test(id) && st.lv === 'GA') DW.store.update('gadone', g => { g[st.n] = 1; return g; }, {});
      }), {
        lv: b => DW.go('grammar', b.dataset.v === 'GA' ? { lv: 'GA', n: st.n || 1 } : { lv: b.dataset.v, ch: b.dataset.v === cur.lv ? cur.ch : 1 }),
        tab: b => { st.tab = b.dataset.v; draw(); },
        glv: s => DW.go('grammar', st.src === 'ga' ? { src: 'ga', lv: s.value, ch: 'all' } : s.value === 'all' ? { lv: 'all', ch: 'all' } : st.ch === 'all' ? { lv: s.value, ch: 'all' } : { lv: s.value, ch: s.value === cur.lv ? cur.ch : 1 }),
        gsrc: b => { st.tab = st.mode === 'topics' ? 'learn' : st.tab; save(); DW.go('grammar', b.dataset.v === 'ga' ? { src: 'ga', lv: DW.LEVELS.includes(st.lv) || st.lv === 'all' ? st.lv : 'A1', ch: st.lv === 'all' ? 'all' : st.ch, tab: 'learn' } : { lv: DW.LEVELS.includes(st.lv) ? st.lv : cur.lv, ch: st.lv === 'all' ? 'all' : st.ch, tab: 'learn' }); },
        gkind: s => { st.kind = s.value; draw(); },
        gkindc: b => { st.kind = b.dataset.v; draw(); },
        gcomp: b => { st.gcomp = b.dataset.v === '1'; draw(); },
        gtab: b => {
          const v = b.dataset.v; st.mode = 'topics';
          if (v === 'learn') { st.tab = 'learn'; return draw(); }
          if (st.lv === 'all' || st.ch === 'all') {   // exercises belong to one chapter: open the current one
            const L = st.lv === 'all' ? cur.lv : st.lv, C = st.ch === 'all' ? (L === cur.lv ? cur.ch : 1) : st.ch;
            st.mode = 'topics'; save();
            return DW.go('grammar', Object.assign(st.src === 'ga' ? { src: 'ga' } : {}, { lv: L, ch: C, tab: 'ex', sub: v, mode: 'topics' }));
          }
          st.tab = 'ex'; st.sub = v; draw();
        },
        gmode: b => { st.mode = b.dataset.v; if (st.mode !== 'topics' && st.tab === 'ex' && st.src === 'ga') st.tab = 'learn'; draw(); },
        gsrsok: b => { const id = b.dataset.id, d = DW.srs.pass('g:' + id, memOf()[id]); st.open['rv-' + id] = 0; DW.toast('Next review in ' + d + ' day' + (d > 1 ? 's' : '')); DW.markStudy(); draw(); },
        gsrsbad: b => { DW.srs.fail('g:' + b.dataset.id); DW.toast('Back tomorrow'); DW.markStudy(); draw(); },
        gmem: b => { const id = b.dataset.id; DW.store.update('gmem', m => { if (m[id]) delete m[id]; else m[id] = Date.now(); return m; }, {}); if (!memOf()[id]) DW.srs.remove('g:' + id); DW.store.update('gmemsrc', m => { if (memOf()[id]) m[id] = st.lv === 'GA' || st.src === 'ga' ? 'ga' : 'nw'; else delete m[id]; return m; }, {}); if (memOf()[id]) DW.markStudy(); DW.toast(memOf()[id] ? 'Memorised · find it in Review' : 'Back to learning'); draw(); },
        rscope: b => { st.rscope = b.dataset.v; draw(); },
        rqnew: () => { st.rk = (st.rk || 0) + 1; draw(); },
        rvopen: b => { st.open['rv-' + b.dataset.id] = !st.open['rv-' + b.dataset.id]; draw(); },
        rvtest: b => { st.open['rt-' + b.dataset.id] = !st.open['rt-' + b.dataset.id]; draw(); },
        pscope: b => { st.pscope = b.dataset.v; if (st.pscope === 'mem' && st.pkind === 'extra') st.pkind = 'mix'; st.pk++; draw(); },
        pkind: b => { st.pkind = b.dataset.v; st.pk++; draw(); },
        pnew: () => { st.pk++; draw(); },
        gch: s => DW.go('grammar', Object.assign(st.src === 'ga' ? { src: 'ga' } : {}, { lv: st.lv, ch: s.value })),
        gq: i => { st.gq = i.value; const q = i.value.trim().toLowerCase(); el.querySelectorAll('section.topic').forEach(c => { c.style.display = !q || c.textContent.toLowerCase().includes(q) ? '' : 'none'; }); },
        sub: b => { st.sub = b.dataset.v; draw(); },
        blk: b => { st.blk = b.dataset.i === 'R' ? 'R' : +b.dataset.i; draw(); },
        rnew: () => { st.rk++; draw(); },
        gset: b => { st.gset = b.dataset.v; draw(); },
        gby: b => { st.gby = b.dataset.v; draw(); },
        colmini: () => { DW.toggleColMini(); draw(); },
        mt: b => DW.master.open(b.dataset.v.split(',').filter(Boolean)),
        banddone: b => DW.bandDone(b, draw),
        gdone: () => { DW.store.update('chap', c => { const k = `${st.lv}-${st.ch}-g`; c[k] = c[k] ? 0 : 1; return c; }, {}); draw(); },
        gadone: () => { DW.store.update('gadone', g => { g[st.n] ? delete g[st.n] : g[st.n] = 1; return g; }, {}); draw(); }
      }));
      draw();
      if (jump) setTimeout(() => { const t = document.getElementById(jump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    }
  });
})();
