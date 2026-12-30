/* ============================================================
   TRANSLATE BOX — small box at the top of every page.
   Paste or type German (or English) and get the meaning underneath:
   • from your own word list first (article, word type, chapter)
   • then a machine translation into English and Bangla (MyMemory, free, no key)
   ============================================================ */
DW.translate = (() => {
  const cache = {};
  const API = (q, pair) => `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${pair}`;
  async function mt(q, pair) {
    const k = pair + '|' + q; if (cache[k]) return cache[k];
    const r = await fetch(API(q, pair)); const j = await r.json();
    const t = (j && j.responseData && j.responseData.translatedText) || '';
    if (/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t)) throw new Error(t);
    return (cache[k] = t);
  }
  const norm = s => s.toLowerCase().replace(/^(der|die|das|sich)\s+/, '').replace(/[|.,!?;:„“"()]/g, '').trim();
  function lookup(q, dir) {
    const n = norm(q); if (!n || n.split(' ').length > 3) return [];
    const all = DW.allWords ? DW.allWords() : [];
    const hit = dir === 'de'
      ? all.filter(w => norm(w.w) === n || (w.pl && norm(w.pl) === n) || (w.v && [w.v[2], w.v[3], w.v[4]].some(f => norm(f || '') === n)))
      : all.filter(w => w.en.toLowerCase().split(/[,;]/).map(x => x.replace(/^(to|here:|hier:)\s+/g, '').trim()).includes(n.replace(/^to\s+/, '')));
    return hit.slice(0, 5);
  }
  function render() {
    const el = document.getElementById('tbar'); if (!el || el.dataset.ready) return;
    el.dataset.ready = 1;
    const dir = () => DW.store.get('trDir', 'de'), bn = () => DW.store.get('trBn', true);
    el.innerHTML = `<span class="tr-wrap"><button type="button" class="tr-ico" title="Translate a word or sentence (German ⇄ English, Bangla)" aria-label="Translate"><span aria-hidden="true">🌐</span><span class="tr-lb"> Translate</span></button><div class="tr-box">
      <button class="tr-dir" title="Switch direction">${dir() === 'de' ? 'DE → EN' : 'EN → DE'}</button>
      <input type="search" class="tr-in" placeholder="${dir() === 'de' ? 'Translate German…' : 'Translate English into German…'}" aria-label="Translate" autocomplete="off">
      <div class="tr-out" hidden></div></div></span>`;
    const inp = el.querySelector('.tr-in'), out = el.querySelector('.tr-out'), db = el.querySelector('.tr-dir');
    let t = null, seq = 0;
    db.onclick = () => { DW.store.set('trDir', dir() === 'de' ? 'en' : 'de'); db.textContent = dir() === 'de' ? 'DE → EN' : 'EN → DE'; inp.placeholder = dir() === 'de' ? 'Translate German…' : 'Translate English into German…'; go(); };
    const go = async () => {
      const q = inp.value.trim(), my = ++seq;
      if (!q) { out.hidden = true; out.innerHTML = ''; return; }
      const d = dir(), hits = lookup(q, d), esc = DW.esc;
      const saySrc = d === 'de' ? q : '';
      out.hidden = false;
      out.innerHTML = `<div class="tr-head"><b>${esc(q)}</b>${saySrc ? ` <button class="btn icon ghost sm" data-say="${esc(saySrc)}" aria-label="Listen">🔊</button>` : ''}<button class="btn sm ghost tr-x" aria-label="Close translation">✕ Close</button></div>
        ${hits.length ? `<div class="tr-sec"><div class="tr-l">In your word list</div>${hits.map(w => `<div class="tr-hit"><b><span class="${w.a}">${esc(w.a)}</span> ${esc(w.w.replace(/\|/g, ''))}</b> <span class="tag">${w.t}</span> ${esc(w.en)} <span class="small muted">${w.id.split('-')[0]} · ${w.ch ? 'K' + w.ch : 'Goethe'}</span> <button class="btn icon ghost sm" data-say="${esc((w.a ? w.a + ' ' : '') + w.w.replace(/\|/g, ''))}" aria-label="Listen">🔊</button></div>`).join('')}</div>` : ''}
        <div class="tr-sec"><div class="tr-l">${d === 'de' ? 'English' : 'Deutsch'}</div><div class="tr-r" data-k="main">…</div></div>
        ${bn() ? `<div class="tr-sec"><div class="tr-l">বাংলা · Bangla</div><div class="tr-r" data-k="bn">…</div></div>` : ''}
        <div class="tr-foot"><label class="small"><input type="checkbox" class="tr-bn" ${bn() ? 'checked' : ''}> Show Bangla</label>
          <a class="small" target="_blank" rel="noopener" href="https://translate.google.com/?sl=${d}&tl=${d === 'de' ? 'en' : 'de'}&text=${encodeURIComponent(q)}">Google Translate ↗</a></div>`;
      out.querySelector('.tr-x').onclick = e => { e.stopPropagation(); out.hidden = true; };
      out.querySelector('.tr-bn').onchange = e => { DW.store.set('trBn', e.target.checked); go(); };
      const put = (k, v) => { const c = out.querySelector(`[data-k="${k}"]`); if (c && my === seq) c.innerHTML = v; };
      try {
        const main = await mt(q, d === 'de' ? 'de|en' : 'en|de');
        put('main', `${DW.esc(main)}${d === 'en' ? ` <button class="btn icon ghost sm" data-say="${DW.esc(main)}" aria-label="Listen">🔊</button>` : ''}`);
      } catch (e) { put('main', '<span class="muted small">No connection to the translator — try Google Translate below.</span>'); }
      if (bn()) { try { put('bn', DW.esc(await mt(q, d === 'de' ? 'de|bn' : 'en|bn'))); } catch (e) { put('bn', '<span class="muted small">Not available right now.</span>'); } }
    };
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(go, 600); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(t); go(); } if (e.key === 'Escape') { out.hidden = true; tb.classList.remove('open'); } });
    inp.addEventListener('paste', () => { clearTimeout(t); t = setTimeout(go, 50); });
    const box = el.querySelector('.tr-wrap'), tb = el.querySelector('.tr-box');
    el.querySelector('.tr-ico').onclick = () => { const o = !tb.classList.contains('open'); tb.classList.toggle('open', o); if (o) inp.focus(); else out.hidden = true; };
    document.addEventListener('click', e => { if (!box.contains(e.target)) { out.hidden = true; if (!inp.value.trim()) tb.classList.remove('open'); } });
    // a page can offer a place for the box (data-trslot, e.g. next to the vocabulary search); otherwise it sits in the top bar
    const place = () => {
      const slot = document.querySelector('#view [data-trslot]');
      if (slot) { if (box.parentNode !== slot) slot.appendChild(box); el.classList.add('empty'); }
      else { if (box.parentNode) box.remove(); el.classList.add('empty'); }   // only on pages that offer a place for it
    };
    new MutationObserver(place).observe(document.getElementById('view'), { childList: true, subtree: true });
    place();
    inp.addEventListener('focus', () => { if (inp.value.trim() && out.innerHTML) out.hidden = false; });
  }
  return { render, mt };
})();
