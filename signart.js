// Original drawings for the hole signs (no emoji, no copied characters).
// Each theme has a character (l) and a prop (r), shown on each side of the QR code.
window.SIGN_ART = (function () {
  const S = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true">${body}</svg>`;

  // Pixel art from text maps: each character is one colored square ('.' = empty).
  function pixels(rows, colors, size) {
    const w = Math.max(...rows.map(r => r.length));
    let out = '';
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (colors[ch]) out += `<rect x="${x * size}" y="${y * size}" width="${size + 0.4}" height="${size + 0.4}" fill="${colors[ch]}"/>`;
    }));
    return S(`0 0 ${w * size} ${rows.length * size}`, `<g shape-rendering="crispEdges">${out}</g>`);
  }

  const heart = (x, y, s, fill, extra = '') =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 18 C-22 4 -26 -12 -14 -18 C-7 -21 -1 -17 0 -11 C1 -17 7 -21 14 -18 C26 -12 22 4 0 18Z" fill="${fill}" ${extra}/>`;
  const star = (x, y, r, fill) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1);
    }
    return `<path d="${d}Z" fill="${fill}"/>`;
  };
  const burst = (x, y, r1, r2, n, fill, stroke) => {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const a = Math.PI / n * i, rr = i % 2 ? r2 : r1;
      d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1);
    }
    return `<path d="${d}Z" fill="${fill}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`;
  };

  const art = {};

  // 1. Down the Rabbit Hole
  art.rabbit = {
    l: S('0 0 220 290', `
      <g stroke="#1b0f33" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
        <path d="M78 18 q-22 44 4 92 q14 4 20 -6 q4 -52 -24 -86z" fill="#fff"/>
        <path d="M142 18 q22 44 -4 92 q-14 4 -20 -6 q-4 -52 24 -86z" fill="#fff"/>
      </g>
      <path d="M80 34 q-10 32 6 64" stroke="#f7a8c4" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M140 34 q10 32 -6 64" stroke="#f7a8c4" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M62 172 q48 -18 96 0 l16 96 h-128z" fill="#3ec1b4" stroke="#1b0f33" stroke-width="5" stroke-linejoin="round"/>
      <path d="M88 168 h44 l6 72 l-28 18 l-28 -18z" fill="#e63946" stroke="#1b0f33" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="110" cy="196" r="4.5" fill="#ffd166"/><circle cx="110" cy="214" r="4.5" fill="#ffd166"/><circle cx="110" cy="232" r="4.5" fill="#ffd166"/>
      <path d="M116 204 q26 26 46 24" stroke="#ffd166" stroke-width="3.5" fill="none" stroke-dasharray="5 4"/>
      <ellipse cx="110" cy="124" rx="47" ry="42" fill="#fff" stroke="#1b0f33" stroke-width="5"/>
      <circle cx="92" cy="118" r="7.5" fill="#d62859"/><circle cx="128" cy="118" r="7.5" fill="#d62859"/>
      <circle cx="94.5" cy="115" r="2.8" fill="#fff"/><circle cx="130.5" cy="115" r="2.8" fill="#fff"/>
      <ellipse cx="78" cy="136" rx="9" ry="5.5" fill="#ffc2d6"/><ellipse cx="142" cy="136" rx="9" ry="5.5" fill="#ffc2d6"/>
      <path d="M103 131 h14 l-7 8z" fill="#ff7aa8" stroke="#1b0f33" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M110 139 q-6 9 -13 4 M110 139 q6 9 13 4" fill="none" stroke="#1b0f33" stroke-width="3" stroke-linecap="round"/>
      <path d="M76 132 h-28 M76 139 l-26 7 M144 132 h28 M144 139 l26 7" stroke="#1b0f33" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M110 172 l-18 -10 v20z M110 172 l18 -10 v20z" fill="#ffd166" stroke="#1b0f33" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="110" cy="172" r="4.5" fill="#1b0f33"/>
      <path d="M156 186 q30 12 32 38" stroke="#1b0f33" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M156 186 q30 12 32 38" stroke="#3ec1b4" stroke-width="11" fill="none" stroke-linecap="round"/>
      <circle cx="176" cy="250" r="27" fill="#ffd166" stroke="#1b0f33" stroke-width="5"/>
      <rect x="170" y="216" width="12" height="9" rx="2" fill="#ffd166" stroke="#1b0f33" stroke-width="3"/>
      <circle cx="176" cy="250" r="19" fill="#fffbea"/>
      <path d="M176 250 v-13 M176 250 l9 5" stroke="#1b0f33" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="188" cy="226" r="11" fill="#fff" stroke="#1b0f33" stroke-width="4"/>
      <ellipse cx="84" cy="276" rx="26" ry="11" fill="#fff" stroke="#1b0f33" stroke-width="5"/>
      <ellipse cx="136" cy="276" rx="26" ry="11" fill="#fff" stroke="#1b0f33" stroke-width="5"/>`),
    r: S('0 0 220 290', `
      <g transform="rotate(-12 110 100)">
        <rect x="52" y="22" width="116" height="160" rx="14" fill="#fff" stroke="#1b0f33" stroke-width="5"/>
        <text x="66" y="62" font-family="Georgia, serif" font-size="32" font-weight="700" fill="#d62859">A</text>
        <text x="154" y="170" font-family="Georgia, serif" font-size="32" font-weight="700" fill="#d62859" text-anchor="end">A</text>
        ${heart(110, 100, 2.1, '#d62859')}
      </g>
      <path d="M92 182 q-10 -14 0 -26 q10 -12 0 -24" stroke="#d9c6ff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M122 182 q-10 -14 0 -26 q10 -12 0 -24" stroke="#d9c6ff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="110" cy="268" rx="78" ry="14" fill="#ffd166" stroke="#1b0f33" stroke-width="5"/>
      <path d="M168 210 q30 0 26 24 q-4 18 -30 12" fill="none" stroke="#1b0f33" stroke-width="6"/>
      <path d="M50 196 h118 q-4 66 -59 66 q-55 0 -59 -66z" fill="#fff" stroke="#1b0f33" stroke-width="5" stroke-linejoin="round"/>
      <path d="M58 216 q51 14 102 0" stroke="#3ec1b4" stroke-width="7" fill="none"/>
      ${heart(86, 236, 0.45, '#d62859')}${heart(110, 240, 0.45, '#d62859')}${heart(134, 236, 0.45, '#d62859')}`)
  };

  // 2. Hogwarts Putting Academy (original young wizard + owl)
  art.hogwarts = {
    l: S('0 0 230 290', `
      <path d="M62 176 q44 -16 88 0 l24 104 h-136z" fill="#2a0a0f" stroke="#120305" stroke-width="5" stroke-linejoin="round"/>
      <path d="M106 172 v106" stroke="#d4a73c" stroke-width="7"/>
      <path d="M90 170 l16 22 l16 -22z" fill="#fff" stroke="#120305" stroke-width="3" stroke-linejoin="round"/>
      <path d="M150 188 q34 -6 46 -44" stroke="#120305" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M150 188 q34 -6 46 -44" stroke="#2a0a0f" stroke-width="13" fill="none" stroke-linecap="round"/>
      <circle cx="197" cy="140" r="10" fill="#f2c9a0" stroke="#120305" stroke-width="4"/>
      <path d="M200 134 l14 -46" stroke="#120305" stroke-width="9" stroke-linecap="round"/>
      <path d="M200 134 l14 -46" stroke="#7a4b24" stroke-width="5" stroke-linecap="round"/>
      ${star(216, 74, 16, '#f3c969')}${star(196, 56, 7, '#fff3c4')}${star(226, 102, 6, '#fff3c4')}
      <path d="M66 118 q40 -22 80 0 v26 h-80z" fill="#5a3418"/>
      <circle cx="106" cy="140" r="35" fill="#f2c9a0" stroke="#120305" stroke-width="5"/>
      <circle cx="93" cy="138" r="4.5" fill="#120305"/><circle cx="119" cy="138" r="4.5" fill="#120305"/>
      <ellipse cx="84" cy="152" rx="7" ry="4.5" fill="#f4a3a3"/><ellipse cx="128" cy="152" rx="7" ry="4.5" fill="#f4a3a3"/>
      <path d="M96 156 q10 9 20 0" fill="none" stroke="#120305" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M106 8 l-52 100 h104z" fill="#2b2d6e" stroke="#120305" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="106" cy="108" rx="70" ry="13" fill="#2b2d6e" stroke="#120305" stroke-width="5"/>
      ${star(100, 60, 8, '#f3c969')}${star(118, 84, 6, '#f3c969')}${star(92, 92, 5, '#f3c969')}
      <rect x="70" y="276" width="30" height="10" rx="5" fill="#120305"/><rect x="112" y="276" width="30" height="10" rx="5" fill="#120305"/>`),
    r: S('0 0 220 290', `
      <path d="M58 64 l14 30 l-26 -6z M162 64 l-14 30 l26 -6z" fill="#6e4528" stroke="#2a1608" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="110" cy="150" rx="64" ry="82" fill="#8b5e3c" stroke="#2a1608" stroke-width="5"/>
      <path d="M50 140 q-18 50 18 86 q10 -40 -2 -84z M170 140 q18 50 -18 86 q-10 -40 2 -84z" fill="#6e4528" stroke="#2a1608" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="110" cy="172" rx="40" ry="52" fill="#ecd9b8"/>
      <path d="M92 150 l6 6 l6 -6 M116 150 l6 6 l6 -6 M100 172 l6 6 l6 -6 M108 194 l6 6 l6 -6 M90 194 l6 6 l6 -6" stroke="#8b5e3c" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="86" cy="112" r="24" fill="#fff" stroke="#2a1608" stroke-width="4"/><circle cx="134" cy="112" r="24" fill="#fff" stroke="#2a1608" stroke-width="4"/>
      <circle cx="86" cy="112" r="15" fill="#f3b33d"/><circle cx="134" cy="112" r="15" fill="#f3b33d"/>
      <circle cx="86" cy="112" r="8" fill="#1a0b03"/><circle cx="134" cy="112" r="8" fill="#1a0b03"/>
      <circle cx="89" cy="108" r="3" fill="#fff"/><circle cx="137" cy="108" r="3" fill="#fff"/>
      <path d="M102 128 h16 l-8 14z" fill="#f39c12" stroke="#2a1608" stroke-width="3" stroke-linejoin="round"/>
      <g transform="rotate(-6 110 252)">
        <rect x="62" y="226" width="96" height="58" rx="5" fill="#f6e7c1" stroke="#2a1608" stroke-width="4"/>
        <path d="M62 230 l48 32 l48 -32" fill="none" stroke="#2a1608" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="110" cy="262" r="10" fill="#b3202a"/>
      </g>
      <path d="M86 230 v-8 M96 230 v-10 M124 230 v-10 M134 230 v-8" stroke="#f39c12" stroke-width="6" stroke-linecap="round"/>`)
  };

  // 3. Wimpy Kid's School Survival (original doodle kid + notebook)
  const ink = 'stroke="#222" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"';
  art.wimpy = {
    l: S('0 0 220 300', `
      <rect x="44" y="150" width="132" height="92" rx="22" fill="#e63946" ${ink}/>
      <path d="M76 160 h68 l8 70 h-84z" fill="#fff" ${ink}/>
      <path d="M72 180 h76 M71 198 h78 M70 216 h80" stroke="#3a86ff" stroke-width="7"/>
      <path d="M76 160 h68 l8 70 h-84z" fill="none" ${ink}/>
      <path d="M88 162 l-6 62 M132 162 l6 62" stroke="#a61b26" stroke-width="7" stroke-linecap="round"/>
      <path d="M70 186 l-24 38 M150 186 l24 38" fill="none" ${ink}/>
      <circle cx="44" cy="228" r="7" fill="#fff" ${ink}/><circle cx="176" cy="228" r="7" fill="#fff" ${ink}/>
      <path d="M92 230 l-6 46 M128 230 l6 46" fill="none" ${ink}/>
      <path d="M70 280 q14 -12 24 0z M126 280 q10 -12 24 0z" fill="#222" ${ink}/>
      <ellipse cx="110" cy="92" rx="58" ry="62" fill="#fff" ${ink}/>
      <path d="M54 76 l8 -26 l12 16 l8 -30 l14 22 l10 -30 l12 26 l14 -24 l8 28 l14 -14 l2 32 q-30 -18 -102 0z" fill="#222" ${ink}/>
      <path d="M52 92 q-12 2 -10 14 q2 10 12 8 M168 92 q12 2 10 14 q-2 10 -12 8" fill="#fff" ${ink}/>
      <path d="M84 90 l14 -6 M136 90 l-14 -6" fill="none" ${ink}/>
      <circle cx="92" cy="100" r="4.5" fill="#222"/><circle cx="128" cy="100" r="4.5" fill="#222"/>
      <path d="M92 128 q6 -6 12 0 q6 6 12 0 q6 -6 12 0" fill="none" ${ink}/>
      <path d="M160 64 q8 14 0 20 q-8 -6 0 -20z" fill="#7cc6fe" stroke="#222" stroke-width="3"/>`),
    r: S('0 0 220 300', `
      <g transform="rotate(5 110 140)">
        <rect x="36" y="36" width="148" height="196" rx="8" fill="#222" ${ink}/>
        <path d="M50 60 q12 6 20 -2 M96 52 q8 10 18 2 M140 64 q10 -6 22 4 M54 200 q10 -8 22 2 M118 210 q12 6 24 -4 M70 98 q8 4 14 -4 M150 110 q8 6 16 -2 M60 160 q10 4 16 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
        <rect x="36" y="36" width="20" height="196" fill="#444"/>
        <rect x="62" y="104" width="114" height="64" rx="4" fill="#fff" ${ink}/>
        <text x="118" y="128" font-family="'Patrick Hand', 'Comic Sans MS', cursive" font-size="17" text-anchor="middle" fill="#222">MY SCHOOL</text>
        <text x="118" y="154" font-family="'Patrick Hand', 'Comic Sans MS', cursive" font-size="15" text-anchor="middle" fill="#222">SURVIVAL GUIDE</text>
      </g>
      <g transform="rotate(-35 110 250)">
        <rect x="30" y="238" width="150" height="24" fill="#ffd23f" ${ink}/>
        <path d="M180 238 l26 12 l-26 12z" fill="#f2d2a9" ${ink}/>
        <path d="M198 246 l8 4 l-8 4z" fill="#222"/>
        <rect x="14" y="238" width="18" height="24" rx="4" fill="#ff8fab" ${ink}/>
      </g>`)
  };

  // 4. Minecraft Block Challenge (original pixel golfer + gem & grass block)
  art.block = {
    l: pixels([
      '..cccccccc......',
      '.cccccccccccc...',
      '..hhhhhhhh......',
      '..hsssssss......',
      '..swkssswk......',
      '..ssssssss......',
      '..sssmmsss......',
      '..ssssssss......',
      '.bbbbbbbbbb.....',
      'sbbbbbbbbbbs....',
      'sbbbbbbbbbbsg...',
      'sbbbbbbbbbbs.g..',
      '..bbbbbbbb....g.',
      '..pppppppp....g.',
      '..ppp..ppp.....g',
      '..ppp..ppp.....g',
      '..ppp..ppp....gg',
      '.kkkk..kkkk.w.gg'
    ], { c: '#e63946', h: '#4a2f1b', s: '#e0ac69', w: '#ffffff', k: '#2b2b2b', m: '#9c4a2f', b: '#3aa0ff', p: '#3b3b8f', g: '#c9cfd6' }, 12),
    r: S('0 0 192 260', `
      ${pixels([
        '...kkkkkk...',
        '..kwwccccdk.',
        '.kwccccccddk',
        'kkkkkkkkkkkk',
        '.kccccccddk.',
        '..kccccddk..',
        '...kccddk...',
        '....kcdk....',
        '.....kk.....'
      ], { k: '#0e3b3a', c: '#4de3e0', d: '#1fa5a2', w: '#ffffff' }, 12).replace('<svg ', '<svg x="24" y="0" width="144" height="108" ')}
      ${pixels([
        'gggggggg',
        'gGgggGgg',
        'dgdGddgd',
        'dddddddd',
        'ddDdddDd',
        'dddddddd',
        'dDdddDdd',
        'dddddddd'
      ], { g: '#5fb83b', G: '#3f8f27', d: '#8b5a2b', D: '#5e3a17' }, 18).replace('<svg ', '<svg x="24" y="116" width="144" height="144" ')}`)
  };

  // 5. Dog Man Saves the City (original caped superhero puppy + POW!)
  art.comic = {
    l: S('0 0 230 300', `
      <path d="M78 146 q-58 66 -48 146 q66 -24 124 0 q10 -80 -34 -146z" fill="#e63946" stroke="#111" stroke-width="6" stroke-linejoin="round"/>
      <path d="M78 156 q34 -14 68 0 l10 86 h-88z" fill="#2f6fde" stroke="#111" stroke-width="6" stroke-linejoin="round"/>
      ${star(112, 186, 18, '#ffd23f')}
      <rect x="70" y="236" width="88" height="14" fill="#ffd23f" stroke="#111" stroke-width="5"/>
      <path d="M86 250 v30 M138 250 v30" stroke="#111" stroke-width="22" stroke-linecap="round"/>
      <path d="M86 250 v30 M138 250 v30" stroke="#2f6fde" stroke-width="12" stroke-linecap="round"/>
      <path d="M68 284 h36 v12 h-36z M120 284 h36 v12 h-36z" fill="#e63946" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
      <path d="M146 166 q36 -16 42 -64" stroke="#111" stroke-width="24" fill="none" stroke-linecap="round"/>
      <path d="M146 166 q36 -16 42 -64" stroke="#2f6fde" stroke-width="14" fill="none" stroke-linecap="round"/>
      <circle cx="190" cy="94" r="16" fill="#e63946" stroke="#111" stroke-width="5"/>
      <path d="M64 70 q-26 10 -22 56 q16 6 26 -12z M160 70 q26 10 22 56 q-16 6 -26 -12z" fill="#8b5a2b" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="112" cy="96" rx="50" ry="46" fill="#f4e1c1" stroke="#111" stroke-width="6"/>
      <path d="M118 52 q30 2 40 30 q-14 10 -34 2z" fill="#8b5a2b"/>
      <path d="M64 86 q48 -18 96 0 v18 q-48 -12 -96 0z" fill="#111"/>
      <ellipse cx="92" cy="92" rx="9" ry="7" fill="#fff"/><ellipse cx="132" cy="92" rx="9" ry="7" fill="#fff"/>
      <circle cx="94" cy="93" r="4" fill="#111"/><circle cx="134" cy="93" r="4" fill="#111"/>
      <ellipse cx="112" cy="120" rx="26" ry="18" fill="#fff" stroke="#111" stroke-width="5"/>
      <ellipse cx="112" cy="110" rx="10" ry="7" fill="#111"/>
      <path d="M100 124 q12 10 24 0" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>
      <path d="M106 127 q6 16 12 0" fill="#ff6b8b" stroke="#111" stroke-width="3"/>`),
    r: S('0 0 230 300', `
      <rect x="18" y="196" width="40" height="96" fill="#1d3557" stroke="#111" stroke-width="5"/>
      <rect x="56" y="160" width="46" height="132" fill="#457b9d" stroke="#111" stroke-width="5"/>
      <rect x="100" y="210" width="36" height="82" fill="#1d3557" stroke="#111" stroke-width="5"/>
      <rect x="134" y="176" width="50" height="116" fill="#457b9d" stroke="#111" stroke-width="5"/>
      <rect x="182" y="220" width="32" height="72" fill="#1d3557" stroke="#111" stroke-width="5"/>
      <g fill="#ffd23f">
        <rect x="28" y="210" width="8" height="10"/><rect x="42" y="232" width="8" height="10"/><rect x="66" y="176" width="9" height="11"/><rect x="84" y="200" width="9" height="11"/><rect x="66" y="226" width="9" height="11"/>
        <rect x="144" y="192" width="9" height="11"/><rect x="164" y="214" width="9" height="11"/><rect x="144" y="240" width="9" height="11"/><rect x="110" y="226" width="8" height="10"/>
      </g>
      ${burst(115, 92, 100, 64, 12, '#ffd23f', '#111')}
      ${burst(115, 92, 70, 48, 12, '#e63946', '#111')}
      <text x="115" y="112" font-family="Bangers, Impact, sans-serif" font-size="58" text-anchor="middle" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke" transform="rotate(-8 115 92)">POW!</text>`)
  };

  // 6. Mount Olympus (Zeus-style sky god + temple)
  art.olympus = {
    l: S('0 0 230 300', `
      <path d="M56 176 q52 -20 104 0 l18 116 h-140z" fill="#fff" stroke="#1d3557" stroke-width="5" stroke-linejoin="round"/>
      <path d="M64 180 l92 108" stroke="#2e86de" stroke-width="16"/>
      <path d="M60 190 q50 18 96 -6" fill="none" stroke="#c9a227" stroke-width="5"/>
      <path d="M158 186 q36 -10 44 -62" stroke="#1d3557" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M158 186 q36 -10 44 -62" stroke="#e8b98d" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M206 18 l-30 62 h22 l-20 58 l46 -76 h-24 l20 -44z" fill="#ffd23f" stroke="#1d3557" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="200" cy="118" r="13" fill="#e8b98d" stroke="#1d3557" stroke-width="4"/>
      <g fill="#f4f6fb" stroke="#1d3557" stroke-width="4">
        <circle cx="70" cy="90" r="22"/><circle cx="150" cy="90" r="22"/><circle cx="84" cy="64" r="22"/><circle cx="136" cy="64" r="22"/><circle cx="110" cy="56" r="24"/>
      </g>
      <circle cx="110" cy="104" r="36" fill="#e8b98d" stroke="#1d3557" stroke-width="5"/>
      <g fill="#f4f6fb" stroke="#1d3557" stroke-width="4">
        <circle cx="80" cy="134" r="20"/><circle cx="140" cy="134" r="20"/><circle cx="96" cy="156" r="22"/><circle cx="124" cy="156" r="22"/><circle cx="110" cy="176" r="20"/>
      </g>
      <path d="M86 128 q24 -10 48 0 q-24 8 -48 0z" fill="#f4f6fb" stroke="#1d3557" stroke-width="4" stroke-linejoin="round"/>
      <path d="M88 90 l14 4 M132 90 l-14 4" stroke="#1d3557" stroke-width="5" stroke-linecap="round"/>
      <circle cx="96" cy="104" r="4.5" fill="#1d3557"/><circle cx="124" cy="104" r="4.5" fill="#1d3557"/>
      <g fill="#c9a227" stroke="#7a5f10" stroke-width="2">
        <ellipse cx="78" cy="70" rx="12" ry="6" transform="rotate(-30 78 70)"/><ellipse cx="94" cy="60" rx="12" ry="6" transform="rotate(-15 94 60)"/>
        <ellipse cx="126" cy="60" rx="12" ry="6" transform="rotate(15 126 60)"/><ellipse cx="142" cy="70" rx="12" ry="6" transform="rotate(30 142 70)"/>
        <ellipse cx="110" cy="56" rx="12" ry="6"/>
      </g>`),
    r: S('0 0 230 260', `
      <path d="M20 86 l95 -64 l95 64z" fill="#fbf6e9" stroke="#1d3557" stroke-width="5" stroke-linejoin="round"/>
      ${star(115, 64, 13, '#c9a227')}
      <rect x="20" y="86" width="190" height="20" fill="#c9a227" stroke="#1d3557" stroke-width="5"/>
      <g fill="#fbf6e9" stroke="#1d3557" stroke-width="5">
        <rect x="34" y="106" width="26" height="110"/><rect x="80" y="106" width="26" height="110"/><rect x="126" y="106" width="26" height="110"/><rect x="172" y="106" width="26" height="110"/>
      </g>
      <g stroke="#b9c3d6" stroke-width="3">
        <path d="M43 112 v98 M51 112 v98 M89 112 v98 M97 112 v98 M135 112 v98 M143 112 v98 M181 112 v98 M189 112 v98"/>
      </g>
      <rect x="14" y="216" width="202" height="16" fill="#fbf6e9" stroke="#1d3557" stroke-width="5"/>
      <rect x="4" y="232" width="222" height="18" fill="#c9a227" stroke="#1d3557" stroke-width="5"/>`)
  };

  // 7. Wonka's Chocolate Factory (original candy maker + golden ticket & chocolate)
  art.wonka = {
    l: S('0 0 230 300', `
      <path d="M54 172 q56 -18 112 0 l20 120 h-152z" fill="#7b2cbf" stroke="#2a1205" stroke-width="5" stroke-linejoin="round"/>
      <path d="M92 168 l18 60 l18 -60z" fill="#fff" stroke="#2a1205" stroke-width="4" stroke-linejoin="round"/>
      <path d="M92 168 l-10 40 l28 20z M128 168 l10 40 l-28 20z" fill="#5a189a" stroke="#2a1205" stroke-width="4" stroke-linejoin="round"/>
      <path d="M110 178 l-18 -10 v20z M110 178 l18 -10 v20z" fill="#e8c547" stroke="#2a1205" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="110" cy="178" r="4.5" fill="#2a1205"/>
      <path d="M164 190 q22 14 28 46" stroke="#2a1205" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M164 190 q22 14 28 46" stroke="#7b2cbf" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M200 160 v134" stroke="#2a1205" stroke-width="9" stroke-linecap="round"/>
      <path d="M200 160 v134" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/>
      <circle cx="200" cy="156" r="10" fill="#e8c547" stroke="#2a1205" stroke-width="4"/>
      <circle cx="194" cy="238" r="11" fill="#f2c9a0" stroke="#2a1205" stroke-width="4"/>
      <g fill="#e9a23b" stroke="#2a1205" stroke-width="3.5">
        <circle cx="70" cy="118" r="13"/><circle cx="66" cy="138" r="12"/><circle cx="150" cy="118" r="13"/><circle cx="154" cy="138" r="12"/>
      </g>
      <circle cx="110" cy="124" r="38" fill="#f2c9a0" stroke="#2a1205" stroke-width="5"/>
      <circle cx="96" cy="120" r="4.5" fill="#2a1205"/><circle cx="124" cy="120" r="4.5" fill="#2a1205"/>
      <path d="M88 108 q8 -6 16 0 M116 108 q8 -6 16 0" fill="none" stroke="#2a1205" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="86" cy="136" rx="7" ry="4.5" fill="#f4a3a3"/><ellipse cx="134" cy="136" rx="7" ry="4.5" fill="#f4a3a3"/>
      <path d="M94 142 q16 16 32 0" fill="#fff" stroke="#2a1205" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="74" y="20" width="72" height="72" rx="6" fill="#4a1259" stroke="#2a1205" stroke-width="5"/>
      <rect x="74" y="70" width="72" height="14" fill="#e8c547" stroke="#2a1205" stroke-width="4"/>
      <ellipse cx="110" cy="92" rx="62" ry="12" fill="#4a1259" stroke="#2a1205" stroke-width="5"/>`),
    r: S('0 0 230 290', `
      <g transform="rotate(-10 115 80)">
        <rect x="18" y="30" width="194" height="100" rx="10" fill="#f7d774" stroke="#7a5a00" stroke-width="5"/>
        <rect x="30" y="42" width="170" height="76" rx="6" fill="none" stroke="#b8860b" stroke-width="3" stroke-dasharray="7 5"/>
        <text x="115" y="80" font-family="Lobster, 'Brush Script MT', cursive" font-size="30" text-anchor="middle" fill="#7a4a00">Golden Ticket</text>
        <text x="115" y="106" font-family="Fredoka, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="3" text-anchor="middle" fill="#7a4a00">ADMIT ONE</text>
      </g>
      <g transform="rotate(8 115 210)">
        <rect x="40" y="150" width="150" height="120" rx="8" fill="#6b3410" stroke="#2a1205" stroke-width="5"/>
        <g stroke="#4a2208" stroke-width="4"><path d="M90 150 v60 M140 150 v60 M40 180 h100 M40 210 h100"/></g>
        <path d="M40 206 l40 -14 l30 16 l30 -14 l50 10 v66 h-150z" fill="#e63946" stroke="#2a1205" stroke-width="5" stroke-linejoin="round"/>
        <text x="122" y="250" font-family="Lobster, cursive" font-size="28" text-anchor="middle" fill="#fff">Choco!</text>
      </g>`)
  };

  // 8. North Pole Express (steam train + sleigh bell)
  art.polar = {
    l: S('0 0 250 230', `
      <path d="M58 70 q-10 -26 14 -34 q4 -24 30 -18 q18 -16 36 2 q26 -6 28 18 q22 4 14 26" fill="#f4f7ff" stroke="#9fb3d9" stroke-width="4"/>
      <rect x="52" y="68" width="26" height="44" fill="#222" stroke="#111" stroke-width="4"/>
      <rect x="44" y="62" width="42" height="12" rx="3" fill="#c9a227" stroke="#111" stroke-width="4"/>
      <rect x="22" y="104" width="140" height="64" rx="30" fill="#222" stroke="#111" stroke-width="5"/>
      <path d="M60 104 v64 M100 104 v64" stroke="#e63946" stroke-width="8"/>
      <circle cx="22" cy="126" r="12" fill="#ffe066" stroke="#111" stroke-width="4"/>
      <path d="M10 126 l-14 -10 v20z" fill="#fff6b0" opacity=".8"/>
      <rect x="150" y="66" width="80" height="102" rx="6" fill="#e63946" stroke="#111" stroke-width="5"/>
      <rect x="142" y="56" width="96" height="16" rx="4" fill="#222" stroke="#111" stroke-width="4"/>
      <rect x="166" y="82" width="48" height="36" rx="4" fill="#ffe066" stroke="#111" stroke-width="4"/>
      <path d="M190 82 v36" stroke="#111" stroke-width="4"/>
      <path d="M14 168 l24 -10 v10z" fill="#c9a227" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
      <rect x="18" y="164" width="220" height="12" fill="#444" stroke="#111" stroke-width="4"/>
      <g stroke="#111" stroke-width="5">
        <circle cx="58" cy="190" r="22" fill="#e63946"/><circle cx="116" cy="190" r="22" fill="#e63946"/><circle cx="196" cy="186" r="28" fill="#e63946"/>
      </g>
      <g fill="#c9a227"><circle cx="58" cy="190" r="7"/><circle cx="116" cy="190" r="7"/><circle cx="196" cy="186" r="9"/></g>
      <path d="M58 190 h138" stroke="#c9a227" stroke-width="6" stroke-linecap="round"/>`),
    r: S('0 0 220 270', `
      <path d="M110 40 v26" stroke="#e63946" stroke-width="10"/>
      <path d="M110 34 q-46 -40 -58 -4 q16 22 58 4z M110 34 q46 -40 58 -4 q-16 22 -58 4z" fill="#e63946" stroke="#7a0f17" stroke-width="5" stroke-linejoin="round"/>
      <path d="M100 30 l-26 54 l18 -6 l6 20z M120 30 l26 54 l-18 -6 l-6 20z" fill="#c81d2a" stroke="#7a0f17" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="110" cy="34" r="11" fill="#c81d2a" stroke="#7a0f17" stroke-width="4"/>
      <circle cx="110" cy="160" r="86" fill="#cfd6e3" stroke="#5b6472" stroke-width="6"/>
      <ellipse cx="80" cy="124" rx="24" ry="34" fill="#fff" opacity=".75" transform="rotate(30 80 124)"/>
      <path d="M36 176 q74 24 148 0" fill="none" stroke="#5b6472" stroke-width="6"/>
      <path d="M78 200 q32 18 64 0 q-6 22 -32 22 q-26 0 -32 -22z" fill="#2c3440" stroke="#2c3440" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="110" cy="226" r="10" fill="#5b6472"/>
      <text x="110" y="168" font-family="'Mountains of Christmas', Georgia, serif" font-weight="700" font-size="30" text-anchor="middle" fill="#5b6472">Believe</text>`)
  };

  // 9. The Grinch's Heart (growing heart + presents)
  art.grinch = {
    l: S('0 0 230 260', `
      ${heart(115, 120, 5.2, 'none', 'stroke="#ffe066" stroke-width="1.1" stroke-dasharray="3 2.4"')}
      ${heart(115, 120, 4.1, 'none', 'stroke="#ffb3c1" stroke-width="1.3" stroke-dasharray="3 2.4"')}
      ${heart(115, 118, 3.0, '#e63946', 'stroke="#7a0f17" stroke-width="1.8"')}
      <path d="M86 92 q8 -12 22 -10" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M14 70 l14 8 M10 120 h16 M14 170 l14 -8 M216 70 l-14 8 M220 120 h-16 M216 170 l-14 -8" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <text x="115" y="250" font-family="Chewy, 'Comic Sans MS', cursive" font-size="34" text-anchor="middle" fill="#fff" stroke="#14501a" stroke-width="6" paint-order="stroke">3 sizes bigger!</text>`),
    r: S('0 0 230 290', `
      <rect x="20" y="170" width="120" height="110" rx="6" fill="#e63946" stroke="#14501a" stroke-width="5"/>
      <path d="M80 170 v110 M20 222 h120" stroke="#ffe066" stroke-width="14"/>
      <rect x="120" y="196" width="94" height="84" rx="6" fill="#fff" stroke="#14501a" stroke-width="5"/>
      <path d="M167 196 v84" stroke="#e63946" stroke-width="12"/>
      <g stroke="#e63946" stroke-width="5"><path d="M130 214 l16 -12 M130 240 l16 -12 M130 266 l16 -12 M184 214 l16 -12 M184 240 l16 -12 M184 266 l16 -12"/></g>
      <rect x="44" y="84" width="104" height="88" rx="6" fill="#2b8a3e" stroke="#14501a" stroke-width="5"/>
      <path d="M96 84 v88 M44 128 h104" stroke="#e63946" stroke-width="12"/>
      <path d="M96 84 q-36 -36 -44 -6 q10 14 44 6z M96 84 q36 -36 44 -6 q-10 14 -44 6z" fill="#e63946" stroke="#7a0f17" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="96" cy="84" r="9" fill="#c81d2a" stroke="#7a0f17" stroke-width="4"/>
      <circle cx="190" cy="56" r="26" fill="#e63946" stroke="#7a0f17" stroke-width="5"/>
      <rect x="182" y="24" width="16" height="10" rx="2" fill="#c9a227" stroke="#7a0f17" stroke-width="3"/>
      <path d="M190 24 q-4 -14 6 -18" stroke="#fff" stroke-width="3" fill="none"/>
      <ellipse cx="182" cy="48" rx="7" ry="10" fill="#fff" opacity=".7"/>`)
  };

  // Plain mini golf (extra holes)
  art.classic = {
    l: S('0 0 220 280', `
      <ellipse cx="110" cy="250" rx="90" ry="20" fill="#2ea35d" stroke="#146c3a" stroke-width="5"/>
      <ellipse cx="140" cy="248" rx="16" ry="6" fill="#0d3b20"/>
      <path d="M140 248 v-200" stroke="#555" stroke-width="7" stroke-linecap="round"/>
      <path d="M144 50 l64 22 l-64 24z" fill="#e63946" stroke="#7a0f17" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="70" cy="236" r="14" fill="#fff" stroke="#146c3a" stroke-width="4"/>`),
    r: S('0 0 220 280', `
      <rect x="40" y="60" width="140" height="180" rx="10" fill="#2e86de" stroke="#1d3557" stroke-width="5"/>
      <rect x="40" y="60" width="26" height="180" fill="#1d6fb8" stroke="#1d3557" stroke-width="5"/>
      <rect x="84" y="96" width="78" height="40" rx="4" fill="#fff" stroke="#1d3557" stroke-width="4"/>
      <path d="M180 66 v170" stroke="#fff" stroke-width="8"/>`)
  };

  // Small line icons used instead of emoji in the sign text.
  const icons = {
    book: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z M12 6v13.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    camera: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M4 8h3.5l1.8-2.5h5.4L16.5 8H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="13.3" r="3.4" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>'
  };

  return { art, icons };
})();
