/* ============================================================
   NETZWERK ANSWERS — Lösungen from your Netzwerk PDFs, by chapter and exercise.
   Data: data/answers-a1.js etc.
   ============================================================ */
DW.page('answers', {
  title: 'Netzwerk answers',
  render(el, params) {
    const cur = DW.current();
    const st = { lv: params.lv || cur.lv, ch: params.ch || String(cur.ch), book: 'KB', open: false, q: '' };
    function draw() {
      const items = ((DW.data.answers[st.lv] || {})[st.ch] || {})[st.book] || [];
      const shown = st.q ? items.filter(x => x[0].startsWith(st.q)) : items;
      el.innerHTML = DW.html`<div class="page">
        ${DW.shell.back()}
        <section class="band row between"><div><div class="kicker">Netzwerk neu · Lösungen</div><h1 style="margin-top:4px">${st.lv} · Kapitel ${st.ch} · ${DW.esc(DW.chapterTitle(st.lv, +st.ch))}</h1></div>
          <div class="row"><div class="seg" style="background:rgba(255,255,255,.1);border-color:transparent">${DW.LEVELS.map(l => `<button class="${l === st.lv ? 'on' : ''}" data-act="lv" data-v="${l}" style="${l === st.lv ? 'background:#fff;color:var(--wine)' : 'color:#fff'}">${l}</button>`)}</div>
          <label class="field" style="color:var(--lilac)">Chapter<select data-onchange="ch">${(DW.data.chapters[st.lv] || []).map((t, i) => `<option value="${i + 1}" ${st.ch === String(i + 1) ? 'selected' : ''}>K${i + 1} · ${DW.esc(t)}</option>`)}</select></label></div></section>
        <div class="row between"><div class="seg">${[['KB', 'Kursbuch'], ['ÜB', 'Übungsbuch']].map(b => `<button class="${st.book === b[0] ? 'on' : ''}" data-act="book" data-v="${b[0]}">${b[1]}</button>`)}</div>
          <div class="row"><input class="in" placeholder="Exercise, e.g. 4b" value="${DW.esc(st.q)}" data-oninput="q" style="width:170px" aria-label="Find exercise"><button class="btn ghost" data-act="all">${st.open ? 'Hide all answers' : 'Show all answers'}</button></div></div>
        <div style="display:flex;flex-direction:column;gap:8px">${shown.length ? shown.map(x => `<details class="ans" ${st.open ? 'open' : ''}><summary><span class="tag" style="background:var(--lilac);color:var(--wine);min-width:36px;text-align:center">${DW.esc(x[0])}</span> Exercise ${DW.esc(x[0])} <span class="small muted" style="margin-left:auto">tap to reveal</span></summary><pre>${DW.esc(x[1])}</pre></details>`).join('') : '<div class="card empty">No answers found for this selection.</div>'}</div>
        <p class="small muted">Answers come from your Netzwerk neu Lösungen PDFs. Line breaks follow the PDF, so long answers can wrap oddly.</p>
      </div>`;
    }
    let t;
    DW.bind(el, {
      lv: b => { st.lv = b.dataset.v; st.ch = '1'; draw(); }, ch: s => { st.ch = s.value; draw(); }, book: b => { st.book = b.dataset.v; draw(); },
      all: () => { st.open = !st.open; draw(); },
      q: i => { st.q = i.value.trim(); clearTimeout(t); t = setTimeout(() => { draw(); const n = el.querySelector('input.in'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); }
    });
    draw();
  }
});
