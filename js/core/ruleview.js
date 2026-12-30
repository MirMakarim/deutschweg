/* ============================================================
   RULE VIEW — turns a grammar explanation (one block of text) into
   easy pieces: a short key idea, then numbered steps.
   • lists like "Dative: mir, dir, ihm …" become word chips
   • examples in brackets become pills — click any of them to hear it
   • endings like -st, -en are highlighted
   ============================================================ */
DW.ruleView = (text) => {
  const esc = DW.esc;
  // split into points: sentences, and long ";" lists into their parts
  let pts = text.split(/(?<=[^0-9][.!?])\s+(?=[A-ZÄÖÜ"„(])/).flatMap(p => p.split(/;\s+/)).map(p => p.trim()).filter(Boolean);
  const say = s => s.replace(/[…]/g, '').replace(/\s*\/\s*/g, ', ').trim();
  const mark = s => {
    // keep the text safe, then add highlights
    let h = esc(s);
    h = h.replace(/\(([^()]{1,80})\)/g, (m, x) => { const en = /\b(the|for|from|to|after|before|since|ago|and|of|is|are|you|with|planned|still|when|which|this|that|it|one|only)\b/i.test(x) && !/[äöüß]/.test(x);
      return `<span class="rx${en ? ' en' : ''}" data-say="${esc(say(x.replace(/&[a-z]+;/g, '')))}"${en ? ' data-lang="en"' : ''} title="${en ? 'English meaning' : 'German example'} — click to listen">${x}</span>`; });
    h = h.replace(/(^|[\s(,/])(-[a-zäöüß]{1,5}-?)(?=[\s,.;:)/]|$)/g, '$1<b class="rend">$2</b>');
    h = h.replace(/ → /g, ' <span class="rarr">→</span> ');
    return h;
  };
  const point = p => {
    // "Label: a, b, c, d" → label + chips
    const m = /^([^:]{2,40}):\s+(.+)$/.exec(p);
    if (m) {
      const items = m[2].replace(/\.$/, '').split(/,\s+/);
      if (items.length >= 3 && items.every(x => x.split(' ').length <= 4 && !/[()]/.test(x)))
        return `<span class="rl">${mark(m[1])}</span><span class="rchips">${items.map(x => `<span class="rchip" data-say="${esc(say(x))}" title="Click to listen">${esc(x)}</span>`).join('')}</span>`;
      return `<span class="rl">${mark(m[1])}</span> ${mark(m[2])}`;
    }
    return mark(p);
  };
  if (pts.length <= 1) return `<div class="rv"><div class="rv-lead"><span class="rv-ic">💡</span><div>${point(text)}</div></div></div>`;
  const [lead, ...rest] = pts;
  return `<div class="rv"><div class="rv-lead"><span class="rv-ic">💡</span><div>${point(lead)}</div></div>
    <ol class="rv-steps">${rest.map((p, i) => `<li class="rv-step" style="--i:${i}"><span class="rv-n">${i + 1}</span><div>${point(p)}</div></li>`).join('')}</ol>
    <div class="rv-hint small muted">🔊 Click a word to hear it · <span class=\"rx\" style=\"cursor:default\">German example</span> <span class=\"rx en\" style=\"cursor:default\">English meaning</span></div></div>`;
};
