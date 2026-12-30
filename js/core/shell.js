/* full screen: hides the browser's address bar, tabs and bookmarks (Esc or the same button to leave) */
DW.fs = (() => {
  const d = document, el = d.documentElement;
  const ok = !!(el.requestFullscreen || el.webkitRequestFullscreen);
  const on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const toggle = () => on() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
  const mark = () => d.body && d.body.classList.toggle('isfs', on());
  d.addEventListener('fullscreenchange', mark); d.addEventListener('webkitfullscreenchange', mark);
  return { ok, on, toggle };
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
      ${this.MENU.map(m => `<a href="#/${m[0]}" data-route="${m[0]}" title="${m[1]}"><span class="ic" aria-hidden="true">${m[2]}</span><span class="lb">${m[1]}</span></a>`)}
      <div class="foot">${this.foot()}</div>`;
    if (DW.store.get('mini', false)) document.body.classList.add('mini');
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
    DW.bind(side, { fullscreen: () => DW.fs.toggle(), logout: async () => { if (DW.cloud && DW.cloud.logout) DW.cloud.logout(); }, toggle: () => { if (DW.isMobile()) return document.body.classList.remove('navopen'); document.body.classList.toggle('mini'); DW.store.set('mini', document.body.classList.contains('mini')); } });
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
DW.colMini = () => DW.isMobile() ? DW.store.get('colMiniM', true) : DW.store.get('colMini', false);
DW.toggleColMini = () => { const k = DW.isMobile() ? 'colMiniM' : 'colMini'; DW.store.set(k, !DW.colMini()); };

/* on a phone, picking a chapter folds the chapter list away again */
document.addEventListener('click', e => { if (DW.isMobile() && e.target.closest('aside .clist a')) DW.store.set('colMiniM', true); }, true);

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
