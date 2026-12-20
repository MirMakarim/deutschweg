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
  function showWait(text) { document.body.classList.add('locked'); gate().innerHTML = `<div class="gbox"><div class="brand"><span class="bn">Deutsch<b>Weg</b></span></div><p class="muted">${text}</p></div>`; }

  /* ---------- private data ---------- */
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function unlock() {
    const { data, error } = await sb.from('content').select('data').eq('key', 'k').maybeSingle();
    if (error || !data) throw new Error('key');
    const enc = await (await fetch('data/private.enc', { cache: 'no-cache' })).json();
    const key = await crypto.subtle.importKey('raw', b64(data.data), 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.ct));
    const files = JSON.parse(new TextDecoder().decode(plain));
    Object.keys(files).sort().forEach(n => { try { (new Function(files[n]))(); } catch (e) { console.error(n, e); } });
  }

  /* ---------- progress sync ---------- */
  async function pull() {
    const { data } = await sb.from('progress').select('data,updated_at').eq('user_id', user.id).maybeSingle();
    const local = DW.store.load(), lastSync = localStorage.getItem('dw.syncAt.' + user.id);
    if (data && data.data && (!lastSync || new Date(data.updated_at) > new Date(lastSync) || !Object.keys(local).length)) {
      localStorage.setItem(DW.store.KEY, JSON.stringify(data.data));
      localStorage.setItem('dw.syncAt.' + user.id, data.updated_at);
    } else if (!data) push();
  }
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
  async function openPdf(q) {
    const p = new URLSearchParams(q), f = p.get('f'), pg = p.get('p');
    showWait('Opening ' + esc(f.split('/').pop()) + '…');
    try { const u = await signed(f); location.replace(u + (pg ? '#page=' + pg : '')); }
    catch (e) { showWait('This file is not uploaded yet: <b>' + esc(f) + '</b><br><br>The owner can upload it on the <a href="' + location.pathname + '#/account">Account &amp; upload</a> page.'); }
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
    const h = location.hash.replace(/^#\/?/, '');
    if (h.startsWith('pdf?')) return openPdf(h.slice(4));
    try { await unlock(); } catch (e) { return showWait('Could not unlock the course data. Reload the page; if it keeps happening, sign out and in again.'); }
    await pull();
    document.body.classList.remove('locked'); gate().innerHTML = '';
    if (!started) { started = true; DW.setTheme(DW.store.get('theme', 'warm')); DW.shell.render(); DW.master.init(); DW.route(); }
  }
  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') location.reload(); if (ev === 'PASSWORD_RECOVERY') setTimeout(() => DW.go('account', { reset: 1 }), 300); });

  /* ---------- account + upload page ---------- */
  DW.shell.MENU.push(['account', 'Account & upload', '☁']);
  const LIMIT = 50 * 1024 * 1024;
  const SKIP = /(Sgorifuddin|grammatik_aktiv_a1_b1_aktualisierte|\.(ini|db|tmp)$|desktop\.ini|Thumbs\.db)/i;
  DW.page('account', {
    title: 'Account & upload',
    async render(el, p) {
      el.innerHTML = `<div class="page"><h1>Account & upload</h1><div class="grid g2" id="acc" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))"></div></div>`;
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
  return { boot, sb, push };
})();
DW.cloud.boot();
