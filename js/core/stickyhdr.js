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
  let zone = null, key = '', phoneKey = '';
  addEventListener('scroll', () => { if (!small() || root.classList.contains('zoned')) return; clearTimeout(window._dwY); window._dwY = setTimeout(() => ss('set', keyNow(), Math.round(scrollY)), 250); }, { passive: true });
  // where you were, per page and per tab — kept for this browser tab, so it survives the tablet reloading the app in the background
  const keyNow = () => { const t = document.querySelector('#view .vtabs .tabbtn.on, #view .grid .tabbtn.on'); return location.hash.split('?')[0] + '|' + location.hash + '|' + (t ? t.textContent.trim().split('\n')[0].slice(0, 20) : ''); };
  const ss = (op, k, v) => { try { return op === 'get' ? sessionStorage.getItem('dw.y.' + k) : sessionStorage.setItem('dw.y.' + k, v); } catch (e) { return null; } };
  const small = () => innerWidth <= 760;
  const vh = () => Math.round(window.visualViewport ? Math.min(innerHeight, visualViewport.height) : innerHeight);
  function size() {
    if (!zone || !zone.isConnected) return;
    const top = zone.getBoundingClientRect().top + window.scrollY;
    zone.style.height = Math.max(240, vh() - top - 14) + 'px';
    const side = document.querySelector('#view .colside');
    if (side) side.style.maxHeight = Math.max(240, vh() - side.getBoundingClientRect().top - window.scrollY - 14) + 'px';
  }
  function setup() {
    const view = document.getElementById('view'); if (!view) return;
    const home = /^#\/?(home)?(\?|$)/.test(location.hash || '#/home');
    if (zone && zone.isConnected) return;            // already done for this render
    if (zone) mem[key] = zone._y || 0;
    zone = null;
    if (home || small()) {
      root.classList.remove('zoned');
      // phone: the whole page scrolls — bring back the old spot once after the page is drawn (e.g. after the browser reloaded it)
      const k = keyNow();
      if (small() && phoneKey !== k && view.childElementCount) { phoneKey = k; const y = DW._zoneTop ? 0 : +ss('get', k) || 0; DW._zoneTop = false; if (y) setTimeout(() => window.scrollTo(0, y), 60); }
      return;
    }
    const anchor = view.querySelector(':scope .page .vfbar:has(.vf-row2):not(.scrollzone *)') || view.querySelector('.sticky-bar') || view.querySelector('.colhdr') || view.querySelector('.page > section.band');
    if (!anchor || !anchor.parentElement) { root.classList.remove('zoned'); return; }
    const z = document.createElement('div'); z.className = 'scrollzone';
    let n = anchor.nextSibling; const move = [];
    while (n) { move.push(n); n = n.nextSibling; }
    if (anchor.classList.contains('colhdr')) {      // chapter pages without a filter box: content = the body next to the column
      const rest = view.querySelector('.colrest'); if (!rest) return;
      [...rest.childNodes].forEach(c => z.appendChild(c)); rest.appendChild(z);
    } else { move.forEach(c => z.appendChild(c)); anchor.after(z); }
    zone = z; key = keyNow();
    root.classList.add('zoned');
    window.scrollTo(0, 0);
    size();
    const y = DW._zoneTop ? 0 : (mem[key] || +ss('get', key) || 0); DW._zoneTop = false;
    if (y) { z.scrollTop = y; requestAnimationFrame(() => { if (z.scrollTop < y - 2) z.scrollTop = y; }); setTimeout(() => { if (z.isConnected && z.scrollTop < y - 2) z.scrollTop = y; }, 350); }
    // Grammar and Vocabulary: the chapter header slides away while you scroll down, and comes back at the top
    const hidePage = /^#\/(grammar|vocab)\b/.test(location.hash);
    root.classList.remove('hdr-off');
    z.addEventListener('scroll', () => {
      z._y = z.scrollTop; mem[key] = z._y;
      clearTimeout(z._t); z._t = setTimeout(() => ss('set', key, Math.round(z._y)), 250);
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
    let wasSmall = small();
    const onSize = () => {
      if (small() !== wasSmall) { wasSmall = small(); location.reload(); return; }   // crossing the phone width: simplest is a fresh layout
      size(); setTimeout(size, 300);
    };
    addEventListener('resize', onSize);
    if (window.visualViewport) visualViewport.addEventListener('resize', onSize);
    document.addEventListener('fullscreenchange', () => setTimeout(size, 200));
    document.addEventListener('webkitfullscreenchange', () => setTimeout(size, 200));
    addEventListener('pageshow', () => setTimeout(size, 100));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(size, 100); });
    addEventListener('hashchange', () => { DW._zoneTop = true; phoneKey = ''; });
    setup();
  };
  start();
})();
