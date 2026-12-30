/* ============================================================
   CHEAT SHEETS — "remember at a glance", one page per chapter, a level sheet,
   and the printable master table (#/cheats?master=1).
   Built from data/topics-*.js, data/nwgram.js, the vocabulary and data/master.js.
   Every block has a "Details →" link to the full explanation.
   ============================================================ */
DW.page('cheats', {
  title: 'Cheat sheets',
  render(el, params) {
    const cur = DW.current();
    const lv = params.lv || cur.lv, ch = params.ch ? +params.ch : null, master = !!params.master;
    const ACC = i => `var(--acc-${i % 6 + 1})`, TINT = (i, p = 12) => `color-mix(in srgb, var(--acc-${i % 6 + 1}) ${p}%, var(--card))`;
    const PAL = [0, 1, 2, 3, 4, 5].map(i => [ACC(i), TINT(i)]);
    const T = DW.data.topics;
    const topicsOf = (l, c) => { const seen = new Set(); return ((DW.data.nwgram[l] || {})[c] || []).filter(x => T[x[1]] && !seen.has(x[1]) && seen.add(x[1])).map(x => ({ id: x[1], t: T[x[1]], book: x[0] })); };
    const short = s => s.split(/(?<=\.)\s/).slice(0, 2).join(' ');
    const details = (href, label = 'Details') => `<a class="small" href="${href}" style="font-weight:700;color:var(--violet);white-space:nowrap">${label} →</a>`;
    const tbl = t => t ? `<table class="t" style="font-size:13px"><thead><tr>${t[0].map(h => `<th>${DW.esc(h)}</th>`).join('')}</tr></thead><tbody>${t.slice(1, 7).map(r => `<tr>${r.map(c => `<td>${DW.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
    let body;
    if (master) {
      body = DW.html`<section class="card" style="display:flex;flex-direction:column;gap:14px"><div class="row between"><h2>Master table · A1 → B1</h2><span class="kicker">your grammar overview</span></div>
        <div class="grid g2">${DW.data.master.map(s => `<div style="break-inside:avoid;border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div class="row between"><b>${DW.esc(s.t)}</b><span class="tag" style="background:var(--canvas)">${s.lv}</span></div>
          <table class="t" style="font-size:12.5px"><thead><tr>${s.head.map(h => `<th>${DW.esc(h)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r => `<tr>${r.map(c => `<td>${DW.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${s.note ? `<div class="small muted">${DW.esc(s.note)}</div>` : ''}</div>`).join('')}</div></section>`;
    } else if (ch) {
      const tops = topicsOf(lv, ch), info = (DW.data.chapinfo[lv] || {})[ch] || {}, tips = ((DW.data.chaptips || {})[lv] || {})[ch];
      const ws = (DW.data.vocab[lv] || []).filter(w => w.ch === ch);
      const pick = arr => arr.slice().sort((a, b) => (b.src.includes('Goethe') ? 1 : 0) - (a.src.includes('Goethe') ? 1 : 0));
      const nouns = pick(ws.filter(w => ['der', 'die', 'das'].includes(w.a)));
      const verbs = pick(ws.filter(w => w.v)).slice(0, 8);
      const phrases = ws.filter(w => w.t === 'Phrase' || /\s/.test(w.w) && !w.a && !w.v).slice(0, 8);
      const g = `#/grammar?lv=${lv}&ch=${ch}`;
      body = DW.html`<section class="card" style="display:flex;flex-direction:column;gap:16px">
        <div class="row between" style="align-items:flex-start"><div><div class="kicker">${lv} · Kapitel ${ch} · remember at a glance</div><h2 style="margin-top:2px">${DW.esc(DW.chapterTitle(lv, ch))}</h2><div class="small muted">${DW.esc(info.line || '')}</div></div>
          <div class="row noprint" style="gap:6px">${details(g, 'Full grammar')}${details('#/vocab?lv=' + lv, 'Vocabulary')}</div></div>
        <div class="grid g2">${tops.map((x, i) => DW.html`<div style="border:1px solid ${TINT(i, 40)};border-top:5px solid ${ACC(i)};border-radius:14px;overflow:hidden;break-inside:avoid;background:var(--card)">
          <div class="row between" style="background:${TINT(i, 14)};color:var(--ink);padding:9px 14px"><b style="font-size:16px">${i + 1} · ${DW.esc(x.t.t)}</b><span class="small" style="opacity:.85">${x.t.ga ? 'GA ' + x.t.ga : ''}</span></div>
          <div style="padding:10px 14px;display:flex;flex-direction:column;gap:8px">
            <div style="font-size:14px;line-height:1.5">${DW.esc(short(x.t.en))}</div>
            ${tbl(x.t.table)}
            <div style="background:${PAL[i % 6][1]};border-radius:10px;padding:6px 10px;font-size:14px">${x.t.ex.slice(0, 2).map(e => `<div><b style="font-weight:600">${DW.esc(e[0])}</b> <span class="small muted">${DW.esc(e[1])}</span></div>`).join('')}</div>
            ${x.t.miss ? `<div class="small"><s style="color:var(--bad)">${DW.esc(x.t.miss[0][0])}</s> → <b style="color:var(--ok)">${DW.esc(x.t.miss[0][1])}</b></div>` : ''}
            <div class="row noprint" style="gap:10px">${details(`${g}&tab=learn#t-${x.id}`)}${x.t.ga ? details('#/grammar?lv=GA&n=' + x.t.ga, 'Grammatik Aktiv ' + x.t.ga) : ''}</div>
          </div></div>`).join('')}</div>
        <div class="grid g3">
          <div class="card" style="break-inside:avoid"><div class="row between"><h3>Must-know nouns</h3>${details('#/vocab?lv=' + lv)}</div>
            ${['der', 'die', 'das'].map(a => `<div style="margin-top:6px"><b class="${a}">${a}</b> <span class="small">${nouns.filter(w => w.a === a).slice(0, 10).map(w => DW.esc(w.w) + (w.pl && w.pl !== '–' ? ` <span class="muted">(${DW.esc(w.pl.replace(/^die /, ''))})</span>` : '')).join(' · ')}</span></div>`).join('')}</div>
          <div class="card" style="break-inside:avoid"><div class="row between"><h3>Key verbs</h3>${details('#/vocab?lv=' + lv)}</div>
            <table class="t" style="font-size:13px"><thead><tr><th>Verb</th><th>er</th><th>Perfekt</th></tr></thead><tbody>${verbs.map(w => `<tr><td><b>${DW.esc(w.v[0].replace('|', ''))}</b></td><td>${DW.esc(w.v[2])}</td><td>${w.v[5] === 'sein' ? 'ist' : 'hat'} ${DW.esc(w.v[4])}</td></tr>`).join('')}</tbody></table></div>
          <div class="card" style="break-inside:avoid"><h3>Useful phrases</h3>${phrases.length ? phrases.map(w => `<div class="row" style="gap:6px;padding:3px 0"><button class="btn icon ghost sm noprint" data-say="${DW.esc(w.w)}">🔊</button><b style="font-weight:600">${DW.esc(w.w)}</b><span class="small muted">${DW.esc(w.en)}</span></div>`).join('') : '<div class="small muted">See the chapter’s Redemittel page in your Kursbuch.</div>'}
            ${tips ? `<div class="rule" style="margin-top:10px"><b>Pronunciation:</b> ${DW.esc(tips.pron)}</div><div class="small" style="margin-top:6px"><b>Learning tip:</b> ${DW.esc(tips.tip)}</div>` : ''}</div>
        </div>
        <div><h3 style="margin-bottom:6px">Common mistakes</h3><div class="grid g3">${[].concat(...tops.map(x => x.t.miss || [])).map(m => `<div class="mistake" style="break-inside:avoid"><s>${DW.esc(m[0])}</s> <b style="color:var(--ok)">✓ ${DW.esc(m[1])}</b><div class="small muted">${DW.esc(m[2])}</div></div>`).join('')}</div></div>
      </section>`;
    } else {
      const rows = []; for (let c = 1; c <= 12; c++) rows.push([c, topicsOf(lv, c)]);
      body = DW.html`<section class="card" style="display:flex;flex-direction:column;gap:14px">
        <div class="row between"><div><div class="kicker">Netzwerk neu ${lv} · Kapitel 1–12</div><h2 style="margin-top:2px">${lv} grammar on one page</h2></div>
          <div class="rule" style="max-width:640px;margin:0"><b>Golden rule:</b> the conjugated verb is in <b>position 2</b>; after weil, dass, wenn … it goes to the <b>end</b>.</div></div>
        <div style="display:flex;flex-direction:column;gap:10px">${rows.map(([c, ts]) => `<div class="lvrow" style="--acc:${ACC(c - 1)};break-inside:avoid">
          <a class="lvch" href="#/cheats?lv=${lv}&ch=${c}"><span class="n">K${c}</span><span><b>${DW.esc(DW.chapterTitle(lv, c))}</b><span class="small muted" style="display:block">${DW.esc(((DW.data.chapinfo[lv] || {})[c] || {}).line || '')}</span></span></a>
          <div class="lvtops">${ts.map(x => `<a class="lvtop" href="#/grammar?lv=${lv}&ch=${c}&tab=learn#t-${x.id}"><b>${DW.esc(x.book)}</b><span class="small muted" style="margin-top:-2px">${DW.esc(x.t.t)}</span><span>${DW.esc(x.t.en.split(/(?<=\.)\s/)[0])}</span><i>${DW.esc(x.t.ex[0][0])}</i></a>`).join('')}</div></div>`).join('')}</div>
      </section>`;
    }
    el.innerHTML = DW.html`<div class="page">
      <div class="noprint">${DW.shell.back()}</div><section class="band noprint"><h1>Cheat sheets</h1><div class="row"><div class="seg">${DW.LEVELS.map(l => `<button class="${l === lv && !master ? 'on' : ''}" data-act="lv" data-v="${l}">${l}</button>`)}</div>
        <select class="in" data-onchange="ch"><option value="">Whole level</option>${(DW.data.chapters[lv] || []).map((t, i) => `<option value="${i + 1}" ${ch === i + 1 ? 'selected' : ''}>K${i + 1} · ${DW.esc(t)}</option>`)}</select>
        <a class="btn ${master ? 'primary' : 'ghost'}" href="#/cheats?master=1">Master table</a>
        <button class="btn primary" data-act="print">Print / save PDF</button></div></section>
      ${body}</div>`;
    DW.bind(el, {
      lv: b => DW.go('cheats', { lv: b.dataset.v }),
      ch: s => DW.go('cheats', s.value ? { lv, ch: s.value } : { lv }),
      print: () => { if (window.self !== window.top) DW.toast('Printing is blocked inside the web version — open the desktop app to print.'); else window.print(); }
    });
  }
});
