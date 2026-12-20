/* ============================================================
   CONJUGATION ENGINE
   Input: a word's v = [infinitive, sepPrefix, erForm, Präteritum(ich/er), PartizipII, aux, reflexive]
   Output: 6 rows × Präsens / Präteritum / Perfekt / Futur I.
   Irregular special cases live in SPECIAL — add more there.
   ============================================================ */
DW.conj = (() => {
  const P = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
  const REFL = ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'];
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
  const FUT = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'];
  const stemOf = inf => inf.replace(/(eln|ern)$/, m => m.slice(0, -1)).replace(/e?n$/, '');
  const needsE = st => /[dt]$/.test(st) || /[^aeioulrh][mn]$/.test(st);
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
        ? (sibilant(erVerb.replace(/t$/, '')) ? erVerb : erVerb.replace(/t$/, '') + 'st')
        : st + e + (sibilant(st) ? 't' : 'st');
      return [st + 'e', du, erVerb || st + e + 't', base.endsWith('ern') || base.endsWith('eln') ? base : st + 'en', st + e + 't', base.endsWith('ern') || base.endsWith('eln') ? base : st + 'en'];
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
    const r = i => refl ? ' ' + REFL[i] : '';
    const rows = P.map((p, i) => {
      const pre = (sp.pr || !sep) ? pr[i] : pr[i];
      return {
        p,
        pres: pre + r(i) + sepTail,
        past: pt[i] + r(i) + (pt[i] === '–' ? '' : sepTail),
        perf: AUX[aux === 'sein' ? 'sein' : 'haben'][i] + r(i) + ' ' + pp,
        fut: FUT[i] + r(i) + ' ' + inf.replace('|', '')
      };
    });
    return rows;
  }
  return { table, persons: P };
})();
