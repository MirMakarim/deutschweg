/* ============================================================
   HOME DASHBOARD — chapters ring, today's target, route, level progress, chapter tracker.
   Chapter ticks: store 'chap' { 'A1-4-v': 1, 'A1-4-g': 1, 'A1-4-c': 1 }
   ============================================================ */
DW.page('home', {
  title: 'Home',
  render(el) {
    const st = { ring: 'A1', tlv: DW.current().lv };
    function draw() {
      const chap = DW.store.get('chap', {}), learned = DW.store.get('learned', {}), name = DW.store.get('name', '');
      const PARTS = [['v', 'Vocab', '📖'], ['g', 'Grammar', '🧩'], ['s', 'Speaking', '🎙️'], ['b', 'Netzwerk book', '📘']];
      const full = (lv, n) => PARTS.every(p => chap[`${lv}-${n}-${p[0]}`]);
      const cnt = (lv, p) => [...Array(12)].filter((_, i) => p === 'c' ? full(lv, i + 1) : chap[`${lv}-${i + 1}-${p}`]).length;
      const done = st.ring === 'All' ? DW.LEVELS.reduce((n, l) => n + cnt(l, 'c'), 0) : cnt(st.ring, 'c');
      const total = st.ring === 'All' ? 36 : 12, frac = done / total, C = 2 * Math.PI * 48;
      const today = DW.plan.today(); const cur = { lv: today.lv, ch: today.ch };
      if (!DW.store.get('currentManual', false)) DW.store.set('current', cur);
      const c = DW.current();
      const dayKey = 'route-' + DW.iso();
      const rt = DW.store.get(dayKey, {});
      const chWords = (DW.data.vocab[c.lv] || []).filter(w => w.ch === c.ch);
      const chLearned = chWords.filter(w => learned[w.id]).length;
      const stops = [
        ['vocab', 'Vocab', '📖', `K${c.ch} words ${chLearned}/${chWords.length}`, '#E11D48', '#/vocab'],
        ['grammar', 'Grammar', '🧩', (((DW.data.nwgram[c.lv] || {})[c.ch] || [])[0] || [''])[0], '#0891B2', `#/grammar?lv=${c.lv}&ch=${c.ch}`],
        ['write', 'Write', '✏️', 'Writing test', '#2563EB', '#/vocab?view=write'],
        ['listen', 'Listen', '🎧', 'Dictation block', '#059669', '#/skills?tab=listen'],
        ['speak', 'Speak', '🎙️', 'Shadowing block', '#EA580C', '#/skills?tab=speak'],
        ['flash', 'Review', '🗂️', 'Flashcards due', '#9333EA', '#/flash']
      ];
      const nDone = stops.filter(s => rt[s[0]]).length, next = stops.find(s => !rt[s[0]]) || stops[0];
      const hour = new Date().getHours(), greet = hour < 11 ? 'Guten Morgen' : hour < 18 ? 'Guten Tag' : 'Guten Abend';
      const tr = st.tlv;
      el.innerHTML = DW.html`<div class="page">
        <header class="row between"><div><div class="muted small">${today.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · ${today.label}</div>
          <h1>${greet}${name ? ', ' + DW.esc(name) : ''}</h1></div>
          <div class="seg">${['All', 'A1', 'A2', 'B1'].map(l => `<button class="${st.ring === l ? 'on' : ''}" data-act="ring" data-v="${l}">${l === 'All' ? 'All levels' : l}</button>`)}</div></header>
        <section class="row" style="align-items:stretch">
          <div class="band row" style="flex:1 1 300px;gap:20px">
            <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="${Math.round(frac * 100)}% of chapters complete"><circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="16"/><circle cx="60" cy="60" r="48" fill="none" stroke="#FACC15" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(frac * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="67" text-anchor="middle" fill="#fff" font-size="22" font-weight="600">${Math.round(frac * 100)}%</text></svg>
            <div><div class="small sub">Chapters complete · ${st.ring === 'All' ? 'all levels' : st.ring}</div><div style="font-size:36px;font-weight:500">${done}</div><div class="small sub">of ${total} chapters · ${total - done} to go</div></div>
          </div>
          <div class="card" style="flex:1 1 220px;background:var(--warn-soft);border-color:var(--warn-soft)"><div class="small" style="font-weight:700;color:#78350F">Today's target</div>
            <div style="font-size:26px;font-weight:500;color:#78350F">${c.lv} · Kapitel ${c.ch}</div><div class="small" style="color:#78350F">${DW.esc(DW.chapterTitle(c.lv, c.ch))} · ${today.kind === 'learn' ? 'learn day' : 'practice day'}</div>
            <div class="bar" style="margin-top:10px;background:#FDE68A"><i style="width:${chWords.length ? chLearned / chWords.length * 100 : 0}%;background:#D97706"></i></div><div class="small" style="color:#78350F;margin-top:4px">${chLearned} of ${chWords.length} words learned</div></div>
          <div class="card" style="flex:1 1 180px;background:var(--ok-soft);border-color:var(--ok-soft)"><div class="small" style="font-weight:700;color:var(--ok)">Study streak</div>
            <div style="font-size:34px;font-weight:500;color:#14532D">${DW.streak()} days</div><div class="small" style="color:#14532D">${Object.keys(learned).length} words learned in total</div></div>
        </section>
        <section class="band" style="display:flex;flex-direction:column;gap:16px">
          <div class="row between"><div><div class="kicker">Today's route</div><h2 style="font-size:26px">Kapitel ${c.ch} · ${DW.esc(DW.chapterTitle(c.lv, c.ch))}</h2><div class="small sub">${nDone} of 6 stops done · tap a circle when finished</div></div>
            <a class="btn" style="background:var(--card);color:var(--ink);border-color:var(--card)" href="${next[5]}">Continue: ${next[1]} →</a></div>
          <div class="route">${stops.map(s => `<div class="stop"><button data-act="stop" data-k="${s[0]}" style="background:${rt[s[0]] ? '#16A34A' : s[4]};border-color:${rt[s[0]] ? '#BBF7D0' : '#fff'}" aria-pressed="${!!rt[s[0]]}" aria-label="Mark ${s[1]} done">${rt[s[0]] ? '✓' : s[2]}</button><a href="${s[5]}">${s[1]}</a><span class="small sub">${DW.esc(s[3])}</span></div>`)}</div>
        </section>
        <section class="card"><h2 style="margin-bottom:12px">Level progress</h2><div class="grid g3">${DW.LEVELS.map(l => { const n = cnt(l, 'c'); return `<div><div class="row between small"><b>${l}</b><span class="muted">${n} of 12 chapters</span></div><div class="bar"><i style="width:${n / 12 * 100}%;background:var(--${l})"></i></div></div>`; })}</div></section>
        <section class="card" style="display:flex;flex-direction:column;gap:14px">
          <div class="row between"><div><h2>Chapter tracker</h2><div class="small muted">A chapter is complete when all four are ticked · Vocab ${cnt(tr, 'v')}/12 · Grammar ${cnt(tr, 'g')}/12 · Speaking ${cnt(tr, 's')}/12 · Book ${cnt(tr, 'b')}/12 · Complete ${cnt(tr, 'c')}/12</div></div>
            <div class="seg">${DW.LEVELS.map(l => `<button class="${tr === l ? 'on' : ''}" data-act="tlv" data-v="${l}">${l} <span style="opacity:.7">${cnt(l, 'c')}/12</span></button>`)}</div></div>
          <div class="grid g4">${(DW.data.chapters[tr] || []).map((t, i) => {
            const n = i + 1, k = `${tr}-${n}`, got = PARTS.filter(p => chap[k + '-' + p[0]]).length, done = got === 4;
            const col = done ? 'var(--ok)' : got ? 'var(--warn)' : 'var(--muted)';
            const info = ((DW.data.chapinfo || {})[tr] || {})[n] || {};
            const acc = `var(--acc-${i % 6 + 1})`;
            return `<div class="ctile" style="--acc:${acc};background:color-mix(in srgb, ${acc} ${done ? 22 : 10}%, var(--card));border:1px solid color-mix(in srgb, ${acc} 35%, var(--card));border-top:6px solid ${acc}">
              <div class="row" style="gap:10px;flex-wrap:nowrap"><span class="cbadge" style="background:${acc};color:#fff">${done ? '✓' : n}</span><div style="min-width:0"><a href="#/grammar?lv=${tr}&ch=${n}" style="font-weight:600;font-size:15px;color:var(--ink)">${DW.esc(t)}</a><div class="small" style="color:${col};font-weight:600">${done ? '✓ Complete' : got ? got + ' of 4 done' : 'Not started'}</div></div></div>
              <div class="small muted" style="line-height:1.4;min-height:36px">${DW.esc(info.line || '')}</div>
              <div class="grid g2" style="gap:6px">${PARTS.map(p => `<button class="tick ${chap[k + '-' + p[0]] ? 'on' : ''}" style="${chap[k + '-' + p[0]] ? '' : 'background:var(--card)'}" data-act="chap" data-k="${k}-${p[0]}" aria-pressed="${!!chap[k + '-' + p[0]]}">${chap[k + '-' + p[0]] ? '✓' : p[2]} ${p[1]}</button>`).join('')}</div></div>`; }).join('')}</div>
        </section></div>`;
    }
    DW.bind(el, {
      ring: b => { st.ring = b.dataset.v; draw(); },
      tlv: b => { st.tlv = b.dataset.v; draw(); },
      stop: b => { const k = 'route-' + DW.iso(); DW.store.update(k, r => { r[b.dataset.k] = !r[b.dataset.k]; return r; }, {}); DW.markStudy(); draw(); },
      chap: b => { DW.store.update('chap', c => { c[b.dataset.k] = c[b.dataset.k] ? 0 : 1; return c; }, {}); DW.markStudy(); draw(); }
    });
    draw();
  }
});
