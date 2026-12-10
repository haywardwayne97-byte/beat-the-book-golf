// Shared helpers for Beat the Book! mini golf (kids' page + grown-up page).
// Questions travel inside the QR codes themselves (in the link's #hash),
// so the site needs no database and no Google sign-in.
window.MG = (function () {
  function enc(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(str) {
    try {
      let b = String(str).replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      const bytes = Uint8Array.from(atob(b), c => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) { return null; }
  }
  function load(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function appUrl() { return new URL('./', location.href).href; }

  const q = (name, book, subject, theme) => ({ name, book, subject, theme, q: '', c: ['', '', '', ''], a: 0 });
  const DEFAULT_COURSE = {
    title: 'Beat the Book!',
    subtitle: 'Library Literacy Mini Golf',
    holes: 9,
    max: 6,        // most strokes counted on one hole
    players: 4,    // players per team
    info: [
      q('Down the Rabbit Hole', 'Alice in Wonderland', 'ELA — Genre', 'rabbit'),
      q('Hogwarts Putting Academy', 'Harry Potter and the Sorcerer’s Stone', 'Math — Multiplication', 'hogwarts'),
      q('Wimpy Kid’s School Survival', 'Diary of a Wimpy Kid', 'ELA — Point of View', 'wimpy'),
      q('Minecraft Block Challenge', 'Minecraft: The Island', 'Math — Area', 'block'),
      q('Dog Man Saves the City', 'Dog Man', 'ELA — Figurative Language', 'comic'),
      q('Mount Olympus', 'The Lightning Thief (Percy Jackson)', 'Science — Earth and Space', 'olympus'),
      q('Wonka’s Chocolate Factory', 'Charlie and the Chocolate Factory', 'Math — Division', 'wonka'),
      q('North Pole Express', 'The Polar Express', 'Science — States of Matter', 'polar'),
      q('The Grinch’s Heart', 'How the Grinch Stole Christmas!', 'ELA — Theme', 'grinch')
    ]
  };

  function normalizeCourse(c) {
    const d = DEFAULT_COURSE;
    c = c && typeof c === 'object' ? c : {};
    const holes = Math.min(18, Math.max(1, parseInt(c.holes, 10) || d.holes));
    const info = [];
    for (let i = 0; i < 18; i++) {
      const src = (c.info || [])[i] || {};
      const def = d.info[i] || {};
      const ch = Array.isArray(src.c) ? src.c.slice(0, 4).map(x => String(x == null ? '' : x)) : [];
      while (ch.length < 4) ch.push('');
      info.push({
        name: String(src.name != null ? src.name : def.name || ''),
        book: String(src.book != null ? src.book : def.book || ''),
        subject: String(src.subject != null ? src.subject : def.subject || ''),
        theme: String(src.theme || def.theme || 'classic'),
        img: typeof src.img === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(src.img) ? src.img : undefined,
        q: String(src.q || ''),
        c: ch,
        a: Math.min(3, Math.max(0, parseInt(src.a, 10) || 0))
      });
    }
    return {
      title: String(c.title || d.title).slice(0, 60),
      subtitle: String(c.subtitle != null ? c.subtitle : d.subtitle).slice(0, 80),
      holes,
      max: Math.min(20, Math.max(2, parseInt(c.max, 10) || d.max)),
      players: Math.min(8, Math.max(1, parseInt(c.players, 10) || d.players)),
      info
    };
  }

  // "Start here" QR: course layout without the questions (those are in the hole codes).
  function courseCode(c) {
    return enc({ t: c.title, s: c.subtitle, h: c.holes, m: c.max, p: c.players,
      i: c.info.slice(0, c.holes).map(x => [x.name, x.book, x.subject]) });
  }
  function courseFromCode(o) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.i)) return null;
    return normalizeCourse({ title: o.t, subtitle: o.s, holes: o.h, max: o.m, players: o.p,
      info: o.i.map(a => ({ name: a[0], book: a[1], subject: a[2] })) });
  }

  // A hole question ready for a QR code: blanks removed, answer re-pointed.
  function packQuestion(hole, x) {
    if (!x || !x.q.trim()) return null;
    const choices = [];
    let answer = -1;
    x.c.forEach((txt, i) => {
      if (String(txt).trim()) {
        if (i === x.a) answer = choices.length;
        choices.push(String(txt).trim());
      }
    });
    if (choices.length < 2 || answer < 0) return null;
    return { h: hole, n: x.name, q: x.q.trim(), c: choices, a: answer };
  }
  function validQuestion(o) {
    return !!o && typeof o === 'object' && Number.isInteger(o.h) && o.h >= 1 && o.h <= 18 &&
      typeof o.q === 'string' && Array.isArray(o.c) && o.c.length >= 2 &&
      Number.isInteger(o.a) && o.a >= 0 && o.a < o.c.length;
  }

  // ---- scoring, same rules as the paper card ----
  // Team Best = lowest player score on the hole. Bonus = -1 if the question was right.
  // Final = Team Best + Bonus, never below 1. Team Total = sum of Finals. Lowest wins.
  function teamBest(game, h) {
    const vals = game.players.map(p => (game.scores[p.id] || [])[h] || 0).filter(n => n > 0);
    return vals.length ? Math.min(...vals) : null;
  }
  function holeFinal(game, h) {
    const best = teamBest(game, h);
    if (best == null) return null;
    return Math.max(1, best + (game.bonus[h] === true ? -1 : 0));
  }
  function teamTotal(game) {
    let t = 0;
    for (let h = 0; h < game.holes; h++) t += holeFinal(game, h) || 0;
    return t;
  }

  // The paper-style card. game = null prints a blank one.
  function scorecardHtml(course, game) {
    const holes = game ? game.holes : course.holes;
    const rows = game ? game.players.length : course.players;
    const cols = Array.from({ length: holes }, (_, i) => i);
    const word = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][holes] || holes;
    const cell = v => (v == null || v === 0 ? '' : v);
    let body = '';
    for (let r = 0; r < Math.max(rows, game ? 0 : 4); r++) {
      const p = game && game.players[r];
      body += `<tr><th>${r + 1}. ${p ? `<span class="sc-name">${esc(p.name)}</span>` : '<span class="blank-line"></span>'}</th>` +
        cols.map(h => {
          if (!p) return '<td></td>';
          const n = (game.scores[p.id] || [])[h] || 0;
          const best = teamBest(game, h);
          return `<td>${n && n === best ? `<span class="circled">${n}</span>` : cell(n)}</td>`;
        }).join('') + '</tr>';
    }
    body += `<tr><th>Team Best</th>${cols.map(h => `<td>${game ? cell(teamBest(game, h)) : ''}</td>`).join('')}</tr>`;
    body += `<tr><th>Bonus question</th>${cols.map(h => `<td>${game ? (game.bonus[h] === true ? '−1' : game.bonus[h] === false ? '0' : '') : ''}</td>`).join('')}</tr>`;
    body += `<tr class="final"><th>Final score</th>${cols.map(h => `<td>${game ? cell(holeFinal(game, h)) : ''}</td>`).join('')}</tr>`;
    return `
      <div class="paper">
        <div class="paper-head">
          <div class="paper-title">${esc(course.title).toUpperCase()}</div>
          <div class="paper-sub">${esc(course.subtitle)}${course.subtitle ? ' | ' : ''}Team Scorecard</div>
        </div>
        <div class="paper-body">
          ${game && game.team ? `<div class="paper-team">Team: <b>${esc(game.team)}</b></div>` : ''}
          <p class="paper-note">Write each player's name and strokes for all ${word} holes.<br>Circle the lowest score in each column.</p>
          <table class="paper-table">
            <thead><tr><th>Player / Hole</th>${cols.map(h => `<th>${h + 1}</th>`).join('')}</tr></thead>
            <tbody>${body}</tbody>
          </table>
          <p class="paper-note">Max ${game ? game.max : course.max} strokes per hole. Bonus: −1 if correct; 0 if incorrect. Minimum final score: 1.</p>
          <div class="paper-total">TEAM TOTAL: <span class="paper-box">${game ? teamTotal(game) || '' : ''}</span></div>
          <p class="paper-win">Lowest total wins!</p>
        </div>
      </div>`;
  }

  return { enc, dec, load, save, esc, appUrl, DEFAULT_COURSE, normalizeCourse, courseCode, courseFromCode,
    packQuestion, validQuestion, teamBest, holeFinal, teamTotal, scorecardHtml };
})();
