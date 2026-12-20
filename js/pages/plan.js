/* ============================================================
   STUDY PLAN — you build it from blocks.
   A block = one kind of work (vocab, grammar, skills …) for a level and a range of chapters,
   starting on a date, with N days per chapter, on the weekdays you pick.
   Saved in store 'plan2' { blocks: [...] }; ticks in 'planDone' { 'blockId|YYYY-MM-DD': 1 }.
   DW.plan.today() feeds the dashboard ("today's target").
   ============================================================ */
DW.plan = {
  TRACKS: {
    vocab: ['Vocabulary', '📖', 'var(--acc-1)'], grammar: ['Grammar', '🧩', 'var(--acc-2)'], exercises: ['Book exercises (KB + ÜB)', '📘', 'var(--acc-3)'],
    skills: ['Skills practice', '🎧', 'var(--acc-4)'], ga: ['Grammatik Aktiv', '📕', 'var(--acc-5)'], review: ['Review & flashcards', '🗂️', 'var(--acc-6)'],
    exam: ['Exam preparation', '🎯', 'var(--bad)'], custom: ['Own task', '✎', 'var(--muted)']
  },
  ROUTE: { vocab: 'vocab', grammar: 'grammar', exercises: 'grammar', skills: 'skills', ga: 'grammar', review: 'flash', exam: 'cheats', custom: 'home' },
  uid: () => Math.random().toString(36).slice(2, 8),
  addDays(iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return DW.iso(d); },
  defaults() {
    const t = DW.iso(), b = (track, lv, from, to, start, per) => ({ id: this.uid(), track, lv, from, to, start, per, wd: [1, 2, 3, 4, 5, 6, 0], label: '' });
    return { blocks: [b('vocab', 'A1', 1, 12, t, 1), b('grammar', 'A1', 1, 12, t, 1), b('exercises', 'A1', 1, 12, this.addDays(t, 2), 1), b('skills', 'A1', 1, 12, this.addDays(t, 4), 1), b('review', 'A1', 1, 12, this.addDays(t, 7), 1)] };
  },
  get() { let p = DW.store.get('plan2', null); if (!p || !p.blocks) { p = this.defaults(); DW.store.set('plan2', p); } return p; },
  save(p) { DW.store.set('plan2', p); },
  // expand a block into dated sessions: [{iso, ch, b}]
  sessions(b) {
    const out = [], noCh = b.track === 'exam' || b.track === 'custom';
    if (noCh) { let d = b.start; while (d <= (b.end || b.start)) { if (b.wd.includes(new Date(d + 'T00:00:00').getDay())) out.push({ iso: d, ch: null, b }); d = this.addDays(d, 1); } return out; }
    const per = Math.max(0.5, +b.per || 1), chs = []; for (let c = +b.from; c <= +b.to; c++) chs.push(c);
    let d = b.start, guard = 0, slot = 0;
    const slots = per < 1 ? chs.length / (1 / per) : chs.length * per;   // number of study days
    while (slot < Math.ceil(slots) && guard++ < 2000) {
      if (b.wd.includes(new Date(d + 'T00:00:00').getDay())) {
        if (per < 1) { const k = Math.round(1 / per); chs.slice(slot * k, slot * k + k).forEach(c => out.push({ iso: d, ch: c, b })); }
        else out.push({ iso: d, ch: chs[Math.floor(slot / per)], b });
        slot++;
      }
      d = this.addDays(d, 1);
    }
    return out;
  },
  all() { return this.get().blocks.flatMap(b => this.sessions(b)); },
  on(iso) { return this.all().filter(s => s.iso === iso); },
  label(s) { const T = this.TRACKS[s.b.track]; return s.b.track === 'custom' ? (s.b.label || 'Own task') : s.b.track === 'exam' ? (s.b.label || 'Exam preparation') + ' · ' + s.b.lv : `${T[0]} · ${s.b.lv} Kapitel ${s.ch}`; },
  link(s) { const r = this.ROUTE[s.b.track]; if (r === 'grammar') return `#/grammar?lv=${s.b.track === 'ga' ? s.b.lv : s.b.lv}&ch=${s.ch || 1}${s.b.track === 'exercises' ? '&tab=ex' : s.b.track === 'ga' ? '&tab=ga' : ''}`; if (r === 'vocab') return `#/vocab?lv=${s.b.lv}`; return '#/' + r; },
  // for the dashboard: the main task of today (grammar or vocab first)
  today() {
    const t = DW.iso(), list = this.on(t), order = ['grammar', 'vocab', 'exercises', 'skills', 'ga', 'review', 'exam', 'custom'];
    list.sort((a, b) => order.indexOf(a.b.track) - order.indexOf(b.b.track));
    const s = list.find(x => x.ch) || list[0];
    const date = new Date();
    if (!s) { const c = DW.store.get('current', { lv: 'A1', ch: 1 }); return { lv: c.lv, ch: c.ch, label: 'No plan for today — free day', kind: 'learn', date }; }
    return { lv: s.b.lv, ch: s.ch || 1, label: list.map(x => this.label(x)).join(' · '), kind: s.b.track === 'grammar' || s.b.track === 'vocab' ? 'learn' : 'practice', date };
  }
};

