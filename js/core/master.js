/* ============================================================
   MASTER TABLE — floating button on every page + quick-look panel.
   DW.master.open(highlightIds, reasons, title) opens it with rows lit up.
   DW.rules.forWord(word) works out which rules a word follows.
   ============================================================ */
DW.master = {
  init() {
    const b = document.createElement('button');
    b.className = 'mt-fab'; b.textContent = '▦ Master table'; b.setAttribute('aria-label', 'Open master table');
    b.onclick = () => this.toggle();
    document.body.appendChild(b);
    const p = document.createElement('aside'); p.className = 'mt-panel'; p.id = 'mtPanel'; p.setAttribute('aria-label', 'Master table'); p.hidden = true;
    document.body.appendChild(p);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
  },
  toggle() { const p = document.getElementById('mtPanel'); p.hidden ? this.open() : this.close(); },
  close() { document.getElementById('mtPanel').hidden = true; },
  open(hi = [], reasons = [], title = '') {
    const p = document.getElementById('mtPanel'), H = new Set(hi);
    const cur = DW.current();
    const openSec = s => !hi.length || s.ids && s.ids.some(i => H.has(i)) || H.has(s.id);
    p.innerHTML = DW.html`
      <div class="row between" style="position:sticky;top:0;background:var(--card);padding:14px 18px;border-bottom:1px solid var(--line);z-index:2">
        <div><b style="font-size:18px;font-weight:500">Master table</b><div class="small muted">A1 → B1 · your overview${title ? ' · rules for <b>' + DW.esc(title) + '</b>' : ''}</div></div>
        <div class="row" style="gap:6px"><a class="btn sm ghost" href="#/cheats?master=1" onclick="DW.master.close()">Print</a><button class="btn icon ghost" onclick="DW.master.close()" aria-label="Close">✕</button></div>
      </div>
      ${reasons.length ? `<div class="card" style="margin:14px 18px;background:var(--lilac);border-color:var(--lilac)"><b>Why it looks like this</b><ul style="margin:6px 0 0;padding-left:20px">${reasons.map(r => `<li>${r}</li>`).join('')}</ul></div>` : ''}
      <div style="padding:6px 18px 30px;display:flex;flex-direction:column;gap:10px">
      ${DW.data.master.map(s => `<details class="mt-sec" ${openSec(s) ? 'open' : ''}>
        <summary><span>${DW.esc(s.t)}</span><span class="tag" style="background:var(--canvas);color:var(--ink)">${s.lv}</span></summary>
        <div style="overflow-x:auto"><table class="t"><thead><tr>${s.head.map(h => `<th>${DW.esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${s.rows.map((r, i) => { const on = (s.ids && H.has(s.ids[i])) || H.has(s.id + ':' + i); return `<tr class="${on ? 'mt-hi' : ''}">${r.map(c => `<td>${DW.esc(c)}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>
        ${s.note ? `<div class="small muted" style="padding:6px 12px">${DW.esc(s.note)}</div>` : ''}</details>`).join('')}
      </div>`;
    p.hidden = false;
    const first = p.querySelector('.mt-hi'); if (first) setTimeout(() => first.scrollIntoView({ block: 'center' }), 50);
  }
};

DW.rules = {
  INSEP: /^(be|ge|er|ver|zer|ent|emp|miss)/,
  forWord(w) {
    const hi = [], why = [];
    if (w.v) {
      const [inf, sep, er, prt, pp, aux, refl] = w.v;
      const base = (sep ? inf.slice(sep.length) : inf).replace('|', '').trim(), inf1 = inf.replace('|', '');
      const stem = base.replace(/(eln|ern)$/, m => m.slice(0, -1)).replace(/e?n$/, '');
      const erV = (er || '').split(' ')[0], rows = DW.conj.table(w.v), only = DW.conj.only(inf1);
      const modal = /^(können|müssen|wollen|dürfen|sollen|mögen|möchten)$/.test(base), special = /^(sein|haben|werden|wissen|tun)$/.test(base);
      const pp0 = sep && pp.startsWith(sep) ? pp.slice(sep.length).trim() : pp;                       // Partizip without the prefix
      const regPP = ['ge' + stem + 't', 'ge' + stem + 'et', stem + 't', stem + 'et'].includes(pp0);
      const noge = /ieren$/.test(base) || !(/^ge/.test(pp0) && (!/^ge/.test(base) || /^geg/.test(pp0))) && base !== 'werden';
      hi.push('verb');
      why.push(only ? `Präsens: ${rows.map(r => r.p.split(/[ /]/)[0] + ' ' + r.pres).join(', ')}.` : `Präsens: ich ${rows[0].pres}, du ${rows[1].pres}, er ${rows[2].pres} (row “Verb endings”).`);
      const vowel = erV && !modal && !special && erV !== stem + 't' && erV !== stem + 'et';
      if (/[dt]$/.test(stem) && !vowel && !modal && !special) { hi.push('r-dt'); why.push(only ? 'Stem ends in -d/-t, so an extra -e- comes in before -t.' : 'Stem ends in -d/-t, so an extra -e- comes in: du ' + rows[1].pres + '.'); }
      else if (/et$/.test(erV) && !vowel && !modal && !special) why.push('Stem ends in consonant + m/n, so an extra -e- comes in: ' + (only ? 'es ' : 'er ') + erV + '.');
      if (/(s|ß|z|x)$/.test(stem) && !modal && !special && !only) { hi.push('r-sz'); why.push('Stem ends in -s/-ß/-z, so du only adds -t: du ' + rows[1].pres + '.'); }
      if (vowel) { hi.push('r-vowel'); why.push(`Strong verb: the vowel changes in du and er (er ${erV}).`); }
      if (sep && !sep.includes(' ')) { hi.push('r-sep', 'r-pp-sep'); why.push(`Separable: “${sep}” goes to the end (er ${w.v[6] && !/ sich /.test(er) ? er.replace(' ', ' sich ') : er}); the Partizip is ${pp}.`); }
      if (modal) { hi.push('r-modal', 'modal', 'r-prt-modal'); why.push(base === 'möchten' ? 'Modal verb: the second verb goes to the end. For the past use wollte.' : 'Modal verb: the second verb goes to the end; the Präteritum has no umlaut: ' + prt + '.'); }
      if (/ieren$/.test(base)) { hi.push('r-noge'); why.push('Ends in -ieren, so the Partizip has no ge-: ' + pp + '.'); }
      else if (noge) { hi.push('r-noge'); why.push('The prefix is not separable (be-, ver-, er-, über- …), so the Partizip has no extra ge-: ' + pp + '.'); }
      else if (modal) { hi.push('r-pp-reg'); why.push('Partizip: ' + pp + ' (with a second verb Germans use two infinitives: hat … kommen können).'); }
      else if (regPP) { hi.push('r-pp-reg'); why.push('Regular Partizip: ge + stem + t → ' + pp + '.'); }
      else if (/t$/.test(pp)) { hi.push('r-pp-reg'); why.push('Mixed verb: the vowel changes, but the Partizip ends in -t → ' + pp + '.'); }
      else { hi.push('r-pp-irr'); why.push('Irregular Partizip: ' + pp + '.'); }
      if (aux === 'sein') { hi.push('r-sein'); why.push('Perfekt with sein: ist ' + pp + '.'); }
      else why.push('Perfekt with haben: hat ' + pp + '.');
      const p0 = (prt || '').split(' ')[0];
      if (modal) { /* said above */ }
      else if (p0 === stem + 'te' || p0 === stem + 'ete') { hi.push('r-prt'); why.push('Regular Präteritum with -te: ' + prt + '.'); }
      else if (/te$/.test(p0)) why.push('Irregular Präteritum: vowel change + -te: ' + prt + ' (learn it).');
      else if (prt) why.push('Irregular Präteritum: ' + prt + ' (learn it).');
      why.push('Futur I: werden + infinitive at the end → ' + (only ? 'es' : 'er') + ' ' + rows[only === 'es' ? 0 : only ? 0 : 2].fut + '.');
      if (refl) { hi.push('refl'); why.push(refl === 2 ? 'Reflexive with the dative: needs mir/dir/sich … (Reflexive pronouns).' : 'Reflexive: needs mich/dich/sich … (Reflexive pronouns).'); }
    } else if (w.t === 'Noun') {
      hi.push('art', 'a-def', 'n-plural');
      const g = DW.rules.gender(w); if (g) { hi.push(g.id); why.push(g.text); }
      if (w.pl && w.pl.startsWith('die ')) why.push(`Plural: ${w.pl}${/[äöü]/.test(w.pl) && !/[äöü]/.test(w.w) ? ' (umlaut added)' : ''}.`);
      why.push(DW.rules.cases(w));
      if (/in$/.test(w.w) && w.a === 'die') { hi.push('n-in'); }
      if (/(chen|lein)$/.test(w.w)) hi.push('n-chen');
    } else if (w.t === 'Adjective') {
      hi.push('comp', 'adj');
      const c = DW.compare && DW.compare(w); why.push(c ? `Comparative: ${c.k} · superlative: ${c.s}.` : 'This adjective normally has no comparative.');
      why.push('Before a noun it needs an ending (see Adjective endings).');
    } else if (w.t === 'Preposition') { hi.push('prep'); why.push('See which case it takes in “Prepositions by case”.'); }
    else if (w.t === 'Conjunction') { hi.push('conn'); why.push('See where the verb goes in “Conjunctions & verb position”.'); }
    return { hi, why };
  },
  /* weak masculine nouns (n-Deklination): der Kollege → den Kollegen */
  ndecl(w) {
    const pl = (w.pl || '').replace(/^die /, ''), x = w.w;
    if (w.a !== 'der' || !/n$/.test(pl) || pl === x || /(staat|see|schmerz|muskel|nerv|typ|stachel|pantoffel)$/i.test(x) || /or$/.test(x)) return '';
    if (/e$/.test(x) && !/(käse|tee|kaffee)$/i.test(x)) return x + 'n';
    if (/(ent|eut|ant|and|ist|at|et|ekt|it|ot|urg|graf|aph|nom|mensch|held|bär|prinz|christ)$/i.test(x)) return x + 'en';
    if (/(nachbar|bauer)$/i.test(x)) return x + 'n';
    return '';
  },
  cases(w) {
    const pl = (w.pl || ''), x = w.w, plN = /^die /.test(pl) ? pl.replace(/^die /, '').split('/')[0] : '';
    const dat = plN ? ` Dativ plural: den ${/[ns]$/.test(plN) ? plN : plN + 'n'}.` : '';
    if (pl === 'only plural') return `Only plural. Akkusativ: die ${x}. Dativ: den ${/[ns]$/.test(x) ? x : x + 'n'}.`;
    if (!w.a) return 'Normally used without an article.';
    if (w.a === 'der/die') return `Person noun with adjective endings: der ${x}, ein ${x}r (man) · die ${x}, eine ${x} (woman) · Akkusativ: den ${x}n / die ${x} · Dativ: dem / der ${x}n.`;
    if (w.a.includes('/')) return 'Two articles are possible: ' + w.a + '.' + dat;
    if (w.a === 'der') { const n = this.ndecl(w); return n ? `n-Deklination: Akkusativ den / einen ${n}, Dativ dem / einem ${n}.${dat}` : `Akkusativ: den / einen ${x} (masculine changes). Dativ: dem / einem ${x}.${dat}`; }
    return `Akkusativ: ${w.a} / ${w.a === 'die' ? 'eine' : 'ein'} ${x} (no change). Dativ: ${w.a === 'die' ? 'der / einer' : 'dem / einem'} ${x}.${dat}`;
  },
  /* gender hint for the "why der/die/das" line */
  gender(w) {
    const x = w.w.split('/')[0], a = w.a;
    if (!a) return { id: 'art', text: 'Used without an article.' };
    if (w.pl === 'only plural') return { id: 'art', text: 'Only used in the plural, so the article is always die.' };
    if (a === 'der/die') return { id: 'art', text: 'Person word made from an adjective: der for a man, die for a woman.' };
    if (a.includes('/')) return { id: 'art', text: 'Two articles are possible: ' + a + '.' };
    // [ending, article, row id, text, strict?] — strict = (almost) no exceptions
    const R = [
      [/((?<!zei|bre|ku|ra|kno|dra|spre|la|ko|ma|su|wo)chen|lein)$/i, 'das', 'g-das', '-chen and -lein words are always neuter.', 1],
      [/(ung|heit|keit|schaft|ion|tät|ik|enz|anz|[^i]ei)$/, 'die', 'g-die', 'Words ending in -ung, -heit, -keit, -schaft, -ion, -tät, -ik, -ei, -enz, -anz are feminine.', 1],
      [/(rie|gie|nie|phie|mie|tie|die|lie|kie|sie|pie)$/, 'die', 'g-die', 'Words ending in -ie are usually feminine.'],
      [/(atur|itur|ultur|ptur)$/, 'die', 'g-die', 'Words ending in -tur / -ur are usually feminine.'],
      [/(ment|[^a]um)$/, 'das', 'g-das', 'Words ending in -ment and -um are usually neuter.'],
      [/(ling|ismus|ist|ant|ent|[^T]or)$/, 'der', 'g-der', 'Words ending in -ling, -ismus, -ist, -ant, -ent, -or are usually masculine.'],
      [/[^aeiou]er$/, 'der', 'g-der', 'Words for people or tools ending in -er are usually masculine.'],
      [/e$/, 'die', 'g-die', 'Most nouns ending in -e are feminine.']
    ];
    for (const [re, art, id, text, strict] of R) if (re.test(x)) {
      if (art === a) return { id, text };
      if (strict) return { id: 'art', text: `Exception: by its ending you would guess ${art}, but it is ${a} — learn it by heart.` };
      if (a === 'der' && /e$/.test(x) && this.ndecl(w)) return { id: 'art', text: 'Masculine noun in -e (often a person or an animal): it takes -n in Akkusativ and Dativ.' };
      break;
    }
    if (/^Ge.*e?$/.test(x) && a === 'das') return { id: 'art', text: 'Many words starting with Ge- are neuter.' };
    if (x.length > 9 && /^[A-ZÄÖÜ][a-zäöüß-]+/.test(x)) return { id: 'art', text: `Long word, probably a compound: the article comes from the LAST part (${a}).` };
    return { id: 'art', text: `No rule helps here — learn it together with the article: ${a} ${w.w}.` };
  }
};
