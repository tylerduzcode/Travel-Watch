// Original illustrated cover images for trackers (no third-party photos or brand assets).
// Each returns an SVG string drawn in a 400×260 box that crops to fill its container.
(function () {
  const wrap = (body, label) =>
    `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${body}</svg>`;

  function flight(seed) {
    const dusk = seed % 2 === 0;
    const top = dusk ? '#f2b48a' : '#9cc3e6', bot = dusk ? '#fbe3c6' : '#e3eef7';
    return wrap(`
      <defs><linearGradient id="sk${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
      <rect width="400" height="260" fill="#d9d7d2"/>
      <rect x="110" y="22" width="180" height="216" rx="84" fill="#c4c1bb"/>
      <rect x="124" y="36" width="152" height="188" rx="72" fill="url(#sk${seed})"/>
      <g fill="#fff" opacity=".85"><ellipse cx="170" cy="150" rx="46" ry="11"/><ellipse cx="236" cy="172" rx="38" ry="9"/><ellipse cx="200" cy="98" rx="28" ry="7" opacity=".7"/></g>
      <path d="M124 190 L276 150 L276 166 L124 214 Z" fill="#f4f4f2"/>
      <path d="M124 190 L276 150 L276 154 L124 196 Z" fill="#fff"/>
      <path d="M258 152 L272 128 L280 128 L276 150 Z" fill="${dusk ? '#c5553a' : '#3d6fa8'}"/>
      <rect x="124" y="36" width="152" height="188" rx="72" fill="none" stroke="#a9a69f" stroke-width="3"/>`, 'Illustration: view from an aeroplane window');
  }

  function courtyard() {
    let win = '';
    for (const x of [44, 132, 220, 308]) for (const y of [52, 136]) {
      win += `<rect x="${x}" y="${y}" width="48" height="66" rx="24" fill="#3c3a36"/><rect x="${x + 4}" y="${y + 4}" width="40" height="62" rx="20" fill="#5e6e6a"/>`;
      win += `<rect x="${x - 6}" y="${y + 62}" width="60" height="6" fill="#7a5a3a"/><g stroke="#7a5a3a" stroke-width="2">${[0, 1, 2, 3, 4].map((k) => `<line x1="${x - 4 + k * 14}" y1="${y + 68}" x2="${x - 4 + k * 14}" y2="${y + 80}"/>`).join('')}</g>`;
    }
    return wrap(`
      <rect width="400" height="260" fill="#e7c9a2"/>
      <rect width="400" height="22" fill="#d7b48a"/>
      ${win}
      <g fill="#4f7a52"><circle cx="70" cy="234" r="22"/><circle cx="96" cy="240" r="16"/><circle cx="330" cy="236" r="20"/></g>
      <rect x="0" y="244" width="400" height="16" fill="#b98f62"/>
      <g fill="#c8643f"><rect x="58" y="238" width="26" height="18" rx="3"/><rect x="318" y="240" width="26" height="16" rx="3"/></g>`, 'Illustration: hostel courtyard facade');
  }

  function rooftop() {
    const houses = [[0, 120, 70, '#f1d9a8'], [66, 140, 80, '#e9b8a6'], [140, 110, 66, '#cfe0dc'], [200, 132, 88, '#f3e6c9'], [282, 116, 70, '#e7c3c9'], [346, 136, 60, '#d9e2ea']];
    return wrap(`
      <rect width="400" height="260" fill="#dfe9f1"/>
      <rect y="70" width="400" height="34" fill="#9fbfd6"/>
      <g fill="#8eb2cc"><path d="M0 104 Q100 92 200 100 T400 98 V104 H0Z"/></g>
      ${houses.map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${260 - y}" fill="${c}"/><path d="M${x - 4} ${y} L${x + w / 2} ${y - 22} L${x + w + 4} ${y} Z" fill="#c4643e"/>
        <g fill="#5b6b74" opacity=".75"><rect x="${x + 12}" y="${y + 24}" width="12" height="18" rx="2"/><rect x="${x + w - 26}" y="${y + 24}" width="12" height="18" rx="2"/><rect x="${x + 12}" y="${y + 62}" width="12" height="18" rx="2"/><rect x="${x + w - 26}" y="${y + 62}" width="12" height="18" rx="2"/></g>`).join('')}
      <circle cx="330" cy="40" r="16" fill="#fbe7b2"/>`, 'Illustration: terracotta rooftops by a river');
  }

  function basilica() {
    // Simplified, original drawing: tall tapered towers with rounded tops and a crane.
    const towers = [[96, 92, 24], [128, 60, 26], [162, 40, 28], [200, 24, 30], [238, 44, 28], [272, 66, 26], [304, 96, 24]];
    return wrap(`
      <defs><linearGradient id="bsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d7b0"/><stop offset="1" stop-color="#fbeedd"/></linearGradient></defs>
      <rect width="400" height="260" fill="url(#bsk)"/>
      <g fill="#b88a5e">${towers.map(([x, top, w]) => `<path d="M${x - w / 2} 260 L${x - w / 2 + 4} ${top + 30} Q${x} ${top - 8} ${x + w / 2 - 4} ${top + 30} L${x + w / 2} 260 Z"/>`).join('')}</g>
      <g fill="#a37650">${towers.map(([x, top, w]) => `<circle cx="${x}" cy="${top + 4}" r="${w / 5}"/>`).join('')}</g>
      <g fill="#f3e2c8" opacity=".7">${towers.map(([x, top]) => [0, 1, 2, 3].map((k) => `<rect x="${x - 3}" y="${top + 44 + k * 28}" width="6" height="14" rx="3"/>`).join('')).join('')}</g>
      <rect x="60" y="196" width="280" height="64" fill="#a37650"/>
      <g stroke="#6d6a66" stroke-width="2" fill="none"><path d="M352 260 V60 M336 60 H392 M352 60 L392 60 L352 84"/></g>`, 'Illustration: basilica towers');
  }

  function park() {
    const tiles = ['#e2b23a', '#3d8a7a', '#c9553a', '#f2efe6', '#2f5d8a'];
    let mosaic = '';
    for (let i = 0; i < 40; i++) mosaic += `<rect x="${i * 10}" y="168" width="10" height="10" fill="${tiles[(i * 7) % 5]}"/>`;
    return wrap(`
      <rect width="400" height="260" fill="#cfe3e9"/>
      <g fill="#7aa36a"><circle cx="60" cy="120" r="46"/><circle cx="120" cy="104" r="40"/><circle cx="330" cy="110" r="50"/></g>
      <rect y="150" width="400" height="110" fill="#d9c7a6"/>
      <path d="M0 168 Q200 150 400 168 V178 Q200 160 0 178Z" fill="#efe6d3"/>${mosaic}
      <g fill="#b88a5e"><rect x="180" y="96" width="40" height="60"/><path d="M174 100 Q200 60 226 100Z" fill="#7a5a3a"/></g>`, 'Illustration: park terrace with mosaic bench');
  }

  function forTracker(t) {
    if (t.id === 'sagrada') return basilica();
    if (t.id === 'park-guell') return park();
    if (t.kind === 'flight') return flight((t.short || '').length);
    if (t.scene === 'rooftop') return rooftop();
    if (t.kind === 'tickets') return park();
    return courtyard();
  }

  window.Scenes = { forTracker };
})();