DW.page('plan', {
  title: 'Study plan',
  render(el) {
    const P = DW.plan, WD = [['Mo', 1], ['Tu', 2], ['We', 3], ['Th', 4], ['Fr', 5], ['Sa', 6], ['Su', 0]];
    let view = 'weeks', weekOff = 0;
    const fmt = (iso, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', o);
    function draw() {
      const p = P.get(), done = DW.store.get('planDone', {}), today = DW.iso();
      const all = p.blocks.map(b => ({ b, s: P.sessions(b) }));
      const flat = all.flatMap(x => x.s);
      const first = flat.reduce((m, s) => s.iso < m ? s.iso : m, today), last = flat.reduce((m, s) => s.iso > m ? s.iso : m, today);
      const span = Math.max(1, (new Date(last) - new Date(first)) / 864e5 + 1);
      const pos = iso => ((new Date(iso) - new Date(first)) / 864e5) / span * 100;
      const nDone = flat.filter(s => done[s.b.id + '|' + s.iso + '|' + s.ch]).length;
      const todays = flat.filter(s => s.iso === today);
      // week view
      const monday = (() => { const d = new Date(); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k + weekOff * 7); return DW.iso(d); })();
      const week = [...Array(7)].map((_, i) => P.addDays(monday, i));
      const row = s => { const k = s.b.id + '|' + s.iso + '|' + s.ch, T = P.TRACKS[s.b.track];
        return `<div class="planitem" style="--acc:${T[2]}"><button class="tick ${done[k] ? 'on' : ''}" data-act="tick" data-k="${k}" aria-label="Done">${done[k] ? '✓' : ''}</button><a href="${P.link(s)}">${T[1]} ${DW.esc(P.label(s))}</a></div>`; };
      el.innerHTML = DW.html`<div class="page">
        ${DW.shell.back()}
        <section class="band"><div class="kicker">Your study plan · you build it</div>
          <h1 style="margin-top:4px">${fmt(first, { day: 'numeric', month: 'short', year: 'numeric' })} → ${fmt(last, { day: 'numeric', month: 'short', year: 'numeric' })}</h1>
          <div class="sub small">${p.blocks.length} blocks · ${flat.length} sessions · ${nDone} done · ${Math.round(span)} days</div></section>
        <section class="card" style="display:flex;flex-direction:column;gap:10px"><div class="row between"><h2>Today · ${fmt(today, { weekday: 'long', day: 'numeric', month: 'long' })}</h2></div>
          ${todays.length ? `<div class="grid g3">${todays.map(row).join('')}</div>` : '<div class="muted">Nothing planned today. Add a block below, or enjoy a free day.</div>'}</section>
        <section class="card" style="display:flex;flex-direction:column;gap:12px">
          <div class="row between"><h2>Plan blocks</h2><div class="row" style="gap:6px">${Object.entries(P.TRACKS).map(([k, t]) => `<button class="chip" data-act="add" data-v="${k}">+ ${t[1]} ${t[0]}</button>`).join('')}</div></div>
          <div class="small muted">Each block runs through its chapters from the start date, on the weekdays you pick. Change anything — the calendar updates at once.</div>
          ${all.map(({ b, s }) => { const T = P.TRACKS[b.track], end = s.length ? s[s.length - 1].iso : b.start, noCh = b.track === 'exam' || b.track === 'custom';
            return `<div class="planblock" style="--acc:${T[2]}">
              <div class="row" style="gap:10px;align-items:flex-end">
                <label class="field">Type<select class="in" data-onchange="bset" data-id="${b.id}" data-f="track">${Object.entries(P.TRACKS).map(([k, t]) => `<option value="${k}" ${k === b.track ? 'selected' : ''}>${t[1]} ${t[0]}</option>`).join('')}</select></label>
                <label class="field">Level<select class="in" data-onchange="bset" data-id="${b.id}" data-f="lv">${DW.LEVELS.map(l => `<option ${l === b.lv ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
                ${noCh ? `<label class="field">Name<input class="in" value="${DW.esc(b.label || '')}" placeholder="${b.track === 'exam' ? 'Goethe A1 exam' : 'My task'}" data-onchange="bset" data-id="${b.id}" data-f="label"></label>
                  <label class="field">From<input class="in" type="date" value="${b.start}" data-onchange="bset" data-id="${b.id}" data-f="start"></label>
                  <label class="field">To<input class="in" type="date" value="${b.end || b.start}" data-onchange="bset" data-id="${b.id}" data-f="end"></label>`
                : `<label class="field">Chapters<span class="row" style="gap:4px"><input class="in" type="number" min="1" max="12" value="${b.from}" style="width:70px" data-onchange="bset" data-id="${b.id}" data-f="from">–<input class="in" type="number" min="1" max="12" value="${b.to}" style="width:70px" data-onchange="bset" data-id="${b.id}" data-f="to"></span></label>
                  <label class="field">Start<input class="in" type="date" value="${b.start}" data-onchange="bset" data-id="${b.id}" data-f="start"></label>
                  <label class="field">Days per chapter<select class="in" data-onchange="bset" data-id="${b.id}" data-f="per">${[0.5, 1, 1.5, 2, 3, 4, 5, 7].map(v => `<option value="${v}" ${+b.per === v ? 'selected' : ''}>${v === 0.5 ? '½ (2 chapters a day)' : v}</option>`).join('')}</select></label>`}
                <div class="field">Days<span class="row" style="gap:3px">${WD.map(([n, d]) => `<button class="chip ${b.wd.includes(d) ? 'on' : ''}" style="padding:4px 9px" data-act="wd" data-id="${b.id}" data-v="${d}">${n}</button>`).join('')}</span></div>
                <div class="small muted" style="margin-left:auto;text-align:right">${s.length} sessions<br>ends ${fmt(end)}</div>
                <span class="row" style="gap:4px"><button class="btn icon ghost sm" data-act="dup" data-id="${b.id}" title="Copy">⧉</button><button class="btn icon ghost sm" data-act="next" data-id="${b.id}" title="Same block for the next level, after this one">⇢</button><button class="btn icon ghost sm" data-act="del" data-id="${b.id}" title="Delete">✕</button></span>
              </div></div>`; }).join('')}
          <div class="row"><button class="btn ghost sm" data-act="reset">Start again with the suggested plan</button></div>
        </section>
        <section class="card" style="display:flex;flex-direction:column;gap:12px">
          <div class="row between"><h2>Calendar</h2><div class="seg"><button class="${view === 'weeks' ? 'on' : ''}" data-act="view" data-v="weeks">Week</button><button class="${view === 'line' ? 'on' : ''}" data-act="view" data-v="line">Timeline</button></div></div>
          ${view === 'weeks' ? `<div class="row between"><button class="btn ghost sm" data-act="wk" data-v="-1">← Previous week</button><b>${fmt(week[0])} – ${fmt(week[6])}</b><button class="btn ghost sm" data-act="wk" data-v="1">Next week →</button></div>
            <div class="weekgrid">${week.map(d => `<div class="wday ${d === today ? 'today' : ''}"><div class="small" style="font-weight:700">${fmt(d)}</div>${flat.filter(s => s.iso === d).map(row).join('') || '<div class="small muted">free</div>'}</div>`).join('')}</div>`
          : `<div class="small muted">${fmt(first)} → ${fmt(last)} · the gold line is today</div><div style="position:relative;display:flex;flex-direction:column;gap:6px">
              <div style="position:absolute;top:0;bottom:0;left:calc(220px + (100% - 220px) * ${pos(today) / 100});width:2px;background:var(--acc-4);z-index:1"></div>
              ${all.map(({ b, s }) => { const T = P.TRACKS[b.track], a = s.length ? pos(s[0].iso) : 0, z = s.length ? pos(s[s.length - 1].iso) + 100 / span : 0;
                return `<div class="row" style="gap:0;flex-wrap:nowrap"><span class="small" style="width:220px;flex:none">${T[1]} ${DW.esc(b.track === 'custom' || b.track === 'exam' ? (b.label || T[0]) : T[0])} · ${b.lv}${b.track === 'custom' || b.track === 'exam' ? '' : ' K' + b.from + '–' + b.to}</span><span style="flex:1;position:relative;height:22px;background:var(--soft);border-radius:6px"><i style="position:absolute;left:${a}%;width:${Math.max(1, z - a)}%;top:0;bottom:0;background:${T[2]};border-radius:6px"></i></span></div>`; }).join('')}</div>`}
        </section>
      </div>`;
    }
    const upd = (id, f) => { const p = P.get(); const b = p.blocks.find(x => x.id === id); if (b) f(b, p); P.save(p); draw(); };
    DW.bind(el, {
      tick: b => { DW.store.update('planDone', d => { d[b.dataset.k] ? delete d[b.dataset.k] : d[b.dataset.k] = 1; return d; }, {}); DW.markStudy(); draw(); },
      add: b => { const p = P.get(), t = DW.iso(), k = b.dataset.v; p.blocks.push({ id: P.uid(), track: k, lv: DW.current().lv, from: 1, to: 12, start: t, end: P.addDays(t, 13), per: 1, wd: [1, 2, 3, 4, 5, 6, 0], label: '' }); P.save(p); draw(); },
      bset: i => upd(i.dataset.id, b => { let v = i.value; if (['from', 'to', 'per'].includes(i.dataset.f)) v = +v; b[i.dataset.f] = v; if (b.from > b.to) b.to = b.from; }),
      wd: x => upd(x.dataset.id, b => { const d = +x.dataset.v; b.wd = b.wd.includes(d) ? b.wd.filter(y => y !== d) : b.wd.concat(d); if (!b.wd.length) b.wd = [d]; }),
      dup: x => upd(x.dataset.id, (b, p) => p.blocks.splice(p.blocks.indexOf(b) + 1, 0, Object.assign({}, b, { id: P.uid() }))),
      next: x => upd(x.dataset.id, (b, p) => { const s = P.sessions(b), end = s.length ? s[s.length - 1].iso : b.start, nl = DW.LEVELS[DW.LEVELS.indexOf(b.lv) + 1]; if (!nl) { DW.toast('B1 is the last level'); return; } p.blocks.push(Object.assign({}, b, { id: P.uid(), lv: nl, start: P.addDays(end, 1) })); }),
      del: x => upd(x.dataset.id, (b, p) => p.blocks.splice(p.blocks.indexOf(b), 1)),
      reset: x => { if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Click again to replace your plan'; return; } P.save(P.defaults()); draw(); },
      view: b => { view = b.dataset.v; draw(); },
      wk: b => { weekOff += +b.dataset.v; draw(); }
    });
    draw();
  }
});
