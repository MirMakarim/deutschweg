/* ============================================================
   AUDIO — listening player (one bar at the bottom of the screen).
   Any element with data-track="A1|KB|1.21" plays that track.
   • recording there (mp3)  → plays the book's recording  (data/audio.js lists the A1 Kursbuch ones)
   • no recording           → the device's German voices read the book's listening text (data/listen.js),
                              with another voice for each speaker. As soon as the mp3 is in Netzwerk/<level>/Audio it wins.
   ============================================================ */
DW.audio = (() => {
  const file = (lv, book, t) => { const [cd, n] = t.split('.'); return `Netzwerk/${lv}/Audio/NWn_${lv}_${book}_Audio_${cd}-${String(n).padStart(3, '0')}.mp3`; };
  const rec = (lv, book, ch) => ((((DW.data.audio || {})[lv] || {})[book] || {})[ch]) || [];
  const texts = (lv, book, ch) => ((((DW.data.listen || {})[lv] || {})[book] || {})[ch]) || [];
  const tracks = (lv, book, ch) => { const a = texts(lv, book, ch).map(x => x[0]); return a.length ? a : rec(lv, book, ch); };
  const chapters = (lv, book) => Object.keys(((DW.data.listen || {})[lv] || {})[book] || ((DW.data.audio || {})[lv] || {})[book] || {}).sort((a, b) => a - b);
  const find = (lv, book, t) => { for (const c of chapters(lv, book)) { const x = texts(lv, book, c).find(y => y[0] === t); if (x) return x; } return null; };
  const mp3 = {};                                             // uploaded recordings found in the storage: "A2|KB|1.5" → path
  const has = (lv, book, t) => !!mp3[`${lv}|${book}|${t}`] || chapters(lv, book).some(c => rec(lv, book, c).includes(t));
  let resolve = async path => DW.books.url(path);             // the web version replaces this with a signed link
  const BOOK = { KB: 'Kursbuch', UB: 'Übungsbuch' };
  let bar, el, cur = null, voice = null, run = 0, showText = false;

  function ensure() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'abar';
    bar.innerHTML = `<div class="abar-text" hidden></div><b class="abar-t"></b><button class="btn icon ghost sm" data-a="prev" aria-label="Previous track">⏮</button><audio controls preload="none"></audio>
      <span class="abar-v"><button class="btn icon ghost sm" data-a="lb" aria-label="Line back" title="Line back">◀</button><button class="btn icon sm primary" data-a="pp" aria-label="Play or pause">▶</button><button class="btn icon ghost sm" data-a="lf" aria-label="Next line" title="Next line">▶</button><span class="small abar-n"></span></span>
      <button class="btn icon ghost sm" data-a="next" aria-label="Next track">⏭</button>
      <select class="in sm" data-a="rate" aria-label="Speed"><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select>
      <label class="small row" style="gap:4px"><input type="checkbox" data-a="loop"> repeat</label><button class="btn ghost sm" data-a="text" title="Show what is said">Text</button><button class="btn icon ghost sm" data-a="close" aria-label="Close player">✕</button>`;
    document.body.appendChild(bar); el = bar.querySelector('audio');
    el.playbackRate = +DW.store.get('audioRate', 1); bar.querySelector('[data-a=rate]').value = String(el.playbackRate);
    bar.addEventListener('click', e => {
      const ln = e.target.closest('[data-ln]'); if (ln && voice) return speak(+ln.dataset.ln);
      const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'close') { halt(); voice = null; el.pause(); bar.remove(); bar = null; cur = null; mark(); }
      if (k === 'next' || k === 'prev') step(k === 'next' ? 1 : -1);
      if (k === 'text') { showText = !showText; paintText(); }
      if (voice && k === 'pp') voice.on ? halt() : speak(voice.i >= voice.lines.length ? 0 : voice.i);
      if (voice && k === 'lb') speak(Math.max(0, voice.i - 1));
      if (voice && k === 'lf') speak(Math.min(voice.lines.length - 1, voice.i + 1)); });
    bar.addEventListener('change', e => { const a = e.target.dataset.a;
      if (a === 'rate') { el.playbackRate = +e.target.value; DW.store.set('audioRate', +e.target.value); if (voice && voice.on) speak(voice.i); }
      if (a === 'loop') el.loop = e.target.checked; });
    el.addEventListener('ended', () => { if (!el.loop && cur && cur.until) step(1); });
  }
  function mark() { document.querySelectorAll('[data-track]').forEach(b => b.classList.toggle('on', !!(bar && cur && b.dataset.track === cur.key && (!b.dataset.until || b.dataset.until === cur.until)))); }

  /* ---------- listening text read by the device ---------- */
  const MALE = /conrad|killian|florian|markus|stefan|yannick|martin|kasper|ralf|bernd|christoph|klaus|hans|jonas|daniel|\bmale\b|x-de[bg]-/i, TOY = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i;
  function cast(turns) {                                      // one voice per speaker, men and women in turn where the device has both
    const vs = DW.speech.voices('de').filter(v => !TOY.test(v.name)), pool = vs.length ? vs : DW.speech.voices('de');
    const rank = v => (/natural|online|enhanced|premium|google/i.test(v.name) ? 0 : 2) + (/de[-_]DE/i.test(v.lang) ? 0 : 1);
    const list = pool.slice().sort((a, b) => rank(a) - rank(b)), mine = list.find(v => v.name === DW.speech.cfg().voice); if (mine) { list.splice(list.indexOf(mine), 1); list.unshift(mine); }
    const f = list.filter(v => !MALE.test(v.name)), m = list.filter(v => MALE.test(v.name)), order = [];
    const [a, b] = mine && MALE.test(mine.name) ? [m, f] : [f, m];
    for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) order.push(a[i]); if (b[i]) order.push(b[i]); }
    const who = [...new Set(turns.map(t => t[0]).filter(x => typeof x === 'number'))], map = {}, PITCH = [1, .8, 1.2, .9, 1.1, .7];
    who.forEach((w, i) => { map[w] = { voice: order[i % (order.length || 1)], pitch: order.length > i ? 1 : PITCH[i % 6] }; });
    map.x = { voice: order[0], pitch: 1 };
    return map;
  }
  const spoken = (who, t) => t.startsWith('[') ? '' : (who === 'i' ? t.replace(/^\d{1,2}[.)]?\s+/, '') : t).replace(/\([^)]*\)/g, ' ').replace(/[↗↘|]/g, ' ').replace(/…/g, ', ').replace(/\s+/g, ' ').trim();
  function halt() { run++; if (voice) voice.on = false; DW.speech.stop(); paintVoice(); }
  function speak(i) {
    const synth = window.speechSynthesis; if (!synth || !voice) return;
    DW.speech.stop(); const me = ++run; voice.i = i; voice.on = true; paintVoice();
    const go = (n, k) => {
      if (me !== run || !voice) return;
      if (n >= voice.lines.length) { if (bar.querySelector('[data-a=loop]').checked) return speak(0); voice.on = false; voice.i = voice.lines.length; paintVoice(); if (cur.until) setTimeout(() => { if (me === run) step(1); }, 900); return; }
      voice.i = n; paintVoice();
      const [who, t] = voice.lines[n], parts = spoken(who, t).match(/[^.!?]+[.!?]*["“”‘’]?\s*/g) || [];
      if (k >= parts.length) return setTimeout(() => go(n + 1, 0), who === 'h' || who === 'i' ? 700 : 260);
      const u = new SpeechSynthesisUtterance(parts[k].trim()), c = voice.cast[who] || voice.cast.x, s = DW.speech.cfg();
      if (c.voice) u.voice = c.voice; u.lang = c.voice ? c.voice.lang : 'de-DE'; u.pitch = c.pitch; u.volume = s.volume; u.rate = .95 * +DW.store.get('audioRate', 1);
      u.onend = () => go(n, k + 1); u.onerror = e => { if (me === run && !/interrupted|canceled/.test(e.error || '')) { halt(); DW.toast('This device could not read the text — try Microsoft Edge or Chrome'); } };
      voice.u = u; synth.speak(u);                           // kept in a variable: some browsers forget the "end" event otherwise
    };
    setTimeout(() => go(i, 0), 80);
  }
  document.addEventListener('dw-say', () => { if (voice && voice.on) halt(); });   // a word was tapped → the listening text pauses
  function paintVoice() {
    if (!bar) return; bar.classList.toggle('voice', !!voice); if (!voice) return;
    const pp = bar.querySelector('[data-a=pp]'), n = Math.min(voice.i + 1, voice.lines.length);
    pp.textContent = voice.on ? '⏸' : '▶'; bar.querySelector('.abar-n').textContent = `${n} / ${voice.lines.length}`;
    bar.querySelectorAll('[data-ln]').forEach(x => { const on = +x.dataset.ln === voice.i && voice.on; x.classList.toggle('now', on); if (on && showText) { const b = bar.querySelector('.abar-text'); if (x.offsetTop < b.scrollTop || x.offsetTop + x.offsetHeight > b.scrollTop + b.clientHeight) b.scrollTop = x.offsetTop - 30; } });
  }
  function paintText() {
    const box = bar.querySelector('.abar-text'), x = cur && find(cur.lv, cur.book, cur.t), btn = bar.querySelector('[data-a=text]');
    btn.hidden = !x; btn.classList.toggle('soft', showText); box.hidden = !x || !showText;
    if (!x) return;
    box.innerHTML = x[2].map(([who, t], i) => `<div class="aln${typeof who === 'number' ? ' s' + who : who === 'h' ? ' h' : ''}" data-ln="${i}">${DW.esc(t.startsWith('[') ? t.slice(1, -1) + ' — only on the real recording' : t)}</div>`).join('');
    paintVoice();
  }

  async function play(key, until) {
    const [lv, book, t] = key.split('|'); ensure(); halt(); el.pause();
    cur = { key, lv, book, t, until: until && until !== t ? until : '' }; mark(); const x = find(lv, book, t), me = run;
    bar.querySelector('.abar-t').textContent = `${lv} ${BOOK[book]} · Track ${t}`;
    if (has(lv, book, t) || !x) {
      voice = null; paintVoice(); paintText();
      try { const src = await resolve(mp3[key] || file(lv, book, t)); if (!src) throw 0; if (me !== run) return; el.src = src; el.playbackRate = +DW.store.get('audioRate', 1); await el.play(); return; }
      catch (e) { if (me !== run || (e && e.name === 'AbortError')) return; if (!x) return DW.toast('Could not play this track — is the audio uploaded?'); }
    }
    voice = { lines: x[2], i: 0, on: false, cast: cast(x[2]) }; paintVoice(); paintText();
    if (x[2].every(l => !spoken(l[0], l[1]))) return DW.toast('This track is a poem or a song — it is only on the real recording');
    if (!window.speechSynthesis) return DW.toast('This browser cannot speak');
    if (!DW.speech.voices('de').length) DW.toast('No German voice on this device yet — Microsoft Edge has free ones, on a tablet add German in the text-to-speech settings');
    speak(0);
  }
  function step(d) {
    if (!cur) return; const all = [];
    chapters(cur.lv, cur.book).forEach(c => all.push(...tracks(cur.lv, cur.book, c)));
    const i = all.indexOf(cur.t) + d; if (i >= 0 && i < all.length) play(`${cur.lv}|${cur.book}|${all[i]}`, d > 0 ? cur.until : '');
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-track]'); if (b) { e.preventDefault(); play(b.dataset.track, b.dataset.until); } });

  /* button for the track(s) printed next to one exercise; several tracks play one after the other */
  function btn(lv, book, ts) {
    const a = ts[0], z = ts[ts.length - 1], k = `${lv}|${book}|${a}`;
    return `<button class="btn sm ghost atrk${cur && cur.key === k ? ' on' : ''}" data-track="${k}"${ts.length > 1 ? ` data-until="${z}"` : ''} title="${has(lv, book, a) ? 'Play the recording' : 'Your device reads the listening text'}">🎧 ${a}${ts.length > 1 ? '–' + z.split('.')[1] : ''}</button>`;
  }
  /* chapter strip: buttons for every track of a chapter */
  function strip(lv, ch, book = 'KB') {
    const ts = tracks(lv, book, ch); if (!ts.length) return '';
    const real = ts.filter(t => has(lv, book, t)).length, sec = {}; texts(lv, book, ch).forEach(x => { if (x[1]) sec[x[0]] = x[1]; }); let last = '';
    const btn = t => { const s = sec[t] || '', head = s !== last ? (last = s, `<span class="small muted" style="align-self:center;margin-left:6px">${s}</span>`) : '';
      return `${head}<button class="btn sm ghost atrk${cur && cur.key === `${lv}|${book}|${t}` ? ' on' : ''}" data-track="${lv}|${book}|${t}">▶ ${t}</button>`; };
    return `<div class="card astrip"><div class="row between" style="margin-bottom:6px"><b>🎧 ${BOOK[book]} ${real ? 'audio' : 'listening'} · Kapitel ${ch}</b><span class="small muted">${ts.length} tracks · the track number is printed next to each listening task</span></div>
      <div class="row" style="gap:6px;flex-wrap:wrap">${ts.map(btn).join('')}</div>${real ? '' : `<div class="small muted" style="margin-top:8px">Read by your device's German voices from the book's listening text. The book's own recording plays here instead once its mp3 files are in the Netzwerk/${lv}/Audio folder.</div>`}</div>`;
  }
  /* names of uploaded files, e.g. "NWn_A2_KB_Audio_1-005.mp3" → the track A2|KB|1.5 */
  function addFiles(lv, names, dir) {
    names.forEach(n => { const m = /(\d)[-_. ](\d{1,3})\D*\.mp3$/i.exec(n); if (m) mp3[`${lv}|${/UB|(Ü|Ue|U)bungsbuch/i.test(n) ? 'UB' : 'KB'}|${m[1]}.${+m[2]}`] = dir + '/' + n; });
  }
  return { file, tracks, play, strip, btn, find, has, addFiles, setResolver(fn) { resolve = fn; } };
})();
