/* ============================================================
   FLASHCARDS — spaced repetition over learned words (or a chapter).
   Card state: store 'srs' { id: { due: timestamp, iv: days } }
   Again = tomorrow, Hard = interval ×1.2, Easy = interval ×2.5
   ============================================================ */
DW.page('flash', {
  title: 'Flashcards',
  render(el) {
    const cur = DW.current();
    const st = { src: 'due', lv: cur.lv, ch: String(cur.ch), flip: false, dir: 'de', idx: 0 };
    const DAY = 86400000;
    function deck() {
      const srs = DW.store.get('srs', {}), learned = DW.store.get('learned', {}), now = Date.now();
      const still = DW.store.get('still', {}), first = arr => arr.filter(w => still[w.id]).concat(arr.filter(w => !still[w.id]));
      if (st.src === 'still') return DW.allWords().filter(w => still[w.id]);
      if (st.src === 'due') return first(DW.allWords().filter(w => (learned[w.id] || still[w.id]) && (!srs[w.id] || srs[w.id].due <= now)));
      return first((DW.data.vocab[st.lv] || []).filter(w => st.ch === 'all' || String(w.ch) === st.ch));
    }
    function draw() {
      const d = deck(); const w = d[st.idx % Math.max(1, d.length)];
      const front = w && (st.dir === 'de' ? `<span class="${w.a}">${DW.esc(w.a)}</span> ${DW.esc(w.w.replace('|', ''))}` : DW.esc(w.en));
      const back = w && (st.dir === 'de' ? DW.esc(w.en) : `<span class="${w.a}">${DW.esc(w.a)}</span> ${DW.esc(w.w.replace('|', ''))}`);
      el.innerHTML = DW.html`<div class="page" style="max-width:720px">
        ${DW.shell.back('skills', 'Back to skills practice')}
        <section class="band row between"><div><div class="kicker">Flashcards</div><h1 style="margin-top:4px">${d.length} cards ${st.src === 'due' ? 'due' : 'in deck'}</h1></div>
          <div class="seg" style="background:rgba(255,255,255,.1);border-color:transparent">${[['due', 'Due words'], ['still', '⚑ Still learning'], ['chapter', 'A chapter']].map(o => `<button class="${st.src === o[0] ? 'on' : ''}" data-act="src" data-v="${o[0]}" style="${st.src === o[0] ? 'background:#fff;color:var(--wine)' : 'color:#fff'}">${o[1]}</button>`)}</div></section>
        <div class="row">${st.src === 'chapter' ? `<div class="seg">${DW.LEVELS.map(l => `<button class="${l === st.lv ? 'on' : ''}" data-act="lv" data-v="${l}">${l}</button>`)}</div>
          <select class="in" data-onchange="ch"><option value="all">All chapters</option>${(DW.data.chapters[st.lv] || []).map((t, i) => `<option value="${i + 1}" ${st.ch === String(i + 1) ? 'selected' : ''}>K${i + 1} · ${DW.esc(t)}</option>`)}</select>` : ''}
          <div class="seg"><button class="${st.dir === 'de' ? 'on' : ''}" data-act="dir" data-v="de">German → English</button><button class="${st.dir === 'en' ? 'on' : ''}" data-act="dir" data-v="en">English → German</button></div></div>
        ${w ? DW.html`<div class="flash" data-act="flip" role="button" tabindex="0" aria-label="Flip card">
            <div class="small muted">${w.id.split('-')[0]} · ${w.ch ? 'Kapitel ' + w.ch : 'Goethe'} · ${w.t}</div>
            <div class="big">${front}</div>
            ${st.flip ? `<div style="font-size:24px;color:var(--violet)">${back}</div><div class="small muted">${DW.esc(w.pl || (w.v ? w.v[2] + ' · ' + (w.v[5] === 'sein' ? 'ist ' : 'hat ') + w.v[4] : ''))}</div>${w.ex && w.ex[0] ? `<div class="small">${DW.esc(w.ex[0][0])}</div>` : ''}` : '<div class="small muted">Tap to flip</div>'}
          </div>
          <div class="row" style="justify-content:center"><button class="btn icon ghost" data-say="${DW.esc((w.a ? w.a + ' ' : '') + w.w)}" aria-label="Listen">🔊</button>
            <button class="btn" style="border-color:var(--bad);color:var(--bad)" data-act="rate" data-v="again">Again</button><button class="btn" data-act="rate" data-v="hard">Hard</button><button class="btn primary" data-act="rate" data-v="easy">Easy</button></div>`
          : `<div class="card empty">${st.src === 'due' ? 'Nothing due 🎉 Mark words as learned in Vocabulary, or practise a chapter.' : 'No words.'}</div>`}
      </div>`;
    }
    DW.bind(el, {
      src: b => { st.src = b.dataset.v; st.idx = 0; st.flip = false; draw(); },
      lv: b => { st.lv = b.dataset.v; st.ch = 'all'; st.idx = 0; draw(); },
      ch: s => { st.ch = s.value; st.idx = 0; draw(); },
      dir: b => { st.dir = b.dataset.v; st.flip = false; draw(); },
      flip: () => { st.flip = !st.flip; draw(); },
      rate: b => {
        const d = deck(); const w = d[st.idx % d.length];
        DW.store.update('srs', s => { const c = s[w.id] || { iv: 1 }; c.iv = b.dataset.v === 'again' ? 1 : b.dataset.v === 'hard' ? Math.max(1, c.iv * 1.2) : c.iv * 2.5; c.due = Date.now() + (b.dataset.v === 'again' ? 10 * 60000 : c.iv * DAY); s[w.id] = c; return s; }, {});
        DW.markStudy(); st.flip = false; if (st.src !== 'due') st.idx++; draw();
      }
    });
    el.addEventListener('keydown', e => { if (e.key === ' ' && e.target.classList.contains('flash')) { e.preventDefault(); st.flip = !st.flip; draw(); } });
    draw();
  }
});
