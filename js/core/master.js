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
      const base = sep ? inf.slice(sep.length).replace('|', '').trim() : inf;
      const stem = base.replace(/(eln|ern)$/, m => m.slice(0, -1)).replace(/e?n$/, '');
      const erV = (er || '').split(' ')[0];
      hi.push('verb');
      why.push(`Präsens endings: ich ${stem}e, du …st, er ${erV} (row “Verb endings”).`);
      if (/[dt]$/.test(stem)) { hi.push('r-dt'); why.push('Stem ends in -d/-t, so an extra -e- comes in: du ' + stem + 'est.'); }
      if (/(s|ß|z|x)$/.test(stem)) { hi.push('r-sz'); why.push('Stem ends in -s/-ß/-z, so du only adds -t.'); }
      if (erV && erV !== stem + 't' && erV !== stem + 'et' && !/^(sein|haben|werden|wissen)$/.test(base)) { hi.push('r-vowel'); why.push(`Strong verb: the vowel changes in du and er (er ${erV}).`); }
      if (sep && !sep.includes(' ')) { hi.push('r-sep', 'r-pp-sep'); why.push(`Separable: “${sep}” goes to the end (er ${er}); in the Partizip ge sits in the middle: ${pp}.`); }
      if (/^(können|müssen|wollen|dürfen|sollen|mögen|möchten)$/.test(base)) { hi.push('r-modal', 'modal', 'r-prt-modal'); why.push('Modal verb: the second verb goes to the end; Präteritum drops the umlaut.'); }
      if (/ieren$/.test(base)) { hi.push('r-noge'); why.push('Ends in -ieren, so the Partizip has no ge-: ' + pp + '.'); }
      else if (this.INSEP.test(base) && !sep) { hi.push('r-noge'); why.push('Starts with an inseparable prefix (be-, ver-, er- …), so no ge-: ' + pp + '.'); }
      else if (/en$/.test(pp)) { hi.push('r-pp-irr'); why.push('Irregular Partizip ending in -en: ' + pp + '.'); }
      else { hi.push('r-pp-reg'); why.push('Regular Partizip: ge + stem + t → ' + pp + '.'); }
      if (aux === 'sein') { hi.push('r-sein'); why.push('Perfekt with sein (movement or change of state): ist ' + pp + '.'); }
      else why.push('Perfekt with haben: hat ' + pp + '.');
      if (/te( |$)/.test(prt)) { hi.push('r-prt'); why.push('Regular Präteritum with -te: ' + prt + '.'); } else if (prt) why.push('Irregular Präteritum: ' + prt + ' (learn it).');
      why.push('Futur I: werden + infinitive at the end → er wird ' + inf.replace('|', '') + '.');
      if (refl) { hi.push('refl'); why.push('Reflexive: needs mich/dich/sich … (Reflexive pronouns).'); }
    } else if (w.t === 'Noun') {
      hi.push('art', 'a-def', 'n-plural');
      const g = DW.rules.gender(w); if (g) { hi.push(g.id); why.push(g.text); }
      if (w.pl && w.pl.startsWith('die ')) why.push(`Plural: ${w.pl}${/[äöü]/.test(w.pl) && !/[äöü]/.test(w.w) ? ' (umlaut added)' : ''}.`);
      why.push(`Akkusativ: ${w.a === 'der' ? 'den / einen ' + w.w + ' (masculine changes)' : w.a + ' / ' + (w.a === 'die' ? 'eine' : 'ein') + ' ' + w.w + ' (no change)'}. Dativ: ${w.a === 'die' ? 'der' : 'dem'} ${w.w}.`);
      if (/in$/.test(w.w) && w.a === 'die') { hi.push('n-in'); }
      if (/(chen|lein)$/.test(w.w)) hi.push('n-chen');
    } else if (w.t === 'Adjective') {
      hi.push('comp', 'adj');
      why.push(w.cmp ? 'Comparative / superlative: ' + w.cmp + '.' : `Comparative: ${w.w}er · superlative: am ${w.w}${/[dtszß]$/.test(w.w) ? 'esten' : 'sten'}.`);
      why.push('Before a noun it needs an ending (see Adjective endings).');
    } else if (w.t === 'Preposition') { hi.push('prep'); why.push('See which case it takes in “Prepositions by case”.'); }
    else if (w.t === 'Conjunction') { hi.push('conn'); why.push('See where the verb goes in “Conjunctions & verb position”.'); }
    return { hi, why };
  },
  /* gender hint for the "why der/die/das" line */
  gender(w) {
    const x = w.w, a = w.a;
    const R = [
      [/(ung|heit|keit|schaft|ion|tät|ik|ur|ei|ie|enz|anz)$/, 'die', 'g-die', 'Words ending in -ung, -heit, -keit, -schaft, -ion, -tät, -ik, -ei are always feminine.'],
      [/(chen|lein)$/, 'das', 'g-das', '-chen and -lein words are always neuter.'],
      [/(ment|um|ma|o)$/, 'das', 'g-das', 'Words ending in -ment, -um (and most -o) are usually neuter.'],
      [/(ling|ismus|ist|ant|ent|or|ich|ig)$/, 'der', 'g-der', 'Words ending in -ling, -ismus, -ist, -ent, -or are usually masculine.'],
      [/(er)$/, 'der', 'g-der', 'Nouns for people or tools ending in -er are usually masculine.'],
      [/e$/, 'die', 'g-die', 'Most nouns ending in -e are feminine.']
    ];
    for (const [re, art, id, text] of R) if (re.test(x)) {
      if (art === a || (a === 'der/die' && art !== 'das')) return { id, text };
      return { id: 'art', text: `Exception: by its ending you would guess ${art}, but it is ${a} — learn it by heart.` };
    }
    if (/^[A-ZÄÖÜ][a-zäöüß]+[A-ZÄÖÜa-zäöüß]*$/.test(x) && x.length > 8) return { id: 'art', text: 'Compound word: the article comes from the LAST part of the word.' };
    return { id: 'art', text: 'No reliable rule here — learn it with its article.' };
  }
};
