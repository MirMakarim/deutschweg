/* ============================================================
   CORE — namespace, tiny UI helpers, storage, router.
   Every page lives in js/pages/<name>.js and registers itself with
   DW.page('<route>', { title, render(el, params) }).
   ============================================================ */
window.DW = window.DW || {};
DW.data = { vocab: {}, answers: {}, grammar: {}, chapters: {}, lists: {}, skills: {} };
DW.pages = {};
DW.page = (route, def) => { DW.pages[route] = def; };
DW.LEVELS = ['A1', 'A2', 'B1'];

/* ---------- html helpers ---------- */
DW.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* book answers: lines with " | " are tables, ~~word~~ is a struck-out word; "8a-b" and "12b+c" count for both exercises */
DW.ansHtml = t => {
  const out = []; let tb = [];
  const esc = x => DW.esc(x).replace(/~~(.+?)~~/g, '<s>$1</s>');
  const flush = () => {
    if (!tb.length) return;
    const n = tb[0].length, grid = n > 6 && tb.every(r => r.every(c => c.length < 2));
    if (tb.length > 1 && tb.every(r => r.length === n)) {
      const head = !grid && (!tb[0][0] || tb[0].every(c => c && !/^\d|[.?]$/.test(c)) || /\?$/.test(tb[0][0]));
      out.push(`<div class="anst${grid ? ' grid' : ''}"><table>${tb.map((r, i) => `<tr>${r.map(c => i || !head ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>`);
    } else out.push(tb.map(r => esc(r.join(' | '))).join('\n') + '\n');
    tb = [];
  };
  String(t || '').split('\n').forEach(l => { const c = l.split(' | '); if (c.length > 1) { if (tb.length && tb[0].length !== c.length) flush(); tb.push(c.map(x => x.trim())); } else { flush(); out.push(esc(l) + '\n'); } });
  flush(); return out.join('').replace(/\n$/, '');
};
DW.ansLabels = k => { const m = k.match(/^(Plattform \d · )?(\d+)([a-h])[-+/](?:\d+)?([a-h])$/); if (!m) return [k]; const r = []; for (let c = m[3].charCodeAt(0); c <= m[4].charCodeAt(0); c++) r.push((m[1] || '') + m[2] + String.fromCharCode(c)); return r; };
DW.html = (strings, ...vals) => strings.reduce((out, s, i) => out + s + (i < vals.length ? (Array.isArray(vals[i]) ? vals[i].join('') : (vals[i] == null ? '' : vals[i])) : ''), '');
/* click delegation: elements with data-act="name" call handlers[name](el, event) */
DW.bind = (root, handlers) => {
  ['click', 'change', 'input', 'keydown'].forEach(type => root.addEventListener(type, e => {
    const el = e.target.closest('[data-' + (type === 'click' ? 'act' : 'on' + type) + ']');
    if (!el || !root.contains(el)) return;
    const name = el.dataset[type === 'click' ? 'act' : 'on' + type];
    if (handlers[name]) handlers[name](el, e);
  }));
};
DW.toast = msg => {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
};

/* ---------- storage (browser localStorage) ---------- */
DW.store = {
  KEY: 'deutschweg.v1',
  load() { try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch (e) { return {}; } },
  get(path, def) { const s = this.load(); return s[path] === undefined ? def : s[path]; },
  set(path, val) { const s = this.load();
    // ticks removed from a list are remembered for 60 days, so another device can't bring them back when syncing
    const isMap = v => v && typeof v === 'object' && !Array.isArray(v), old = s[path];
    if (path[0] !== '_' && !/UI$/.test(path) && isMap(old) && isMap(val)) {
      const del = s._del || {}, d = del[path] || {}, now = Date.now();
      Object.keys(old).forEach(k => { if (!(k in val)) d[k] = now; });
      Object.keys(val).forEach(k => { delete d[k]; });
      if (Object.keys(d).length) del[path] = d; else delete del[path];
      s._del = del;
    }
    s[path] = val; try { localStorage.setItem(this.KEY, JSON.stringify(s)); } catch (e) { DW.toast('Could not save'); } },
  update(path, fn, def) { this.set(path, fn(this.get(path, def))); },
  exportFile() {
    const blob = new Blob([JSON.stringify(this.load(), null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'deutschweg-progress-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
  },
  importFile(file, done) {
    const r = new FileReader();
    r.onload = () => { try { localStorage.setItem(this.KEY, JSON.stringify(JSON.parse(r.result))); done(true); } catch (e) { done(false); } };
    r.readAsText(file);
  }
};
/* local date as YYYY-MM-DD (not UTC) */
DW.iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* mark today as a study day (for the streak) */
DW.markStudy = () => DW.store.update('days', d => { const t = DW.iso(); if (!d.includes(t)) d.push(t); return d; }, []);
DW.streak = () => {
  const days = new Set(DW.store.get('days', [])); let n = 0; const d = new Date();
  if (!days.has(DW.iso(d))) d.setDate(d.getDate() - 1);
  while (days.has(DW.iso(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
};

/* ---------- shared lookups ---------- */
DW.allWords = () => DW.LEVELS.flatMap(l => DW.data.vocab[l] || []);
DW.wordById = id => { if (!DW._wi) { DW._wi = {}; DW.allWords().forEach(w => DW._wi[w.id] = w); } return DW._wi[id]; };
DW.chapterTitle = (lv, ch) => ch === 0 ? 'Goethe extra words' : (DW.data.chapters[lv] || [])[ch - 1] || 'Kapitel ' + ch;
DW.current = () => DW.store.get('current', { lv: 'A1', ch: 1 });

/* ---------- router ---------- */
DW.go = (route, params) => { location.hash = '#/' + route + (params ? '?' + new URLSearchParams(params) : ''); };
/* trail of visited pages, so "Back" returns to exactly where you were (same chapter, tab and scroll) */
DW.trail = (() => { try { return JSON.parse(sessionStorage.getItem('dw.trail')) || []; } catch (e) { return []; } })();
DW.saveTrail = () => { try { sessionStorage.setItem('dw.trail', JSON.stringify(DW.trail.slice(-40))); } catch (e) { } };
DW.trailLabel = (h) => {
  const [name, q] = (h || 'home').split('?'), p = Object.fromEntries(new URLSearchParams((q || '').split('#')[0]));
  if (name === 'grammar') return p.lv === 'GA' ? 'Grammatik Aktiv ' + (p.n || '') : (p.lv || '') + ' Kapitel ' + (p.ch || '');
  return (DW.pages[name] || {}).title || 'dashboard';
};
DW.goBack = () => { DW._back = true; DW.trail.pop(); const prev = DW.trail.pop(); DW.saveTrail(); location.hash = '#/' + (prev ? prev.h : 'home'); DW._restoreY = prev ? prev.y : 0; };
/* double entries were merged into one word: ticks made on the old entry move to the word that stayed */
DW.MOVED = {'B1-1964':'A1-473','B1-2131':'A1-898','B1-2163':'A1-1224','A2-1408':'A1-1264','B1-2006':'A1-1412','B1-2168':'A1-1760','A1-1888':'A1-1768','A1-1879':'A1-1774','B1-1950':'A2-352','B1-1961':'A2-461','B1-2056':'A2-1063','B1-1916':'A2-1126','B1-2034':'A2-1369','B1-1936':'B1-129','B1-1934':'B1-161','B1-1975':'B1-539','B1-1960':'B1-787','B1-1951':'B1-877','B1-1930':'B1-1037','B1-1937':'B1-1117','B1-1941':'B1-1147','B1-2167':'B1-1309','B1-1924':'B1-1692','B1-2061':'A1-881','B1-2091':'B1-558'};
DW.moveTicks = () => ['learned', 'still', 'srs'].forEach(k => {
  const m = DW.store.get(k); if (!m || !Object.keys(DW.MOVED).some(o => o in m)) return;
  DW.store.update(k, x => { const n = Object.assign({}, x); Object.keys(DW.MOVED).forEach(o => { if (o in n) { if (!(DW.MOVED[o] in n)) n[DW.MOVED[o]] = n[o]; delete n[o]; } }); return n; }, {});
});
DW.route = () => {
  DW.moveTicks();
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const [name, q] = h.split('?');
  const params = Object.fromEntries(new URLSearchParams(q || ''));
  const def = DW.pages[name] || DW.pages.home;
  const view = document.getElementById('view');
  const last = DW.trail[DW.trail.length - 1];
  if (last) last.y = window.scrollY;
  if (!last || last.h !== h) DW.trail.push({ h, y: 0 });
  DW.saveTrail();
  const restore = DW._back ? DW._restoreY || 0 : 0; DW._back = false;
  view.innerHTML = ''; window.scrollTo(0, 0);
  if (restore) setTimeout(() => window.scrollTo(0, restore), 80);
  const el = document.createElement('div'); view.appendChild(el);   // fresh box per page, so old page listeners are dropped
  document.title = (def.title || 'DeutschWeg') + ' · DeutschWeg';
  DW.shell.highlight(name);
  def.render(el, params);
};
window.addEventListener('hashchange', DW.route);

/* ---------- look (theme) — picked in Settings ---------- */
DW.THEMES = [
  { id: 'warm', name: 'Warm', note: 'Wine and lilac on parchment (Superhuman style)', sw: ['#ECE8E1', '#FFFFFF', '#421D24', '#D4C7FF'] },
  { id: 'clear', name: 'Clear', note: 'Bright white and navy — easiest for long reading', sw: ['#E9EEF4', '#FFFFFF', '#1E3A8A', '#DBEAFE'] },
  { id: 'slash', name: 'Night', note: 'Black, silver and champagne gold, serif headings (Slash style)', sw: ['#040406', '#121317', '#E2E3E9', '#AE9357'] }
];
DW.setTheme = id => { DW.store.set('theme', id); document.documentElement.dataset.look = id === 'warm' ? '' : id; };
document.documentElement.dataset.look = (t => t === 'warm' ? '' : t)(DW.store.get('theme', 'warm'));

/* ---------- auto-update: if the browser shows an old cached page, load the new one ---------- */
(() => {
  const mine = ((document.querySelector('script[src*="core.js?v="]') || {}).src || '').split('?v=')[1];
  if (!mine || !window.fetch) return;
  fetch(location.pathname + '?check=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => {
    const live = (t.match(/core\.js\?v=(\d+)/) || [])[1];
    if (live && live !== mine && sessionStorage.getItem('dw.upd') !== live) {
      sessionStorage.setItem('dw.upd', live);
      location.replace(location.pathname + '?v=' + live + location.hash);
    }
  }).catch(() => {});
})();

/* ---------- spaced review: a known word or memorised rule comes back after 1, 3, 7, 14, 30, then 90 days ----------
   store 'srs' = { id: { s: step, d: due time } } · grammar ids start with 'g:' */
DW.srs = (() => {
  const DAY = 864e5, GAP = [1, 3, 7, 14, 30, 90];
  const all = () => DW.store.get('srs', {});
  // no entry yet: due one day after it was ticked (start = tick time)
  const info = (id, start) => all()[id] || { s: 0, d: (typeof start === 'number' && start > 1e12 ? start : Date.now()) + DAY };
  const put = (id, v) => DW.store.update('srs', m => { if (v) m[id] = v; else delete m[id]; return m; }, {});
  return {
    info, isDue: (id, start) => info(id, start).d <= Date.now(),
    pass(id, start) { const x = info(id, start), s = Math.min(x.s + 1, GAP.length - 1); put(id, { s, d: Date.now() + GAP[s] * DAY }); return GAP[s]; },
    fail(id) { put(id, { s: 0, d: Date.now() + DAY }); return 1; },
    remove: id => put(id, null),
    label(id, start) { const x = info(id, start), d = Math.ceil((x.d - Date.now()) / DAY); return d <= 0 ? 'due now' : d === 1 ? 'due tomorrow' : 'due in ' + d + ' days'; }
  };
})();
