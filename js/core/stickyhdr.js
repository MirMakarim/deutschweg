/* ============================================================
   FIXED HEADERS — while you scroll, the page header stays at the top,
   the filter box stays right under it, and on Grammar the header of the
   topic you are reading stays under the filter box (slimmed down),
   until the next topic takes its place.
   ============================================================ */
(() => {
  const root = document.documentElement;
  let raf = 0;
  function measure() {
    raf = 0;
    const view = document.getElementById('view'); if (!view) return;
    const home = /^#\/?(home)?(\?|$)/.test(location.hash || '#/home');
    const small = innerWidth <= 760, hdr = home || small ? null : view.querySelector('.colhdr') || view.querySelector('.page > section.band, section.band');
    view.querySelectorAll('.stickhdr').forEach(x => { if (x !== hdr) x.classList.remove('stickhdr'); });
    if (hdr) hdr.classList.add('stickhdr');
    const top0 = parseFloat(getComputedStyle(root).getPropertyValue('--top0')) || 0;
    const hh = hdr ? hdr.getBoundingClientRect().height + 8 : 0;
    const bar = view.querySelector('.sticky-bar');
    const bh = bar && !small ? bar.getBoundingClientRect().height + 1 : 0;
    // only write when the size really changed — writing on every scroll made the page flicker
    const H = Math.round(hh) + 'px', B = Math.round(bh) + 'px';
    if (root.style.getPropertyValue('--hdr-h') !== H) root.style.setProperty('--hdr-h', H);
    if (root.style.getPropertyValue('--bar-h') !== B) root.style.setProperty('--bar-h', B);
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(measure); };
  const start = () => {
    const v = document.getElementById('view'); if (!v) return setTimeout(start, 50);
    new MutationObserver(ask).observe(v, { childList: true, subtree: true });
        addEventListener('resize', ask);
    ask();
  };
  start();
})();
