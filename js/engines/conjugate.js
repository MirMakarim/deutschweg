/* ============================================================
   CONJUGATION ENGINE
   Input: a word's v = [infinitive, sepPrefix, erForm, Präteritum(ich/er), PartizipII, aux, reflexive]
   Output: 6 rows × Präsens / Präteritum / Futur I (simple) and Perfekt / Plusquamperfekt / Futur II (perfect).
   Irregular special cases live in SPECIAL — add more there.
   ============================================================ */
DW.conj = (() => {
  const P = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
  const REFL = ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'];
  const REFLD = ['mir', 'dir', 'sich', 'uns', 'euch', 'sich'];   // reflexive = 2: sich etwas leisten → ich leiste mir etwas
  /* weather verbs exist only with es; some verbs only with er/sie/es and sie (plural) */
  const ONLY_ES = /^(regnen|schneien|hageln|nieseln|donnern|blitzen|stürmen)$/;
  const ONLY_3 = /^(passieren|geschehen|gelingen|stattfinden|ereignen|lohnen|klappen|dauern|betragen|lauten|anfallen|schiefgehen|vorkommen|entstehen|entfallen|genügen|betreffen|blühen|fließen|einfallen|enthalten sein|erhalten sein|vorbei sein|her sein|los sein|an sein|zu sein|vorgeschrieben sein|untersagt sein)$/;
  const SPECIAL = {
    sein: { pr: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'], pt: ['war', 'warst', 'war', 'waren', 'wart', 'waren'] },
    haben: { pr: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], pt: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'] },
    werden: { pr: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'], pt: ['wurde', 'wurdest', 'wurde', 'wurden', 'wurdet', 'wurden'] },
    wissen: { pr: ['weiß', 'weißt', 'weiß', 'wissen', 'wisst', 'wissen'] },
    können: { pr: ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'] },
    müssen: { pr: ['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'] },
    dürfen: { pr: ['darf', 'darfst', 'darf', 'dürfen', 'dürft', 'dürfen'] },
    wollen: { pr: ['will', 'willst', 'will', 'wollen', 'wollt', 'wollen'] },
    sollen: { pr: ['soll', 'sollst', 'soll', 'sollen', 'sollt', 'sollen'] },
    mögen: { pr: ['mag', 'magst', 'mag', 'mögen', 'mögt', 'mögen'] },
    möchten: { pr: ['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet', 'möchten'], pt: ['wollte', 'wolltest', 'wollte', 'wollten', 'wolltet', 'wollten'] },
    tun: { pr: ['tue', 'tust', 'tut', 'tun', 'tut', 'tun'] }
  };
  const AUX = { haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'] };
  const AUXPAST = { haben: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'], sein: ['war', 'warst', 'war', 'waren', 'wart', 'waren'] };
  const FUT = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'];
  const stemOf = inf => inf.replace(/(eln|ern)$/, m => m.slice(0, -1)).replace(/e?n$/, '');
  const needsE = st => /[dt]$/.test(st) || /([^aeioulrhmn]|ch)[mn]$/.test(st);   // rechnen, atmen, öffnen — but not kommen, kennen, wohnen, lernen
  const sibilant = st => /(s|ß|x|z)$/.test(st);

  function table(v) {
    let [inf, sep, er, prt, pp, aux, refl] = v;
    sep = sep || '';
    const multi = sep.includes(' ') || inf.includes(' ');
    const base = sep ? inf.slice(sep.length).trim() : inf;
    const sp = SPECIAL[base] || {};
    const st = stemOf(base);
    const erVerb = (er || '').split(' ')[0];
    // Präsens
    let pr = sp.pr ? sp.pr.slice() : (() => {
      const e = needsE(st) ? 'e' : '';
      const du = erVerb && erVerb !== st + e + 't' && erVerb !== st + 't'
        ? (/dt$/.test(erVerb) ? erVerb.slice(0, -1) + 'st'                       // lädt → lädst
          : /[td]$/.test(st) && !/et$/.test(erVerb) ? erVerb + 'st'                // hält → hältst, rät → rätst, tritt → trittst
          : sibilant(erVerb.replace(/t$/, '')) ? erVerb : erVerb.replace(/t$/, '') + 'st')
        : st + e + (sibilant(st) ? 't' : 'st');
      const ich = base.endsWith('eln') ? base.slice(0, -3) + 'le' : st + 'e';      // ich sammle, lächle
      return [ich, du, erVerb || st + e + 't', base.endsWith('ern') || base.endsWith('eln') ? base : st + 'en', st + e + 't', base.endsWith('ern') || base.endsWith('eln') ? base : st + 'en'];
    })();
    // Präteritum
    const p1 = (prt || '').split(' ')[0];
    let pt = sp.pt ? sp.pt.slice() : (() => {
      if (!p1) return Array(6).fill('–');
      if (/te$/.test(p1)) return [p1, p1 + 'st', p1, p1 + 'n', p1 + 't', p1 + 'n'];
      const e2 = /[dt]$/.test(p1) ? 'e' : '';
      return [p1, p1 + (sibilant(p1) ? 'est' : (e2 ? 'est' : 'st')), p1, p1 + 'en', p1 + (e2 ? 'et' : 't'), p1 + 'en'];
    })();
    const sepTail = sep ? ' ' + sep.trim() : '';
    const r = i => refl ? ' ' + (refl === 2 ? REFLD : REFL)[i] : '';
    const rows = P.map((p, i) => {
      const pre = (sp.pr || !sep) ? pr[i] : pr[i];
      return {
        p,
        pres: pre + r(i) + sepTail,
        past: pt[i] + r(i) + (pt[i] === '–' ? '' : sepTail),
        perf: AUX[aux === 'sein' ? 'sein' : 'haben'][i] + r(i) + ' ' + pp,
        plus: AUXPAST[aux === 'sein' ? 'sein' : 'haben'][i] + r(i) + ' ' + pp,
        fut: FUT[i] + r(i) + ' ' + (base === 'möchten' ? 'wollen' : inf.replace('|', '')),   // möchten has no future of its own → wollen
        fut2: FUT[i] + r(i) + ' ' + pp + ' ' + (aux === 'sein' ? 'sein' : 'haben')
      };
    });
    const inf1 = inf.replace('|', '');
    if (ONLY_ES.test(inf1)) return [Object.assign(rows[2], { p: 'es' })];
    if (ONLY_3.test(inf1)) return [Object.assign(rows[2], { p: 'es (er/sie)' }), Object.assign(rows[5], { p: 'sie' })];
    return rows;
  }
  const only = inf => ONLY_ES.test(inf) ? 'es' : ONLY_3.test(inf) ? '3' : '';
  /* English forms of the meaning ("to make" → make / made / made) for the tense headings */
  const EN_IRR = {be:['was','been'],have:['had','had'],do:['did','done'],go:['went','gone'],make:['made','made'],take:['took','taken'],give:['gave','given'],come:['came','come'],see:['saw','seen'],
    know:['knew','known'],get:['got','got'],find:['found','found'],think:['thought','thought'],tell:['told','told'],become:['became','become'],leave:['left','left'],feel:['felt','felt'],bring:['brought','brought'],
    begin:['began','begun'],keep:['kept','kept'],hold:['held','held'],write:['wrote','written'],stand:['stood','stood'],hear:['heard','heard'],let:['let','let'],mean:['meant','meant'],set:['set','set'],
    meet:['met','met'],run:['ran','run'],pay:['paid','paid'],sit:['sat','sat'],speak:['spoke','spoken'],lie:['lay','lain'],lead:['led','led'],read:['read','read'],grow:['grew','grown'],lose:['lost','lost'],
    fall:['fell','fallen'],send:['sent','sent'],build:['built','built'],understand:['understood','understood'],draw:['drew','drawn'],break:['broke','broken'],spend:['spent','spent'],cut:['cut','cut'],
    rise:['rose','risen'],drive:['drove','driven'],buy:['bought','bought'],wear:['wore','worn'],choose:['chose','chosen'],eat:['ate','eaten'],drink:['drank','drunk'],sleep:['slept','slept'],
    sing:['sang','sung'],swim:['swam','swum'],fly:['flew','flown'],forget:['forgot','forgotten'],sell:['sold','sold'],teach:['taught','taught'],catch:['caught','caught'],fight:['fought','fought'],
    throw:['threw','thrown'],win:['won','won'],put:['put','put'],say:['said','said'],shut:['shut','shut'],hit:['hit','hit'],cost:['cost','cost'],hang:['hung','hung'],light:['lit','lit'],ride:['rode','ridden'],
    shine:['shone','shone'],shoot:['shot','shot'],steal:['stole','stolen'],stick:['stuck','stuck'],strike:['struck','struck'],swear:['swore','sworn'],wake:['woke','woken'],bite:['bit','bitten'],
    hide:['hid','hidden'],freeze:['froze','frozen'],forgive:['forgave','forgiven'],lend:['lent','lent'],deal:['dealt','dealt'],feed:['fed','fed'],bend:['bent','bent'],dig:['dug','dug'],
    can:['could','been able to'],must:['had to','had to'],may:['might','been allowed to'],should:['should','had to'],want:['wanted','wanted'],like:['liked','liked'],arise:['arose','arisen'],
    shake:['shook','shaken'],tear:['tore','torn'],bear:['bore','borne'],beat:['beat','beaten'],bet:['bet','bet'],blow:['blew','blown'],burn:['burnt','burnt'],learn:['learnt','learnt'],
    spread:['spread','spread'],split:['split','split'],quit:['quit','quit'],overtake:['overtook','overtaken'],undertake:['undertook','undertaken'],withdraw:['withdrew','withdrawn'],
    overcome:['overcame','overcome'],upset:['upset','upset'],seek:['sought','sought'],sweep:['swept','swept'],weep:['wept','wept'],stink:['stank','stunk'],sink:['sank','sunk'],ring:['rang','rung'],
    spin:['spun','spun'],slide:['slid','slid'],stride:['strode','stridden'],shrink:['shrank','shrunk'],forbid:['forbade','forbidden'],lay:['laid','laid'],hurt:['hurt','hurt'],swing:['swung','swung'],bleed:['bled','bled'],oversleep:['overslept','overslept'],
    flee:['fled','fled'],overdraw:['overdrew','overdrawn'],transfer:['transferred','transferred'],infer:['inferred','inferred'],refer:['referred','referred'],prefer:['preferred','preferred'],submit:['submitted','submitted'],
    admit:['admitted','admitted'],regret:['regretted','regretted'],control:['controlled','controlled'],signal:['signalled','signalled'],cancel:['cancelled','cancelled'],travel:['travelled','travelled'],incur:['incurred','incurred'],
    stick:['stuck','stuck'],mislay:['mislaid','mislaid'],retell:['retold','retold'],show:['showed','shown'],plug:['plugged','plugged'],fit:['fitted','fitted'],jog:['jogged','jogged'],prove:['proved','proved'],sew:['sewed','sewn'],rebuild:['rebuilt','rebuilt'],speed:['sped','sped'],occur:['occurred','occurred'],equip:['equipped','equipped'],email:['emailed','emailed']};
  function english(en) {
    if (/^would like/.test(en || '')) {   // möchten: present "would like", past and future borrowed from wollen
      const w = english('to want');
      return Object.assign(w, { base: 'would like', pres: 'I would like' });
    }
    let e = (en || '').replace(/^(hier|here):\s*/i, '').split(/[,;(/]/)[0].trim();
    if (!/^to /.test(e)) return null;
    e = e.slice(3).trim();
    const words = e.split(' '), v = words[0], rest = words.slice(1).join(' ');
    let past, pp;
    if (EN_IRR[v]) [past, pp] = EN_IRR[v];
    else {
      const ed = /e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied'
        : /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(v) && v.length <= 4 ? v + v.slice(-1) + 'ed' : v + 'ed';
      past = pp = ed;
    }
    const t = x => (x + (rest ? ' ' + rest : '')).trim();
    const modal = /^(can|must|may|should)$/.test(v);
    // things and events ("to be valid", "to bloom"): an English "I …" line would be nonsense, so only the base forms are given
    if (/^be (open|closed|on|off|over|going on|long ago|valid|cancelled|worth it|stormy|mandatory|preserved|forbidden|included|of use|suitable for|made for|based on)$|^(suffice|arise|flow|bloom|occur|happen|cost|last|amount|falter)\b/.test(e))
      return { base: t(v), past: t(past), pp: t(pp), pres: '', pastS: '', fut: '', perf: '', plus: '', fut2: '' };
    const me = x => x.replace(/\bone's\b/g, 'my').replace(/\boneself\b/g, 'myself');
    const out = {
      base: t(v), past: t(past), pp: t(pp),
      pres: v === 'be' ? 'I am' + (rest ? ' ' + rest : '') : 'I ' + t(v), pastS: 'I ' + t(past), fut: modal ? 'I will be able to …' : 'I will ' + t(v),
      perf: 'I have ' + t(pp), plus: 'I had ' + t(pp), fut2: 'I will have ' + t(pp)
    };
    ['pres', 'pastS', 'fut', 'perf', 'plus', 'fut2'].forEach(k => { out[k] = me(out[k]); });
    return out;
  }
  return { table, english, only, persons: P };
})();
