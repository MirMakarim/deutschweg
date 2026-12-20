/* ============================================================
   AUDIO — book audio player (one bar at the bottom of the screen).
   Any element with data-track="A1|KB|1.21" plays that track.
   Track list per chapter: data/audio.js
   ============================================================ */
DW.audio = (() => {
  const file = (lv, book, t) => { const [cd, n] = t.split('.'); return `Netzwerk/${lv}/Audio/NWn_${lv}_${book}_Audio_${cd}-${String(n).padStart(3, '0')}.mp3`; };
  const tracks = (lv, book, ch) => ((((DW.data.audio || {})[lv] || {})[book] || {})[ch]) || [];
  // web version replaces this with a signed link from Supabase
  let resolve = async path => DW.books.url(path);
  let bar, el, cur = null;
  function ensure() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'abar';
    bar.innerHTML = `<b class="abar-t"></b><button class="btn icon ghost sm" data-a="prev" aria-label="Previous track">⏮</button><audio controls preload="none"></audio><button class="btn icon ghost sm" data-a="next" aria-label="Next track">⏭</button>
      <select class="in sm" data-a="rate" aria-label="Speed"><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select>
      <label class="small row" style="gap:4px"><input type="checkbox" data-a="loop"> repeat</label><button class="btn icon ghost sm" data-a="close" aria-label="Close player">✕</button>`;
    document.body.appendChild(bar); el = bar.querySelector('audio');
    el.playbackRate = +DW.store.get('audioRate', 1); bar.querySelector('[data-a=rate]').value = String(el.playbackRate);
    bar.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'close') { el.pause(); bar.remove(); bar = null; mark(); }
      if (a.dataset.a === 'next' || a.dataset.a === 'prev') step(a.dataset.a === 'next' ? 1 : -1); });
    bar.addEventListener('change', e => { const a = e.target.dataset.a;
      if (a === 'rate') { el.playbackRate = +e.target.value; DW.store.set('audioRate', +e.target.value); }
      if (a === 'loop') el.loop = e.target.checked; });
    el.addEventListener('ended', () => { if (!el.loop && DW.store.get('audioAuto', false)) step(1); });
  }
  function mark() { document.querySelectorAll('[data-track]').forEach(b => b.classList.toggle('on', !!(bar && cur && b.dataset.track === cur.key))); }
  async function play(key) {
    const [lv, book, t] = key.split('|'); ensure();
    cur = { key, lv, book, t }; bar.querySelector('.abar-t').textContent = `${lv} Kursbuch · Track ${t}`; mark();
    try { const src = await resolve(file(lv, book, t)); if (!src) throw 0; el.src = src; el.playbackRate = +DW.store.get('audioRate', 1); await el.play(); }
    catch (e) { DW.toast('Could not play this track — is the audio uploaded?'); }
  }
  function step(d) {
    if (!cur) return; const all = [];
    Object.keys(((DW.data.audio[cur.lv] || {})[cur.book]) || {}).sort((a, b) => a - b).forEach(c => all.push(...tracks(cur.lv, cur.book, c)));
    const i = all.indexOf(cur.t) + d; if (i >= 0 && i < all.length) play(`${cur.lv}|${cur.book}|${all[i]}`);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-track]'); if (b) { e.preventDefault(); play(b.dataset.track); } });
  /* chapter strip: buttons for every track of a chapter */
  function strip(lv, ch, book = 'KB') {
    const ts = tracks(lv, book, ch); if (!ts.length) return '';
    return `<div class="card astrip"><div class="row between" style="margin-bottom:6px"><b>🎧 Kursbuch audio · Kapitel ${ch}</b><span class="small muted">${ts.length} tracks · the track number is printed next to each listening task</span></div>
      <div class="row" style="gap:6px;flex-wrap:wrap">${ts.map(t => `<button class="btn sm ghost atrk${cur && cur.key === `${lv}|${book}|${t}` ? ' on' : ''}" data-track="${lv}|${book}|${t}">▶ ${t}</button>`).join('')}</div></div>`;
  }
  return { file, tracks, play, strip, setResolver(fn) { resolve = fn; } };
})();
