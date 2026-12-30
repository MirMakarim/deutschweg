/* ============================================================
   PREPOSITIONS AT A GLANCE — a picture for every preposition.
   Where?  (a ball and a box, the two-way prepositions)
   Which way? (arrows: movement and direction)
   When? (a time line)  ·  Which case? (colour strip)
   Click any picture to hear the example.  DW.prepVisual() → HTML
   ============================================================ */
(() => {
  const C = { akk: '#2563EB', dat: '#DC2626', two: '#7C3AED', gen: '#059669' };
  const BALL = '#F59E0B';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  // a box drawn in 3D; o = opacity of the front, dx/dy = shift
  const box = (dx = 0, dy = 0, o = 1, s = 1) => {
    const X = v => 45 * s + dx + (v - 45) * s, Y = v => dy + v * s;
    const f = `${X(45)},${Y(40)} ${X(81)},${Y(40)} ${X(81)},${Y(76)} ${X(45)},${Y(76)}`;
    const t = `${X(45)},${Y(40)} ${X(57)},${Y(30)} ${X(93)},${Y(30)} ${X(81)},${Y(40)}`;
    const sd = `${X(81)},${Y(40)} ${X(93)},${Y(30)} ${X(93)},${Y(66)} ${X(81)},${Y(76)}`;
    return `<polygon points="${t}" fill="#C7B9F5" stroke="#4C1D95" stroke-width="1.5"/><polygon points="${sd}" fill="#A78BFA" stroke="#4C1D95" stroke-width="1.5"/><polygon points="${f}" fill="#DDD6FE" fill-opacity="${o}" stroke="#4C1D95" stroke-width="1.5"/>`;
  };
  const ball = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BALL}" stroke="#92400E" stroke-width="1.5"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 3.2}" fill="#FDE68A"/>`;
  const ground = '<line x1="6" y1="96" x2="114" y2="96" stroke="#CBD5E1" stroke-width="2"/>';
  const arrowDef = c => `<defs><marker id="ah${c.slice(1)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker></defs>`;
  const arr = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" marker-end="url(#ah${c.slice(1)})"/>`;

  // where? — two-way prepositions (wo? + Dativ · wohin? + Akkusativ)
  const WHERE = [
    ['in', 'in', 'Der Ball ist in der Kiste.', () => box(0, 0, 0.35) + ball(63, 62) + ground],
    ['an', 'at, on (touching a side)', 'Das Bild hängt an der Wand.', () => box() + ball(35, 60) + ground],
    ['auf', 'on (on top)', 'Die Tasse steht auf dem Tisch.', () => box() + ball(69, 23) + ground],
    ['über', 'over, above', 'Die Lampe hängt über dem Tisch.', () => box() + ball(69, 9) + '<line x1="69" y1="19" x2="69" y2="30" stroke="#94A3B8" stroke-dasharray="3 3"/>' + ground],
    ['unter', 'under, below', 'Die Katze liegt unter dem Tisch.', () => box(0, -20) + ball(63, 86) + ground],
    ['vor', 'in front of', 'Das Auto steht vor dem Haus.', () => box() + ball(60, 82, 10) + ground],
    ['hinter', 'behind', 'Der Garten ist hinter dem Haus.', () => ball(97, 46, 10) + box() + ground],
    ['neben', 'next to', 'Ich sitze neben dir.', () => box(10) + ball(24, 67) + ground],
    ['zwischen', 'between', 'Die Bank ist zwischen der Post und dem Café.', () => box(-22, 30, 1, 0.65) + box(42, 30, 1, 0.65) + ball(56, 84) + ground]
  ];
  // which way? — movement and direction
  const WAY = [
    ['durch', 'through', 'Akk', C.akk, 'Wir gehen durch den Park.', c => box(-4, 0, 0.35) + arr('M6,60 L114,60', c) + ground],
    ['um … herum', 'around', 'Akk', C.akk, 'Wir laufen um den See herum.', c => `<ellipse cx="60" cy="56" rx="20" ry="14" fill="#93C5FD"/>` + arr('M60,28 A34,26 0 1 1 30,40', c) + ground],
    ['entlang', 'along', 'Akk', C.akk, 'Wir gehen den Fluss entlang.', c => `<rect x="6" y="66" width="108" height="14" rx="7" fill="#93C5FD"/>` + arr('M10,52 L110,52', c) + ground],
    ['gegen', 'against', 'Akk', C.akk, 'Das Auto fährt gegen den Baum.', c => `<rect x="86" y="18" width="12" height="78" fill="#A8A29E" stroke="#57534E"/>` + arr('M8,58 L82,58', c) + '<path d="M80,44 l6,6 M80,72 l6,-6 M76,58 l-6,0" stroke="#DC2626" stroke-width="2"/>' + ground],
    ['aus', 'out of, from (a country)', 'Dat', C.dat, 'Er kommt aus dem Haus.', c => box(-18, 0, 0.35) + ball(45, 62, 7) + arr('M56,62 L110,62', c) + ground],
    ['zu', 'to (a person, a place)', 'Dat', C.dat, 'Ich gehe zum Arzt.', c => `<path d="M84,96 V52 L98,40 L112,52 V96 Z" fill="#FCA5A5" stroke="#7F1D1D"/><rect x="94" y="72" width="8" height="24" fill="#7F1D1D"/>` + arr('M8,80 L80,80', c) + ground],
    ['nach', 'to (cities, countries, home)', 'Dat', C.dat, 'Wir fahren nach Berlin.', c => `<rect x="86" y="50" width="10" height="46" fill="#FCA5A5" stroke="#7F1D1D"/><rect x="98" y="36" width="12" height="60" fill="#FECACA" stroke="#7F1D1D"/>` + arr('M8,80 L80,80', c) + '<text x="98" y="30" font-size="11" text-anchor="middle" fill="#7F1D1D" font-weight="700">Berlin</text>' + ground],
    ['von … bis', 'from … to', 'Dat · Akk', C.dat, 'Von Köln bis Bonn sind es 30 Kilometer.', c => `<path d="M12,96 V40 l16,7 -16,7" fill="#FCA5A5" stroke="#7F1D1D"/><path d="M104,96 V40 l12,7 -12,7" fill="#93C5FD" stroke="#1E3A8A"/>` + arr('M20,76 L98,76', c) + '<text x="16" y="34" font-size="11" fill="#7F1D1D" font-weight="700">von</text><text x="94" y="34" font-size="11" fill="#1E3A8A" font-weight="700">bis</text>' + ground],
    ['gegenüber', 'opposite', 'Dat', C.dat, 'Die Apotheke ist gegenüber der Bank.', c => `<rect x="10" y="44" width="26" height="40" fill="#FCA5A5" stroke="#7F1D1D"/><rect x="84" y="44" width="26" height="40" fill="#C4B5FD" stroke="#4C1D95"/><rect x="40" y="62" width="40" height="10" fill="#E2E8F0"/>` + arr('M42,52 L78,52', c) + arr('M78,92 L42,92', c)],
    ['bei', 'at (someone’s place, a company)', 'Dat', C.dat, 'Ich wohne bei meinen Eltern.', c => `<path d="M40,96 V54 L64,34 L88,54 V96 Z" fill="#FECACA" stroke="#7F1D1D"/>` + ball(64, 82, 8) + '<text x="64" y="28" font-size="11" text-anchor="middle" fill="#7F1D1D" font-weight="700">Eltern</text>' + ground],
    ['mit', 'with', 'Dat', C.dat, 'Ich fahre mit dem Bus.', c => ball(40, 70) + ball(66, 70) + `<path d="M49,70 h8" stroke="${c}" stroke-width="3"/><text x="53" y="52" font-size="16" text-anchor="middle" fill="${c}">+</text>` + ground],
    ['ohne', 'without', 'Akk', C.akk, 'Ich trinke Kaffee ohne Zucker.', c => ball(40, 70) + `<g opacity=".35">${ball(70, 70)}</g><path d="M58,58 L82,82 M82,58 L58,82" stroke="${c}" stroke-width="3"/>` + ground]
  ];
  // everything else A1–B1: reason, contrast, extras
  const person = (x, y, col = '#334155') => `<circle cx="${x}" cy="${y - 26}" r="6" fill="${col}"/><path d="M${x},${y - 20} v14 M${x},${y - 6} l-6,12 M${x},${y - 6} l6,12 M${x - 8},${y - 15} h16" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
  const cloud = (x, y) => `<path d="M${x - 18},${y} a8,8 0 0 1 4,-15 a11,11 0 0 1 21,-3 a9,9 0 0 1 11,18 z" fill="#CBD5E1" stroke="#64748B"/><path d="M${x - 10},${y + 5} l-3,8 M${x},${y + 5} l-3,8 M${x + 10},${y + 5} l-3,8" stroke="#3B82F6" stroke-width="2"/>`;
  const ring = '<ellipse cx="60" cy="60" rx="38" ry="28" fill="#ECFDF5" stroke="#059669" stroke-width="2" stroke-dasharray="6 4"/>';
  const OTHER = [
    ['für', 'for', 'Akk', C.akk, 'A1', 'Das Geschenk ist für dich.', c => `<rect x="14" y="56" width="26" height="22" fill="#FDE68A" stroke="#92400E"/><path d="M14,62 h26 M27,56 v22" stroke="#DC2626" stroke-width="3"/>` + arr('M46,66 L80,66', c) + person(98, 92)],
    ['wegen', 'because of', 'Gen', C.gen, 'B1', 'Wegen des Regens bleiben wir zu Hause.', c => cloud(34, 38) + `<path d="M74,96 V62 L94,46 L114,62 V96 Z" fill="#D1FAE5" stroke="#065F46"/>` + arr('M42,70 L70,78', c) + person(94, 94, '#065F46')],
    ['trotz', 'despite, in spite of', 'Gen', C.gen, 'B1', 'Trotz des Regens gehen wir spazieren.', c => cloud(40, 30) + person(36, 94) + arr('M50,80 L110,80', c)],
    ['statt', 'instead of', 'Gen', C.gen, 'B1', 'Statt Kaffee trinke ich Tee.', c => `<g opacity=".4">${ball(28, 66, 11)}</g><path d="M16,54 L40,78 M40,54 L16,78" stroke="#DC2626" stroke-width="3"/>` + arr('M46,66 L74,66', c) + `<circle cx="92" cy="66" r="11" fill="#6EE7B7" stroke="#065F46" stroke-width="1.5"/>`],
    ['innerhalb', 'within, inside of', 'Gen', C.gen, 'B1', 'Innerhalb der Stadt fahre ich Rad.', () => ring + ball(60, 60)],
    ['außerhalb', 'outside of', 'Gen', C.gen, 'A1', 'Wir wohnen außerhalb der Stadt.', () => ring.replace('cx="60"', 'cx="50"') + ball(104, 82)],
    ['laut', 'according to', 'Dat/Gen', C.gen, 'B1', 'Laut Wetterbericht regnet es morgen.', c => `<rect x="12" y="22" width="60" height="34" rx="8" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M28,56 l-6,12 l16,-12" fill="#fff" stroke="${c}" stroke-width="2"/><text x="42" y="44" font-size="13" text-anchor="middle" fill="${c}" font-weight="700">„…“</text>` + cloud(92, 62)],
    ['mithilfe', 'with the help of', 'Gen', C.gen, 'B1', 'Mithilfe einer App lerne ich Vokabeln.', c => person(36, 94) + `<rect x="66" y="48" width="26" height="40" rx="5" fill="#fff" stroke="#334155" stroke-width="2"/><rect x="70" y="54" width="18" height="24" fill="#A7F3D0"/>` + arr('M64,64 L48,64', c)],
    ['außer', 'except, apart from', 'Dat', C.dat, 'A2', 'Alle außer mir sind da.', () => ball(20, 70, 8) + ball(42, 70, 8) + ball(64, 70, 8) + `<g opacity=".35">${ball(94, 70, 8)}</g><path d="M84,60 L104,80 M104,60 L84,80" stroke="#DC2626" stroke-width="3"/>`],
    ['entgegen', 'towards (coming the other way)', 'Dat', C.dat, 'B1', 'Er kommt mir entgegen.', c => person(20, 92) + person(100, 92) + arr('M34,64 L56,64', c) + arr('M86,76 L64,76', c)],
    ['pro · je', 'per, each', 'Akk', C.akk, 'A1–A2', 'Das kostet 5 Euro pro Person.', c => person(30, 94) + person(64, 94) + `<circle cx="30" cy="40" r="9" fill="#FDE68A" stroke="#92400E"/><circle cx="64" cy="40" r="9" fill="#FDE68A" stroke="#92400E"/><text x="30" y="44" font-size="10" text-anchor="middle" fill="#92400E" font-weight="700">€</text><text x="64" y="44" font-size="10" text-anchor="middle" fill="#92400E" font-weight="700">€</text><text x="98" y="70" font-size="12" text-anchor="middle" fill="${c}" font-weight="700">×1</text>`],
    ['per', 'by, via', 'Akk', C.akk, 'A2', 'Ich schicke die Rechnung per E-Mail.', c => `<rect x="12" y="50" width="38" height="26" fill="#fff" stroke="#334155" stroke-width="2"/><path d="M12,50 l19,14 l19,-14" fill="none" stroke="#334155" stroke-width="2"/>` + arr('M56,63 L84,63', c) + `<rect x="88" y="40" width="22" height="38" rx="4" fill="#E0E7FF" stroke="#334155" stroke-width="2"/>`],
    ['inklusive · einschließlich', 'including', 'Gen', C.gen, 'A2–B1', 'Das Zimmer kostet 80 Euro inklusive Frühstück.', c => `<rect x="20" y="34" width="80" height="50" rx="8" fill="#ECFDF5" stroke="${c}" stroke-width="2"/>` + ball(46, 60) + `<text x="64" y="66" font-size="18" text-anchor="middle" fill="${c}" font-weight="700">+</text><circle cx="82" cy="60" r="9" fill="#A7F3D0" stroke="#065F46" stroke-width="1.5"/>`],
    ['zuzüglich', 'plus (added on top)', 'Gen', C.gen, 'A2', 'Die Miete ist 600 Euro zuzüglich Nebenkosten.', c => `<rect x="12" y="38" width="50" height="46" rx="8" fill="#ECFDF5" stroke="${c}" stroke-width="2"/>` + ball(37, 61) + `<text x="74" y="67" font-size="20" text-anchor="middle" fill="${c}" font-weight="700">+</text><circle cx="98" cy="61" r="10" fill="#A7F3D0" stroke="#065F46" stroke-width="1.5"/>`],
    ['contra', 'against (pro & contra)', '—', '#475569', 'B1', 'Was spricht pro und was contra?', () => `<path d="M60,30 V90 M30,44 H90" stroke="#475569" stroke-width="3"/><path d="M18,44 l12,20 h-24 z M102,44 l12,30 h-24 z" fill="none" stroke="#475569" stroke-width="2"/><text x="18" y="38" font-size="11" text-anchor="middle" fill="#059669" font-weight="700">pro</text><text x="102" y="38" font-size="11" text-anchor="middle" fill="#DC2626" font-weight="700">contra</text>`]
  ];
  const WAYLV = { entlang: 'B1' };

  // when? — points and stretches on a time line
  const timeLine = (on = () => true, all = true) => {
    const chips = TCH.filter(t => on(t[0]));
    if (!chips.length) return '';
    const now = 300, y = 70, lab = (x, t, c, dy = 0) => `<text x="${x}" y="${y - 30 + dy}" font-size="12" text-anchor="middle" fill="${c}" font-weight="700">${t}</text>`;
    return `${all ? `<svg viewBox="0 0 600 120" class="pv-time" role="img" aria-label="Time line with vor, seit, um, am, im, nach, ab, bis, während">
      ${arrowDef('#334155')}<line x1="20" y1="${y}" x2="580" y2="${y}" stroke="#334155" stroke-width="2.5" marker-end="url(#ah334155)"/>
      <line x1="${now}" y1="${y - 14}" x2="${now}" y2="${y + 14}" stroke="#0F172A" stroke-width="3"/><text x="${now}" y="${y + 32}" font-size="12" text-anchor="middle" fill="#0F172A" font-weight="800">jetzt</text>
      <circle cx="80" cy="${y}" r="6" fill="${C.dat}"/>${lab(80, 'vor 2 Jahren', C.dat)}<text x="80" y="${y + 32}" font-size="11" text-anchor="middle" fill="#64748B">… ago</text>
      <path d="M150,${y - 8} H${now - 4}" stroke="${C.dat}" stroke-width="6" stroke-linecap="round" opacity=".55"/>${lab(225, 'seit 2020', C.dat, -4)}<text x="225" y="${y + 32}" font-size="11" text-anchor="middle" fill="#64748B">since … (until now)</text>
      <circle cx="380" cy="${y}" r="6" fill="${C.akk}"/>${lab(380, 'um 8 Uhr', C.akk)}<text x="380" y="${y + 32}" font-size="11" text-anchor="middle" fill="#64748B">at (clock)</text>
      <path d="M440,${y + 8} H520" stroke="${C.gen}" stroke-width="6" stroke-linecap="round" opacity=".55"/>${lab(480, 'während', C.gen, 66)}<text x="480" y="${y + 50}" font-size="11" text-anchor="middle" fill="#64748B">during</text>
      <path d="M440,${y - 10} H570" stroke="${C.dat}" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#ah334155)"/>${lab(505, 'ab Montag', C.dat, -4)}
      </svg>` : ''}
      <div class="pv-tchips">${chips.map(([w, d, c]) => `<span class="pv-tchip" style="--c:${c}" data-say="${esc(d.split(': ')[1] || w)}"><b>${w}</b> ${esc(d)}</span>`).join('')}</div>`;
  };
  const TCH = [['am', 'days, dates: am Montag, am 3. Mai', C.dat], ['im', 'months, seasons: im Juli, im Winter', C.dat], ['um', 'clock time: um 8 Uhr', C.akk], ['vor', '… ago / before: vor 2 Jahren, vor dem Essen', C.dat], ['nach', 'after: nach dem Essen', C.dat], ['seit', 'since / for (still true): seit 2020', C.dat], ['ab', 'from … on: ab Montag', C.dat], ['bis', 'until: bis Freitag', C.akk], ['während', 'during (B1): während der Arbeit', C.gen], ['in', 'in (future): in zwei Wochen', C.dat]];
  const CASES = [['+ Akkusativ', C.akk, 'durch · für · gegen · ohne · um · bis · entlang', 'always Akk'],
    ['+ Dativ', C.dat, 'aus · bei · mit · nach · seit · von · zu · gegenüber · ab', 'always Dat'],
    ['wo? Dat · wohin? Akk', C.two, 'in · an · auf · über · unter · vor · hinter · neben · zwischen', 'Ich bin im Park (wo?) · Ich gehe in den Park (wohin?)'],
    ['+ Genitiv (B1)', C.gen, 'wegen · trotz · während · statt · innerhalb · außerhalb', 'wegen des Regens']];

  const keys = w => w.replace(/…\s*herum/, '').split(/\s*[·…]\s*/).map(x => x.trim()).filter(Boolean);
  const ALLP = () => [].concat(WHERE.map(x => [x[0], x[1], x[2], x[3](), C.two, '', 'A1']), WAY.map(x => [x[0], x[1], x[4], x[5](x[3]), x[3], x[2], WAYLV[x[0]] || 'A1']), OTHER.map(x => [x[0], x[1], x[5], x[6](x[3]), x[3], x[2], x[4]]));
  /* one picture for a word (word details popup) */
  DW.prepPic = word => {
    const w = String(word).replace(/\|/g, '').trim().toLowerCase(), hit = ALLP().find(p => keys(p[0]).some(k => k.toLowerCase() === w));
    if (!hit) return '';
    const [pw, en, ex, svg, c, tag, lv] = hit;
    return `<figure class="pv-p pv-one" style="--c:${c}" data-ex="${esc(ex)}" tabindex="0" role="button" title="Click to see it big"><svg viewBox="0 0 120 100" role="img" aria-label="${esc(pw)}">${arrowDef(c)}${svg}</svg>
      <figcaption><span class="pv-top"><b>${esc(pw)}</b><span class="pv-lv">${lv}</span></span>${tag ? `<span class="pv-tag">${tag}</span>` : ''}<span class="pv-en">${esc(en)}</span><span class="pv-ex">${esc(ex)}</span></figcaption></figure>`;
  };
  /* words: the prepositions on screen (level / chapter filter); empty = show every picture */
  DW.prepVisual = words => {
    const set = words && words.length ? new Set(words.map(x => String(x).replace(/\|/g, '').trim().toLowerCase())) : null;
    const on = w => !set || keys(w).some(k => set.has(k.toLowerCase()));
    const panel = (w, en, ex, svg, c, tag, lv = 'A1') => `<figure class="pv-p" style="--c:${c}" data-ex="${esc(ex)}" tabindex="0" role="button" title="Click to see it big and hear the example">
      <svg viewBox="0 0 120 100" role="img" aria-label="${esc(w)}: ${esc(en)}">${arrowDef(c)}${svg}</svg>
      <figcaption><span class="pv-top"><b>${esc(w)}</b><span class="pv-lv">${lv}</span></span>${tag ? `<span class="pv-tag">${tag}</span>` : ''}<span class="pv-en">${esc(en)}</span><span class="pv-ex">${esc(ex)}</span></figcaption></figure>`;
    const grp = (title, sub, c, html) => html ? `<h4 class="pv-h" style="--c:${c}">${title}${sub ? ` <span>${sub}</span>` : ''}</h4><div class="pv-grid">${html}</div>` : '';
    const g1 = WHERE.filter(x => on(x[0])).map(([w, en, ex, f]) => panel(w, en, ex, f(), C.two, '')).join('');
    const g2 = WAY.filter(x => on(x[0])).map(([w, en, cs, c, ex, f]) => panel(w, en, ex, f(c), c, cs, WAYLV[w] || 'A1')).join('');
    const g3 = OTHER.filter(x => on(x[0])).map(([w, en, cs, c, lv, ex, f]) => panel(w, en, ex, f(c), c, cs, lv)).join('');
    const tl = timeLine(on, !set);
    if (!g1 && !g2 && !g3 && !tl) return '';
    return `<section class="card ntk prepv" data-grp="need"><div class="row between" style="margin-bottom:4px"><h3 style="margin:0;color:${C.two}">⭐ Prepositions in pictures</h3><span class="small muted">${set ? 'For the prepositions in this selection · ' : ''}click a picture to see it big</span></div>
      ${grp('Where? — the ball and the box', 'wo? + Dativ · wohin? + Akkusativ', C.two, g1)}
      ${grp('Which way? — movement and direction', '', C.dat, g2)}
      ${grp('Reason, contrast and extras', 'für, wegen, trotz, statt … (mostly Genitiv at B1)', C.gen, g3)}
      ${tl ? `<h4 class="pv-h" style="--c:${C.akk}">When? — time</h4>${tl}` : ''}
    </section>`;
  };

  /* click a picture: see it big, hear the example (Esc or click outside to close) */
  function zoom(fig) {
    const c = getComputedStyle(fig).getPropertyValue('--c'), ex = fig.dataset.ex, cap = fig.querySelector('figcaption').innerHTML;
    const o = document.createElement('div'); o.className = 'prepzoom'; o.style.setProperty('--c', c);
    o.innerHTML = `<div class="pz-box" role="dialog" aria-modal="true" aria-label="Preposition picture"><button class="pz-x" aria-label="Close">✕</button>
      <div class="pz-svg">${fig.querySelector('svg').outerHTML}</div><div class="pz-cap">${cap}</div>
      <button class="btn primary pz-say" data-say="${esc(ex)}">🔊 ${esc(ex)}</button></div>`;
    const close = () => { o.remove(); removeEventListener('keydown', key); fig.focus(); };
    const key = e => { if (e.key === 'Escape') close(); };
    o.addEventListener('click', e => { if (e.target === o || e.target.closest('.pz-x')) close(); });
    addEventListener('keydown', key);
    document.body.appendChild(o); o.querySelector('.pz-x').focus();
    if (DW.say) DW.say(ex); else o.querySelector('.pz-say').click();
  }
  document.addEventListener('click', e => { const f = e.target.closest('.pv-p'); if (f && !e.target.closest('.prepzoom')) zoom(f); });
  document.addEventListener('keydown', e => { const f = e.target.closest && e.target.closest('.pv-p'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zoom(f); } });
})();
