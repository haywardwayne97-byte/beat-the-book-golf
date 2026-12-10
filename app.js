// Kids' scorecard: team + players, strokes per hole, automatic team scorecard,
// and QR bonus questions (−1 on that hole when the team gets it right).
(function () {
  const { esc } = MG;
  const AVATARS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'];
  const COLORS = ['#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#14b8a6', '#ec4899', '#f97316', '#64748b'];
  // Simple line icons (no emoji).
  const P = {
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2.5 4L16 12H5"/><circle cx="17.5" cy="19" r="1.6"/>',
    home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M7 5v14l11-7z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v2M14 20h6M18 17v3"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 14h10v6H7z"/>',
    again: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><path d="M12 17h.01"/>',
    thumb: '<path d="M7 11v9H4v-9z"/><path d="M7 11l4-7a2 2 0 0 1 2 2v4h5.2a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17 20H7"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 11 6 3h4l2 5M15.5 11 18 3h-4l-2 5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'
  };
  const icon = (n, fill) => `<svg class="ico" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const initials = name => { const w = String(name || '?').trim().split(/\s+/); return esc(((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase()); };
  const JSQR_URL = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';

  const app = document.getElementById('app');
  const modal = document.getElementById('modal');
  const toastEl = document.getElementById('toast');
  const printArea = document.getElementById('print-area');

  let course = MG.normalizeCourse(MG.load('mg-course', MG.DEFAULT_COURSE));
  let game = MG.load('mg-game', null);
  if (game && (!Array.isArray(game.players) || !Array.isArray(game.bonus))) game = null;
  let view = game && !game.finished ? 'play' : 'home';
  let tab = 'hole';
  let draft = MG.load('mg-draft', null) || { team: '', players: [] };
  let scan = null;

  const saveGame = () => MG.save('mg-game', game);
  const saveDraft = () => MG.save('mg-draft', draft);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const holeInfo = h => (game && game.info ? game.info[h] : course.info[h]) || {};
  const holePlayed = h => MG.teamBest(game, h) != null;

  // ---------- views ----------
  function render() {
    if (view === 'setup') return renderSetup();
    if (view === 'play' && game) return renderPlay();
    if (view === 'finish' && game) return renderFinish();
    return renderHome();
  }

  function renderHome() {
    app.className = 'wrap';
    const inProgress = game && !game.finished;
    app.innerHTML = `
      <div class="hero">
        <span class="flag">${icon('flag')}</span>
        <h1>${esc(course.title)}</h1>
        <p class="muted">${esc(course.subtitle)} · ${course.holes} holes</p>
      </div>
      <div class="stack home-actions">
        ${inProgress ? `<button class="btn block sun" data-act="continue">${icon('play', 1)} Keep playing (hole ${game.current + 1})</button>` : ''}
        <button class="btn block" data-act="new">${icon('users')} New team game</button>
        <button class="btn block ghost" data-act="scan">${icon('qr')} Scan a QR code</button>
        ${game && game.finished ? `<button class="btn block ghost" data-act="last">${icon('trophy')} Our last scorecard</button>` : ''}
      </div>
      <a class="link-quiet" href="teacher.html">Grown-ups: questions, QR codes &amp; printable scorecards</a>`;
  }

  function renderSetup() {
    app.className = 'wrap';
    const players = draft.players;
    const full = players.length >= course.players;
    app.innerHTML = `
      <div class="topbar">
        <button class="icon-btn" data-act="home" aria-label="Back">${icon('back')}</button>
        <div class="title"><b>Your team</b></div>
        <span style="width:48px"></span>
      </div>
      <div class="card">
        <label class="lbl" for="tname">Team name</label>
        <input id="tname" class="field" maxlength="24" placeholder="The Bookworms" value="${esc(draft.team)}" autocomplete="off">
      </div>
      <div class="card">
        <label class="lbl" for="pname">Players (up to ${course.players})</label>
        <form class="row add-row" data-form="add">
          <input id="pname" class="field" maxlength="16" placeholder="Type a name" autocomplete="off" ${full ? 'disabled' : ''}>
          <button class="btn" ${full ? 'disabled' : ''}>Add</button>
        </form>
        ${players.length ? `<ul class="player-list">${players.map((p, i) => `
          <li>
            <button class="avatar" style="--c:${p.color}" data-act="avatar" data-i="${i}" aria-label="Change color for ${esc(p.name)}">${initials(p.name)}</button>
            <span class="pname">${i + 1}. ${esc(p.name)}</span>
            <button class="x" data-act="remove" data-i="${i}" aria-label="Remove ${esc(p.name)}">×</button>
          </li>`).join('')}</ul>
          <p class="muted center" style="font-size:15px;margin:10px 0 0">Tap a badge to change its color.</p>`
        : `<p class="muted center" style="margin:16px 0 4px">Add everyone on your team.</p>`}
      </div>
      <div class="card rules">
        <b>How scoring works</b>
        <ul>
          <li>Everyone counts their strokes on each hole.</li>
          <li>Your <b>Team Best</b> is the lowest score on that hole.</li>
          <li>Get the hole's bonus question right: <b>−1</b>!</li>
          <li>Lowest team total wins!</li>
        </ul>
      </div>
      <div class="navbar"><div class="inner">
        <button class="btn sun" data-act="start" ${players.length ? '' : 'disabled'}>Let's play! ${icon('next')}</button>
      </div></div>`;
    document.getElementById('tname').addEventListener('input', e => { draft.team = e.target.value; saveDraft(); });
  }

  function renderPlay() {
    const h = game.current;
    const info = holeInfo(h);
    const last = h === game.holes - 1;
    app.className = 'wrap t-' + ((course.info[h] && course.info[h].theme) || 'classic');
    app.innerHTML = `
      <div class="topbar">
        <button class="icon-btn" data-act="home" aria-label="Menu">${icon('home')}</button>
        <div class="title"><b>Hole ${h + 1}</b><span class="muted" style="font-size:15px">of ${game.holes}</span></div>
        <button class="icon-btn" data-act="scan" aria-label="Scan QR code">${icon('qr')}</button>
      </div>
      <div class="dots">${Array.from({ length: game.holes }, (_, i) =>
        `<button data-act="go" data-i="${i}" class="${i === h ? 'cur' : holePlayed(i) ? 'done' : ''}" aria-label="Hole ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="tabs">
        <button class="${tab === 'hole' ? 'on' : ''}" data-act="tab" data-tab="hole">This hole</button>
        <button class="${tab === 'board' ? 'on' : ''}" data-act="tab" data-tab="board">Scorecard</button>
      </div>
      ${tab === 'hole' ? holeHtml(h, info) : boardHtml()}
      <div class="navbar"><div class="inner">
        <button class="btn ghost" data-act="prev" ${h === 0 ? 'disabled' : ''} aria-label="Previous hole">${icon('prev')}</button>
        ${last
          ? `<button class="btn sun" data-act="finish">${icon('trophy')} Finish</button>`
          : `<button class="btn" data-act="next">Next hole ${icon('next')}</button>`}
      </div></div>`;
  }

  function holeHtml(h, info) {
    const best = MG.teamBest(game, h);
    const fin = MG.holeFinal(game, h);
    const b = game.bonus[h];
    const head = info.name ? `
      <div class="card hole-head">
        <div class="kicker">Hole ${h + 1}</div>
        <div class="hole-name">${esc(info.name)}</div>
        <div class="muted">${icon('book')} ${esc(info.book)}${info.subject ? ` · ${esc(info.subject)}` : ''}</div>
      </div>` : '';
    const players = game.players.map(p => {
      const n = (game.scores[p.id] || [])[h] || 0;
      const isBest = n && n === best && game.players.length > 1;
      return `
        <div class="card pcard${isBest ? ' best' : ''}" style="--c:${p.color}">
          <span class="avatar" style="--c:${p.color}">${initials(p.name)}</span>
          <div class="info">
            <span class="pname">${esc(p.name)}</span>
            <span class="sub">${isBest ? icon('medal') + ' Team best' : '&nbsp;'}</span>
          </div>
          <div class="counter">
            <button class="step" data-act="minus" data-id="${p.id}" ${n <= 0 ? 'disabled' : ''} aria-label="One less stroke for ${esc(p.name)}">${icon('minus')}</button>
            <span class="num ${n ? '' : 'zero'}" aria-live="polite">${n}</span>
            <button class="step plus" data-act="plus" data-id="${p.id}" ${n >= game.max ? 'disabled' : ''} aria-label="One more stroke for ${esc(p.name)}">${icon('plus')}</button>
          </div>
        </div>`;
    }).join('');
    const bonus = `
      <div class="card qbanner ${b === true ? 'done' : b === false ? 'tried' : ''}">
        <span class="big">${b === true ? icon('star', 1) : b === false ? icon('thumb') : icon('help')}</span>
        <div style="flex:1">${b === true
          ? `<b>Bonus correct! −1</b><div class="muted" style="font-size:15px">Nice reading, team!</div>`
          : b === false
            ? `<b>Bonus tried</b><div class="muted" style="font-size:15px">No change this time: 0</div>`
            : `<b>Bonus question!</b><div class="muted" style="font-size:15px">Scan this hole's QR code to answer.</div>`}</div>
        ${b == null ? `<button class="btn small sun" data-act="scan">${icon('qr')} Scan</button>` : ''}
      </div>`;
    const sum = `
      <div class="card hole-sum">
        <div><span>Team Best</span><b>${best == null ? '–' : best}</b></div>
        <div><span>Bonus</span><b>${b === true ? '−1' : b === false ? '0' : '–'}</b></div>
        <div class="fin"><span>Final</span><b>${fin == null ? '–' : fin}</b></div>
        <div><span>Team Total</span><b>${MG.teamTotal(game)}</b></div>
      </div>`;
    return head + players + bonus + sum;
  }

  function boardHtml() {
    return `
      <div class="card paper-wrap">${MG.scorecardHtml(course, game)}</div>
      <button class="btn block ghost" data-act="print">${icon('print')} Print or save scorecard</button>`;
  }

  function renderFinish() {
    const total = MG.teamTotal(game);
    app.className = 'wrap';
    app.innerHTML = `
      <div class="trophy">${icon('trophy')}</div>
      <h1 class="center" style="margin-top:8px">${game.team ? esc(game.team) : 'Great game, team'}!</h1>
      <p class="center muted" style="margin:0">Your team total</p>
      <div class="big-total">${total}</div>
      <p class="center muted">${game.bonus.filter(x => x === true).length} bonus question${game.bonus.filter(x => x === true).length === 1 ? '' : 's'} right. Lowest total wins!</p>
      <div class="card paper-wrap">${MG.scorecardHtml(course, game)}</div>
      <div class="stack">
        <button class="btn block" data-act="print">${icon('print')} Print or save scorecard</button>
        <button class="btn block sun" data-act="again">${icon('again')} Play again (same team)</button>
        <button class="btn block ghost" data-act="home">${icon('home')} Home</button>
      </div>`;
    if (!renderFinish.celebrated) { renderFinish.celebrated = true; confetti(); }
  }

  // ---------- game actions ----------
  function startGame() {
    game = {
      id: uid(),
      team: draft.team.trim().slice(0, 24),
      holes: course.holes,
      max: course.max,
      info: course.info.slice(0, course.holes).map(x => ({ name: x.name, book: x.book, subject: x.subject })),
      players: draft.players.map(p => ({ ...p })),
      scores: Object.fromEntries(draft.players.map(p => [p.id, Array(course.holes).fill(0)])),
      bonus: Array(course.holes).fill(null),
      current: 0,
      finished: false,
      started: Date.now()
    };
    saveGame();
    renderFinish.celebrated = false;
    view = 'play'; tab = 'hole';
    render();
    window.scrollTo(0, 0);
  }

  function goHole(i) {
    game.current = Math.max(0, Math.min(game.holes - 1, i));
    saveGame();
    tab = 'hole';
    render();
    window.scrollTo(0, 0);
  }

  function printCard() {
    printArea.innerHTML = MG.scorecardHtml(course, game);
    window.print();
  }

  // ---------- questions ----------
  function openQuestion(q) {
    if (!MG.validQuestion(q)) { toast("Hmm, that question code didn't work."); return; }
    const h = q.h - 1;
    const playing = game && !game.finished && h < game.holes;
    if (playing && game.bonus[h] != null) {
      showModal(`
        <div class="center"><span class="qhole">Hole ${q.h}</span>
        <div class="trophy${game.bonus[h] ? '' : ' calm'}">${game.bonus[h] ? icon('star', 1) : icon('thumb')}</div>
        <p class="qtext">Your team already answered the hole ${q.h} question!</p>
        <button class="btn block" data-close>OK</button></div>`);
      return;
    }
    const letters = 'ABCD';
    showModal(`
      <span class="qhole">${icon('flag')} Hole ${q.h}${q.n ? ` · ${esc(q.n)}` : ''}</span>
      <p class="qtext">${esc(q.q)}</p>
      <p class="muted" style="margin:-8px 0 14px;font-size:15px">Talk it over with your team, then pick one answer.</p>
      <div class="choices">${q.c.map((c, i) => `<button class="choice" data-pick="${i}"><span class="letter">${letters[i]}</span>${esc(c)}</button>`).join('')}</div>
      <div id="qafter"></div>
      <button class="btn block ghost" data-close id="qlater" style="margin-top:14px">Not now</button>`);

    modal.querySelectorAll('[data-pick]').forEach(btn => btn.addEventListener('click', () => {
      const pick = +btn.dataset.pick;
      const right = pick === q.a;
      modal.querySelectorAll('.choice').forEach((b, i) => {
        b.disabled = true;
        if (i === q.a) b.classList.add('right');
        else if (i === pick) b.classList.add('wrong');
      });
      document.getElementById('qlater').remove();
      if (playing) {
        game.bonus[h] = right;
        saveGame();
        if (view === 'play') render();
      }
      document.getElementById('qafter').innerHTML = `
        <p class="result ${right ? 'ok' : 'no'}">${right ? icon('check') + ' Correct!' : 'Good try!'}</p>
        <p class="center muted">${right
          ? (playing ? `<b>−1</b> on hole ${q.h} for your team!` : 'Start a team game to get the −1 bonus!')
          : `The answer is <b>${esc(q.c[q.a])}</b>.`}</p>
        <button class="btn block" data-close>Keep playing</button>`;
      if (right) confetti();
          const after = document.getElementById('qafter');
          if (after && after.scrollIntoView) after.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }));
  }

  // Codes look like  https://site/#q=...  (hole question)  or  #course=...  (start card)
  function handleLink(hash) {
    const params = new URLSearchParams(String(hash || '').replace(/^#/, ''));
    if (params.has('course')) {
      const c = MG.courseFromCode(MG.dec(params.get('course')));
      if (!c) { toast("Hmm, that course code didn't work."); return true; }
      course = c;
      MG.save('mg-course', course);
      if (!game || game.finished) view = 'home';
      render();
      toast(`Ready for ${course.title}`);
      return true;
    }
    if (params.has('q')) { openQuestion(MG.dec(params.get('q'))); return true; }
    return false;
  }

  function checkHash() {
    if (!location.hash || location.hash.length < 3) return;
    const h = location.hash;
    history.replaceState(null, '', location.pathname + location.search);
    handleLink(h);
  }

  // ---------- in-app QR scanner ----------
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = JSQR_URL; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function openScanner() {
    showModal(`
      <h2 style="justify-content:center">${icon('camera')} Scan a QR code</h2>
      <div class="scanbox"><video id="scanvid" playsinline muted></video><div class="scanframe"></div></div>
      <p class="center muted" id="scanmsg">Point the camera at the code.</p>
      <button class="btn block ghost" data-close>Cancel</button>`);
    const msg = document.getElementById('scanmsg');
    const video = document.getElementById('scanvid');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      msg.innerHTML = "This browser can't use the camera here.<br>Use your device's <b>Camera app</b> to scan the code instead.";
      return;
    }
    try {
      const [stream] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }),
        loadJsQR()
      ]);
      if (modal.hidden || !document.getElementById('scanvid')) { stream.getTracks().forEach(t => t.stop()); return; }
      scan = { stream, raf: 0 };
      video.srcObject = stream;
      await video.play();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const tick = () => {
        if (!scan) return;
        if (video.readyState >= 2 && video.videoWidth) {
          const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
          if (code && code.data) { gotCode(code.data); return; }
        }
        scan.raf = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      msg.innerHTML = "The camera didn't start. Tap <b>Allow</b> if it asks, or use your device's <b>Camera app</b> to scan the code.";
    }
  }

  function gotCode(text) {
    if (navigator.vibrate) navigator.vibrate(60);
    closeModal();
    let hash = '';
    try { hash = new URL(text, location.href).hash; } catch (e) { /* not a link */ }
    if (!handleLink(hash)) toast("That code isn't part of this game.");
  }

  function stopScanner() {
    if (!scan) return;
    cancelAnimationFrame(scan.raf);
    scan.stream.getTracks().forEach(t => t.stop());
    scan = null;
  }

  // Size the question panel to the part of the screen you can see (works on older iPads too).
  function fitSheet() {
    const sh = modal.querySelector('.sheet');
    if (sh) sh.style.maxHeight = (window.innerHeight - (window.innerWidth <= 560 ? 12 : 32)) + 'px';
  }
  window.addEventListener('resize', () => { if (!modal.hidden) fitSheet(); });

  // ---------- modal, toast, confetti ----------
  function showModal(html) {
    stopScanner();
    modal.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const sh = modal.querySelector('.sheet'); if (sh) sh.scrollTop = 0;
    fitSheet();
  }
  function closeModal() {
    stopScanner();
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    modal.innerHTML = '';
  }
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  let toastTimer;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
  }

  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div');
    box.className = 'confetti';
    const bits = ['#22c55e', '#fbbf24', '#3b82f6', '#ec4899', '#8b5cf6', '#f97316'];
    for (let i = 0; i < 36; i++) {
      const s = document.createElement('span');
      s.style.background = bits[i % bits.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      s.style.animationDelay = Math.random() * 0.5 + 's';
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4200);
  }

  // ---------- events ----------
  app.addEventListener('submit', e => {
    if (e.target.dataset.form !== 'add') return;
    e.preventDefault();
    const input = document.getElementById('pname');
    const name = input.value.trim().slice(0, 16);
    if (!name || draft.players.length >= course.players) return;
    const used = new Set(draft.players.map(p => p.emoji));
    const i = draft.players.length;
    draft.players.push({ id: uid(), name, emoji: AVATARS.find(a => !used.has(a)) || AVATARS[i % AVATARS.length], color: COLORS[i % COLORS.length] });
    saveDraft();
    render();
    const again = document.getElementById('pname');
    if (again && !again.disabled) again.focus();
  });

  app.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = el.dataset.act;
    const i = +el.dataset.i;
    switch (act) {
      case 'new':
        if (game && !game.finished && !confirm('Start a new game? The game you are playing now will be cleared.')) return;
        if (game && !draft.players.length) { draft = { team: game.team || '', players: game.players.map(p => ({ ...p })) }; saveDraft(); }
        view = 'setup'; render(); window.scrollTo(0, 0); break;
      case 'continue': view = 'play'; render(); break;
      case 'last': view = 'finish'; renderFinish.celebrated = true; render(); break;
      case 'home': view = 'home'; render(); window.scrollTo(0, 0); break;
      case 'scan': openScanner(); break;
      case 'avatar': {
        const p = draft.players[i];
        p.color = COLORS[(COLORS.indexOf(p.color) + 1) % COLORS.length];
        saveDraft(); render(); break;
      }
      case 'remove': draft.players.splice(i, 1); saveDraft(); render(); break;
      case 'start': if (draft.players.length) startGame(); break;
      case 'tab': tab = el.dataset.tab; render(); break;
      case 'go': goHole(i); break;
      case 'prev': goHole(game.current - 1); break;
      case 'next': goHole(game.current + 1); break;
      case 'print': printCard(); break;
      case 'plus':
      case 'minus': {
        const row = game.scores[el.dataset.id];
        const h = game.current;
        row[h] = Math.max(0, Math.min(game.max, (row[h] || 0) + (act === 'plus' ? 1 : -1)));
        if (act === 'plus' && row[h] === game.max) toast(`${game.max} is the most strokes on one hole. On to the next!`);
        saveGame(); render(); break;
      }
      case 'finish': {
        const missing = [];
        for (let h = 0; h < game.holes; h++) if (!holePlayed(h)) missing.push(h + 1);
        if (missing.length && !confirm(`No scores yet for hole ${missing.join(', ')}. Finish anyway?`)) return;
        game.finished = true; saveGame();
        renderFinish.celebrated = false;
        view = 'finish'; render(); window.scrollTo(0, 0); break;
      }
      case 'again':
        draft = { team: game.team || '', players: game.players.map(p => ({ ...p })) };
        saveDraft(); startGame(); break;
    }
  });

  window.addEventListener('hashchange', checkHash);
  render();
  checkHash();
})();
