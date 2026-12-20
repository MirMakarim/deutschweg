/* ============================================================
   PAGE: notes — my Deutsch mit Shakil notes (A1, A2).
   Data: data/shakil.js (web version: loaded after login)
   Open at a section: #/notes?lv=A1&s=Perfekt
   ============================================================ */
DW.page('notes', {
  title: 'Shakil notes',
  render(el, p) {
    const lv = p.lv === 'A2' ? 'A2' : 'A1';
    const html = (DW.data.shakil || {})[lv] || '<p class="muted">Notes are not loaded.</p>';
    el.innerHTML = `<div class="page"><div class="row between" style="margin-bottom:12px"><h1 style="margin:0">Deutsch mit Shakil · my notes</h1>
      <div class="seg">${['A1', 'A2'].map(l => `<a class="btn sm ${l === lv ? 'primary' : 'ghost'}" href="#/notes?lv=${l}">${l}</a>`).join('')}</div></div>
      <div class="notes-wrap"><aside class="card notes-toc" id="ntoc"></aside><article class="card notes">${html}</article></div></div>`;
    const art = el.querySelector('.notes'), toc = el.querySelector('#ntoc');
    const hs = [...art.querySelectorAll('h3,h4')];
    hs.forEach((h, i) => h.id = 'n' + i);
    toc.innerHTML = '<b class="small muted">Sections</b>' + hs.map((h, i) => `<a href="#" data-n="${i}" class="${h.tagName === 'H4' ? 'sub' : ''}">${DW.esc(h.textContent.replace(/\s*\([\d:]+\)\s*$/, ''))}</a>`).join('');
    toc.addEventListener('click', e => { const a = e.target.closest('[data-n]'); if (!a) return; e.preventDefault(); hs[+a.dataset.n].scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    if (p.s) {
      const want = p.s.toLowerCase(); const h = hs.find(x => x.textContent.toLowerCase().startsWith(want)) || hs.find(x => x.textContent.toLowerCase().includes(want));
      if (h) setTimeout(() => { h.scrollIntoView({ block: 'start' }); h.classList.add('flash'); }, 60);
    }
  }
});
