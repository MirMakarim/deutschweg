/* ============================================================
   SETTINGS & BACKUP — name, current chapter, export/import progress, reset.
   ============================================================ */
DW.page('settings', {
  title: 'Settings',
  render(el) {
    function draw() {
      const c = DW.current(), learned = Object.keys(DW.store.get('learned', {})).length;
      el.innerHTML = DW.html`<div class="page" style="max-width:1100px">
        ${DW.shell.back()}
        <section class="band"><h1>Settings & backup</h1></section>
        <section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>Design</h2>
          <div class="grid g3">${DW.THEMES.map(t => { const on = DW.store.get('theme', 'warm') === t.id; return `<button class="card" data-act="theme" data-v="${t.id}" style="text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:10px;border:${on ? '3px solid var(--wine)' : '1px solid var(--line)'}">
            <div style="display:flex;height:64px;border-radius:12px;overflow:hidden;border:1px solid var(--line)">${t.sw.map((c, i) => `<span style="flex:${i === 0 ? 2 : 1};background:${c}"></span>`).join('')}</div>
            <b style="font-size:18px">${t.name}${on ? ' ✓' : ''}</b><span class="small muted">${t.note}</span></button>`; }).join('')}</div>
        </section>
        ${DW.installCard ? DW.installCard() : ''}
        <section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>You</h2>
          <label class="field">Your name (for the greeting)<input class="in" value="${DW.esc(DW.store.get('name', ''))}" data-onchange="name"></label>
          <div class="row"><label class="field">Current level<select class="in" data-onchange="lv">${DW.LEVELS.map(l => `<option ${l === c.lv ? 'selected' : ''}>${l}</option>`)}</select></label>
            <label class="field">Current chapter<select class="in" data-onchange="ch">${[...Array(12)].map((_, i) => `<option value="${i + 1}" ${c.ch === i + 1 ? 'selected' : ''}>K${i + 1} · ${DW.esc(DW.chapterTitle(c.lv, i + 1))}</option>`)}</select></label>
            <label class="row small" style="gap:6px;margin-top:18px"><input type="checkbox" ${DW.store.get('currentManual', false) ? 'checked' : ''} data-onchange="manual"> Keep this chapter (don’t follow the plan)</label></div>
        </section>
        <section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>Backup your progress</h2>
          <p class="muted" style="margin:0">Progress (${learned} learned words, ticks, plan) is saved in this browser only. Download a backup now and then, and use it to move to another browser or computer.</p>
          <div class="row"><button class="btn primary" data-act="export">Download backup</button><button class="btn ghost" data-act="copybk">Copy backup (web)</button><label class="btn ghost">Restore from backup<input type="file" accept=".json" data-onchange="import" style="display:none"></label>
            <button class="btn" style="border-color:var(--bad);color:var(--bad);margin-left:auto" data-act="reset">Reset all progress</button></div>
        </section>
        <section class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Your book files</h2>
          <p class="muted" style="margin:0">Book buttons open your own PDFs. The app expects this layout: <b>D:\German Language\DeutschWeg</b> (the app) next to <b>D:\German Language\Netzwerk</b> (A1, A2, B1, Grammar folders). If you keep the app somewhere else, enter the path to the folder that contains “Netzwerk”.</p>
          <label class="field">Folder that contains “Netzwerk”<input class="in" value="${DW.esc(DW.store.get('bookBase', '../'))}" data-onchange="base" placeholder="../  or  file:///D:/German Language/"></label>
          <div class="row"><a class="btn ghost" href="${DW.books.nw('A1', 'KB', 9)}" target="_blank">Test: open A1 Kursbuch p. 9</a><a class="btn ghost" href="${DW.books.ga(14)}" target="_blank">Test: open Grammatik Aktiv</a></div></section>
        <section class="card" style="display:flex;flex-direction:column;gap:14px"><h2>Voice</h2>
          ${(() => { const c = DW.speech.cfg(), de = DW.speech.voices('de'), en = DW.speech.voices('en');
            const opt = (vs, cur) => '<option value="">Automatic (best available)</option>' + vs.map(v => `<option value="${DW.esc(v.name)}" ${v.name === cur ? 'selected' : ''}>${DW.esc(v.name.replace(/Microsoft |Google /, ''))} · ${v.lang}${/natural|online/i.test(v.name) ? ' · natural' : ''}</option>`).join('');
            const slider = (k, label, min, max, step, fmt) => `<label class="field">${label} <b id="v-${k}">${fmt(c[k])}</b><input type="range" min="${min}" max="${max}" step="${step}" value="${c[k]}" data-oninput="sp" data-k="${k}"></label>`;
            return `<div class="small muted">${de.length} German and ${en.length} English voices on this device. The most natural voices are the “Online (Natural)” ones in Microsoft Edge (for example Katja, Conrad, Amala).</div>
            <div class="grid g2">
              <label class="field">German voice<select class="in" data-onchange="spv" data-k="voice">${opt(de, c.voice)}</select></label>
              <label class="field">English voice (explanations)<select class="in" data-onchange="spv" data-k="voiceEn">${opt(en, c.voiceEn)}</select></label>
              ${slider('rate', 'German speed', 0.5, 1.5, 0.05, v => (+v).toFixed(2) + '×')}
              ${slider('rateEn', 'English speed', 0.5, 1.5, 0.05, v => (+v).toFixed(2) + '×')}
              ${slider('pitch', 'Pitch', 0.5, 1.5, 0.05, v => (+v).toFixed(2))}
              ${slider('volume', 'Volume', 0.1, 1, 0.05, v => Math.round(v * 100) + '%')}
              ${slider('repeat', 'Say a single word', 1, 3, 1, v => v + '×')}
              ${slider('pause', 'Pause between sentences (Read all)', 0, 2000, 100, v => (v / 1000).toFixed(1) + ' s')}
            </div>
            <div class="row"><span class="small muted" style="font-weight:700">Presets</span>${[['Learner', { rate: .75, pause: 700, repeat: 2 }], ['Normal', { rate: 1, pause: 300, repeat: 1 }], ['Exam pace', { rate: 1.15, pause: 150, repeat: 1 }]].map(p => `<button class="chip" data-act="sppre" data-v='${JSON.stringify(p[1])}'>${p[0]}</button>`).join('')}</div>
            <div class="row"><input class="in" id="sptext" value="Guten Morgen! Ich heiße Anna und ich komme aus Köln." style="flex:1 1 320px"><button class="btn primary" data-act="sptest">▶ Test German</button><button class="btn ghost" data-act="sptesten">▶ Test English</button><button class="btn ghost" data-act="spstop">■ Stop</button></div>`; })()}
        </section>
        <section class="card"><h2>Changing the app</h2><p class="muted" style="margin:0">Everything is split into small files in the app folder (see README.md): colours in <b>css/tokens.css</b>, menu in <b>js/core/shell.js</b>, each page in <b>js/pages/</b>, words in <b>data/vocab-*.js</b>, grammar explanations in <b>data/topics-*.js</b>, chapter → topics in <b>data/nwgram.js</b>, book exercises in <b>data/exercises.js</b>. Ask Claude to change one part and only that file is touched.</p></section>
      </div>`;
    }
    DW.bind(el, {
      theme: b => { DW.setTheme(b.dataset.v); draw(); },
      sp: i => { DW.store.update('speech', p => Object.assign(p, { [i.dataset.k]: +i.value }), {}); const c = DW.speech.cfg(), k = i.dataset.k, b = el.querySelector('#v-' + k); if (b) b.textContent = k === 'volume' ? Math.round(c[k] * 100) + '%' : k === 'repeat' ? c[k] + '×' : k === 'pause' ? (c[k] / 1000).toFixed(1) + ' s' : k === 'pitch' ? (+c[k]).toFixed(2) : (+c[k]).toFixed(2) + '×'; },
      spv: s => DW.store.update('speech', p => Object.assign(p, { [s.dataset.k]: s.value }), {}),
      sppre: b => { DW.store.update('speech', p => Object.assign(p, JSON.parse(b.dataset.v)), {}); draw(); },
      sptest: () => DW.speech.say(el.querySelector('#sptext').value, 'de'),
      sptesten: () => DW.speech.say('This is how the English explanations will sound.', 'en'),
      spstop: () => DW.speech.stop(),
      name: i => DW.store.set('name', i.value.trim()),
      base: i => { let v = i.value.trim().replace(/\\/g, '/'); if (/^[A-Za-z]:\//.test(v)) v = 'file:///' + v; if (v && !v.endsWith('/')) v += '/'; DW.store.set('bookBase', v || '../'); draw(); },
      lv: s => { DW.store.set('current', { lv: s.value, ch: 1 }); DW.store.set('currentManual', true); draw(); },
      ch: s => { DW.store.set('current', { lv: DW.current().lv, ch: +s.value }); DW.store.set('currentManual', true); },
      manual: c => DW.store.set('currentManual', c.checked),
      export: () => DW.store.exportFile(),
      import: i => i.files[0] && DW.store.importFile(i.files[0], ok => { DW.toast(ok ? 'Progress restored' : 'Not a valid backup file'); draw(); }),
      reset: b => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Click again to delete everything'; return; } localStorage.removeItem(DW.store.KEY); DW.toast('Progress reset'); draw(); },
      copybk: () => { const t = localStorage.getItem(DW.store.KEY) || '{}'; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => DW.toast('Backup copied — paste it into a text file and save it as .json'), () => DW.toast('Copy failed')); }
    });
    document.addEventListener('dw-voices', () => { if (location.hash.startsWith('#/settings')) draw(); }, { once: true });
    draw();
  }
});
