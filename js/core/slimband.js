/* ============================================================
   SLIM HEADERS — every page header becomes one line, like Vocabulary:
   title · small label · (ⓘ info) · buttons at the right end.
   Long descriptions and topic chips move behind "ⓘ Info".
   The Home page keeps its big welcome header.
   ============================================================ */
(() => {
  function slim(b) {
    if (b.dataset.slim || b.classList.contains('vband')) return;
    b.dataset.slim = 1;
    const first = b.firstElementChild;
    if (first && first.tagName === 'DIV' && first.querySelector('h1')) first.replaceWith(...first.childNodes);
    const h1 = b.querySelector(':scope > h1'), kick = b.querySelector(':scope > .kicker');
    if (!h1) return;
    const info = [], tools = [];
    [...b.children].forEach(c => {
      if (c === h1 || c === kick) return;
      if (c.classList.contains('sub') || c.tagName === 'P' || c.querySelector('.bandtopic')) info.push(c); else tools.push(c);
    });
    b.classList.add('vband', 'slim'); b.classList.remove('row', 'between');
    h1.removeAttribute('style');
    let kt = kick ? kick.textContent.trim() : ''; const ht = h1.textContent.trim(); if (kt.endsWith(ht)) kt = kt.slice(0, -ht.length).replace(/[\s·:—-]+$/, '');
    const chip = kt && kick.textContent.trim() && kick.textContent.trim() !== h1.textContent.trim() ? Object.assign(document.createElement('span'), { className: 'vb-count', textContent: kt }) : null;
    if (kick) kick.remove();
    const right = document.createElement('span'); right.className = 'vb-right';
    let pop = null;
    const infoText = info.map(x => x.textContent.trim()).join('');
    if (infoText) {
      pop = document.createElement('div'); pop.className = 'vb-pop'; pop.hidden = true;
      info.forEach(x => { x.style.margin = '4px 0 0'; pop.appendChild(x); });
      const ib = document.createElement('button'); ib.className = 'vb-info'; ib.type = 'button'; ib.textContent = 'ⓘ Info';
      ib.onclick = () => { pop.hidden = !pop.hidden; };
      right.appendChild(ib);
    }
    tools.forEach(t => { if (t.classList) t.classList.add('vb-tools'); if (t.classList && t.classList.contains('row')) t.removeAttribute('style'); right.appendChild(t); });
    // the page's back link becomes a round ← button at the left of the header
    const page = b.closest('.page') || b.parentElement, bk = page && [...page.querySelectorAll('a.back')].find(a => !b.contains(a));
    let bb = null;
    if (bk && !b.closest('.colhdr')) {
      bb = bk.cloneNode(true); bb.className = 'vb-ic vb-back'; bb.title = bk.textContent.replace('←', '').trim(); bb.setAttribute('aria-label', bb.title); bb.innerHTML = '←';
      const wrap = bk.parentElement; bk.remove();
      if (wrap && wrap !== page && !wrap.textContent.trim() && !wrap.querySelector('button,select,a,input')) wrap.remove();
    }
    const keepChip = chip && !tools.some(t => t.querySelector && t.querySelector('select,.seg')) && !/^(Skills practice|Netzwerk neu · Lösungen)$/.test(kt);
    b.append(...[bb, h1, keepChip ? chip : null, right, pop].filter(Boolean));
  }
  const run = () => {
    if (/^#\/?(home)?(\?|$)/.test(location.hash || '#/home') || !location.hash) return;
    document.querySelectorAll('#view section.band:not([data-slim]):not(.vband)').forEach(slim);
  };
  const start = () => { const v = document.getElementById('view'); if (!v) return setTimeout(start, 50); new MutationObserver(run).observe(v, { childList: true, subtree: true }); run(); };
  start();
})();
