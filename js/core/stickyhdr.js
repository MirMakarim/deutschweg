/* ============================================================
   SEPARATE HEADER · FILTER · CONTENT (laptop and wider)
   The page header and the filter box stay where they are; only the
   content below them scrolls, inside its own area. Nothing slides
   under the filter box any more. On Grammar the header of the topic
   you are reading stays at the top of that content area.
   On phones the whole page scrolls as usual.
   ============================================================ */
(() => {
  const root = document.documentElement, mem = {};
  let zone = null, key = '';
  const small = () => innerWidth <= 760;
  function size() {
    if (!zone || !zone.isConnected) return;
    const top = zone.getBoundingClientRect().top + window.scrollY;
    zone.style.height = Math.max(240, innerHeight - top - 14) + 'px';
    const side = document.querySelector('#view .colside');
    if (side) side.style.maxHeight = Math.max(240, innerHeight - side.getBoundingClientRect().top - window.scrollY - 14) + 'px';
  }
  function setup() {
    const view = document.getElementById('view'); if (!view) return;
    const home = /^#\/?(home)?(\?|$)/.test(location.hash || '#/home');
    if (zone && zone.isConnected) return;            // already done for this render
    if (zone) mem[key] = zone._y || 0;
    zone = null;
    if (home || small()) { root.classList.remove('zoned'); return; }
    const anchor = view.querySelector(':scope .page .vfbar:has(.vf-row2):not(.scrollzone *)') || view.querySelector('.sticky-bar') || view.querySelector('.colhdr') || view.querySelector('.page > section.band');
    if (!anchor || !anchor.parentElement) { root.classList.remove('zoned'); return; }
    const z = document.createElement('div'); z.className = 'scrollzone';
    let n = anchor.nextSibling; const move = [];
    while (n) { move.push(n); n = n.nextSibling; }
    if (anchor.classList.contains('colhdr')) {      // chapter pages without a filter box: content = the body next to the column
      const rest = view.querySelector('.colrest'); if (!rest) return;
      [...rest.childNodes].forEach(c => z.appendChild(c)); rest.appendChild(z);
    } else { move.forEach(c => z.appendChild(c)); anchor.after(z); }
    zone = z; key = location.hash.split('?')[0] + '|' + location.hash;
    root.classList.add('zoned');
    window.scrollTo(0, 0);
    size();
    const y = DW._zoneTop ? 0 : (mem[key] || 0); DW._zoneTop = false;
    if (y) z.scrollTop = y;
    // Grammar and Vocabulary: the chapter header slides away while you scroll down, and comes back at the top
    const hidePage = /^#\/(grammar|vocab)\b/.test(location.hash);
    root.classList.remove('hdr-off');
    z.addEventListener('scroll', () => {
      z._y = z.scrollTop;
      if (!hidePage) return;
      const off = root.classList.contains('hdr-off');
      if (!off && z.scrollTop > 80) { root.classList.add('hdr-off'); setTimeout(size, 230); }
      else if (off && z.scrollTop < 8) { root.classList.remove('hdr-off'); setTimeout(size, 230); }
    }, { passive: true });
  }
  // nothing outside the content area may scroll (scrollIntoView, find-in-page, focus): put it back at once
  addEventListener('scroll', e => {
    if (!root.classList.contains('zoned')) return;
    const t = e.target;
    if (t === document || t === document.documentElement || t === document.body) { if (window.scrollY || window.scrollX) window.scrollTo(0, 0); return; }
    if (!(t instanceof Element) || t === zone || (zone && zone.contains(t)) || t.closest('.colside')) return;
    const o = getComputedStyle(t).overflowY;
    if (o !== 'auto' && o !== 'scroll' && (t.scrollTop || t.scrollLeft)) { t.scrollTop = 0; t.scrollLeft = 0; }
  }, true);
  DW.zoneTop = () => { DW._zoneTop = true; if (zone) zone.scrollTop = 0; window.scrollTo(0, 0); };
  const start = () => {
    const v = document.getElementById('view'); if (!v) return setTimeout(start, 50);
    new MutationObserver(() => { if (!zone || !zone.isConnected) setup(); else size(); }).observe(v, { childList: true, subtree: true });
    addEventListener('resize', () => { if (zone) { zone.style.height = ''; } zone = null; setup(); });
    addEventListener('hashchange', () => { DW._zoneTop = true; });
    setup();
  };
  start();
})();
