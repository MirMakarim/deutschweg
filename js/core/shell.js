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
      <div class="brand"><span class="bn">Deutsch<b>Weg</b></span><button class="tg coltg" data-act="toggle" title="Collapse or expand menu" aria-label="Collapse or expand menu"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      ${this.MENU.map(m => `<a href="#/${m[0]}" data-route="${m[0]}" title="${m[1]}"><span class="ic" aria-hidden="true">${m[2]}</span><span class="lb">${m[1]}</span></a>`)}
      <div class="foot">${this.foot()}</div>`;
    if (DW.store.get('mini', false)) document.body.classList.add('mini');
    if (!document.getElementById('mtop')) {
      const top = document.createElement('header'); top.id = 'mtop'; top.className = 'mtop';
      top.innerHTML = '<button class="btn icon ghost" id="mnav" aria-label="Open menu">☰</button><span class="bn">Deutsch<b>Weg</b></span><span class="mtitle"></span>';
      document.body.prepend(top);
      const scrim = document.createElement('div'); scrim.className = 'mscrim'; document.body.appendChild(scrim);
      const close = () => document.body.classList.remove('navopen');
      top.querySelector('#mnav').onclick = () => document.body.classList.toggle('navopen');
      scrim.onclick = close; window.addEventListener('hashchange', close);
    }
    DW.bind(side, { toggle: () => { if (DW.isMobile()) return document.body.classList.remove('navopen'); document.body.classList.toggle('mini'); DW.store.set('mini', document.body.classList.contains('mini')); } });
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
    return (u ? `<a class="acct" href="#/account" title="Signed in as ${DW.esc(u.email)} · open Account">☁ <span>${DW.esc(u.email)}</span>${u.owner ? ' <span class="tag">owner</span>' : ''}</a>` : '')
      + `Now: <b>${c.lv} · Kapitel ${c.ch}</b><br>Streak: ${DW.streak()} days`;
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

/* round chevron button that hides (open=false) or shows (open=true) the chapter column */
DW.colBtn = open => `<button class="coltg" data-act="colmini" title="${open ? 'Show chapters' : 'Hide chapters'}" aria-label="${open ? 'Show chapter column' : 'Hide chapter column'}" aria-expanded="${!open}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${open ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;

/* collapsed chapter column: a slim strip showing the level and chapter, with a button to open it again */
DW.miniCol = (lv, ch, label) => `<aside class="minicol">
  ${DW.trail.length > 1 ? `<a class="coltg ghost" href="javascript:void 0" onclick="DW.goBack()" title="Back to ${DW.esc(DW.trailLabel(DW.trail[DW.trail.length - 2].h))}" aria-label="Back"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a><span class="mc-sep"></span>` : ''}
  ${DW.colBtn(true)}
  <span class="mc-lv">${DW.esc(lv)}</span><span class="mc-ch" title="${DW.esc(label)} ${DW.esc(String(ch))}">${DW.esc(String(ch))}</span><span class="mc-lab">${DW.esc(label)}</span></aside>`;
