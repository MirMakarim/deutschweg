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
    root.style.setProperty('--hdr-h', hh + 'px');
    root.style.setProperty('--bar-h', bh + 'px');
    const off = top0 + hh + bh;
    view.querySelectorAll('section.topic').forEach(sec => {
      const r = sec.getBoundingClientRect(), head = sec.querySelector('.topic-head');
      if (head) head.classList.toggle('stuck', r.top < off - 4 && r.bottom > off + 120);
    });
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(measure); };
  const start = () => {
    const v = document.getElementById('view'); if (!v) return setTimeout(start, 50);
    new MutationObserver(ask).observe(v, { childList: true, subtree: true });
    addEventListener('scroll', ask, { passive: true, capture: true });
    addEventListener('resize', ask);
    ask();
  };
  start();
})();
