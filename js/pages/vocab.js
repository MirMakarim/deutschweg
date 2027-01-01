/* ============================================================
   VOCABULARY — Memorize / Review (list + map) / Word lists / Write
   Data: data/vocab-*.js · Progress: store 'learned' {id: date}, 'still' {id: 1}
   ============================================================ */
(() => {
  const TYPES = ['Noun', 'Verb', 'Adjective', 'Adverb', 'Preposition', 'Pronoun', 'Conjunction', 'Question word', 'Number', 'Phrase'];
  const TC = { Noun: 'noun', Verb: 'verb', Adjective: 'adj', Adverb: 'adv', Preposition: 'prep' };
  const tcol = t => `var(--t-${TC[t] || 'other'})`, tbg = t => `var(--t-${TC[t] || 'other'}-bg)`;
  const artClass = a => a === 'der' ? 'der' : a === 'die' ? 'die' : a === 'das' ? 'das' : '';
  const clean = w => w.replace(/\|/g, '');
  const full = w => (w.a ? w.a + ' ' : '') + clean(w.w);
  const PAGE = 40;

  /* adjective comparison: gut → besser → am besten. Book list first, then known irregular / umlaut words, then the rule */
  const IRR = { gut: ['besser', 'am besten'], viel: ['mehr', 'am meisten'], gern: ['lieber', 'am liebsten'], gerne: ['lieber', 'am liebsten'], hoch: ['höher', 'am höchsten'], nah: ['näher', 'am nächsten'], groß: ['größer', 'am größten'], wenig: ['weniger', 'am wenigsten'], lange: ['länger', 'am längsten'], bald: ['eher', 'am ehesten'], fit: ['fitter', 'am fittesten'], parallel: ['paralleler', 'am parallelsten'], clever: ['cleverer', 'am cleversten'] };
  const UML = new Set('alt arm dumm gesund ungesund grob hart jung kalt klug krank kurz lang scharf schwach stark warm nass rot oft barrierearm schwarz'.split(' '));
  const NOCMP_W = new Set(('andere feminin maskulin neutrum weitere gegenseitig eigene eigen männlich weiblich unbestimmt doppelt deutschsprachig thematisch abwechselnd offiziell inoffiziell ledig verheiratet nächste verboten getrennt trennbar geöffnet besondere anders supernett offline online geehrt egal erkältet perfekt ideal renoviert top super fehlend letzte arbeitslos besetzt besser betont kaputt geschlossen topaktuell dritte gültig geboren geschieden folgend konjugiert gemeinsam weiter real reflexiv kostenlos weltweit verspätet befristet lebenslang telefonisch versichert komplett indirekt virtuell ewig gebraucht pensioniert prima einzeln erforderlich mündlich schriftlich ausländisch freiberuflich gehörlos einverstanden quer möbliert einmalig blitzschnell mehrmalig ständig meistabonniert unendlich netto live gelaunt befreundet offenbar stumm gleichzeitig ausgezeichnet automatisiert medizinisch minimal maximal produziert vegan vegetarisch zweimonatig gelähmt unverändert literarisch jetzig relativ anwesend abwesend theoretisch irreal frühere selbstverständlich zukünftig gesucht gesamt inhaltlich digital gedruckt recycelbar sogenannt elektronisch elektrisch dauernd eventuell heutig zwischenmenschlich berufstätig eiskalt beschildert diätisch obere zuständig zweiteilig visuell interaktiv original scheinbar durcheinander nominal vergeblich blind vollständig ehrenamtlich qualitativ übrig bundesweit elternfrei endgültig national abschließend entsprechend städtisch gesetzlich jeweilig rechtlich halbformell fällig fristgerecht umgehend global pauschal damalig katholisch symbolisch zusätzlich befreit gleichberechtigt illegal parallel passiv recht sämtliche senkrecht waagerecht untersagt verabredet verpflichtet vorläufig wert beruflich finanziell erhältlich beschädigt klasse tierisch gewohnt täglich jährlich monatlich nächtlich freiwillig biologisch autonom verletzt schwindelig/schwindlig geregelt hierarchisch sozial privat einzig wohltätig allein wunderschön erwachsen rechtzeitig ausreichend automatisch historisch verkehrt verschieden möglich unmöglich interkulturell kulturell fertig').split(' '));
  const NOCMP_R = /^(tot|schwanger|international|ganz|halb|rosa|lila|orange|violett|beige|-.*|.*-|deutsch|englisch|französisch|argentinisch|asiatisch|chinesisch|tschechisch|italienisch|europäisch|amerikanisch|brasilianisch|schweizerdeutsch)$/;
  const NOCMP = { test: a => NOCMP_W.has(a) || NOCMP_R.test(a) };   // no sensible comparative
  DW.compare = w => {
    const a = clean(w.w).replace(/^sich /, '');
    const L = DW.data.lists.Adjectives.items.find(x => x[0] === a);
    if (L && L[2]) { const p = L[2].split('·').map(x => x.trim()); return { k: p[0], s: p[1], kind: IRR[a] ? 'irregular' : /[äöü]/.test(p[0]) && !/[äöü]/.test(a) ? 'umlaut' : 'regular' }; }
    if (IRR[a]) return { k: IRR[a][0], s: IRR[a][1], kind: /^(fit|parallel|clever)$/.test(a) ? 'regular' : 'irregular' };
    if (w.cmp && !/drmer/.test(w.cmp)) { const p = w.cmp.split(/,\s*/); return { k: p[0], s: p[1], kind: /[äöü]/.test(p[0]) && !/[äöü]/.test(a) ? 'umlaut' : 'regular' }; }
    if (a.includes(' ') || NOCMP.test(a)) return null;
    const um = UML.has(a), base = um ? a.replace(/au/, 'äu').replace(/[aou](?!.*[aou])/, c => ({ a: 'ä', o: 'ö', u: 'ü' })[c]) : a;
    let k = /el$/.test(base) ? base.slice(0, -2) + 'ler' : /(eu|au)er$/.test(base) ? base.slice(0, -2) + 'rer' : /e$/.test(base) ? base + 'r' : base + 'er';
    const sup = /e$/.test(base) || /isch$/.test(base) || (/end$/.test(base) && base.length > 5) ? base + 'sten' : /([dtsßxz]|sch)$/.test(base) ? base + 'esten' : base + 'sten';
    return { k, s: 'am ' + sup, kind: um ? 'umlaut' : 'regular' };
  };
  /* English comparison for the meaning: good → better → best, fast → faster → fastest, interesting → more … → most … */
  const EN_CMP = { good: ['better', 'best'], well: ['better', 'best'], bad: ['worse', 'worst'], much: ['more', 'most'], many: ['more', 'most'], little: ['less', 'least'], far: ['further', 'furthest'], old: ['older', 'oldest'] };
  function enCompare(en) {
    const a = (en || '').replace(/^(hier|here):\s*/i, '').split(/[,;(/]/)[0].trim();
    if (!a || a.includes(' ') && !/^[a-z]+$/.test(a)) return null;
    if (EN_CMP[a]) return [a, EN_CMP[a][0], 'the ' + EN_CMP[a][1]];
    const syl = (a.match(/[aeiouy]+/g) || []).length;
    if (syl === 1 || (syl === 2 && /y$/.test(a))) {
      const b = /e$/.test(a) ? a.slice(0, -1) : /[^aeiou]y$/.test(a) ? a.slice(0, -1) + 'i' : /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(a) ? a + a.slice(-1) : a;
      return [a, b + 'er', 'the ' + b + 'est'];
    }
    return [a, 'more ' + a, 'the most ' + a];
  }
  function adjForms(w) {
    const c = DW.compare(w); if (!c) return '';
    const e = enCompare(w.en) || [], base = clean(w.w);
    const KIND = { regular: 'regular: + er · am … sten', umlaut: 'with umlaut: a → ä, o → ö, u → ü', irregular: 'irregular — learn by heart' };
    return `<div class="vforms aforms"><div class="row between"><div class="kicker" style="color:var(--t-adj)">Steigerung · comparison</div><span class="small muted">${KIND[c.kind]}</span></div>
      <div class="vf-row">
        <div><span class="vf-l">Positiv</span><b>${DW.esc(base)}</b>${e[0] ? `<span class="vf-e">${DW.esc(e[0])}</span>` : ''}</div>
        <div class="vf-arrow" aria-hidden="true">→</div>
        <div><span class="vf-l">Komparativ</span><b>${DW.esc(c.k)}</b>${e[1] ? `<span class="vf-e">${DW.esc(e[1])}</span>` : ''}</div>
        <div class="vf-arrow" aria-hidden="true">→</div>
        <div><span class="vf-l">Superlativ</span><b>${DW.esc(c.s)}</b>${e[2] ? `<span class="vf-e">${DW.esc(e[2])}</span>` : ''}</div>
        <button class="btn sm ghost" data-say="${DW.esc(base + ', ' + c.k + ', ' + c.s)}" style="align-self:center">🔊 Say them</button>
      </div>
      <div class="small muted" style="margin-top:6px">Use it: ${DW.esc(c.k)} <b>als</b> … · genauso ${DW.esc(base)} <b>wie</b> … · ${DW.esc(c.s)}</div></div>`;
  }
  function formsLine(w) {
    if (w.t === 'Noun') return `<b>Plural:</b> ${DW.esc(w.pl || '–')}`;
    if (w.v) return `<b>er-form:</b> ${DW.esc(w.v[2])} · <b>Past:</b> ${DW.esc(w.v[3])} · <b>Perfekt:</b> ${w.v[5] === 'sein' ? 'ist' : 'hat'} ${DW.esc(w.v[4])}`;
    if (w.t === 'Adjective' || w.cmp) { const c = DW.compare(w); return c ? `<b>Comparison:</b> ${DW.esc(clean(w.w))} → ${DW.esc(c.k)} → ${DW.esc(c.s)}` : ''; }
    return '';
  }
  const MIXED = /(kennen|nennen|rennen|brennen|denken|bringen|wissen|senden|haben)$/;   // kannte, dachte, wusste …: not regular
  function tip(w) {
    if (w.t === 'Noun') return DW.rules.gender(w).text;
    if (w.v) {
      const t = [];
      if (w.v[1] && !w.v[1].includes(' ')) t.push(`Separable: “${w.v[1]}” goes to the end — er ${w.v[2]}.`);
      if (w.v[5] === 'sein') t.push('Perfekt with sein (movement / change).');
      if (w.v[6]) t.push(w.v[6] === 2 ? 'Reflexive with the dative: ich … mir, du … dir.' : 'Reflexive: sich + verb (ich … mich).');
      if (/ieren$/.test(w.v[0])) t.push('-ieren verb: Partizip without ge-.');
      const inf0 = w.v[0].replace('|', '');
      if (inf0 === 'möchten') t.push('Modal verb: the second verb goes to the end. möchten is the polite form of mögen and has no past or future of its own — use wollte, hat gewollt, werde … wollen.');
      else if (/^(können|müssen|wollen|dürfen|sollen|mögen)$/.test(inf0)) t.push('Modal verb: the second verb goes to the end (Ich kann gut schwimmen). Past without umlaut: ' + w.v[3] + '.');
      const only = DW.conj.only(inf0); if (only) t.push(only === 'es' ? 'Weather verb: only used with es.' : 'Normally only used with es / er / sie (things and events).');
      if (!/^(können|müssen|wollen|dürfen|sollen|mögen|möchten)$/.test(inf0)) {
        const mixed = MIXED.test(inf0), reg = /te( |$)/.test(w.v[3]) && /t$/.test(w.v[4]);
        if (mixed) t.push(`Irregular: vowel change + -te (${w.v[3]}, ${w.v[4]}).`);
        else if (!reg) t.push('Irregular verb — learn its past forms.');
        else if (!t.length) t.push('Regular verb.');
      }
      return t.join(' ');
    }
    if (w.t === 'Preposition') { const L = DW.data.lists.Prepositions.items.find(x => x[0] === clean(w.w)); return L ? 'Takes ' + L[2] + '.' : ''; }
    if (w.t === 'Conjunction') { const L = DW.data.lists.Conjunctions.items.find(x => x[0] === clean(w.w)); return L ? L[2] + '.' : ''; }
    return w.nt ? 'Note: ' + w.nt : '';
  }
  function readAll(w) {
    const parts = [full(w)];
    if (w.t === 'Noun' && w.pl && w.pl.startsWith('die ')) parts.push(w.pl);
    if (w.v) parts.push('er ' + w.v[2], w.v[3], (w.v[5] === 'sein' ? 'ist ' : 'hat ') + w.v[4]);
    (w.ex || []).forEach(e => parts.push(e[0]));
    return parts.join('. ');
  }

  function wordCard(w, n, showDetails, st, compact) {
    const learned = !!st.learned[w.id], still = !!st.still[w.id];
    const fl = formsLine(w), tp = tip(w);
    if (compact) return miniCard(w, n, st);
    return DW.html`<article class="wcard" style="border-left:8px solid ${tcol(w.t)}">
      <div class="whead" style="background:linear-gradient(90deg, ${tbg(w.t)}, #fff 70%)">
        ${n ? `<span class="num" style="background:${tcol(w.t)}">${n}</span>` : ''}
        ${w.img ? `<span class="wpic" aria-hidden="true">${w.img}</span>` : ''}
        <button class="wmain" data-act="open" data-id="${w.id}" aria-expanded="${showDetails}">
          <span class="wtitle"><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))}</span>
          <span class="tag" style="background:${tbg(w.t)};color:${tcol(w.t)};font-weight:500;border:1px solid color-mix(in srgb, ${tcol(w.t)} 30%, transparent)">${w.t}</span>
          <span class="mean">${DW.esc(w.en)}</span>
          <span class="small muted" style="margin-left:auto">${w.id.split('-')[0]} · ${w.ch ? 'K' + w.ch : 'Goethe'}${w.sec ? ' · ' + w.sec : ''}</span>
          ${fl ? `<span class="formline">${fl} &nbsp;·&nbsp; <b>Source:</b> ${DW.esc(w.src)}</span>` : `<span class="formline"><b>Source:</b> ${DW.esc(w.src)}</span>`}
          ${tp ? `<span class="why" style="flex-basis:100%">💡 ${DW.esc(tp)}</span>` : ''}
        </button>
        <div style="display:flex;flex-direction:column;gap:6px">
          <div class="row" style="gap:6px;flex-wrap:nowrap">
            <button class="btn sm ghost" data-say="${DW.esc(full(w))}" title="Say the word">🔊 Word</button>
            <button class="btn sm ghost" data-say="${DW.esc(readAll(w))}" title="Word, forms and examples">▶ Read all</button>
            <button class="btn sm icon ghost" data-act="copy" data-v="${DW.esc(full(w))}" title="Copy German word" aria-label="Copy">⧉</button>
            <button class="btn sm ghost" data-act="rules" data-id="${w.id}" title="Which rules does this word follow?">▦ Rules</button>
          </div>
          <div class="row" style="gap:6px;flex-wrap:nowrap">
            <button class="btn sm ${still ? 'soft' : 'ghost'}" data-act="still" data-id="${w.id}" style="flex:1">${still ? '⚑ Still learning' : '⚑ Still learning?'}</button>
            <button class="btn sm ${learned ? 'primary' : 'ghost'}" data-act="learn" data-id="${w.id}" style="flex:1">${learned ? '✓ Know it' : 'Know it'}</button>
          </div>
        </div>
      </div>
      ${showDetails ? DW.html`<div class="wbody">
        ${w.t === 'Adjective' ? adjForms(w) : ''}
        <div class="exbox"><div class="kicker" style="color:var(--violet)">Examples</div>
          ${(w.ex || []).length ? w.ex.map((e, i) => `<div class="exrow"><span class="exn">${i + 1}</span><span style="flex:1"><b style="font-weight:600">${DW.esc(e[0])}</b>${e[2] ? ' <span class="tag" style="background:#F2F0EB;color:#666">pattern</span>' : ''}<br><span class="small" style="color:var(--muted)">${e[1] ? DW.esc(e[1]) : '<i class="muted">English coming</i>'}</span> <a class="small" href="https://translate.google.com/?sl=de&tl=en&text=${encodeURIComponent(e[0])}" target="_blank" rel="noopener">Translate ↗</a></span><button class="btn icon ghost" data-say="${DW.esc(e[0])}" aria-label="Listen to example ${i + 1}">🔊</button></div>`) : '<div class="muted small">No example yet.</div>'}
          ${w.also ? `<div class="small muted" style="margin-top:6px">Also: ${w.also.map(DW.esc).join(' · ')}</div>` : ''}
        </div>
        ${w.v ? conjTable(w) : ''}
      </div>` : ''}
    </article>`;
  }
  /* compact card: word + type + meaning + basic forms; tap the word to open all details */
  function miniCard(w, n, st) {
    const learned = !!st.learned[w.id], still = !!st.still[w.id], fl = formsLine(w), rev = st.view === 'rev' && learned;
    return `<article class="wmini" style="border-left:6px solid ${tcol(w.t)};background:linear-gradient(90deg, ${tbg(w.t)}, var(--card) 55%)">
      <button class="wm-main" data-act="detail" data-id="${w.id}" title="Open all details">
        <span class="wm-top">${n ? `<span class="num" style="background:${tcol(w.t)}">${n}</span>` : ''}${w.img ? `<span aria-hidden="true">${w.img}</span>` : ''}<b class="wm-word"><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))}</b>
          <span class="tag" style="background:${tbg(w.t)};color:${tcol(w.t)};font-weight:500;border:1px solid color-mix(in srgb, ${tcol(w.t)} 30%, transparent)">${w.t}</span></span>
        <span class="wm-en">${DW.esc(w.en)}</span>
        ${w.t === 'Adjective' && DW.compare(w) ? `<span class="wm-cmp">${DW.esc(clean(w.w))} → <b>${DW.esc(DW.compare(w).k)}</b> → <b>${DW.esc(DW.compare(w).s)}</b></span>` : fl ? `<span class="wm-forms">${fl}</span>` : ''}
        <span class="wm-meta">${w.id.split('-')[0]} · ${w.ch ? 'K' + w.ch : 'Goethe'}${w.sec ? ' · ' + w.sec : ''}</span>
      </button>
      <div class="wm-acts">
        <button class="btn sm icon ghost" data-say="${DW.esc(full(w))}" title="Say the word" aria-label="Say ${DW.esc(full(w))}">🔊</button>
        ${rev ? `<button class="btn sm ghost" data-act="unlearn" data-id="${w.id}" title="Send this word back to Memorize">↩ Memorize again</button>`
          : `<button class="btn sm ${still ? 'soft' : 'ghost'}" data-act="still" data-id="${w.id}" title="Mark as still learning">⚑${still ? ' Still learning' : ''}</button><button class="btn sm ${learned ? 'primary' : 'ghost'}" data-act="learn" data-id="${w.id}">${learned ? '✓ Know it' : 'Know it'}</button>`}
      </div></article>`;
  }
  /* full details of one word in a pop-up (used by Review, Word lists and Practice) */
  function detailModal(st) {
    const w = st.modal && DW.wordById(st.modal); if (!w) return '';
    return `<div class="vmodal" data-act="mclose" role="dialog" aria-modal="true" aria-label="${DW.esc(full(w))}"><div class="vmbox" data-stop="1">
      <div class="row between" style="margin-bottom:8px"><b class="small muted">Word details</b><button class="btn sm ghost" data-act="mclose" aria-label="Close">✕ Close</button></div>
      ${w.t === 'Preposition' && DW.prepPic ? (p => p ? `<div class="pv-detail"><div class="kicker">In a picture · click to see it big</div>${p}</div>` : '')(DW.prepPic(w.w)) : ''}
      ${wordCard(w, 0, true, st)}</div></div>`;
  }
  function conjTable(w) {
    const rows = DW.conj.table(w.v), only = DW.conj.only(w.v[0].replace('|', '')), en = Object.assign({}, DW.conj.english(w.en) || {}), aux = w.v[5] === 'sein' ? 'ist' : 'hat';
    if (only) ['pres', 'pastS', 'fut', 'perf', 'plus', 'fut2'].forEach(k => { en[k] = ''; });
    const G = [
      { name: 'Simple tenses', note: 'one verb form (plus werden for the future)', cols: [
        ['pres', 'Präsens', 'present', en.pres, 'now, regularly'], ['past', 'Präteritum', 'simple past', en.pastS, 'mostly in writing; sein, haben, modal verbs also in speech'], ['fut', 'Futur I', 'future', en.fut, 'werden + infinitive']] },
      { name: 'Perfect tenses', note: 'haben / sein + Partizip II', cols: [
        ['perf', 'Perfekt', 'present perfect', en.perf, 'the normal spoken past — often just “I ' + (en.past || 'made') + '”'], ['plus', 'Plusquamperfekt', 'past perfect', en.plus, 'one step further back in the past (B1)'], ['fut2', 'Futur II', 'future perfect', en.fut2, 'rare — “will have done”']] }];
    const say = (r, cols) => DW.esc(cols.map(c => r.p.split(/[ /]/)[0] + ' ' + r[c[0]]).join('. '));
    return DW.html`<div class="conj">
      <div class="vforms"><div class="kicker" style="color:var(--t-verb)">The three main forms</div>
        <div class="vf-row">
          <div><span class="vf-l">Infinitive</span><b>${DW.esc(w.v[0])}</b>${en.base ? `<span class="vf-e">${/^would/.test(en.base) ? "" : "to "}${DW.esc(en.base)}</span>` : ''}</div>
          <div><span class="vf-l">Präteritum</span><b>${DW.esc(w.v[3])}</b>${en.past ? `<span class="vf-e">${DW.esc(en.past)}</span>` : ''}</div>
          <div><span class="vf-l">Partizip II</span><b>${aux} ${DW.esc(w.v[4])}</b>${en.pp ? `<span class="vf-e">has ${DW.esc(en.pp)}</span>` : ''}</div>
          <button class="btn sm ghost" data-say="${DW.esc(w.v[0] + ', ' + w.v[3] + ', ' + aux + ' ' + w.v[4])}" style="align-self:center">🔊 Say them</button>
          <button class="btn sm" style="align-self:center" data-act="rules" data-id="${w.id}">▦ Which rules?</button>
        </div></div>
      <div class="ctenses">${G.map((g, gi) => `<div class="ctense ct${gi}"><div class="ct-h"><b>${g.name}</b><span class="small">${g.note}</span></div>
        <div style="overflow-x:auto"><table class="t ct-t"><thead><tr><th>Person</th>${g.cols.map(c => `<th title="${DW.esc(c[4])}">${c[1]}<span class="th-en">${c[2]}${c[3] ? ' · ' + DW.esc(c[3]) : ''}</span></th>`).join('')}<th></th></tr></thead>
        <tbody>${rows.map(r => `<tr><td class="ct-p">${r.p}</td>${g.cols.map((c, ci) => `<td>${ci === 0 ? '<b>' + r[c[0]] + '</b>' : r[c[0]]}</td>`).join('')}<td><button class="btn icon ghost sm" data-say="${say(r, g.cols)}" aria-label="Listen to ${r.p}">🔊</button></td></tr>`).join('')}</tbody></table></div>
        <div class="small ct-n">${g.cols.map(c => `<b>${c[1]}</b> — ${DW.esc(c[4])}`).join(' · ')}</div></div>`).join('')}</div>
    </div>`;
  }

  /* ---------- Review: map + list ---------- */
  const LVN = { A1: 0, A2: 1, B1: 2 };
  const byLvCh = ws => { const g = {}; ws.forEach(w => { const k = w.id.split('-')[0] + '|' + w.ch; (g[k] = g[k] || []).push(w); }); return Object.keys(g).sort((a, b) => { const [la, ca] = a.split('|'), [lb, cb] = b.split('|'); return LVN[la] - LVN[lb] || (+ca || 99) - (+cb || 99); }).map(k => [k.split('|')[0], +k.split('|')[1], g[k]]); };
  function reviewMap(ws) {
    return `<div class="bubble-map">${byLvCh(ws).map(([lv, ch, list]) => {
      const g = {}; list.forEach(w => (g[w.t] = g[w.t] || []).push(w));
      return `<div class="bubble"><div class="center">${lv} · ${ch ? 'K' + ch + ' · ' + DW.esc(DW.chapterTitle(lv, ch)) : 'Goethe extra'} <span style="opacity:.75">(${list.length})</span></div>
        ${Object.keys(g).map(t => `<div class="branch"><div class="bl" style="color:${tcol(t)}">● ${t} (${g[t].length})</div>${g[t].map(w => `<span class="leaf" style="background:${tbg(t)}" data-say="${DW.esc(full(w))}" title="${DW.esc(w.en)}"><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))} <span class="muted small">· ${DW.esc(w.en.split(',')[0])}</span></span>`).join('')}</div>`).join('')}</div>`; }).join('')}</div>`;
  }
  /* one small word tile (Review list, Word lists): tap = details, 🔊 = hear it, ↩ = back to Memorize */
  function tile(w, kick, where) {
    const c = w.t === 'Adjective' ? DW.compare(w) : null;
    const done = kick === 'tick' && DW.store.get('learned', {})[w.id];
    return `<div class="vtile${done ? ' vt-done' : ''}" style="border-left:5px solid ${tcol(w.t)}"><button class="vt-main" data-act="detail" data-id="${w.id}" title="Open details"><b><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))}${where ? ` <span class="vt-ch">${w.id.split('-')[0]} · ${w.ch ? 'K' + w.ch : 'Goethe'}</span>` : ''}</b><span class="vt-en">${DW.esc(w.en)}</span>${c ? `<span class="vt-cmp big" style="color:${tcol(w.t)}">→ ${DW.esc(c.k)} → ${DW.esc(c.s)}</span>` : w.v ? `<span class="vt-cmp" style="color:${tcol(w.t)}">${DW.esc(w.v[2])} · ${DW.esc(w.v[3])} · ${w.v[5] === 'sein' ? 'ist' : 'hat'} ${DW.esc(w.v[4])}</span>` : ''}</button>
      <button class="btn icon ghost sm vt-b" data-say="${DW.esc(full(w))}" aria-label="Say ${DW.esc(full(w))}">🔊</button>${kick === 'tick' ? `<button class="vt-tick${done ? ' on' : ''}" data-act="learn" data-id="${w.id}" title="${done ? 'Memorised · tap to undo' : 'Mark as memorised'}" aria-pressed="${done ? 'true' : 'false'}" aria-label="Mark ${DW.esc(full(w))} as memorised">✓</button>` : kick === 'learn' ? `<button class="btn icon ghost sm" data-act="learn" data-id="${w.id}" title="I know this word" aria-label="Mark ${DW.esc(full(w))} as known">✓</button>` : kick ? `<button class="btn icon ghost sm vt-known" data-act="unlearn" data-id="${w.id}" title="Known · send back to Memorize" aria-label="Send ${DW.esc(full(w))} back to Memorize">↩</button>` : ''}</div>`;
  }
  /* spaced review: due words one by one — think of the meaning, show it, then say how it went */
  function dueView(ws, st, L) {
    if (!ws.length) return `<div class="card empty">Nothing is due today. 🎉 Words you know come back after 1, 3, 7, 14, 30 and 90 days.</div>`;
    const list = ws.slice().sort((a, b) => DW.srs.info(a.id, L[a.id]).d - DW.srs.info(b.id, L[b.id]).d).slice(0, 20);
    return `<div class="small muted">Say the meaning in your head, then show it. ✓ Remembered sends the word further away (1 → 3 → 7 → 14 → 30 → 90 days); ✗ Forgot brings it back tomorrow. ${ws.length > 20 ? `Showing 20 of ${ws.length}.` : ''}</div>
      <div class="vgrid duegrid">${list.map(w => { const open = st.reveal && st.reveal[w.id];
        return `<div class="vtile duecard" style="border-left:5px solid ${tcol(w.t)};flex-direction:column;align-items:stretch">
          <div class="row between"><b style="font-size:17px"><span class="${artClass(w.a)}">${DW.esc(w.a)}</span> ${DW.esc(clean(w.w))}</b><button class="btn icon ghost sm vt-b" data-say="${DW.esc(full(w))}" aria-label="Listen">🔊</button></div>
          ${open ? `<div class="small" style="margin:4px 0"><b>${DW.esc(w.en)}</b>${w.ex && w.ex[0] ? `<br><span class="muted">${DW.esc(w.ex[0][0])}</span>` : ''}</div>
            <div class="row" style="gap:6px"><button class="btn sm primary" data-act="srsok" data-id="${w.id}">✓ Remembered</button><button class="btn sm" data-act="srsbad" data-id="${w.id}">✗ Forgot</button></div>`
          : `<button class="btn sm ghost" data-act="srsshow" data-id="${w.id}" style="align-self:flex-start;margin-top:4px">Show meaning</button>`}</div>`; }).join('')}</div>`;
  }
  function reviewList(ws, learned) {
    return byLvCh(ws).map(([lv, ch, list]) => `<section class="card" style="padding:14px 16px"><div class="kicker" style="color:var(--wine);margin-bottom:8px">${lv} · ${ch ? 'K' + ch + ' · ' + DW.esc(DW.chapterTitle(lv, ch)) : 'Goethe extra'} · ${list.length}</div>
      <div class="vgrid">${list.map(w => tile(w, learned[w.id] ? 'kick' : 'learn')).join('')}</div></section>`).join('');
  }

  /* ---------- Word lists: every word of a chapter or level, grouped by type ---------- */
  const PREP = {}; (DW.data.lists.Prepositions.items || []).forEach(x => { PREP[x[0]] = /wo\?/.test(x[2]) ? 'Two-way (Wechselpräpositionen)' : x[2].replace(' (B1)', ''); });
  const CONJ = {}; (DW.data.lists.Conjunctions.items || []).forEach(x => { CONJ[x[0]] = x[2]; });
  function verbKind(w) {
    if (!w.v) return 'Other verbs';
    const base = w.v[0].replace(/^sich /, '');
    if (/^(können|müssen|dürfen|sollen|wollen|mögen|möchten)$/.test(base)) return 'Modal verbs';
    const prt = (w.v[3] || '').split(' ')[0], pp = w.v[4] || '';
    return /te$/.test(prt) && /t$/.test(pp) && !MIXED.test(base.replace('|', '')) ? 'Regular verbs' : 'Irregular verbs';
  }
  function groupOf(w, scope) {
    if (w.t === 'Noun' && scope !== 'art' && DW.store.get('nounGrp', 'topic') === 'topic' && w.cat) return w.cat;
    if (w.t === 'Noun') return w.pl === 'only plural' ? 'Only plural (die)' : (w.a || '').includes('/') ? 'Two articles (der/die, der/das)' : w.a === 'der' ? 'der · masculine' : w.a === 'die' ? 'die · feminine' : w.a === 'das' ? 'das · neuter' : 'No article (names, countries, languages)';
    if (w.t === 'Verb') return verbKind(w);
    if (w.t === 'Preposition') return PREP[clean(w.w)] || 'Other prepositions';
    if (w.t === 'Adjective') { const c = DW.compare(w); return !c ? 'No comparison (tot, ledig, lila …)' : c.kind === 'irregular' ? 'Irregular comparison (gut → besser)' : c.kind === 'umlaut' ? 'With umlaut (alt → älter)' : 'Regular (schnell → schneller)'; }
    if (w.t === 'Conjunction') return CONJ[clean(w.w)] ? 'Conjunctions · ' + CONJ[clean(w.w)] : 'Other conjunctions';
    return scope === 'level' ? (w.ch ? 'Kapitel ' + w.ch : 'Goethe extra') : (w.sec ? 'Section ' + w.sec : 'Chapter words');
  }
  const NCATS = ['People & family', 'Body & health', 'Food & drink', 'Home & living', 'Clothes, shopping & money', 'Town & places', 'Travel & transport', 'Work & jobs', 'School & language', 'Free time & culture', 'Media & technology', 'Time & calendar', 'Nature, weather & animals', 'Feelings, society & ideas', 'Countries & languages'];
  const GORDER = [...NCATS, 'der · masculine', 'die · feminine', 'das · neuter', 'Two articles (der/die, der/das)', 'Only plural (die)', 'Regular verbs', 'Irregular verbs', 'Modal verbs', 'Regular (schnell → schneller)', 'With umlaut (alt → älter)', 'Irregular comparison (gut → besser)', 'Akkusativ', 'Dativ', 'Two-way (Wechselpräpositionen)', 'Genitiv'];
  function allWords(st) {
    const wlv = st.allLv ? 'all' : st.lv, wch = st.allLv ? 'all' : (st.ch || 'all'), by = st.wby || 'kind';
    const lvs = wlv === 'all' ? DW.LEVELS : [wlv];
    const pool = [].concat(...lvs.map(l => DW.data.vocab[l] || [])).filter(w => (wch === 'all' || String(w.ch) === wch) &&
      (st.src === 'all' || w.src.includes(st.src)) && (!st.q || (w.w + ' ' + w.en).toLowerCase().includes(st.q.toLowerCase())));
    const counts = {}; pool.forEach(w => counts[w.t] = (counts[w.t] || 0) + 1);
    const types = TYPES.filter(t => counts[t]);
    const ALL = st.wtype === 'All';
    const wt = ALL ? 'All' : st.wtype && counts[st.wtype] ? st.wtype : types[0];
    const ws = ALL ? pool : pool.filter(w => w.t === wt);
    const many = wlv === 'all' || wch === 'all';
    const lk = DW.store.get('learned', {});
    const pl = t => ({ 'Question word': 'Question words' })[t] || t + (t.endsWith('s') ? '' : 's');
    const short = t => ({ 'Question word': 'Questions', Conjunction: 'Conj.', Preposition: 'Prep.' })[t] || pl(t);
    const chKey = w => `${w.id.split('-')[0]} · ${w.ch ? 'Kapitel ' + w.ch + ' · ' + DW.chapterTitle(w.id.split('-')[0], w.ch) : 'Goethe extra'}`;
    const LVO = { A1: 0, A2: 1, B1: 2 }, chN = k => { const m = /^(A1|A2|B1) · (?:Kapitel (\d+)|Goethe)/.exec(k); return m ? LVO[m[1]] * 100 + (+m[2] || 99) : 999; };
    const ord = k => (i => i < 0 ? 99 : i)(GORDER.indexOf(k));
    const byWord = (a, b) => clean(a.w).localeCompare(clean(b.w), 'de');
    const KINDED = ['Verb', 'Adjective', 'Noun', 'Preposition', 'Conjunction'];
    // one highlighted sub-header + its tiles
    const block = (title, list, col, showLoc) => `<div class="vsub" style="--c:${col}"><div class="vsub-h"><span class="vsub-t">${DW.esc(title)}</span><span class="vsub-n">${list.length}</span></div><div class="vgrid">${list.sort(byWord).map(w => tile(w, 'tick', showLoc)).join('')}</div></div>`;
    // words of ONE type, split into its kinds (der/die/das, regular/irregular/modal …)
    const kinds = (list, t, showLoc) => {
      if (!KINDED.includes(t)) return block(pl(t), list, tcol(t), showLoc);
      const sg = {}; list.forEach(w => { const k = groupOf(w, many && by !== 'chapter' ? 'level' : 'chapter'); (sg[k] = sg[k] || []).push(w); });
      return Object.keys(sg).sort((a, b) => ord(a) - ord(b) || a.localeCompare(b, 'de', { numeric: true })).map(k => block(k, sg[k], tcol(t), showLoc)).join('');
    };
    // big sections
    let sections = [];
    if (by === 'chapter') {
      const g = {}; ws.forEach(w => { const k = chKey(w); (g[k] = g[k] || []).push(w); });
      sections = Object.keys(g).sort((a, b) => chN(a) - chN(b)).map(k => ({ title: k, col: ALL ? 'var(--violet)' : tcol(wt), list: g[k],
        body: ALL ? types.map(t => { const l = g[k].filter(w => w.t === t); return l.length ? kinds(l, t, false) : ''; }).join('') : kinds(g[k], wt, false) }));
    } else if (ALL) {
      sections = types.map(t => ({ title: pl(t), col: tcol(t), list: ws.filter(w => w.t === t) })).map(x => Object.assign(x, { body: kinds(x.list, x.title === 'Question words' ? 'Question word' : types.find(t => pl(t) === x.title), many) }));
    } else {
      sections = [{ title: pl(wt), col: tcol(wt), list: ws, body: kinds(ws, wt, many), bare: true }];
    }
    const chip = (t, nm, n, k, col, bg) => `<button class="typechip ${wt === t ? 'on' : ''}" data-act="wtype" data-v="${t}" title="${t === 'All' ? 'All words' : t} · known / total" style="border-color:${col};${wt === t ? `background:${col};color:#fff` : `background:${bg};color:var(--ink)`}">${nm} <b>${k}/${n}</b></button>`;
    return `<div class="card vfbar">
        <div class="vf-row2">${chip('All', 'All', pool.length, pool.filter(w => lk[w.id]).length, 'var(--ink)', 'var(--soft)')}${types.map(t => chip(t, short(t), counts[t], pool.filter(w => w.t === t && lk[w.id]).length, tcol(t), tbg(t))).join('')}${(wt === 'Noun' || ALL) && counts.Noun ? (g => `<span class="seg ngrp" title="Group the nouns"><button class="${g === 'topic' ? 'on' : ''}" data-act="ngrp" data-v="topic">Topics</button><button class="${g === 'art' ? 'on' : ''}" data-act="ngrp" data-v="art">der·die·das</button></span>`)(DW.store.get('nounGrp', 'topic')) : ''}</div></div>
      ${sections.map(x => `<section class="card vsec" style="--c:${x.col}" data-grp="${DW.esc(x.title)}"><div class="vsec-h"><h3>${DW.esc(x.title)}</h3><span class="vsec-n">${x.list.length} words · ${x.list.filter(w => lk[w.id]).length} known</span></div>${x.body}</section>`).join('')}${ALL ? '' : needToKnow(wt, ws)}`;
  }

  /* ---------- "Need to know" extras under each word type ---------- */
  const NTK_EXTRA = {
    Noun: { name: 'der, die or das? Tricks for the article', c: '#2563EB', groups: [
      ['der · masculine', '#2563EB', [
        ['male people & animals', 'der Mann, der Vater, der Hund'], ['days, months, seasons', 'der Montag, der Mai, der Sommer'],
        ['weather, winds, directions', 'der Regen, der Wind, der Norden'], ['-er person who does it', 'der Lehrer, der Fahrer, der Bäcker'],
        ['-ling, -ismus, -ist', 'der Frühling, der Tourismus, der Polizist'], ['-or, -ig, -ich, -ant', 'der Motor, der Honig, der Teppich, der Elefant'],
        ['verb stem without ending', 'der Lauf, der Anruf, der Besuch'], ['cars & alcohol', 'der BMW, der Wein, der Whisky — but das Bier']]],
      ['die · feminine', '#DC2626', [
        ['female people & animals', 'die Frau, die Mutter, die Katze'], ['-ung, -heit, -keit, -schaft', 'die Zeitung, die Freiheit, die Möglichkeit, die Freundschaft'],
        ['-ion, -tät, -ik, -ur', 'die Information, die Universität, die Musik, die Kultur'], ['-ie, -ei, -enz, -anz', 'die Familie, die Bäckerei, die Distanz'],
        ['most words ending in -e (about 9 of 10)', 'die Lampe, die Straße, die Tasche — but der Junge, das Ende'], ['numbers as nouns', 'die Eins, die Zehn'],
        ['most flowers & trees', 'die Rose, die Tulpe, die Eiche'], ['every plural', 'die Kinder, die Bücher, die Häuser']]],
      ['das · neuter', '#16A34A', [
        ['-chen, -lein (small things)', 'das Mädchen, das Brötchen, das Fräulein'], ['verb as a noun', 'das Essen, das Schwimmen, das Lesen'],
        ['-ment, -um, -ma', 'das Dokument, das Museum, das Thema'], ['-o, -nis (most)', 'das Kino, das Auto, das Ergebnis'],
        ['Ge- + word', 'das Gebäude, das Gespräch, das Gemüse'], ['young people & animals', 'das Kind, das Baby, das Kalb'],
        ['colours & languages as nouns', 'das Rot, das Deutsch'], ['hotels, cafés, cinemas, metals', 'das Hotel, das Café, das Gold']]]],
      tip: 'No rule is 100 % — always learn a noun together with its article (die Lampe, not just Lampe) and say it out loud.' },
    Pronoun: { name: 'Personal pronouns in three cases', c: '#4F46E5', items: [
      ['ich', 'I', 'Akk. mich · Dat. mir', '', 'Kannst du mir helfen?'], ['du', 'you (friend)', 'Akk. dich · Dat. dir', '', 'Ich rufe dich an.'],
      ['er', 'he', 'Akk. ihn · Dat. ihm', '', 'Ich gebe ihm das Buch.'], ['sie', 'she', 'Akk. sie · Dat. ihr', '', 'Das gefällt ihr.'],
      ['es', 'it', 'Akk. es · Dat. ihm', '', 'Ich kaufe es.'], ['wir', 'we', 'Akk. uns · Dat. uns', '', 'Besuch uns mal!'],
      ['ihr', 'you (group)', 'Akk. euch · Dat. euch', '', 'Ich helfe euch.'], ['sie / Sie', 'they / you (polite)', 'Akk. sie/Sie · Dat. ihnen/Ihnen', '', 'Wie geht es Ihnen?']] },
    Number: { name: 'How numbers work', c: '#0F766E', items: [
      ['13–19', 'dreizehn … neunzehn', 'number + zehn (sechzehn, siebzehn)', '', 'Ich bin siebzehn.'], ['21–99', 'einundzwanzig', 'one + und + ten — said backwards', '', 'Er ist vierunddreißig.'],
      ['tens', 'zwanzig, dreißig, vierzig', '-zig, but dreißig with ß', '', 'Das kostet dreißig Euro.'], ['100 / 1000', 'hundert, tausend', '(ein)hundertzwanzig = 120', '', 'Das sind tausend Meter.'],
      ['1st–19th', 'der erste, zweite, dritte', '+ -te; erste, dritte, siebte, achte are special', '', 'Heute ist der dritte Mai.'], ['20th +', 'der zwanzigste', '+ -ste', '', 'am zwanzigsten Juni'],
      ['years', 'neunzehnhundertneunzig', '1990 = 19 hundred 90; 2026 = zweitausendsechsundzwanzig', '', 'Ich bin 1990 geboren.'], ['clock', 'halb drei = 2:30', 'halb = half TO the next hour', '', 'Es ist halb drei.']] }
  };
  const NTK_LIST = { Verb: 'Irregular verbs', Adjective: 'Adjectives', Preposition: 'Prepositions', 'Question word': 'W-words', Conjunction: 'Conjunctions', Adverb: 'Time words' };
  // every Need-to-know block folds: closed by default, the app remembers which ones you opened
  function needToKnow(t, words) {
    const h = needToKnowRaw(t, words); if (!h) return '';
    const i = h.indexOf('<div class="row between"'), j = h.indexOf('</div>', i);
    if (!h.startsWith('<section') || i < 0 || j < 0) return h;
    const open = DW.store.get('ntkOpen', {})[t];
    const head = h.slice(i, j + 6).replace('<div class="row between"', '<summary class="row between ntk-sum"').replace(/<\/div>$/, '<span class="ntk-caret" aria-hidden="true">▾</span></summary>');
    const attrs = h.slice('<section'.length, h.indexOf('>'));
    return `<details${attrs} data-ntk="${t}"${open ? ' open' : ''}>${head}${h.slice(j + 6, h.lastIndexOf('</section>'))}</details>`;
  }
  function needToKnowRaw(t, words) {
    if (t === 'Preposition') return DW.prepVisual ? DW.prepVisual((words || []).map(w => w.w)) : '';   // pictures for the prepositions on screen
    const L = NTK_EXTRA[t] || (NTK_LIST[t] && Object.assign({ name: NTK_LIST[t] }, DW.data.lists[NTK_LIST[t]]));
    if (L && L.groups) {
      const n = L.groups.reduce((a, g) => a + g[2].length, 0);
      return `<section class="card ntk" data-grp="need"><div class="row between" style="margin-bottom:10px"><h3 style="margin:0;color:${L.c}">⭐ Need to know · ${DW.esc(L.name)}</h3><span class="tag" style="background:color-mix(in srgb, ${L.c} 14%, var(--card));color:${L.c}">${n}</span></div>
        <div class="art-cols">${L.groups.map(([h, c, it]) => `<div class="art-col" style="--c:${c}"><div class="art-h">${DW.esc(h)}</div>${it.map(x => `<div class="art-i"><b>${DW.esc(x[0])}</b><span data-say="${DW.esc(x[1].split(' — ')[0])}" title="Click to listen">${DW.esc(x[1])}</span></div>`).join('')}</div>`).join('')}</div>
        ${L.tip ? `<div class="art-tip">💡 ${DW.esc(L.tip)}</div>` : ''}</section>`;
    }
    if (!L || !L.items) return '';
    const card = x => `<div class="ntk-i" style="border-top-color:${L.c}"><div class="row between"><b>${DW.esc(x[0])}</b><button class="btn icon ghost sm" data-say="${DW.esc(x[0].replace(/[?\/–-]/g, ' ') + '. ' + (x[4] || ''))}" aria-label="Listen">🔊</button></div><div>${DW.esc(x[1])}</div>${x[2] ? `<div class="ntk-f" style="color:${L.c}">${DW.esc(x[2])}</div>` : ''}${x[3] ? `<div class="small muted">↔ ${DW.esc(x[3])}</div>` : ''}${x[4] ? `<div class="small muted">${DW.esc(x[4])}</div>` : ''}</div>`;
    let body;
    if (t === 'Preposition') { const gr = {}; L.items.forEach(x => { const k = x[2].replace(/wo\? Dativ · wohin\? Akkusativ/, 'Two-way (Wechselpräpositionen)'); (gr[k] = gr[k] || []).push(x); }); body = Object.keys(gr).map(k => `<div class="vsub"><div class="vsub-h" style="color:${L.c}">${DW.esc(k)} <span>${gr[k].length}</span></div><div class="ntk-g">${gr[k].map(card).join('')}</div></div>`).join(''); }
    else body = `<div class="ntk-g">${L.items.map(card).join('')}</div>`;
    return `<section class="card ntk" data-grp="need"><div class="row between" style="margin-bottom:8px"><h3 style="margin:0;color:${L.c}">⭐ Need to know · ${DW.esc(L.name)}</h3><span class="tag" style="background:color-mix(in srgb, ${L.c} 14%, var(--card));color:${L.c}">${L.items.length}</span></div>${body}</section>`;
  }
  function wordLists(st) { return allWords(st); }
  /* row of word-type buttons with known / total (Memorize and Review) */
  function typeChips(pool, cur) {
    const lk = DW.store.get('learned', {}), counts = {}; pool.forEach(w => counts[w.t] = (counts[w.t] || 0) + 1);
    const btn = (t, nm, n, k, col, bg) => `<button class="typechip ${cur === t ? 'on' : ''}" data-act="mtype" data-v="${t}" title="${t === 'All' ? 'All words' : t} · known / total" style="border-color:${col};${cur === t ? `background:${col};color:#fff` : `background:${bg};color:var(--ink)`}">${nm} <b>${k}/${n}</b></button>`;
    return `<div class="card vfbar"><div class="vf-row2">${btn('All', 'All', pool.length, pool.filter(w => lk[w.id]).length, 'var(--ink)', 'var(--soft)')}${TYPES.filter(t => counts[t]).map(t => btn(t, { 'Question word': 'Questions', Conjunction: 'Conj.', Preposition: 'Prep.' }[t] || t + (t.endsWith('s') ? '' : 's'), counts[t], pool.filter(w => w.t === t && lk[w.id]).length, tcol(t), tbg(t))).join('')}</div></div>`;
  }
  function studyLists(st) {
    const L = DW.data.lists[st.list];
    const tabs = `<div class="row" style="gap:8px">${Object.keys(DW.data.lists).map(k => `<button class="chip ${k === st.list ? 'on' : ''}" data-act="list" data-v="${k}">${k}</button>`).join('')}</div>`;
    const lk = DW.store.get('listLearned', {});
    if (st.list === 'Adjectives') {
      const mode = st.adjMode || 'cards';
      const head = `<div class="row"><div class="seg">${[['cards', 'Opposite pairs'], ['flip', 'Flip cards'], ['match', 'Match opposites'], ['fill', 'Fill the form']].map(m => `<button class="${mode === m[0] ? 'on' : ''}" data-act="adjmode" data-v="${m[0]}">${m[1]}</button>`).join('')}</div><span class="small muted">${L.items.filter(x => lk['adj-' + x[0]]).length} of ${L.items.length} learned</span></div>`;
      if (mode === 'cards' || mode === 'flip') return tabs + head + `<div class="grid g4">${L.items.map(x => { const id = 'adj-' + x[0], fl = st.flipped && st.flipped[id];
        return `<div class="card" style="border-top:4px solid ${L.c};padding:14px 16px;cursor:pointer" ${mode === 'flip' ? `data-act="flip" data-id="${id}"` : ''}>
          <div class="row between"><b style="font-size:20px">${DW.esc(x[0])}</b><span class="small muted">↔ ${DW.esc(x[3] || '')}</span></div>
          ${mode === 'cards' || fl ? `<div>${DW.esc(x[1])}</div><div style="font-weight:600;color:${L.c}">${DW.esc(x[2] || '')}</div><div class="small muted">${DW.esc(x[4] || '')}</div>` : '<div class="small muted">tap to flip</div>'}
          <div class="row" style="gap:6px;margin-top:8px"><button class="btn icon ghost sm" data-say="${DW.esc([x[0]].concat((x[2] || '').split('·').map(s => s.trim()).filter(Boolean)).join(', '))}">🔊</button><button class="btn sm ${lk[id] ? 'primary' : 'ghost'}" data-act="listlearn" data-id="${id}">${lk[id] ? '✓ Learned' : 'Learned?'}</button></div></div>`; }).join('')}</div>`;
      if (mode === 'match') {
        const pairs = L.items.filter(x => x[3]).slice((st.mpage || 0) * 6, (st.mpage || 0) * 6 + 6);
        const right = pairs.map(x => x[3]).sort();
        return tabs + head + `<div class="card"><div class="small muted" style="margin-bottom:8px">Pick the opposite for each adjective.</div>${pairs.map((x, i) => `<div class="q"><b style="width:140px">${DW.esc(x[0])}</b>${right.map(r => `<button class="chip ${st.match && st.match[x[0]] === r ? 'on' : ''}" data-act="match" data-k="${DW.esc(x[0])}" data-v="${DW.esc(r)}">${DW.esc(r)}</button>`).join('')} ${st.match && st.match[x[0]] ? (st.match[x[0]] === x[3] ? '<b style="color:var(--ok)">✓</b>' : '<b style="color:var(--bad)">✗</b>') : ''}</div>`).join('')}<button class="btn ghost" data-act="mnext">Next set →</button></div>`;
      }
      const items = L.items.filter(x => x[2]).slice(0, 12);
      return tabs + head + `<div class="card">${items.map((x, i) => { const a = (st.fill || {})[i] || '', want = x[2].split('·')[0].trim(); return `<div class="q"><b style="width:140px">${DW.esc(x[0])}</b> → comparative: <input data-oninput="fillans" data-i="${i}" value="${DW.esc(a)}" style="min-width:160px"> ${st.fillChecked ? (a.trim().toLowerCase() === want.toLowerCase() ? '<b style="color:var(--ok)">✓</b>' : `<b style="color:var(--bad)">✗ ${DW.esc(want)}</b>`) : ''}</div>`; }).join('')}<button class="btn primary" data-act="fillcheck">Check</button></div>`;
    }
    if (st.list === 'Prepositions') {
      const groups = {}; L.items.forEach(x => (groups[x[2].replace(/wo\? Dativ · wohin\? Akkusativ/, 'Two-way (Wechselpräpositionen)')] = groups[x[2].replace(/wo\? Dativ · wohin\? Akkusativ/, 'Two-way (Wechselpräpositionen)')] || []).push(x));
      const GC = ['#2563EB', '#0E7490', '#7C3AED', '#B45309'];
      return tabs + Object.keys(groups).map((g, gi) => `<section class="card" style="border-left:6px solid ${GC[gi % 4]}"><h3 style="color:${GC[gi % 4]}">${DW.esc(g)}</h3><div class="grid g4" style="margin-top:8px">${groups[g].map(x => `<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div class="row between"><b style="font-size:18px">${DW.esc(x[0])}</b><button class="btn icon ghost sm" data-say="${DW.esc(x[4] || x[0])}">🔊</button></div><div>${DW.esc(x[1])}</div>${x[3] ? `<div class="small" style="color:${GC[gi % 4]}">${DW.esc(x[3])}</div>` : ''}${x[4] ? `<div class="small muted">${DW.esc(x[4])}</div>` : ''}</div>`).join('')}</div></section>`).join('');
    }
    return tabs + `<div class="grid g3">${L.items.map(x => `<div class="card" style="border-top:4px solid ${L.c};padding:14px 16px"><div class="row between"><b style="font-size:18px">${DW.esc(x[0])}</b><button class="btn icon ghost sm" data-say="${DW.esc((x[4] || x[0]).replace('?', ''))}" aria-label="Listen">🔊</button></div><div>${DW.esc(x[1])}</div><div class="small" style="color:${L.c};font-weight:600">${DW.esc(x[2])}</div>${x[4] ? `<div class="small muted">${DW.esc(x[4])}${x[5] ? ' — ' + DW.esc(x[5]) : ''}</div>` : ''}</div>`).join('')}</div>`;
  }

  /* Finds a word, in whatever form, inside its own example sentence → { s: sentence with the blank(s), t: the missing form, de, en } or null.
     Separable verbs get two blanks: "Ich _____ um sechs Uhr _____." (stehe … auf) */
  const GAPX = { mögen: ['möchte', 'möchtest', 'möchten', 'möchtet'], können: ['könnte', 'könntest', 'könnten', 'könntet'], haben: ['hätte', 'hättest', 'hätten', 'hättet'], sein: ['bin', 'bist', 'sind', 'seid', 'sei', 'wäre', 'wären', 'wärst'], werden: ['würde', 'würdest', 'würden', 'würdet'], dürfen: ['dürfte', 'dürften'], müssen: ['müsste', 'müssten'], tun: ['tu', 'tue'], wissen: ['weiß', 'weißt'] };
  function gapIn(w, sent) {
    const rx = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), R = '(?![\\wÄÖÜäöüß])';
    const any = f => '(' + [...new Set(f.filter(Boolean))].sort((a, b) => b.length - a.length).map(rx).join('|') + ')';
    // finds one of the forms; a capital letter is only allowed for nouns and at the start of a sentence
    const find = (forms, from) => {
      const re = new RegExp(any(forms) + R, 'gi'); re.lastIndex = from || 0; let m;
      while ((m = re.exec(sent))) {
        if (m.index && /[\wÄÖÜäöüß]/.test(sent[m.index - 1])) { re.lastIndex = m.index + 1; continue; }   // inside a longer word (no lookbehind: older iPads)
        const same = forms.includes(m[0]), start = /(^|[.!?–:„“"]\s*)$/.test(sent.slice(0, m.index));
        if (same || (start && forms.some(f => f.toLowerCase() === m[0].toLowerCase())) || (w.t === 'Phrase' && m[0].toLowerCase() === m[1].toLowerCase())) return [m.index, m[0]];
      }
      return null;
    };
    const make = hits => { let out = '', at = 0; hits.forEach(h => { out += sent.slice(at, h[0]) + '_____'; at = h[0] + h[1].length; }); return { s: out + sent.slice(at), t: hits.map(h => h[1]).join(' … ') }; };
    const base = clean(w.w).replace(/\s*\(.*?\)/g, '').trim();
    if (w.v) {
      const pre = (w.v[1] || '').trim(), inf = w.v[0].replace(/^sich /, ''), cut = x => { x = (x || '').replace(/ sich\b/, '').trim(); return pre && x.endsWith(' ' + pre) ? x.slice(0, -pre.length - 1).trim() : x; };
      const core = pre ? (inf.startsWith(pre) ? inf.slice(pre.length).trim() : inf) : inf, er = cut(w.v[2]), pt = cut(w.v[3]), st0 = core.replace(/e?n$/, ''), e0 = er.replace(/e?t$/, '');
      const fin = [core, er, pt, st0, e0, ...['e', 'st', 'est', 't', 'et', 'en', 'n'].map(x => st0 + x), e0 + 'st', e0 + 'e', e0 + 't', ...['st', 'est', 't', 'et', 'en', 'n', 'e'].map(x => pt + x), ...(/[lr]n$/.test(core) ? [core.replace(/e([lr])n$/, '$1e')] : []), ...(GAPX[core] || [])].filter(x => x.length > 1);
      const pp = (w.v[4] || '').trim(), j = pre && inf.startsWith(pre + ' ') ? ' ' : '';
      if (!pre) { const h = find([...fin, pp, inf]); return h ? make([h]) : null; }
      const one = find([inf, pp, pre + j + 'zu' + j + core, ...fin.map(f => pre + j + f), ...['e', 'en', 'er', 'es', 'em'].map(x => pp + x)]); if (one) return make([one]);
      for (let a = find(fin); a; a = find(fin, a[0] + a[1].length)) { const b = find([pre], a[0] + a[1].length); if (b) return make([a, b]); }
      return null;
    }
    if (/\.\.\.|…/.test(base)) {
      const hits = []; let at = 0;
      for (const part of base.split(/\s*(?:\.\.\.|…)\s*/).filter(Boolean)) { const h = find([part], at); if (!h) return null; hits.push(h); at = h[0] + h[1].length; }
      return make(hits);
    }
    const words = base.includes('/') && !/-\//.test(base) ? base.split('/') : [base], f = [];
    words.forEach(b => {
      f.push(b);
      if (w.t === 'Noun') { const pl = (w.pl || '').replace(/^die /, '').split(/[ ,(]/)[0]; f.push(b + 's', b + 'es', b + 'n', b + 'en'); if (pl && !/^(no|only)$/.test(pl)) f.push(pl, pl + 'n'); if (/e$/.test(b)) f.push(b + 'r', b + 'n'); }
      else if (!/\s/.test(b)) {
        const c = (w.cmp || '').split(/[·,]/).map(x => x.replace(/\bam\b/, '').trim()).filter(Boolean), roots = [b, b.replace(/e([lr])$/, '$1'), b.replace(/e$/, ''), b === 'hoch' ? 'hoh' : b, ...c, ...c.map(x => x.replace(/en$/, ''))];
        roots.forEach(r => ['', 'e', 'en', 'er', 'es', 'em'].forEach(x => f.push(r + x)));
      }
    });
    const h = find(f.filter(x => x.length > 1 || x === base)); return h ? make([h]) : null;
  }
  const gapOf = w => { for (const e of w.ex || []) { const r = e[2] ? null : gapIn(w, e[0]); if (r) return Object.assign(r, { de: e[0], en: e[1] }); } return null; };
  DW.gapOf = gapOf;

  /* ---------- Write test ---------- */
  function writeView(st, pool) {
    if (!pool.length) return '<div class="card empty">No words in this selection.</div>';
    const w = pool[st.wi % pool.length];
    const g = st.wmode === 'gap' ? gapOf(w) : null, gap = !!g;   // no form of the word in its sentence → ask for the word itself
    const prompt = gap ? g.s : w.en, target = gap ? g.t : full(w);
    const norm = x => (x || '').replace(/…|\.\.\./g, ' ').trim().replace(/\s+/g, ' ').replace(/[.!?]$/, '').toLowerCase();
    // another word with exactly the same meaning is right too (anfangen / beginnen)
    const twin = gap ? null : DW.allWords().find(x => x !== w && x.en === w.en && x.t === w.t && norm(full(x)) === norm(st.ans));
    const ok = norm(st.ans) === norm(target) || !!twin;
    st._ok = ok;   // read by check() to count the score
    return DW.html`<div class="card" style="max-width:900px;display:flex;flex-direction:column;gap:14px">
      <div class="row between"><div class="seg"><button class="${st.wmode !== 'gap' ? 'on' : ''}" data-act="wmode" data-v="word">English → German</button><button class="${st.wmode === 'gap' ? 'on' : ''}" data-act="wmode" data-v="gap">Fill the sentence</button></div>
        <span class="small muted">Word ${st.wi % pool.length + 1} of ${pool.length} · score ${st.score}</span></div>
      <div style="background:var(--lilac);border-radius:14px;padding:18px 20px"><div class="kicker" style="color:var(--wine)">${gap ? (/…/.test(target) ? 'Write the two missing parts, e.g. “stehe … auf”' : 'Write the missing word') : 'Write in German' + (w.a ? ' with the article' : '') + ' · ' + w.t}</div>
        <div style="font-size:26px;font-weight:500;margin-top:4px">${DW.esc(prompt)}</div>${gap ? `<div class="small" style="margin-top:4px">Hint: ${DW.esc(w.en)}${w.v ? ' · ' + DW.esc(clean(w.w)) : ''}</div>` : ''}</div>
      <div class="row"><input class="in" id="wans" data-oninput="ans" data-onkeydown="key" value="${DW.esc(st.ans)}" placeholder="Type in German…" aria-label="Your answer" style="flex:1 1 280px;font-size:20px" autocomplete="off"><button class="btn primary" data-act="check">Check</button></div>
      <div class="row" style="gap:6px">${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(c => `<button class="btn icon ghost" data-act="uml" data-v="${c}">${c}</button>`)}</div>
      ${st.checked ? `<div class="row" style="border-radius:12px;padding:12px 16px;background:${ok ? 'var(--ok-soft)' : 'var(--bad-soft)'};color:${ok ? 'var(--ok)' : 'var(--bad)'}"><b>${ok ? '✓ Richtig!' : '✗ Answer:'}</b><span style="font-size:18px">${DW.esc(target)}</span><button class="btn icon ghost" data-say="${DW.esc(gap ? g.de : target)}" aria-label="Listen">🔊</button><button class="btn primary sm" data-act="next" style="margin-left:auto">Next →</button></div>` : ''}
    </div>`;
  }

  DW.page('vocab', {
    title: 'Vocabulary',
    render(el, params) {
      const cur = DW.current();
      const st = Object.assign({ lv: cur.lv, ch: String(cur.ch), sec: 'all', src: 'all', type: 'All', sort: 'n', q: '', view: 'mem', list: 'Adjectives', still: false, rview: 'list', wi: 0, wmode: 'word', score: 0 },
        DW.store.get('vocabUI', {}), params.view ? { view: params.view } : {}, params.lv ? { lv: params.lv, ch: params.ch || '1', sec: 'all' } : {}, { open: {}, shown: PAGE, ans: '', checked: false, onlyStill: false });
      const save = () => DW.store.set('vocabUI', { lv: st.lv, ch: st.ch, src: st.src, type: st.type, sort: st.sort, view: st.view, list: st.list, wmode: st.wmode, rview: st.rview, compact: st.compact, allLv: st.allLv, rshow: st.rshow, rlv: st.rlv, rch: st.rch, wlv: st.wlv, wch: st.wch, wby: st.wby, wtype: st.wtype, lmode: st.lmode, pmode: st.pmode, pscope: st.pscope });

      function filtered(mode) {
        const learned = DW.store.get('learned', {}), still = DW.store.get('still', {});
        let ws = (st.allLv ? [].concat(...DW.LEVELS.map(l => DW.data.vocab[l] || [])) : (DW.data.vocab[st.lv] || [])).filter(w =>
          (st.allLv || mode === 'rev' || mode === 'lvl' || st.ch === 'all' || String(w.ch) === st.ch) && (st.allLv || mode === 'rev' || mode === 'lvl' || st.sec === 'all' || w.sec === st.sec) &&   // Review and 'whole level' use every chapter of the level

          (st.src === 'all' || w.src.includes(st.src)) && (st.type === 'All' || w.t === st.type) &&
          (!st.onlyStill || still[w.id]) &&
          (!st.q || (w.w + ' ' + w.en).toLowerCase().includes(st.q.toLowerCase())));
        if (mode === 'rev') ws = ws.filter(w => learned[w.id]); else if (mode === 'mem') ws = ws.filter(w => !learned[w.id]);
        const sk = s => { const m = /^(\d+)([a-z]?)/.exec(s || ''); return m ? +m[1] * 10 + (m[2] ? m[2].charCodeAt(0) - 96 : 0) : 999; };
        const S = { az: (a, b) => clean(a.w).localeCompare(clean(b.w), 'de'), type: (a, b) => a.t.localeCompare(b.t), sec: (a, b) => a.ch - b.ch || sk(a.sec) - sk(b.sec) };
        if (mode === 'rev') ws.sort((a, b) => a.ch - b.ch || (S[st.sort] ? S[st.sort](a, b) : 0)); else if (S[st.sort]) ws.sort(S[st.sort]);
        return ws;
      }

      function draw() {
        st.learned = DW.store.get('learned', {}); st.still = DW.store.get('still', {});
        const lvWords = DW.data.vocab[st.lv] || [];
        const chCounts = {}; lvWords.forEach(w => { chCounts[w.ch] = chCounts[w.ch] || [0, 0]; chCounts[w.ch][0]++; if (st.learned[w.id]) chCounts[w.ch][1]++; });
        const secs = st.ch === 'all' ? [] : [...new Set(lvWords.filter(w => String(w.ch) === st.ch && w.sec).map(w => w.sec))].sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));
        const nLearned = Object.keys(st.learned).filter(k => k.startsWith(st.lv)).length, nStill = Object.keys(st.still).filter(k => k.startsWith(st.lv)).length;
        const tabs = [['list', 'Word lists', 'all words by type'], ['mem', 'Memorize', 'new words'], ['rev', 'Review', (n => n ? '⏰ ' + n + ' due · ' : '')(Object.keys(st.learned).filter(id => DW.srs.isDue(id, st.learned[id])).length) + nLearned + ' known'], ['prac', 'Practice', 'drag, match, build'], ['write', 'Write', 'type the word']];
        let body = '';
        st._vctl = ''; let typeRow = '';
        if (st.view === 'list') { body = wordLists(st); if (body.startsWith('<div class="card vfbar">') && body.includes('vf-row2')) { const e = body.indexOf('</div></div>') + 12; typeRow = body.slice(0, e); body = body.slice(e); } st._vctl = `${true ? `<div class="seg" title="Group the words"><button class="${(st.wby || 'kind') === 'kind' ? 'on' : ''}" data-act="wby" data-v="kind">by kind</button><button class="${st.wby === 'chapter' ? 'on' : ''}" data-act="wby" data-v="chapter">by chapter</button></div>` : ''}`; }
        else if (st.view === 'prac' || st.view === 'write') {
          { const t0 = st.type; st.type = 'All'; typeRow = typeChips(filtered('all'), t0); st.type = t0; }
          body = st.view === 'prac' ? DW.vpractice.view(st, pool => filtered(pool)) : writeView(st, filtered('all'));
        }
        else if (st.view === 'rev') {
          const rlv = st.allLv ? 'all' : st.lv, rch = st.allLv ? 'all' : st.ch, rshow = st.rshow || 'known';
          const L = st.learned, S = st.still;
          let ws = [].concat(...(rlv === 'all' ? DW.LEVELS : [rlv]).map(l => DW.data.vocab[l] || [])).filter(w => (rch === 'all' || String(w.ch) === rch) &&
            (st.src === 'all' || w.src.includes(st.src)) && (st.type === 'All' || w.t === st.type) && (!st.onlyStill || S[w.id]) &&
            (!st.q || (w.w + ' ' + w.en).toLowerCase().includes(st.q.toLowerCase())));
          typeRow = typeChips([].concat(...(rlv === 'all' ? DW.LEVELS : [rlv]).map(l => DW.data.vocab[l] || [])).filter(w => (rch === 'all' || String(w.ch) === rch) && (st.src === 'all' || w.src.includes(st.src)) && (!st.onlyStill || S[w.id]) && (!st.q || (w.w + ' ' + w.en).toLowerCase().includes(st.q.toLowerCase()))), st.type);
          const nKnown = ws.filter(w => L[w.id]).length, nAllR = ws.length, dueWs = ws.filter(w => L[w.id] && DW.srs.isDue(w.id, L[w.id]));
          if (rshow === 'known') ws = ws.filter(w => L[w.id]);
                    st._vctl = `<div class="seg"><button class="${rshow === 'due' ? 'on' : ''}" data-act="rshow" data-v="due" title="Known words that are due for review today">⏰ Due today · ${dueWs.length}</button><button class="${rshow === 'known' ? 'on' : ''}" data-act="rshow" data-v="known">✓ Known · ${nKnown}</button><button class="${rshow === 'all' ? 'on' : ''}" data-act="rshow" data-v="all">All words · ${nAllR}</button></div><div class="seg"><button class="${st.rview === 'list' ? 'on' : ''}" data-act="rview" data-v="list">☰ List</button><button class="${st.rview === 'map' ? 'on' : ''}" data-act="rview" data-v="map">◉ Map</button><button class="${st.rview === 'cards' ? 'on' : ''}" data-act="rview" data-v="cards">▤ Cards</button></div>`;
          if (rshow === 'due') body = dueView(dueWs, st, L); else body = "" +
            (ws.length ? (st.rview === 'map' ? reviewMap(ws) : st.rview === 'list' ? reviewList(ws, L) : `<div class="vcards">${ws.slice(0, st.shown).map((w, i) => wordCard(w, i + 1, false, st, true)).join('')}</div>` + (ws.length > st.shown ? `<button class="btn ghost" data-act="more">Show more (${ws.length - st.shown} left)</button>` : ''))
              : rshow === 'known' && nAllR ? `<div class="card empty">No known words in this selection yet. <button class="btn sm primary" data-act="rshow" data-v="all">Show all words</button></div>`
              : '<div class="card empty">No words match the filters. <button class="btn sm primary" data-act="clearf">Clear filters</button></div>');
        } else {
          const ws = filtered('mem');
          { const t0 = st.type; st.type = 'All'; typeRow = typeChips(filtered('all'), t0); st.type = t0; }
          st._vctl = `<div class="seg"><button class="${!st.compact ? 'on' : ''}" data-act="compact" data-v="0" title="Show examples and conjugation on every card">▤ Full cards</button><button class="${st.compact ? 'on' : ''}" data-act="compact" data-v="1" title="Only the word and its basic information">▭ Compact</button></div>`;
          body = "" +
            (ws.length ? (st.compact ? `<div class="vcards">${ws.slice(0, st.shown).map((w, i) => wordCard(w, i + 1, false, st, true)).join('')}</div>` : ws.slice(0, st.shown).map((w, i) => wordCard(w, i + 1, true, st)).join('')) + (ws.length > st.shown ? `<button class="btn ghost" data-act="more">Show ${Math.min(PAGE, ws.length - st.shown)} more (${ws.length - st.shown} left)</button>` : '')
            : '<div class="card empty">All words here are known. 🎉 Find them in Review.</div>');
        }
        const allCh = st.ch === 'all' || st.allLv;
        const vk = `${st.lv}-${st.ch}-v`, vdone = !!DW.store.get('chap', {})[vk];
        const tools = allCh ? '' : `<a class="vb-ic" href="#/cheats?lv=${st.lv}&ch=${st.ch}" title="Chapter cheat sheet" aria-label="Chapter cheat sheet">📄</a><a class="vb-ic" href="#/grammar?lv=${st.lv}&ch=${st.ch}" title="Grammar of this chapter" aria-label="Grammar of this chapter">📘</a><button class="vb-ic${vdone ? ' on' : ''}" data-act="banddone" data-k="${vk}" title="${vdone ? 'Vocabulary done — click to undo' : 'Mark vocabulary done'}" aria-label="${vdone ? 'Vocabulary done' : 'Mark vocabulary done'}">✓</button>`;
        const head = DW.colHead({ nonum: true, book: st.allLv ? 'All levels' : st.ch === '0' ? 'Goethe list' : 'Netzwerk neu ' + st.lv, kind: 'Vocabulary', num: allCh ? '∑' : st.ch === '0' ? 'G' : st.ch, name: allCh ? 'All chapters' : st.ch === '0' ? 'Goethe extra words' : DW.chapterTitle(st.lv, +st.ch) });
        const nAll = st.allLv ? DW.LEVELS.reduce((n, l) => n + (DW.data.vocab[l] || []).length, 0) : lvWords.length;
        const side = `
          <div class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px;flex:none">
            <div class="row between"><b style="font-weight:500;font-size:17px">Chapters</b><span class="row" style="gap:8px"><span class="small muted">${nLearned} known</span></span></div>
            <div class="seg" style="display:grid;grid-template-columns:repeat(3,1fr)">${DW.LEVELS.map(l => `<button class="${l === st.lv ? 'on' : ''}" data-act="lv" data-v="${l}">${l}</button>`).join('')}</div>
            <div class="clist" style="display:flex;flex-direction:column;gap:6px">
              ${(DW.data.chapters[st.lv] || []).map((t, i) => { const n = String(i + 1), on = st.ch === n, c = chCounts[i + 1] || [0, 0], full = c[0] && c[1] === c[0];
                return `<a href="javascript:void 0" data-act="chsel" data-v="${n}" class="${on ? 'on' : ''}"><span class="cbadge" style="background:${full ? 'var(--ok)' : on ? 'var(--wine)' : 'var(--canvas)'};color:${full ? '#fff' : on ? 'var(--on-primary)' : 'var(--ink)'};border:1px solid var(--line)">${full ? '✓' : n}</span><span style="min-width:0;flex:1"><span style="display:block;font-weight:600;font-size:14px;line-height:1.3">${DW.esc(t)}</span><span class="small muted" style="display:block;line-height:1.35">${DW.esc(((DW.data.chapinfo[st.lv] || {})[i + 1] || {}).line || '')}</span><span class="bar" style="display:block;margin-top:5px;height:5px"><i style="width:${c[0] ? Math.round(c[1] / c[0] * 100) : 0}%"></i></span></span><span class="small muted" style="white-space:nowrap">${c[1]}/${c[0]}</span></a>`; }).join('')}
              ${chCounts[0] ? `<a href="javascript:void 0" data-act="chsel" data-v="0" class="${st.ch === '0' ? 'on' : ''}"><span class="cbadge" style="background:var(--lilac);color:var(--ink);border:1px solid var(--line)">G</span><span><span style="display:block;font-weight:600;font-size:14px">Goethe extra words</span><span class="small muted">${chCounts[0][0]} words not in Netzwerk</span></span></a>` : ''}
            </div></div>`;
        el.innerHTML = DW.withCol(head, side, DW.html`
          ${(() => {   // slim header: one line only; chapter topics open on request, tools sit under the tabs
            const c = chCounts[+st.ch] || [0, 0], info = ((DW.data.chapinfo || {})[st.lv] || {})[+st.ch] || {};
            const seen = new Set(), tops = allCh ? [] : ((DW.data.nwgram[st.lv] || {})[+st.ch] || []).map(x => x[0]).filter(n => n && !seen.has(n) && seen.add(n));
            const title = allCh ? (st.allLv ? 'All levels · all chapters' : st.lv + ' · all chapters') : `${st.lv} · ${+st.ch ? 'Kapitel ' + st.ch : 'Goethe extra'} · ${DW.chapterTitle(st.lv, +st.ch)}`;
            return `<section class="band vband"><h1>${DW.esc(title)}</h1><span class="vb-count">${allCh ? nAll + ' words' : c[0] + ' words · ' + c[1] + ' known'}</span>
              <span class="vb-right">${!allCh && (tops.length || info.line) ? `<button class="vb-info" data-act="vbinfo" aria-expanded="${!!st.vbinfo}">ⓘ What's in this chapter</button>` : ''}${tools}</span>
              ${st.vbinfo && !allCh ? `<div class="vb-pop">${info.line ? `<div>${DW.esc(info.line)}</div>` : ''}${tops.length ? `<div class="row" style="gap:6px;margin-top:6px">${tops.map(n => `<span class="bandtopic">${DW.esc(n)}</span>`).join('')}</div>` : ''}</div>` : ''}</section>`;
          })()}
          <div class="sticky-bar vbar">
            <div class="row">
              ${st._vctl || ''}
              ${true ? '' : `<select class="in" data-onchange="typesel" aria-label="Word type" style="${st.type === 'All' ? '' : `background:color-mix(in srgb, ${tbg(st.type)} 60%, var(--card));border-color:color-mix(in srgb, ${tcol(st.type)} 45%, var(--line));color:var(--ink);font-weight:400`}">${['All'].concat(TYPES).map(t => `<option value="${t}" ${st.type === t ? 'selected' : ''} style="${t === 'All' ? 'background:var(--card);color:var(--ink)' : `background:${tbg(t)};color:var(--ink);font-weight:400`}">${t === 'All' ? 'All word types' : '● ' + t}</option>`).join('')}</select>`}
              <select class="in" data-onchange="fltlv" aria-label="Level" style="width:82px">${DW.LEVELS.map(l => `<option value="${l}" ${!st.allLv && st.lv === l ? 'selected' : ''}>${l}</option>`).join('')}<option value="all" ${st.allLv ? 'selected' : ''}>All levels</option></select>
              <select class="in" data-onchange="fltch" aria-label="Chapter" style="max-width:210px" ${st.allLv ? 'disabled' : ''}><option value="all" ${st.allLv || st.ch === 'all' ? 'selected' : ''}>All chapters</option>${(DW.data.chapters[st.lv] || []).map((t, i) => `<option value="${i + 1}" ${st.ch === String(i + 1) ? 'selected' : ''}>Kapitel ${i + 1} · ${DW.esc(t)}</option>`).join('')}${(DW.data.vocab[st.lv] || []).some(w => !w.ch) ? `<option value="0" ${st.ch === '0' ? 'selected' : ''}>Goethe extra words</option>` : ''}</select>
              <input class="in" type="search" placeholder="Search German or English…" value="${DW.esc(st.q)}" data-oninput="q" aria-label="Search words" style="flex:1 1 170px;min-width:150px">
              <details class="vmore" ${st.vmore ? 'open' : ''}><summary class="chip">⚙ Filters${(st.src !== 'all' ? 1 : 0) + (st.sort !== 'n' ? 1 : 0) + (st.sec && st.sec !== 'all' ? 1 : 0) + (st.onlyStill ? 1 : 0) ? ` · ${(st.src !== 'all' ? 1 : 0) + (st.sort !== 'n' ? 1 : 0) + (st.sec && st.sec !== 'all' ? 1 : 0) + (st.onlyStill ? 1 : 0)}` : ''}</summary><div class="vmore-pop">
              <select class="in" data-onchange="src" aria-label="Source">${[['all', 'All sources'], ['Goethe', 'In Goethe list'], ['Netzwerk', 'Netzwerk']].map(o => `<option value="${o[0]}" ${st.src === o[0] ? 'selected' : ''}>${o[1]}</option>`)}</select>
              <select class="in" data-onchange="sort" aria-label="Sort">${[['n', 'Book order'], ['sec', 'By section (1a, 1b…)'], ['az', 'A to Z'], ['type', 'Word type']].map(o => `<option value="${o[0]}" ${st.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`)}</select>
              ${secs.length ? `<select class="in" data-onchange="secsel" aria-label="Section"><option value="all">All sections</option>${secs.map(x => `<option value="${x}" ${st.sec === x ? 'selected' : ''}>Section ${x}</option>`).join('')}</select>` : ''}
              <button class="chip ${st.onlyStill ? 'on' : ''}" data-act="onlystill">⚑ Still learning only</button>
              </div></details>
              <span data-trslot class="trslot"></span>
            </div>
          </div>
          ${typeRow}
          <div role="tablist" class="vtabs">${tabs.map(t => `<button role="tab" class="tabbtn ${st.view === t[0] ? 'on' : ''}" data-act="view" data-v="${t[0]}">${t[1]}<br><span class="small" style="font-weight:500">${t[2]}</span></button>`)}</div>

          <div style="display:flex;flex-direction:column;gap:12px">${body}</div>
        `) + detailModal(st);
        const vm = el.querySelector('details.vmore'); if (vm) vm.addEventListener('toggle', () => { st.vmore = vm.open; });
        const a = el.querySelector('#wans'); if (a && st.focus) { a.focus(); a.setSelectionRange(a.value.length, a.value.length); st.focus = false; }
      }
      const set = patch => { Object.assign(st, patch); save(); draw(); };
      let qTimer;
      DW.bind(el, {
        lv: b => set({ allLv: false, lv: b.dataset.v, ch: '1', sec: 'all', shown: PAGE }),
        ch: s => set({ ch: s.value, sec: 'all', shown: PAGE }),
        banddone: b => DW.bandDone(b, draw),
        vbinfo: () => { st.vbinfo = !st.vbinfo; draw(); },
        rshow: b => set({ rshow: b.dataset.v, shown: PAGE }),
        rlv: s => set({ rlv: s.value, rch: 'all', shown: PAGE }),
        rch: s => set({ rch: s.value, shown: PAGE }),
        colmini: () => { DW.toggleColMini(); draw(); },
        chsel: b => { set({ allLv: false, ch: b.dataset.v, sec: 'all', shown: PAGE }); DW.zoneTop && DW.zoneTop(); window.scrollTo(0, 0); },
        clearf: () => set({ type: 'All', src: 'all', q: '', onlyStill: false, shown: PAGE }),
        secsel: s => set({ sec: s.value, shown: PAGE }),
        typesel: s => set({ type: s.value, shown: PAGE }),
        mtype: b => set({ type: b.dataset.v, shown: PAGE }),
        src: s => set({ src: s.value, shown: PAGE }),
        sort: s => set({ sort: s.value }),
        onlystill: () => set({ onlyStill: !st.onlyStill, shown: PAGE }),
        q: i => { st.q = i.value; clearTimeout(qTimer); qTimer = setTimeout(() => { draw(); const n = el.querySelector('input[type=search]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); },
        view: b => set({ view: b.dataset.v, shown: PAGE, wi: 0, ans: '', checked: false }),
        rview: b => set({ rview: b.dataset.v }),
        compact: b => set({ compact: b.dataset.v === '1' }),
        detail: b => { st.modal = b.dataset.id; draw(); },
        mclose: (b, e) => { if (e.target.closest('[data-stop]') && !e.target.closest('button[data-act="mclose"]')) return; st.modal = null; draw(); },
        unlearn: b => { DW.store.update('learned', l => { delete l[b.dataset.id]; return l; }, {}); DW.srs.remove(b.dataset.id); const w = DW.wordById(b.dataset.id); DW.toast('Back in Memorize: ' + (w ? full(w) : '')); draw(); },
        wlv: s => set({ wlv: s.value, wch: 'all' }),
        wch: s => set({ wch: s.value }),
        wby: b => set({ wby: b.dataset.v }),
        fltlv: s => s.value === 'all' ? set({ allLv: true, sec: 'all', shown: PAGE, wlv: 'all', wch: 'all', rlv: 'all', rch: 'all', pr: null }) : set({ allLv: false, lv: s.value, ch: '1', sec: 'all', shown: PAGE, wlv: s.value, wch: '1', rlv: s.value, rch: 'all', pr: null }),
        fltch: s => set({ allLv: false, ch: s.value, sec: 'all', shown: PAGE, wlv: st.lv, wch: s.value, rlv: st.lv, rch: s.value, pr: null }),
        wtype: b => set({ wtype: b.dataset.v }),
        ngrp: b => { DW.store.set('nounGrp', b.dataset.v); draw(); },
        lmode: b => set({ lmode: b.dataset.v }),
        wjump: (b, e) => { e.preventDefault(); const t = el.querySelector(`[data-grp="${CSS.escape(b.dataset.v)}"]`); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
        ...DW.vpractice.handlers(st, () => draw(), patch => set(patch)),
        list: b => set({ list: b.dataset.v }),
        adjmode: b => set({ adjMode: b.dataset.v, match: {}, fill: {}, fillChecked: false }),
        flip: b => { st.flipped = st.flipped || {}; st.flipped[b.dataset.id] = !st.flipped[b.dataset.id]; draw(); },
        listlearn: (b, e) => { e.stopPropagation(); DW.store.update('listLearned', l => { l[b.dataset.id] = !l[b.dataset.id]; return l; }, {}); draw(); },
        match: b => { st.match = st.match || {}; st.match[b.dataset.k] = b.dataset.v; draw(); },
        mnext: () => { st.mpage = ((st.mpage || 0) + 1) % 5; st.match = {}; draw(); },
        fillans: i => { st.fill = st.fill || {}; st.fill[i.dataset.i] = i.value; },
        fillcheck: () => { st.fillChecked = true; draw(); },
        more: () => set({ shown: st.shown + PAGE }),
        open: b => { if (st.view !== 'mem' || st.compact) { st.modal = b.dataset.id; draw(); } },
        srsshow: b => { st.reveal = st.reveal || {}; st.reveal[b.dataset.id] = 1; draw(); },
        srsok: b => { const id = b.dataset.id, d = DW.srs.pass(id, (st.learned || {})[id]); DW.toast('Next review in ' + d + ' day' + (d > 1 ? 's' : '')); DW.markStudy(); draw(); },
        srsbad: b => { DW.srs.fail(b.dataset.id); DW.toast('Back tomorrow'); DW.markStudy(); draw(); },
        learn: b => { DW.store.update('learned', l => { if (l[b.dataset.id]) { delete l[b.dataset.id]; DW.srs.remove(b.dataset.id); } else l[b.dataset.id] = Date.now(); return l; }, {}); DW.store.update('still', s => { delete s[b.dataset.id]; return s; }, {}); DW.markStudy(); if (b.classList.contains('vt-tick')) { const z = document.querySelector('.scrollzone'), y = z ? z.scrollTop : window.scrollY; draw(); requestAnimationFrame(() => { const z2 = document.querySelector('.scrollzone'); if (z2) z2.scrollTop = y; else window.scrollTo(0, y); }); } else draw(); },
        still: b => { DW.store.update('still', s => { if (s[b.dataset.id]) delete s[b.dataset.id]; else s[b.dataset.id] = 1; return s; }, {}); draw(); },
        copy: b => { (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.v) : Promise.reject()).then(() => DW.toast('Copied: ' + b.dataset.v), () => { const t = document.createElement('textarea'); t.value = b.dataset.v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); DW.toast('Copied: ' + b.dataset.v); }); },
        rules: b => { const w = DW.wordById(b.dataset.id); const r = DW.rules.forWord(w); DW.master.open(r.hi, r.why.map(DW.esc), full(w)); },
        wmode: b => set({ wmode: b.dataset.v, ans: '', checked: false }),
        ans: i => { st.ans = i.value; if (st.checked) { st.checked = false; st.focus = true; draw(); } },
        key: (i, e) => { if (e.key === 'Enter') { e.preventDefault(); st.checked ? set({ wi: st.wi + 1, ans: '', checked: false, focus: true }) : check(); } },
        check: () => check(),
        uml: b => { st.ans += b.dataset.v; st.focus = true; draw(); },
        next: () => set({ wi: st.wi + 1, ans: '', checked: false, focus: true })
      });
      function check() {
        const before = st.checked; st.checked = true; st.focus = true;
        draw();   // writeView works out st._ok for the current answer
        if (!before && st._ok) { st.score++; draw(); }
        DW.markStudy();
      }
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && st.modal && location.hash.startsWith('#/vocab')) { st.modal = null; draw(); } });
      document.addEventListener('dw-voices', () => { if (location.hash.startsWith('#/vocab')) draw(); }, { once: true });
      draw();
    }
  });
})();
