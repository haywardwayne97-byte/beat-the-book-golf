// Grown-up page: edit holes & questions, print QR cards and blank scorecards.
(function () {
  const { esc } = MG;
  const $ = id => document.getElementById(id);
  // Questions edited here are kept apart from the kids' copy of the course.
  let course = MG.normalizeCourse(MG.load('mg-teacher-course', null) || MG.load('mg-course', null) || MG.DEFAULT_COURSE);

  if (location.protocol === 'file:') $('filewarn').hidden = false;

  // Sign themes: look comes from signs.css (.t-<id>), drawings from signart.js.
  const THEMES = {
    rabbit:   { label: 'Rabbit hole: white rabbit & teacup' },
    hogwarts: { label: 'Wizard school: young wizard & owl' },
    wimpy:    { label: 'Notebook doodles: doodle kid & journal' },
    block:    { label: 'Pixel blocks: pixel golfer & gem' },
    comic:    { label: 'Comic book: superhero puppy & POW!' },
    olympus:  { label: 'Greek mountain: sky god & temple' },
    wonka:    { label: 'Chocolate factory: candy maker & golden ticket' },
    polar:    { label: 'Snowy train: steam engine & bell' },
    grinch:   { label: 'Holiday heart: growing heart & presents' },
    classic:  { label: 'Plain mini golf: flag & book' }
  };
  const ART = window.SIGN_ART.art;
  const ICON = window.SIGN_ART.icons;

  // Shrink a picture the teacher adds so it fits in this browser's storage.
  function shrinkImage(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        let url = c.toDataURL('image/webp', 0.85);
        if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
        resolve(url);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  const opts = (el, from, to, val) => {
    el.innerHTML = Array.from({ length: to - from + 1 }, (_, i) => `<option${from + i === val ? ' selected' : ''}>${from + i}</option>`).join('');
  };

  let savedTimer;
  function save() {
    MG.save('mg-teacher-course', course);
    // so the game on this device matches too (pictures stay only in the grown-up copy)
    MG.save('mg-course', { ...course, info: course.info.map(({ img, ...rest }) => rest) });
    $('saved').textContent = 'Saved ✓';
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => { $('saved').textContent = ''; }, 1500);
  }

  function renderTop() {
    $('title').value = course.title;
    $('subtitle').value = course.subtitle;
    opts($('holes'), 1, 18, course.holes);
    opts($('players'), 1, 8, course.players);
    opts($('max'), 2, 20, course.max);
  }

  function holeCard(i) {
    const x = course.info[i];
    const ready = !!MG.packQuestion(i + 1, x);
    return `
      <div class="card hole ${ready ? 'ready' : ''}" data-h="${i}">
        <h3>Hole ${i + 1} <span class="badge">${ready ? 'Question ready' : 'Needs a question'}</span></h3>
        <div class="grid3">
          <div><label class="lbl">Hole name</label><input class="field sm" data-k="name" value="${esc(x.name)}"></div>
          <div><label class="lbl">Book</label><input class="field sm" data-k="book" value="${esc(x.book)}"></div>
          <div><label class="lbl">Subject</label><input class="field sm" data-k="subject" value="${esc(x.subject)}"></div>
        </div>
        <div class="row" style="margin-top:12px;flex-wrap:wrap">
          <div class="grow" style="min-width:220px"><label class="lbl">Sign theme</label>
            <select class="field sm" data-k="theme">${Object.entries(THEMES).map(([id, t]) =>
              `<option value="${id}"${x.theme === id ? ' selected' : ''}>${esc(t.label)}</option>`).join('')}</select></div>
          <button class="btn small ghost" data-print="${i}" style="align-self:flex-end">Print this hole</button>
        </div>
        <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px">
          ${x.img ? `<img src="${x.img}" alt="" style="height:56px;border-radius:8px;border:2px solid var(--line)">` : ''}
          <label class="btn small ghost" style="cursor:pointer">${x.img ? 'Change my picture' : 'Use my own picture'}<input type="file" accept="image/*" data-img="${i}" hidden></label>
          ${x.img ? `<button class="btn small ghost" data-noimg="${i}">Remove picture</button>` : ''}
          <span class="muted" style="font-size:14px">Optional. Replaces the left drawing on this hole's sign. Only use pictures you have permission to print.</span>
        </div>
        <label class="lbl" style="margin-top:12px">Bonus question</label>
        <textarea class="field sm" data-k="q" rows="2" placeholder="Type the question kids will see">${esc(x.q)}</textarea>
        <label class="lbl" style="margin-top:12px">Answers <span class="muted" style="font-weight:400;font-size:15px">(tap the circle next to the right one)</span></label>
        <div class="stack" style="--gap:8px">
          ${x.c.map((c, j) => `
            <div class="ch">
              <input type="radio" name="a${i}" value="${j}" ${x.a === j ? 'checked' : ''} aria-label="Answer ${'ABCD'[j]} is correct">
              <input class="field sm" data-c="${j}" value="${esc(c)}" placeholder="Answer ${'ABCD'[j]}${j > 1 ? ' (optional)' : ''}">
            </div>`).join('')}
        </div>
        ${ready ? `<p class="testlink"><a href="${esc(MG.appUrl())}#q=${MG.enc(MG.packQuestion(i + 1, x))}" target="_blank">Try this question ↗</a></p>` : ''}
      </div>`;
  }

  function renderHoles() {
    $('holeList').innerHTML = Array.from({ length: course.holes }, (_, i) => holeCard(i)).join('');
  }

  function refreshHole(i) {
    const old = document.querySelector(`.hole[data-h="${i}"]`);
    const ready = !!MG.packQuestion(i + 1, course.info[i]);
    old.classList.toggle('ready', ready);
    old.querySelector('.badge').textContent = ready ? 'Question ready' : 'Needs a question';
    let link = old.querySelector('.testlink');
    if (ready) {
      if (!link) { link = document.createElement('p'); link.className = 'testlink'; old.appendChild(link); }
      link.innerHTML = `<a href="${esc(MG.appUrl())}#q=${MG.enc(MG.packQuestion(i + 1, course.info[i]))}" target="_blank">Try this question ↗</a>`;
    } else if (link) link.remove();
  }

  // ---- inputs ----
  ['title', 'subtitle'].forEach(k => $(k).addEventListener('input', e => { course[k] = e.target.value; save(); }));
  ['holes', 'players', 'max'].forEach(k => $(k).addEventListener('change', e => {
    course[k] = parseInt(e.target.value, 10); save();
    if (k === 'holes') renderHoles();
  }));
  $('holeList').addEventListener('input', e => {
    const card = e.target.closest('.hole');
    if (!card) return;
    const i = +card.dataset.h;
    const x = course.info[i];
    if (e.target.dataset.k) x[e.target.dataset.k] = e.target.value;
    else if (e.target.dataset.c != null) x.c[+e.target.dataset.c] = e.target.value;
    else if (e.target.type === 'radio') x.a = +e.target.value;
    save();
    refreshHole(i);
  });
  $('holeList').addEventListener('change', e => {
    if (e.target.type !== 'radio') return;
    const i = +e.target.closest('.hole').dataset.h;
    course.info[i].a = +e.target.value;
    save(); refreshHole(i);
  });

  // ---- QR drawing (qrcode-generator → crisp SVG) ----
  function qrSvg(text) {
    const qr = qrcode(0, 'M');
    qr.addData(text, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    const m = 2; // quiet zone
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }

  async function doPrint(html) {
    $('print-area').innerHTML = html;
    try { await document.fonts.ready; } catch (e) { /* print anyway */ }
    setTimeout(() => window.print(), 300);
  }

  // One full page per hole, themed for the hole name.
  function signHtml(i) {
    const x = course.info[i];
    const t = THEMES[x.theme] ? x.theme : 'classic';
    const q = MG.packQuestion(i + 1, x);
    const left = /^data:image\/(png|jpeg|webp|gif);base64,/.test(x.img || '') ? `<img src="${x.img}" alt="">` : ART[t].l;
    return `
      <div class="sign-page"><div class="sign t-${t}${q ? '' : ' missing'}">
        <div class="sign-top">${esc(course.title)}</div>
        <div class="sign-hole">HOLE ${i + 1}</div>
        <div class="sign-name">${esc(x.name || 'Hole ' + (i + 1))}</div>
        <div class="sign-book">${ICON.book} ${esc(x.book)}${x.subject ? ` · ${esc(x.subject)}` : ''}</div>
        <div class="sign-mid">
          <div class="art art-l">${left}</div>
          <div class="sign-qr">${q ? qrSvg(MG.appUrl() + '#q=' + MG.enc(q)) : 'No question yet'}</div>
          <div class="art art-r">${ART[t].r}</div>
        </div>
        <div class="sign-cta">${ICON.camera} Scan for your bonus question!</div>
        <div class="sign-foot">${esc(course.subtitle)}</div>
      </div></div>`;
  }

  $('holeList').addEventListener('change', async e => {
    const inp = e.target.closest('[data-img]');
    if (!inp || !inp.files[0]) return;
    const i = +inp.dataset.img;
    try {
      course.info[i].img = await shrinkImage(inp.files[0]);
      save();
      if (MG.load('mg-teacher-course', {}).info?.[i]?.img !== course.info[i].img) throw new Error('full');
      renderHoles();
    } catch (err) {
      delete course.info[i].img; save(); renderHoles();
      toast("That picture couldn't be saved. Try a smaller picture.");
    }
  });

  $('holeList').addEventListener('click', e => {
    const rm = e.target.closest('[data-noimg]');
    if (rm) { delete course.info[+rm.dataset.noimg].img; save(); renderHoles(); return; }
    const b = e.target.closest('[data-print]');
    if (!b) return;
    if (typeof qrcode !== 'function') { toast('QR maker did not load. Check the internet connection and reload.'); return; }
    const i = +b.dataset.print;
    if (!MG.packQuestion(i + 1, course.info[i])) { toast(`Hole ${i + 1} needs a question first.`); return; }
    doPrint(signHtml(i));
  });

  function toast(t) {
    const el = $('toast');
    el.textContent = t; el.hidden = false;
    setTimeout(() => { el.hidden = true; }, 3500);
  }

  $('printQR').addEventListener('click', () => {
    if (typeof qrcode !== 'function') { toast('QR maker did not load. Check the internet connection and reload.'); return; }
    const pages = [];
    const missing = [];
    for (let i = 0; i < course.holes; i++) {
      if (!MG.packQuestion(i + 1, course.info[i])) { missing.push(i + 1); continue; }
      pages.push(signHtml(i));
    }
    if (!pages.length) { toast('Add at least one question first.'); return; }
    if (missing.length) toast(`Skipping hole ${missing.join(', ')}: no question yet.`);
    doPrint(pages.join(''));
  });

  $('printStart').addEventListener('click', () => {
    if (typeof qrcode !== 'function') { toast('QR maker did not load. Check the internet connection and reload.'); return; }
    doPrint(`
      <div class="qr-card" style="height:9in;border-style:solid">
        <div class="k" style="font-size:28px">Start here!</div>
        <div class="n" style="font-size:48px">${esc(course.title)}</div>
        <div class="b" style="font-size:22px">${esc(course.subtitle)}</div>
        <div style="width:4.5in;height:4.5in;margin:20px 0">${qrSvg(MG.appUrl() + '#course=' + MG.courseCode(course)).replace('<svg ', '<svg style="width:100%;height:100%" ')}</div>
        <div class="s" style="font-size:26px">Scan to open your team scorecard</div>
      </div>`);
  });

  $('printCards').addEventListener('click', () => {
    const one = `<div>${MG.scorecardHtml(course, null)}</div>`;
    doPrint(`<div class="four">${one.repeat(4)}</div>`);
  });

  // ---- backup ----
  $('download').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(course, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'beat-the-book-questions.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('upload').addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      course = MG.normalizeCourse(JSON.parse(await f.text()));
      save(); renderTop(); renderHoles(); toast('Backup loaded ✓');
    } catch (err) { toast("That file didn't work."); }
    e.target.value = '';
  });
  $('reset').addEventListener('click', () => {
    if (!confirm('Go back to the built-in course? Questions you typed here will be replaced.')) return;
    course = MG.normalizeCourse(MG.DEFAULT_COURSE);
    save(); renderTop(); renderHoles();
  });

  // ---------- grown-up passcode (GitHub Pages has no server, so the check happens here) ----------
  const LOCK = window.MG_LOCK || null;
  const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  const unhex = h => new Uint8Array((h.match(/../g) || []).map(x => parseInt(x, 16)));
  async function derive(pass, saltHex, iter) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unhex(saltHex), iterations: iter, hash: 'SHA-256' }, key, 256));
  }
  const unlocked = () => !!LOCK && MG.load('mg-unlock', '') === LOCK.hash;
  function showSetup() { document.body.classList.remove('locked'); $('gate').hidden = true; }
  if (unlocked()) showSetup();
  else if (!LOCK || !window.crypto || !crypto.subtle) $('gateerr').textContent = 'The lock file (lock.js) is missing, or this browser can\'t check passcodes. Open the page from the github.io link.';
  $('gateform').addEventListener('submit', async e => {
    e.preventDefault();
    if (!LOCK) return;
    $('gateerr').textContent = 'Checking…';
    try {
      const h = await derive($('gatepass').value, LOCK.salt, LOCK.iter);
      if (h === LOCK.hash) { MG.save('mg-unlock', h); $('gatepass').value = ''; $('gateerr').textContent = ''; showSetup(); }
      else { $('gateerr').textContent = 'That passcode isn\'t right.'; $('gatepass').select(); }
    } catch (err) { $('gateerr').textContent = 'This browser can\'t check passcodes. Try Chrome.'; }
  });
  $('lockNow').addEventListener('click', () => { localStorage.removeItem('mg-unlock'); location.reload(); });
  $('pwform').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    if (f.password.value !== f.again.value) { toast('The two passcodes don\'t match.'); return; }
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const iter = 150000;
    const hash = await derive(f.password.value, salt, iter);
    const js = '// Grown-up passcode lock for Beat the Book (made ' + new Date().toLocaleDateString() + '). Upload to GitHub to replace the old lock.js.\n' +
      'window.MG_LOCK = ' + JSON.stringify({ salt, iter, hash }) + ';\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([js], { type: 'text/javascript' }));
    a.download = 'lock.js';
    a.click();
    f.reset();
    toast('lock.js downloaded. Upload it to GitHub to switch passcodes.');
  });

  renderTop();
  renderHoles();
})();
