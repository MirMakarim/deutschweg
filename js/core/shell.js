DW.ICONS = {
  home: ['#2563EB', '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>'],
  plan: ['#0E7490', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>'],
  grammar: ['#7C3AED', '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/><path d="M9 8h6M9 11h4"/>'],
  vocab: ['#BE185D', '<path d="M4 18l4-12 4 12"/><path d="M5.5 14h5"/><path d="M15 10h4a2 2 0 010 4h-4v-8h3a2 2 0 010 4"/>'],
  skills: ['#B45309', '<path d="M4 13a8 8 0 0116 0"/><rect x="3" y="13" width="4" height="7" rx="1.5"/><rect x="17" y="13" width="4" height="7" rx="1.5"/>'],
  cheats: ['#047857', '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'],
  notes: ['#C2410C', '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>'],
  answers: ['#15803D', '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'],
  settings: ['#475569', '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'],
  account: ['#0284C7', '<path d="M7 18a5 5 0 01-.5-10A6 6 0 0118 9a4.5 4.5 0 01-.5 9z"/><path d="M12 16v-5M9.5 13.5L12 11l2.5 2.5"/>']
};
/* full screen: hides the browser's address bar, tabs and bookmarks (Esc or the same button to leave) */
DW.fs = (() => {
  /* Full screen that stays on until YOU press the button again.
     iPads treat every swipe down (= scrolling up) as "leave full screen". So there, in full screen only,
     the app scrolls the page itself on a swipe down and the iPad never sees the gesture.
     Other tablets only react at the very top of the page: that pull is blocked. If full screen still drops, it comes back at your next tap.
     Opened from the Home Screen (installed app) there are no browser bars at all, so nothing can drop. */
  const d = document, el = d.documentElement;
  const touch = navigator.maxTouchPoints > 0;
  const ios = window.__ios || /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const app = !!navigator.standalone || (touch && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);   // opened from the Home Screen
  const ok = !app && !!(el.requestFullscreen || el.webkitRequestFullscreen);
  const on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const enter = () => { try { const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
  const want = v => { try { v === undefined ? 0 : sessionStorage.setItem('dw.fs', v ? '1' : ''); return sessionStorage.getItem('dw.fs') === '1'; } catch (e) { return false; } };
  const toggle = () => { if (on()) { want(false); (d.exitFullscreen || d.webkitExitFullscreen).call(d); } else { want(true); enter();
    if (touch && !DW.store.get('appTip', 0)) { DW.store.set('appTip', 1); setTimeout(() => DW.toast('Tip: add DeutschWeg to your Home Screen (Settings → Install as an app) — then it is always full screen'), 900); } } };
  const mark = () => { d.documentElement.classList.toggle('isfs', on()); d.body && d.body.classList.toggle('isfs', on()); };
  d.addEventListener('fullscreenchange', mark); d.addEventListener('webkitfullscreenchange', mark);
  /* dropped by the browser, not by you → back on at the next tap (browsers only allow it on a tap) */
  const back = () => { if (ok && want() && !on()) enter(); };
  d.addEventListener('pointerup', back, true); d.addEventListener('touchend', back, true); d.addEventListener('keydown', e => { if (e.key !== 'Escape') back(); }, true);
  /* Esc on a keyboard = you chose to leave */
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && on()) want(false); }, true);
  const scrolls = n => { const st = getComputedStyle(n).overflowY; return (st === 'auto' || st === 'scroll') && n.scrollHeight > n.clientHeight + 1; };
  const page = () => d.scrollingElement || el;
  let x0 = 0, y0 = 0, own = null, decided = false, raf = 0;
  d.addEventListener('touchstart', e => {
    cancelAnimationFrame(raf); own = null; decided = false;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    if (!on() || ios) return;
    const z = e.target.closest && e.target.closest('.scrollzone, .modal, .mbody, [data-scroll]');
    if (z && z.scrollHeight > z.clientHeight) {           // keep the box 1px away from its ends so the pull never reaches the page
      if (z.scrollTop <= 0) z.scrollTop = 1;
      else if (z.scrollTop + z.clientHeight >= z.scrollHeight) z.scrollTop = z.scrollHeight - z.clientHeight - 1;
    }
  }, { passive: true, capture: true });
  d.addEventListener('touchmove', e => {
    if (!on() || e.touches.length > 1) return;
    const X = e.touches[0].clientX, Y = e.touches[0].clientY, dy = Y - y0;
    if (ios) {
      if (!decided) {                                       // the first movement decides who scrolls: finger going down → we do
        decided = true;
        if (dy > 0 && dy >= Math.abs(X - x0) && !(e.target.closest && e.target.closest('select, input[type=range], audio, video'))) {
          let n = e.target; while (n && n !== d.body && n !== el && !(n.nodeType === 1 && scrolls(n) && n.scrollTop > 0)) n = n.parentNode;
          own = { n: !n || n === d.body || n === el || n === d ? page() : n, y: y0, t: e.timeStamp, v: 0, t0: e.timeStamp };
        }
      }
      if (!own) return;
      if (e.cancelable) e.preventDefault();
      const step = Y - own.y, dt = Math.max(1, e.timeStamp - own.t);
      if (own.n !== page() && step > 0 && own.n.scrollTop <= 0) own.n = page();
      own.n.scrollTop -= step; own.v = .7 * (step / dt) + .3 * own.v; own.y = Y; own.t = e.timeStamp;
      return;
    }
    let n = e.target;                                     // is there anything under the finger that can still scroll that way?
    while (n && n !== d.body && n !== el) {
      if (n.scrollHeight > n.clientHeight + 1) { const st = getComputedStyle(n).overflowY; if (st === 'auto' || st === 'scroll') { if (dy > 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) return; } }
      if (n.scrollWidth > n.clientWidth + 1 && Math.abs(dy) < 6) return;   // sideways rows still slide
      n = n.parentElement;
    }
    const py = window.scrollY || el.scrollTop, pmax = el.scrollHeight - innerHeight;
    if (dy > 0 ? py > 0 : py < pmax - 1) return;                          // the page itself can still scroll that way
    if (e.cancelable) e.preventDefault();                                 // nothing left to scroll → block the pull
  }, { passive: false, capture: true });
  d.addEventListener('touchend', e => {
    if (!own) return; const o = own; own = null;
    if (Math.abs(o.y - y0) < 8 && e.timeStamp - o.t0 < 400) { if (e.cancelable) e.preventDefault(); const t = e.target.closest && e.target.closest('a, button, [data-act], label, input, summary, [data-say]') || e.target; if (t.focus && /INPUT|TEXTAREA/.test(t.tagName)) t.focus(); if (t.click) t.click(); return; }   // a shaky tap is still a tap
    if (e.timeStamp - o.t > 90 || Math.abs(o.v) < .05) return;
    let v = Math.max(-4, Math.min(4, o.v)), last = performance.now();     // glide on, like a normal swipe
    const glide = now => { const dt = Math.min(40, now - last); last = now; const before = o.n.scrollTop; o.n.scrollTop -= v * dt; v *= Math.exp(-dt / 325); if (Math.abs(v) > .03 && (o.n.scrollTop !== before || dt < 2)) raf = requestAnimationFrame(glide); };
    raf = requestAnimationFrame(glide);
  }, { passive: false, capture: true });
  return { ok, on, toggle, app, touch, ios };
})();
/* ============================================================
   SHELL — left menu (collapsible) + back button helper.
   To add a menu item: add a line to MENU below.
   ============================================================ */
