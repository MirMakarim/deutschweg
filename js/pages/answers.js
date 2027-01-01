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
      const shown = st.q ? items.filter(x => DW.ansLabels(x[0]).concat(x[0]).some(k => k.toLowerCase().split('· ').pop().startsWith(st.q.toLowerCase()))) : items;
      el.innerHTML = DW.html`<div class="page">
        ${DW.shell.back()}
        <section class="band"><div class="kicker">Netzwerk neu · Lösungen</div><h1>${st.lv} · Kapitel ${st.ch} · ${DW.esc(DW.chapterTitle(st.lv, +st.ch))}</h1></section>
        <div class="sticky-bar vbar"><div class="row">
          <div class="seg">${[['KB', 'Kursbuch'], ['ÜB', 'Übungsbuch']].map(b => `<button class="${st.book === b[0] ? 'on' : ''}" data-act="book" data-v="${b[0]}">${b[1]}</button>`).join('')}</div>
          <select class="in" data-onchange="alv" aria-label="Level" style="width:82px">${DW.LEVELS.map(l => `<option ${l === st.lv ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <select class="in" data-onchange="ch" aria-label="Chapter" style="max-width:220px">${(DW.data.chapters[st.lv] || []).map((t, i) => `<option value="${i + 1}" ${st.ch === String(i + 1) ? 'selected' : ''}>Kapitel ${i + 1} · ${DW.esc(t)}</option>`).join('')}</select>
          <input class="in" type="search" placeholder="Exercise, e.g. 4b" value="${DW.esc(st.q)}" data-oninput="q" style="flex:1 1 150px;min-width:130px" aria-label="Find exercise">
          <button class="chip ${st.open ? 'on' : ''}" data-act="all">${st.open ? 'Hide all answers' : 'Show all answers'}</button>
          <span data-trslot class="trslot"></span>
        </div></div>
        <div style="display:flex;flex-direction:column;gap:8px;min-width:0">${shown.length ? shown.map(x => `<details class="ans" ${st.open ? 'open' : ''}><summary><span class="tag" style="background:var(--lilac);color:var(--wine);min-width:36px;text-align:center">${DW.esc(x[0])}</span> ${/^\d/.test(x[0]) ? 'Exercise ' + DW.esc(x[0]) : /^R\d/.test(x[0]) ? 'Das kann ich · ' + DW.esc(x[0]) : /^Platt/.test(x[0]) ? 'Plattform' : 'Words'} <span class="small muted" style="margin-left:auto">tap to reveal</span></summary><pre>${DW.ansHtml(x[1])}</pre></details>`).join('') : '<div class="card empty">No answers found for this selection.</div>'}</div>
        <p class="small muted">Answers come from your Netzwerk neu Lösungen PDFs. R1–R3 are the “Das kann ich” page at the end of a chapter.</p>
      </div>`;
    }
    let t;
    DW.bind(el, {
      lv: b => { st.lv = b.dataset.v; st.ch = '1'; draw(); }, alv: s => { st.lv = s.value; st.ch = '1'; draw(); }, ch: s => { st.ch = s.value; draw(); }, book: b => { st.book = b.dataset.v; draw(); },
      all: () => { st.open = !st.open; draw(); },
      q: i => { st.q = i.value.trim(); clearTimeout(t); t = setTimeout(() => { draw(); const n = el.querySelector('input[data-oninput=q]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); }
    });
    draw();
  }
});
