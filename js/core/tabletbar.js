/* ============================================================
   TABLET: every filter as a dropdown, all in one row.
   On a tablet (DW.isTablet) the button groups in the filter box,
   the word-type / kind chips and the section tabs (Word lists,
   Memorize … / Topics, Review, Practice) become dropdowns and are
   put into the one filter row. Each dropdown just presses the
   original button, so everything works as before.
   Laptops and phones are not touched.
   ============================================================ */
(() => {
  const root = document.documentElement;
  const on = () => (DW.isTablet && DW.isTablet()) || (DW.isMobile && DW.isMobile());
  const txt = b => { const d = document.createElement('div'); d.innerHTML = b.innerHTML.replace(/<br\s*\/?>[\s\S]*$/i, ''); return d.textContent.replace(/\s+/g, ' ').trim(); };
  const isOn = b => b.classList.contains('on') || b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true';

  // one dropdown for a group of buttons
  function dropFor(btns, label, group) {
    const sel = document.createElement('select');
    sel.className = 'in tz-sel'; sel.setAttribute('aria-label', label); sel.title = label;
    let any = false;
    btns.forEach((b, i) => {
      const o = document.createElement('option'); o.value = i; o.textContent = txt(b);
      if (b.disabled) o.disabled = true;
      if (isOn(b)) { o.selected = true; any = true; }
      sel.appendChild(o);
    });
    if (!any) {   // nothing chosen yet (e.g. a tab group where another mode is active): show a neutral first line
      const o = document.createElement('option'); o.value = ''; o.textContent = label; o.selected = true; o.disabled = true; sel.prepend(o);
    }
    if (group.classList.contains('gdim') || group.closest('.gdim') || btns.every(b => b.disabled)) sel.disabled = true;
    sel.addEventListener('change', () => { const b = btns[+sel.value]; if (b) b.click(); });
    return sel;
  }

  function run() {
    root.classList.toggle('tab', !!on());
    if (!on()) return;
    const view = document.getElementById('view'); if (!view) return;
    const row = view.querySelector('.sticky-bar.vbar > .row'); if (!row) return;
    const add = (sel, where) => { where ? row.insertBefore(sel, where) : row.insertBefore(sel, row.querySelector('.trslot, input.in, .vsearch') || null); };

    // 1. button groups inside the filter row
    row.querySelectorAll(':scope > .seg:not([data-tz]), :scope .seg:not([data-tz])').forEach(g => {
      const btns = [...g.querySelectorAll(':scope > button')]; if (btns.length < 2) return;
      g.dataset.tz = '1'; g.classList.add('tz-hide');
      g.after(dropFor(btns, g.title || 'Choose', g));
    });
    // 1b. single toggle chips (Full/Compact, by chapter/by kind) → two-choice dropdowns
    const TOG = { gcomp: ['▤ Full', '▭ Compact'], gby: ['☰ by chapter', '◫ by kind'], compact: ['▤ Full cards', '▭ Compact'] };
    row.querySelectorAll('button.chip[data-act]:not([data-tz])').forEach(b => {
      const t = TOG[b.dataset.act]; if (!t) return;
      const cur = t.findIndex(x => b.textContent.trim().startsWith(x.slice(0, 4)) || b.textContent.trim() === x);
      const sel = document.createElement('select'); sel.className = 'in tz-sel'; sel.title = b.title || '';
      t.forEach((x, i) => { const o = document.createElement('option'); o.value = i; o.textContent = x; if (i === (cur < 0 ? 0 : cur)) o.selected = true; sel.appendChild(o); });
      if (b.disabled || b.classList.contains('gdim')) sel.disabled = true;
      sel.addEventListener('change', () => { if (+sel.value !== cur) b.click(); });
      b.dataset.tz = '1'; b.classList.add('tz-hide'); b.after(sel);
    });
    // 2. word-type / grammar-kind chips (their own card) → one dropdown, card hidden
    view.querySelectorAll('.vfbar:not([data-tz]) > .vf-row2').forEach(r => {
      const card = r.parentElement, btns = [...r.querySelectorAll(':scope > button')];
      if (btns.length < 2) return;
      card.dataset.tz = '1'; card.classList.add('tz-hide');
      add(dropFor(btns, 'Word type', card));
      // a small toggle group inside the chip row (nouns: Topics / der·die·das)
      r.querySelectorAll('.seg').forEach(g => { const b = [...g.querySelectorAll('button')]; if (b.length > 1) add(dropFor(b, g.title || 'Group', g)); });
    });
    // 3. section tabs → one dropdown
    view.querySelectorAll('.vtabs:not([data-tz]), .grid:not([data-tz]):has(> button.tabbtn)').forEach(t => {
      const btns = [...t.querySelectorAll(':scope > .tabbtn')].filter(b => b.tagName === 'BUTTON');
      if (btns.length < 2) return;
      t.dataset.tz = '1'; t.classList.add('tz-hide');
      add(dropFor(btns, 'Section', t), row.firstElementChild);
    });
  }
  let busy = false;
  const start = () => {
    const v = document.getElementById('view'); if (!v) return setTimeout(start, 50);
    new MutationObserver(() => { if (busy) return; busy = true; requestAnimationFrame(() => { run(); busy = false; }); }).observe(v, { childList: true, subtree: true });
    addEventListener('resize', () => root.classList.toggle('tab', !!on()));
    run();
  };
  start();
})();
// Need-to-know blocks in Vocabulary fold; remember which ones are open
document.addEventListener('toggle', e => {
  const d = e.target; if (!d.matches || !d.matches('details[data-ntk]')) return;
  DW.store.update('ntkOpen', m => { if (d.open) m[d.dataset.ntk] = true; else delete m[d.dataset.ntk]; return m; }, {});
}, true);
