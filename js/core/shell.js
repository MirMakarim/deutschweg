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
      <div class="brand"><span class="bn">Deutsch<b>Weg</b></span><button class="tg" data-act="toggle" title="Collapse or expand menu" aria-label="Collapse or expand menu">«</button></div>
      ${this.MENU.map(m => `<a href="#/${m[0]}" data-route="${m[0]}" title="${m[1]}"><span class="ic" aria-hidden="true">${m[2]}</span><span class="lb">${m[1]}</span></a>`)}
      <div class="foot">Now: <b>${cur.lv} · Kapitel ${cur.ch}</b><br>Streak: ${DW.streak()} days</div>`;
    if (DW.store.get('mini', false)) document.body.classList.add('mini');
    DW.bind(side, { toggle: () => { document.body.classList.toggle('mini'); DW.store.set('mini', document.body.classList.contains('mini')); } });
  },
  highlight(name) {
    const map = { flash: 'skills', write: 'vocab' };
    document.querySelectorAll('#side a[data-route]').forEach(a => a.classList.toggle('on', a.dataset.route === (map[name] || name)));
    const f = document.querySelector('#side .foot'); if (f) { const c = DW.current(); f.innerHTML = `Now: <b>${c.lv} · Kapitel ${c.ch}</b><br>Streak: ${DW.streak()} days`; }
  },
  back(route = 'home', label = 'Back to dashboard') {
    const prev = DW.trail[DW.trail.length - 2];
    if (prev) return `<a class="back" href="javascript:void 0" onclick="DW.goBack()" title="Back to where you were"><span aria-hidden="true">←</span>Back to ${DW.esc(DW.trailLabel(prev.h))}</a>`;
    return `<a class="back" href="#/${route}"><span aria-hidden="true">←</span>${label}</a>`;
  }
};

/* collapsed chapter column: a slim strip showing the level and chapter, with a button to open it again */
DW.miniCol = (lv, ch, label) => `<aside class="minicol">
  <button class="btn icon" data-act="colmini" title="Show chapters" aria-label="Show chapter column">»</button>
  ${DW.trail.length > 1 ? `<a class="btn icon ghost" href="javascript:void 0" onclick="DW.goBack()" title="Back to ${DW.esc(DW.trailLabel(DW.trail[DW.trail.length - 2].h))}" aria-label="Back">←</a>` : ''}
  <span class="mc-lv">${DW.esc(lv)}</span><span class="mc-ch" title="${DW.esc(label)}">${DW.esc(String(ch))}</span><span class="mc-lab">${DW.esc(label)}</span></aside>`;
