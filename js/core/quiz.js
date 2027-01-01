/* ============================================================
   QUIZ — shared practice blocks (grammar Extra, GA practice, review).
   A question is [prompt with ___, answer, hint, kind?] — kind 'art' shows der/die/das buttons.
   DW.quiz.view(id, questions, st) returns HTML; DW.quiz.handlers(st, redraw, onDone) gives the click handlers.
   DW.gen builds questions from a chapter's vocabulary.
   ============================================================ */
DW.quiz = {
  norm: s => (s || '').toLowerCase().replace(/[.!?„“"]/g, '').replace(/\s*,\s*/g, ',').replace(/\s+/g, ' ').trim(),
  ok(a, want) { const n = this.norm(a); return String(want).split(' / ').some(w => this.norm(w) === n); },
  right(q, a) { return q[3] === 'mc' ? a === q[1] : this.ok(a, q[1]); },
  // Grammatik Aktiv extra sets → question lists
  gaSets(n) { const x = (DW.data.gaex || {})[n] || {}; return { mc: (x.mc || []).map((m, i) => { const o = m[1].split('|'); return [m[0], o[0], '', 'mc', this.shuffle(o, n * 31 + i)]; }), wo: (x.wo || []).map(w => [w[0], w[1], '']) }; },
  view(id, qs, st) {
    const ans = st.ans[id] || {}, checked = st.checked[id];
    const right = qs.filter((q, i) => this.right(q, ans[i])).length;
    return `${qs.map((q, i) => { const a = ans[i] || '', good = this.right(q, a), opts = q[3] === 'art' ? ['der', 'die', 'das'] : q[3] === 'mc' ? q[4] : null;
      return `<div class="q"><span class="small muted" style="width:26px">${i + 1}.</span><span style="flex:1 1 300px">${DW.esc(q[0])} ${q[2] ? `<span class="small muted">(${DW.esc(q[2])})</span>` : ''}</span>
        ${opts ? `<span class="row" style="gap:4px">${opts.map(x => `<button class="chip ${a === x ? 'on' : ''}" data-act="qpick" data-id="${id}" data-i="${i}" data-v="${x}">${x}</button>`).join('')}</span>`
          : `<input data-oninput="qans" data-id="${id}" data-i="${i}" value="${DW.esc(a)}" aria-label="Answer ${i + 1}" autocomplete="off" spellcheck="false">`}
        ${checked ? `<span class="res" style="color:${good ? 'var(--ok)' : 'var(--bad)'}">${good ? '✓' : '✗ ' + DW.esc(q[1].split(' / ')[0])}</span>` : ''}</div>`; }).join('')}
      <div class="row" style="margin-top:10px"><span class="row" style="gap:4px">${['ä', 'ö', 'ü', 'ß'].map(c => `<button class="btn icon ghost sm" data-act="quml" data-v="${c}" title="Insert ${c}">${c}</button>`).join('')}</span>
        <button class="btn primary" data-act="qcheck" data-id="${id}">Check answers</button><button class="btn ghost" data-act="qreset" data-id="${id}">Reset</button>
        ${checked ? `<b style="color:${right === qs.length ? 'var(--ok)' : 'var(--ink)'}">${right} / ${qs.length} correct${right === qs.length ? ' — done ✓' : right >= Math.ceil(qs.length * .8) ? ' — counts as done ✓' : ''}</b>` : ''}</div>`;
  },
  handlers(st, redraw, getQs, onDone) {
    let lastInput = null;
    return {
      qans: i => { (st.ans[i.dataset.id] = st.ans[i.dataset.id] || {})[i.dataset.i] = i.value; lastInput = i; },
      qpick: b => { (st.ans[b.dataset.id] = st.ans[b.dataset.id] || {})[b.dataset.i] = b.dataset.v; redraw(); },
      quml: b => { if (!lastInput || !document.body.contains(lastInput)) return; lastInput.value += b.dataset.v; lastInput.dispatchEvent(new Event('input', { bubbles: true })); lastInput.focus(); },
      qcheck: b => { const id = b.dataset.id, qs = getQs(id), a = st.ans[id] || {}; st.checked[id] = true;
        if (qs.filter((q, i) => this.right(q, a[i])).length >= Math.ceil(qs.length * .8)) onDone && onDone(id); DW.markStudy(); redraw(); },
      qreset: b => { delete st.ans[b.dataset.id]; st.checked[b.dataset.id] = false; redraw(); }
    };
  },
  // deterministic shuffle so blocks stay the same between visits
  shuffle(arr, seed) { const a = arr.slice(); let s = seed || 1; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
};

DW.gen = {
  words(lv, ch) { return (DW.data.vocab[lv] || []).filter(w => w.ch === ch); },
  articles(ws) { return ws.filter(w => ['der', 'die', 'das'].includes(w.a)).map(w => [`___ ${w.w}`, w.a, w.en, 'art']); },
  plurals(ws) { return ws.filter(w => w.t === 'Noun' && w.pl && /^die \S/.test(w.pl) && w.pl !== 'die ' + w.w).map(w => [`${w.a} ${w.w} → die ___`, w.pl.replace(/^die /, ''), 'plural']); },
  presens(ws) { return ws.filter(w => w.v && w.v[2] && !w.v[6]).map(w => [`${w.v[0].replace('|', '')} → er ___`, w.v[2], w.en]); },
  perfekt(ws) { return ws.filter(w => w.v && w.v[4]).map(w => [`${w.v[0].replace('|', '')} → er ___ (Perfekt)`, (w.v[5] === 'sein' ? 'ist ' : 'hat ') + w.v[4], w.en]); },
  prateritum(ws) { return ws.filter(w => w.v && w.v[3]).map(w => [`${w.v[0].replace('|', '')} → er ___ (Präteritum)`, w.v[3], w.en]); },
  meaning(ws) { return ws.filter(w => w.en && w.t !== 'Phrase' && w.en.split(/[;,]/)[0].length < 30).map(w => [`“${w.en.split(/[;,]/)[0]}” in German: ___`, (w.a ? w.a + ' ' : '') + w.w.replace('|', ''), w.t]); }
};
