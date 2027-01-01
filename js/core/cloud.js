/* ============================================================
   CLOUD — web version only (GitHub Pages + Supabase).
   • login (email + password), only people on the allow list get in
   • progress saved to your account and synced across devices
   • private data (answers, word lists, notes) is stored encrypted in
     data/private.enc and unlocked with a key only signed-in users can read
   • books and audio come from the private Supabase bucket "books"
   ============================================================ */
DW.cloud = (() => {
  const URL_ = 'https://pkbimuaufwoqonhbszne.supabase.co';
  const KEY_ = 'sb_publishable_bgnVxW5W3nGr_Osn5BxIKA_g12AxtA3';
  const sb = window.supabase.createClient(URL_, KEY_, { auth: { persistSession: true, autoRefreshToken: true } });
  let user = null, owner = false, timer = null, pending = false;
  const gate = () => document.getElementById('gate');
  const esc = DW.esc;

  /* ---------- login screen ---------- */
  function showLogin(msg, mode = 'in') {
    document.body.classList.add('locked');
    gate().innerHTML = `<div class="gbox">
      <div class="brand" style="margin-bottom:6px"><span class="bn">Deutsch<b>Weg</b></span></div>
      <p class="muted" style="margin:0 0 14px">${mode === 'up' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Sign in to continue'}</p>
      ${msg ? `<div class="gmsg">${msg}</div>` : ''}
      <form id="gf" style="display:flex;flex-direction:column;gap:10px">
        <label>Email<input class="in" type="email" name="e" autocomplete="email" required></label>
        ${mode !== 'reset' ? `<label>Password<input class="in" type="password" name="p" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" minlength="6" required></label>` : ''}
        <button class="btn primary" type="submit">${mode === 'up' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}</button>
      </form>
      <div class="row small" style="gap:14px;margin-top:12px">
        ${mode !== 'in' ? '<a href="#" data-m="in">Sign in</a>' : '<a href="#" data-m="up">Create account</a>'}
        ${mode !== 'reset' ? '<a href="#" data-m="reset">Forgot password?</a>' : ''}
      </div></div>`;
    gate().querySelectorAll('[data-m]').forEach(a => a.onclick = e => { e.preventDefault(); showLogin('', a.dataset.m); });
    gate().querySelector('#gf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, email = f.e.value.trim(), pw = f.p ? f.p.value : '';
      f.querySelector('button').disabled = true;
      let r;
      if (mode === 'up') r = await sb.auth.signUp({ email, password: pw, options: { emailRedirectTo: location.origin + location.pathname } });
      else if (mode === 'reset') r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname + '#/account?reset=1' });
      else r = await sb.auth.signInWithPassword({ email, password: pw });
      if (r.error) return showLogin(esc(r.error.message), mode);
      if (mode === 'reset') return showLogin('Check your email for the reset link.', 'in');
      if (mode === 'up' && !r.data.session) return showLogin('Account created. Open the confirmation email, then sign in here.', 'in');
      boot();
    };
  }
  function showWait(text) { if (!gate().classList.contains('over')) document.body.classList.add('locked'); gate().innerHTML = `<div class="gbox"><div class="brand"><span class="bn">Deutsch<b>Weg</b></span></div><p class="muted">${text}</p></div>`; }

  /* ---------- private data ---------- */
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function unlock() {
    const { data, error } = await sb.from('content').select('data').eq('key', 'k').maybeSingle();
    if (error || !data) throw new Error('key');
    const enc = await (await fetch('data/private.enc?v=' + Date.now(), { cache: 'no-cache' })).json();
    const key = await crypto.subtle.importKey('raw', b64(data.data), 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.ct));
    const files = JSON.parse(new TextDecoder().decode(plain));
    Object.keys(files).sort().forEach(n => { try { (new Function(files[n]))(); } catch (e) { console.error(n, e); } });
  }

  /* ---------- progress sync ---------- */
  // merge two copies of the progress: ticks from both devices are kept, untick (tombstone) wins over an older tick,
  // settings come from whichever copy was saved more recently
  function merge(srv, loc, srvNewer) {
    const isMap = v => v && typeof v === 'object' && !Array.isArray(v), out = {}, now = Date.now(), DAY = 864e5;
    const del = {}; [srv._del || {}, loc._del || {}].forEach(D => Object.keys(D).forEach(p => { del[p] = del[p] || {}; Object.keys(D[p]).forEach(k => { const t = D[p][k]; if (now - t < 60 * DAY) del[p][k] = Math.max(del[p][k] || 0, t); }); }));
    new Set([...Object.keys(srv), ...Object.keys(loc)]).forEach(p => {
      if (p === '_del') return;
      const a = srv[p], b = loc[p];
      if (isMap(a) && isMap(b) && !/UI$/.test(p)) {
        const m = {}, d = del[p] || {};
        new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => {
          const va = a[k], vb = b[k], v = va === undefined ? vb : vb === undefined ? va : typeof va === 'number' && typeof vb === 'number' ? Math.max(va, vb) : (srvNewer ? va : vb);
          const when = typeof v === 'number' && v > 1e12 ? v : 0;   // ticks that store a time can beat an older untick
          if (d[k] && (!when || d[k] >= when) && !(va !== undefined && vb !== undefined)) return;
          m[k] = v;
        });
        out[p] = m;
      } else out[p] = a === undefined ? b : b === undefined ? a : srvNewer ? a : b;
    });
    out._del = del;
    return out;
  }
  async function pull() {
    const { data } = await sb.from('progress').select('data,updated_at').eq('user_id', user.id).maybeSingle();
    const local = DW.store.load(), lastSync = localStorage.getItem('dw.syncAt.' + user.id);
    if (!data || !data.data) return push();
    const srvNewer = !lastSync || new Date(data.updated_at) > new Date(lastSync);
    const merged = Object.keys(local).length ? merge(data.data, local, srvNewer) : data.data;
    localStorage.setItem(DW.store.KEY, JSON.stringify(merged));
    localStorage.setItem('dw.syncAt.' + user.id, data.updated_at);
    if (JSON.stringify(merged) !== JSON.stringify(data.data)) push();   // send the combined copy back
  }
  DW.cloudMerge = merge;   // for tests
  async function push() {
    pending = false; const at = new Date().toISOString();
    const { error } = await sb.from('progress').upsert({ user_id: user.id, data: DW.store.load(), updated_at: at });
    if (!error) localStorage.setItem('dw.syncAt.' + user.id, at); else pending = true;
  }
  const later = () => { pending = true; clearTimeout(timer); timer = setTimeout(push, 2500); };
  const origSet = DW.store.set.bind(DW.store);
  DW.store.set = (p, v) => { origSet(p, v); if (user) later(); };
  const origImport = DW.store.importFile.bind(DW.store);
  DW.store.importFile = (f, done) => origImport(f, ok => { if (ok && user) push(); done(ok); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pending && user) push(); });

  /* ---------- books + audio from the private bucket ---------- */
  DW.books.url = (path, page) => `${location.pathname}#/pdf?f=${encodeURIComponent(path)}${page ? '&p=' + page : ''}`;
  const signed = async path => { const { data, error } = await sb.storage.from('books').createSignedUrl(path, 3 * 3600); if (error) throw error; return data.signedUrl; };
  DW.audio.setResolver(signed);
  async function findAudio() {                                 // which recordings are uploaded?
    await Promise.all(['A1', 'A2', 'B1'].map(async lv => { const dir = `Netzwerk/${lv}/Audio`;
      for (let o = 0; o < 3000; o += 1000) { const { data } = await sb.storage.from('books').list(dir, { limit: 1000, offset: o }); DW.audio.addFiles(lv, (data || []).map(x => x.name), dir); if (!data || data.length < 1000) break; } }));
    const { data } = await sb.storage.from('books').list('Netzwerk/A2', { limit: 200 }), f = (data || []).find(x => /^A2_Ub2\.pdf$/i.test(x.name)); DW.books.extra = f ? { A2UB2: 'Netzwerk/A2/' + f.name } : {};
  }
  /* PDF viewer (pdf.js) — opens exactly at the page, in every browser */
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
  /* Opened from the Home Screen, or on a tablet in full screen: the book opens inside the app (a new tab would end full screen) */
  let pdfStop = null;
  function closePdf() { if (!pdfStop) return; const { y, title, ab } = pdfStop; pdfStop = null; ab.abort(); gate().innerHTML = ''; gate().classList.remove('over'); document.title = title; if (Math.abs(scrollY - y) > 2) scrollTo(0, y); }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="#/pdf?"]');
    if (!a || !(DW.fs.app || (DW.fs.touch && DW.fs.on()))) return;
    e.preventDefault(); e.stopPropagation();
    pdfStop = { y: window.scrollY, title: document.title, ab: new AbortController() };
    gate().classList.add('over'); history.pushState({ pdf: 1 }, ''); openPdf(a.getAttribute('href').split('#/pdf?')[1]);
  }, true);
  window.addEventListener('popstate', closePdf);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-pdfback]')) { e.preventDefault(); history.back(); } });
  async function openPdf(q) {
    const inApp = pdfStop, sig = inApp ? { signal: inApp.ab.signal } : {}, gone = () => inApp && inApp !== pdfStop;
    const backBtn = inApp ? '<button class="btn sm primary" data-pdfback>← Back</button>' : '';
    const p = new URLSearchParams(q), f = p.get('f'); let start = +p.get('p') || 1;
    showWait('Opening ' + esc(f.split('/').pop()) + '…');
    let url; try { url = await signed(f); }
    catch (e) { return showWait('This file is not uploaded yet: <b>' + esc(f) + '</b><br><br>The owner can upload it on the <a href="' + location.pathname + '#/account">Account &amp; upload</a> page.' + (inApp ? '<br><br>' + backBtn : '')); }
    if (gone()) return;
    let lib; try { lib = await import(PDFJS + 'pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs'; }
    catch (e) { return location.replace(url + '#page=' + start); }
    if (gone()) return;
    const name = f.split('/').pop().replace(/\.pdf$/i, '');
    document.title = name + ' · DeutschWeg';
    if (!inApp) document.body.classList.add('locked');
    gate().innerHTML = `<div class="pv"><div class="pvbar">${backBtn}<b class="pvname">${esc(name)}</b>
      <button class="btn sm ghost" data-v="prev" aria-label="Previous page">◀</button>
      <label class="row small" style="gap:6px">Page <input class="in sm pvpg" type="number" min="1" value="${start}" style="width:76px"> <span class="pvn"></span></label>
      <button class="btn sm ghost" data-v="next" aria-label="Next page">▶</button>
      <span style="flex:1"></span>
      <button class="btn sm ghost" data-v="out" aria-label="Zoom out">−</button><span class="small pvz">100%</span><button class="btn sm ghost" data-v="in" aria-label="Zoom in">+</button>
      <button class="btn sm ghost" data-v="fit">Fit width</button>
      <a class="btn sm ghost" href="${url}#page=${start}" target="_blank" rel="noopener">Open in browser viewer</a></div>
      <div class="pvbody"><div class="pvpages"></div><div class="pvload small muted">Loading the book… large books take a few seconds.</div></div></div>`;
    const body = gate().querySelector('.pvbody'), pagesEl = gate().querySelector('.pvpages'), pg = gate().querySelector('.pvpg');
    let doc; try { doc = await lib.getDocument({ url, disableAutoFetch: true, rangeChunkSize: 524288 }).promise; }
    catch (e) { return location.replace(url + '#page=' + start); }
    if (gone()) return;
    gate().querySelector('.pvload').remove();
    gate().querySelector('.pvn').textContent = 'of ' + doc.numPages; start = Math.min(Math.max(1, start), doc.numPages);
    const first = await doc.getPage(start); if (gone()) return; const vp1 = first.getViewport({ scale: 1 });
    const fitScale = () => Math.min(2.5, (Math.min(body.clientWidth - 32, 1100)) / vp1.width);
    let scale = +DW.store.get('pdfZoom', 0) || fitScale();
    const ratio = vp1.height / vp1.width, slots = [], drawn = new Map();
    for (let i = 1; i <= doc.numPages; i++) { const d = document.createElement('div'); d.className = 'pvpage'; d.dataset.n = i; pagesEl.appendChild(d); slots.push(d); }
    const size = () => { slots.forEach(d => { d.style.width = vp1.width * scale + 'px'; d.style.height = vp1.width * scale * ratio + 'px'; });
      gate().querySelector('.pvz').textContent = Math.round(scale * 100) + '%'; };
    async function draw(d) {
      const n = +d.dataset.n, key = n + '@' + scale; if (drawn.get(n) === key) return; drawn.set(n, key);
      const page = await doc.getPage(n), vp = page.getViewport({ scale }), dpr = window.devicePixelRatio || 1;
      const c = document.createElement('canvas'); c.width = vp.width * dpr; c.height = vp.height * dpr; c.style.width = vp.width + 'px'; c.style.height = vp.height + 'px';
      d.style.height = vp.height + 'px';
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise;
      if (drawn.get(n) === key) { d.innerHTML = ''; d.appendChild(c); }
    }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) draw(e.target); }), { root: body, rootMargin: '800px 0px' });
    slots.forEach(d => io.observe(d));
    const go = n => { n = Math.min(Math.max(1, n), doc.numPages); slots[n - 1].scrollIntoView({ block: 'start' }); pg.value = n; };
    const rezoom = s => { const n = +pg.value || 1; scale = Math.min(4, Math.max(0.4, s)); DW.store.set('pdfZoom', scale); drawn.clear(); size(); go(n); };
    body.addEventListener('scroll', () => { const top = body.scrollTop + 40; let n = 1; for (const d of slots) { if (d.offsetTop <= top) n = +d.dataset.n; else break; } if (document.activeElement !== pg) pg.value = n; }, { passive: true });
    gate().querySelector('.pvbar').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const n = +pg.value || 1;
      if (b.dataset.v === 'prev') go(n - 1); if (b.dataset.v === 'next') go(n + 1);
      if (b.dataset.v === 'in') rezoom(scale * 1.2); if (b.dataset.v === 'out') rezoom(scale / 1.2);
      if (b.dataset.v === 'fit') { DW.store.set('pdfZoom', 0); rezoom(fitScale()); DW.store.set('pdfZoom', 0); } });
    pg.addEventListener('change', () => go(+pg.value));
    document.addEventListener('keydown', e => { if (e.target === pg) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go((+pg.value || 1) + 1); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go((+pg.value || 1) - 1); } }, sig);
    size(); go(start);
  }

  /* ---------- start ---------- */
  let started = false;
  async function boot() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return showLogin();
    user = session.user;
    showWait('Loading your course…');
    await sb.rpc('claim_owner');
    const { data: me } = await sb.from('allowed_users').select('email,is_owner').eq('email', user.email.toLowerCase()).maybeSingle();
    if (!me) { document.body.classList.add('locked'); gate().innerHTML = `<div class="gbox"><div class="brand"><span class="bn">Deutsch<b>Weg</b></span></div><p>You are signed in as <b>${esc(user.email)}</b>, but this account is not on the list yet.</p><p class="muted">Ask the owner to add this email on their Account page, then reload.</p><button class="btn" id="so">Sign out</button></div>`; gate().querySelector('#so').onclick = () => sb.auth.signOut().then(() => location.reload()); return; }
    owner = me.is_owner;
    DW.user = { email: user.email, owner };   // shown at the bottom of the menu
    const h = location.hash.replace(/^#\/?/, '');
    if (h.startsWith('pdf?')) return openPdf(h.slice(4));
    try { await unlock(); } catch (e) { return showWait('Could not unlock the course data. Reload the page; if it keeps happening, sign out and in again.'); }
    await Promise.all([pull(), Promise.race([findAudio().catch(() => { }), new Promise(r => setTimeout(r, 2500))])]);
    document.body.classList.remove('locked'); gate().innerHTML = '';
    if (!started) { started = true; DW.setTheme(DW.store.get('theme', 'warm')); DW.shell.render(); DW.master.init(); DW.route(); }
  }
  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') location.reload(); if (ev === 'PASSWORD_RECOVERY') setTimeout(() => DW.go('account', { reset: 1 }), 300); });

  /* ---------- install as an app (phones and tablets) ---------- */
  let ask = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  DW.installCard = () => !DW.fs.touch || DW.fs.app ? '' : `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Install as an app</h2>
    <p class="muted" style="margin:0">From the Home Screen DeutschWeg opens without any browser bars and stays full screen until you close it.</p>
    ${DW.fs.ios ? '<ol style="margin:0;padding-left:20px;line-height:1.7"><li>Open this page in <b>Safari</b> and tap <b>Share</b>.</li><li>Tap <b>Add to Home Screen</b>. Leave “Open as Web App” switched on.</li><li>Tap <b>Add</b>, open the new icon and sign in once.</li></ol>'
      : '<div><button class="btn primary" data-install>Install DeutschWeg</button></div><div class="small muted">No window appears? Open the browser menu (⋮) and tap “Add to Home screen” or “Install app”.</div>'}</section>`;
  document.addEventListener('click', async e => { if (!(e.target.closest && e.target.closest('[data-install]'))) return; if (ask) { ask.prompt(); ask = null; } else DW.toast('Open the browser menu (⋮) and tap “Add to Home screen” or “Install app”'); });

  /* ---------- account + upload page ---------- */
  DW.shell.MENU.push(['account', 'Account & upload', '☁']);
  const LIMIT = 50 * 1024 * 1024;
  const SKIP = /(Sgorifuddin|grammatik_aktiv_a1_b1_aktualisierte|\.(ini|db|tmp)$|desktop\.ini|Thumbs\.db)/i;
  DW.page('account', {
    title: 'Account & upload',
    async render(el, p) {
      el.innerHTML = `<div class="page"><section class="band"><h1>Account & upload</h1></section><div class="grid g2" id="acc" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))"></div></div>`;
      const box = el.querySelector('#acc');
      let html = `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Your account</h2><div>Signed in as <b>${esc(user.email)}</b>${owner ? ' · owner' : ''}</div>
        <div class="small muted">Your progress saves to this account automatically and follows you to every device.</div>
        <form id="pw" class="row" style="gap:8px"><input class="in" type="password" name="p" minlength="6" placeholder="New password" required><button class="btn">Change password</button></form>
        <div class="row" style="gap:8px"><button class="btn" data-x="sync">Save progress now</button><button class="btn ghost" data-x="out">Sign out</button></div></section>`;
      if (owner) {
        const { data: list } = await sb.from('allowed_users').select('email,is_owner').order('added_at');
        html += `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Who can sign in</h2>
          <div class="small muted">Add a friend's email here, then they create an account with that email on the sign-in page. Each person has their own progress.</div>
          ${(list || []).map(u => `<div class="row between"><span>${esc(u.email)}${u.is_owner ? ' <span class="tag">owner</span>' : ''}</span>${u.is_owner ? '' : `<button class="btn sm ghost" data-x="rm" data-e="${esc(u.email)}">Remove</button>`}</div>`).join('')}
          <form id="add" class="row" style="gap:8px"><input class="in" type="email" name="e" placeholder="friend@example.com" required style="flex:1"><button class="btn primary">Add</button></form></section>
          <section class="card" style="grid-column:1/-1;display:flex;flex-direction:column;gap:10px"><h2>Upload books and audio</h2>
          <div>Choose your <b>Netzwerk</b> folder (D:\\German Language\\Netzwerk). Everything inside it is uploaded to your private storage, keeping the same folder names, so all book and audio buttons in the app work. Files that are already uploaded are skipped.</div>
          <div class="small muted">Files over 50 MB can't be stored on the free plan and are skipped. Grammatik Aktiv (84.5 MB) needs the smaller copy — pick it with the second button.</div>
          <div class="row" style="gap:10px"><label class="btn primary">Choose Netzwerk folder<input type="file" id="dir" webkitdirectory directory multiple hidden></label>
          <label class="btn">Choose small Grammatik Aktiv PDF<input type="file" id="ga" accept="application/pdf" hidden></label></div>
          <div id="up" class="small" style="overflow-wrap:anywhere;min-width:0"></div></section>`;
      }
      box.innerHTML = html;
      if (p.reset) DW.toast('Type your new password and press Change password');
      box.addEventListener('click', async e => { const b = e.target.closest('[data-x]'); if (!b) return;
        if (b.dataset.x === 'out') { await push(); sb.auth.signOut(); }
        if (b.dataset.x === 'sync') { await push(); DW.toast(pending ? 'Could not save — check the connection' : 'Progress saved'); }
        if (b.dataset.x === 'rm') { await sb.from('allowed_users').delete().eq('email', b.dataset.e); DW.route(); } });
      box.querySelector('#pw').onsubmit = async e => { e.preventDefault(); const r = await sb.auth.updateUser({ password: e.target.p.value }); DW.toast(r.error ? r.error.message : 'Password changed'); e.target.reset(); };
      if (!owner) return;
      box.querySelector('#add').onsubmit = async e => { e.preventDefault(); const r = await sb.from('allowed_users').insert({ email: e.target.e.value.trim().toLowerCase() }); if (r.error) DW.toast(r.error.message); else DW.route(); };
      const out = box.querySelector('#up');
      const log = t => { out.insertAdjacentHTML('beforeend', '<div>' + t + '</div>'); };
      box.querySelector('#ga').onchange = async e => { const f = e.target.files[0]; if (!f) return;
        if (f.size > LIMIT) return log('✗ That file is still over 50 MB.');
        log('Uploading Grammatik Aktiv…'); const r = await sb.storage.from('books').upload(DW.books.files.GA, f, { upsert: true, contentType: 'application/pdf' });
        log(r.error ? '✗ ' + esc(r.error.message) : '✓ Grammatik Aktiv uploaded'); };
      box.querySelector('#dir').onchange = async e => {
        const files = [...e.target.files]; out.innerHTML = '';
        const root = (files[0] && files[0].webkitRelativePath.split('/')[0]) || '';
        const job = files.map(f => ({ f, path: 'Netzwerk/' + f.webkitRelativePath.split('/').slice(1).join('/') })).filter(j => !SKIP.test(j.path));
        const big = job.filter(j => j.f.size > LIMIT), ok = job.filter(j => j.f.size <= LIMIT);
        if (root !== 'Netzwerk') log('Note: you chose the folder “' + esc(root) + '”. It is uploaded as if it were the Netzwerk folder.');
        // which already exist?
        const have = new Set();
        for (const dir of [...new Set(ok.map(j => j.path.split('/').slice(0, -1).join('/')))]) {
          const { data } = await sb.storage.from('books').list(dir, { limit: 1000 }); (data || []).forEach(o => have.add(dir + '/' + o.name)); }
        const todo = ok.filter(j => !have.has(j.path));
        const bar = document.createElement('div'); bar.innerHTML = '<progress max="' + todo.length + '" value="0" style="width:100%"></progress><div class="pt"></div>'; out.prepend(bar);
        const pr = bar.querySelector('progress'), pt = bar.querySelector('.pt');
        let done = 0, failed = [];
        big.forEach(j => log('⏭ Skipped (over 50 MB): ' + esc(j.path) + ' · ' + (j.f.size / 1048576).toFixed(1) + ' MB'));
        if (have.size) log('✓ ' + (ok.length - todo.length) + ' files were already uploaded');
        const types = { pdf: 'application/pdf', mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'video/mp4', png: 'image/png', jpg: 'image/jpeg' };
        const worker = async () => { while (todo.length) { const j = todo.shift();
          const ext = j.path.split('.').pop().toLowerCase();
          const r = await sb.storage.from('books').upload(j.path, j.f, { upsert: true, contentType: types[ext] || 'application/octet-stream' });
          if (r.error) failed.push(j.path + ' — ' + r.error.message);
          done++; pr.value = done; pt.textContent = done + ' of ' + pr.max + ' uploaded · ' + esc(j.path); } };
        await Promise.all([worker(), worker(), worker()]);
        pt.textContent = 'Finished: ' + (done - failed.length) + ' uploaded' + (failed.length ? ', ' + failed.length + ' failed' : '');
        failed.forEach(x => log('✗ ' + esc(x)));
      };
    }
  });
  async function logout() { try { await push(); } catch (e) { } await sb.auth.signOut(); location.reload(); }
  return { boot, sb, push, logout };
})();
DW.cloud.boot();
