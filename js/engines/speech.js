/* ============================================================
   SPEECH — reads German (and English explanations) aloud with the device's voices.
   Settings (Settings → Voice): German voice, English voice, speed, pitch, volume,
   how often a single word repeats, pause between parts of "Read all".
   Any element with data-say="text" speaks on click (data-lang="en" for English).
   ============================================================ */
DW.speech = (() => {
  const synth = window.speechSynthesis;
  const DEF = { voice: '', voiceEn: '', rate: 0.85, rateEn: 1, pitch: 1, volume: 1, repeat: 1, pause: 400 };
  const cfg = () => Object.assign({}, DEF, DW.store.get('speech', {}));
  const all = () => { try { return synth.getVoices(); } catch (e) { return []; } };
  const voices = (lang = 'de') => all().filter(v => v.lang.toLowerCase().startsWith(lang));
  const NAMES = { en: 'English', de: 'German' };
  function pick(lang, s) {
    const vs = voices(lang), want = lang === 'de' ? s.voice : s.voiceEn;
    return vs.find(x => x.name === want) || vs.find(x => /natural|online/i.test(x.name) && (lang !== 'de' || x.lang === 'de-DE')) || vs.find(x => x.lang === (lang === 'de' ? 'de-DE' : 'en-GB')) || vs[0];
  }
  function utter(text, lang, s) {
    const u = new SpeechSynthesisUtterance(String(text).replace(/\|/g, ''));
    const v = pick(lang, s);
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = lang === 'en' ? 'en-GB' : 'de-DE'; }
    u.rate = lang === 'de' ? s.rate : s.rateEn; u.pitch = s.pitch; u.volume = s.volume;
    return u;
  }
  // say one text; sentences separated by ". " become parts with a pause between them
  function say(text, lang = 'de', opts = {}) {
    if (!synth) { DW.toast('This browser cannot speak'); return; }
    document.dispatchEvent(new Event('dw-say'));
    const s = Object.assign(cfg(), opts);
    if (!voices(lang).length) DW.toast('No ' + NAMES[lang] + ' voice on this device — Microsoft Edge has free online voices');
    synth.cancel();
    const single = !/[.!?]\s/.test(String(text).trim()) && String(text).split(/\s+/).length <= 3;
    const parts = single ? Array(Math.max(1, +s.repeat || 1)).fill(text) : String(text).split(/(?<=[.!?])\s+/).filter(Boolean);
    let i = 0;
    const next = () => { if (i >= parts.length) return; const u = utter(parts[i++], lang, s); u.onend = () => setTimeout(next, +s.pause || 0); synth.speak(u); };
    next();
  }
  const stop = () => synth && synth.cancel();
  if (synth) synth.onvoiceschanged = () => document.dispatchEvent(new Event('dw-voices'));
  document.addEventListener('click', e => { const el = e.target.closest('[data-say]'); if (el) { e.preventDefault(); say(el.dataset.say, el.dataset.lang || 'de'); } });
  return { say, stop, voices, cfg, DEF };
})();
