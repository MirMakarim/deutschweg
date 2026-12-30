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
  // when? — points and stretches on a time line
  const timeLine = () => {
    const now = 300, y = 70, lab = (x, t, c, dy = 0) => `<text x="${x}" y="${y - 30 + dy}" font-size="12" text-anchor="middle" fill="${c}" font-weight="700">${t}</text>`;
    return `<svg viewBox="0 0 600 120" class="pv-time" role="img" aria-label="Time line with vor, seit, um, am, im, nach, ab, bis, während">
      ${arrowDef('#334155')}<line x1="20" y1="${y}" x2="580" y2="${y}" stroke="#334155" stroke-width="2.5" marker-end="url(#ah334155)"/>
      <line x1="${now}" y1="${y - 14}" x2="${now}" y2="${y + 14}" stroke="#0F172A" stroke-width="3"/><text x="${now}" y="${y + 32}" font-size="12" text-anchor="middle" fill="#0F172A" font-weight="800">jetzt</text>
      <circle cx="80" cy="${y}" r="6" fill="${C.dat}"/>${lab(80, 'vor 2 Jahren', C.dat)}<text x="80" y="${y + 32}" font-size="11" text-anchor="middle" fill="#64748B">… ago</text>
      <path d="M150,${y - 8} H${now - 4}" stroke="${C.dat}" stroke-width="6" stroke-linecap="round" opacity=".55"/>${lab(225, 'seit 2020', C.dat, -4)}<text x="225" y="${y + 32}" font-size="11" text-anchor="middle" fill="#64748B">since … (until now)</text>
      <circle cx="380" cy="${y}" r="6" fill="${C.akk}"/>${lab(380, 'um 8 Uhr', C.akk)}<text x="380" y="${y + 32}" font-size="11" text-anchor="middle" fill="#64748B">at (clock)</text>
      <path d="M440,${y + 8} H520" stroke="${C.gen}" stroke-width="6" stroke-linecap="round" opacity=".55"/>${lab(480, 'während', C.gen, 66)}<text x="480" y="${y + 50}" font-size="11" text-anchor="middle" fill="#64748B">during</text>
      <path d="M440,${y - 10} H570" stroke="${C.dat}" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#ah334155)"/>${lab(505, 'ab Montag', C.dat, -4)}
      </svg>
      <div class="pv-tchips">${[['am', 'days, dates: am Montag, am 3. Mai', C.dat], ['im', 'months, seasons: im Juli, im Winter', C.dat], ['um', 'clock time: um 8 Uhr', C.akk], ['vor', '… ago / before: vor 2 Jahren, vor dem Essen', C.dat], ['nach', 'after: nach dem Essen', C.dat], ['seit', 'since / for (still true): seit 2020', C.dat], ['ab', 'from … on: ab Montag', C.dat], ['bis', 'until: bis Freitag', C.akk], ['während', 'during: während der Arbeit', C.gen], ['in', 'in (future): in zwei Wochen', C.dat]].map(([w, d, c]) => `<span class="pv-tchip" style="--c:${c}" data-say="${esc(d.split(': ')[1] || w)}"><b>${w}</b> ${esc(d)}</span>`).join('')}</div>`;
  };
  const CASES = [['+ Akkusativ', C.akk, 'durch · für · gegen · ohne · um · bis · entlang', 'always Akk'],
    ['+ Dativ', C.dat, 'aus · bei · mit · nach · seit · von · zu · gegenüber · ab', 'always Dat'],
    ['wo? Dat · wohin? Akk', C.two, 'in · an · auf · über · unter · vor · hinter · neben · zwischen', 'Ich bin im Park (wo?) · Ich gehe in den Park (wohin?)'],
    ['+ Genitiv (B1)', C.gen, 'wegen · trotz · während · statt · innerhalb · außerhalb', 'wegen des Regens']];

  DW.prepVisual = () => {
    const panel = (w, en, ex, svg, c, tag) => `<figure class="pv-p" style="--c:${c}" data-say="${esc(ex)}" title="Click to listen: ${esc(ex)}">
      <svg viewBox="0 0 120 100" role="img" aria-label="${esc(w)}: ${esc(en)}">${arrowDef(c)}${svg}</svg>
      <figcaption><b>${esc(w)}</b>${tag ? `<span class="pv-tag">${tag}</span>` : ''}<span class="pv-en">${esc(en)}</span><span class="pv-ex">${esc(ex)}</span></figcaption></figure>`;
    return `<section class="card ntk pv" data-grp="need">
      <div class="row between" style="margin-bottom:6px"><h3 style="margin:0;color:${C.two}">⭐ Prepositions at a glance</h3><span class="small muted">Click a picture to hear the example</span></div>
      <div class="pv-cases">${CASES.map(([h, c, w, n]) => `<div class="pv-case" style="--c:${c}"><b>${h}</b><span>${w}</span><i>${esc(n)}</i></div>`).join('')}</div>
      <h4 class="pv-h" style="--c:${C.two}">Where? — the ball and the box <span>wo? + Dativ · wohin? + Akkusativ</span></h4>
      <div class="pv-grid">${WHERE.map(([w, en, ex, f]) => panel(w, en, ex, f(), C.two, '')).join('')}</div>
      <h4 class="pv-h" style="--c:${C.dat}">Which way? — movement and direction</h4>
      <div class="pv-grid">${WAY.map(([w, en, cs, c, ex, f]) => panel(w, en, ex, f(c), c, cs)).join('')}</div>
      <h4 class="pv-h" style="--c:${C.akk}">When? — time</h4>
      ${timeLine()}
    </section>`;
  };
})();