DW.shell = {
  MENU: [
    ['home', 'Home', '⌂'],
    ['plan', 'Study plan', '▦'],
    ['grammar', 'Grammar', '§'],
    ['vocab', 'Vocabulary', 'Aa'],
    ['skills', 'Skills practice', '✎'],
    ['cheats', 'Cheat sheets', '≡'],
    ['notes', 'Shakil notes', '✎'],
    ['answers', 'Netzwerk answers', '✔'],
    ['settings', 'Settings & backup', '⚙']
  ],
  render() {
    const side = document.getElementById('side');
    const cur = DW.current();
    side.innerHTML = DW.html`
      <div class="brand"><span class="bn">Deutsch<b>Weg</b></span>${DW.fs.ok ? `<button class="tg fstg" data-act="fullscreen" title="Full screen — hides the browser bars (Esc to leave)" aria-label="Full screen"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ''}<button class="tg coltg" data-act="toggle" title="Collapse or expand menu" aria-label="Collapse or expand menu"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      ${this.MENU.map(m => `<a href="#/${m[0]}" data-route="${m[0]}" title="${m[1]}">${DW.ICONS[m[0]] ? `<span class="ic svg" aria-hidden="true" style="--ic:${DW.ICONS[m[0]][0]}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${DW.ICONS[m[0]][1]}</svg></span>` : `<span class="ic" aria-hidden="true">${m[2]}</span>`}<span class="lb">${m[1]}</span></a>`)}
      <div class="foot">${this.foot()}</div>`;
    if (DW.isTablet && DW.isTablet() ? DW.store.get('miniT', true) : DW.store.get('mini', false)) document.body.classList.add('mini');   // tablet: menu folded by default
    if (DW.translate) DW.translate.render();
    if (!document.getElementById('mtop')) {
      const top = document.createElement('header'); top.id = 'mtop'; top.className = 'mtop';
      top.innerHTML = '<button class="btn icon ghost" id="mnav" aria-label="Open menu">☰</button><span class="bn">Deutsch<b>Weg</b></span><span class="mtitle"></span>';
      document.body.prepend(top);
      const scrim = document.createElement('div'); scrim.className = 'mscrim'; document.body.appendChild(scrim);
      const close = () => document.body.classList.remove('navopen');
      top.querySelector('#mnav').onclick = () => document.body.classList.toggle('navopen');
      scrim.onclick = close; window.addEventListener('hashchange', close);
    }
    DW.bind(side, { fullscreen: () => DW.fs.toggle(), logout: async () => { if (DW.cloud && DW.cloud.logout) DW.cloud.logout(); }, toggle: () => { if (DW.isMobile()) return document.body.classList.remove('navopen'); document.body.classList.toggle('mini'); DW.store.set(DW.isTablet() ? 'miniT' : 'mini', document.body.classList.contains('mini')); } });
  },
  highlight(name) {
    const map = { flash: 'skills', write: 'vocab' };
    const mt = document.querySelector('#mtop .mtitle'); if (mt) mt.textContent = (DW.pages[name] || {}).title || '';
    document.querySelectorAll('#side a[data-route]').forEach(a => a.classList.toggle('on', a.dataset.route === (map[name] || name)));
    const f = document.querySelector('#side .foot'); if (f) f.innerHTML = this.foot();
  },
  /* bottom of the menu: signed-in account, current chapter, streak */
  foot() {
    const c = DW.current(), u = DW.user;
    // signed-in user as a round badge with initials + a short name; the full email shows on hover
    const local = u ? u.email.split('@')[0] : '', parts = local.split(/[._\-+0-9]+/).filter(Boolean);
    const initials = (parts.length > 1 ? parts[0][0] + parts[1][0] : local.slice(0, 2)).toUpperCase();
    const short = parts.length ? parts[0][0].toUpperCase() + parts[0].slice(1) : local;
    return (u ? `<a class="acct" href="#/account" title="${DW.esc(u.email)} · open Account"><span class="avatar" aria-hidden="true">${DW.esc(initials)}</span><span class="acct-t"><span class="acct-n">${DW.esc(short)}</span><span class="acct-r">${u.owner ? 'Owner' : 'Learner'} · signed in</span></span></a>` : '')
      + `<span class="foot-info">Now: <b>${c.lv} · Kapitel ${c.ch}</b><br>Streak: ${DW.streak()} days</span>`
      + (DW.cloud ? `<button class="btn sm lgout" data-act="logout">⎋ Log out</button>` : '');
  },
  back(route = 'home', label = 'Back to dashboard') {
    const prev = DW.trail[DW.trail.length - 2];
    if (prev) return `<a class="back" href="javascript:void 0" onclick="DW.goBack()" title="Back to where you were"><span aria-hidden="true">←</span>Back to ${DW.esc(DW.trailLabel(prev.h))}</a>`;
    return `<a class="back" href="#/${route}"><span aria-hidden="true">←</span>${label}</a>`;
  }
};

/* phone or narrow screen? (the chapter column starts collapsed there) */
DW.isMobile = () => window.matchMedia('(max-width: 760px)').matches;
/* chapter list: open on big screens, folded away by default on tablets and phones */
DW.isTablet = () => !DW.isMobile() && (innerWidth <= 1100 || (matchMedia('(pointer: coarse)').matches && innerWidth <= 1400));
const colKey = () => DW.isMobile() ? 'colMiniM' : DW.isTablet() ? 'colMiniT' : 'colMini';
DW.colMini = () => DW.store.get(colKey(), colKey() !== 'colMini');
DW.toggleColMini = () => { DW.store.set(colKey(), !DW.colMini()); };

/* on a phone, picking a chapter folds the chapter list away again */
document.addEventListener('click', e => { if ((DW.isMobile() || DW.isTablet()) && e.target.closest('aside .clist a')) DW.store.set(colKey(), true); }, true);

/* Chapter column head: where you are (left) + back / hide-show (right).
   Expanded: sits on top of the chapter list. Collapsed: sits to the left of the page header. */
DW.ICON_COL = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 4.5v15" stroke="currentColor" stroke-width="2"/></svg>';
DW.ICON_BACK = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
DW.colHead = ({ book, kind, num, name, tools, nonum }) => {
  const mini = DW.colMini(), prev = DW.trail.length > 1 ? DW.trail[DW.trail.length - 2] : null;
  return `<div class="colhead${mini ? ' mini' : ''}">
    <div class="ch-info">
      ${nonum ? '' : `<span class="ch-num">${DW.esc(String(num))}</span>`}
      <span class="ch-v ch-name" title="${DW.esc(name || '')}">${DW.esc(book)}</span>
    </div>
    <div class="ch-nav">
      ${prev ? `<button class="ch-btn" onclick="DW.goBack()" title="Back to ${DW.esc(DW.trailLabel(prev.h))}" aria-label="Back to ${DW.esc(DW.trailLabel(prev.h))}">${DW.ICON_BACK}</button>` : ''}
      ${tools || ''}
      <button class="ch-btn${mini ? ' on' : ''}" data-act="colmini" title="${mini ? 'Show the chapter list' : 'Hide the chapter list'}" aria-label="${mini ? 'Show chapter column' : 'Hide chapter column'}" aria-expanded="${!mini}">${DW.ICON_COL}</button>
    </div>
  </div>`;
};
/* page layout with the chapter column. Row 1: [head | blue header band] in both states.
   Row 2: open = [chapter list | content]; collapsed = content across the full width. */
DW.withCol = (head, list, main) => {
  const cut = main.indexOf('</section>') + '</section>'.length, band = main.slice(0, cut), rest = main.slice(cut);
  const top = `<div class="colhdr">${head}${band}</div>`;
  return DW.colMini()
    ? `<div class="page"><div class="colpage mini">${top}<div class="colrest">${rest}</div></div></div>`
    : `<div class="page"><div class="colpage">${top}<div class="colbody"><aside class="colside">${list}</aside><div class="colrest">${rest}</div></div></div></div>`;
};

/* Blue chapter header, the same on Grammar and Vocabulary.
   page = 'grammar' | 'vocab'; the third button marks that part of the chapter done (store 'chap'). */
DW.chapterBand = (lv, ch, page, extra = '') => {
  const chap = DW.store.get('chap', {}), title = DW.chapterTitle(lv, ch), info = ((DW.data.chapinfo || {})[lv] || {})[ch] || {};
  const seen = new Set(), tops = ((DW.data.nwgram[lv] || {})[ch] || []).map(x => x[0]).filter(n => n && !seen.has(n) && seen.add(n));   // topic names as printed in the book
  const k = `${lv}-${ch}-${page === 'grammar' ? 'g' : 'v'}`, done = !!chap[k], other = page === 'grammar' ? ['vocab', 'Vocabulary'] : ['grammar', 'Grammar'];
  const G = page === 'grammar', has = info.line || tops.length || extra;
  const tools = ch ? `<a class="vb-ic" href="#/cheats?lv=${lv}&ch=${ch}" title="Chapter cheat sheet" aria-label="Chapter cheat sheet">📄</a><a class="vb-ic" href="#/${other[0]}?lv=${lv}&ch=${ch}" title="${other[1]} of this chapter" aria-label="${other[1]} of this chapter">${G ? 'Aa' : '📘'}</a><button class="vb-ic${done ? ' on' : ''}" data-act="banddone" data-k="${k}" title="${done ? (G ? 'Grammar' : 'Vocabulary') + ' done — click to undo' : 'Mark ' + (G ? 'grammar' : 'vocabulary') + ' done'}" aria-label="Mark done">✓</button>` : '';
  return `<section class="band vband" data-slim="1"><h1>${lv} · ${ch ? 'Kapitel ' + ch + ' · ' : ''}${DW.esc(title)}</h1>
    <span class="vb-right">${has ? `<button type="button" class="vb-info" onclick="var p=this.closest('.band').querySelector('.vb-pop');p.hidden=!p.hidden">ⓘ What's in this chapter</button>` : ''}${tools}</span>
    ${has ? `<div class="vb-pop" hidden>${info.line ? `<div>${DW.esc(info.line)}</div>` : ''}${tops.length || extra ? `<div class="row" style="gap:6px;margin-top:6px">${tops.map(n => `<span class="bandtopic">${DW.esc(n)}</span>`).join('')}${extra}</div>` : ''}</div>` : ''}</section>`;
};
DW.bandDone = (b, redraw) => { DW.store.update('chap', c => { c[b.dataset.k] = c[b.dataset.k] ? 0 : 1; return c; }, {}); DW.markStudy(); redraw(); };
