/* Word Legends – Bilder für Präpositionen und Schreibaufgaben (SVG, ohne Abhängigkeiten).
   prep():  Figur + Gegenstand als Emoji, so wie der Frosch und der Schuh im Student's Book S. 20.
   room():  Tisch und Sessel mit Schulsachen in den Farben der Vokabelliste (S.B. S. 20, Üb. 12 B).
   pencilCase(): offenes Federpennal mit Inhalt (S.B. S. 20, Üb. 12 A).
   person(): ein oder zwei Piraten zum Beschreiben (S.B. S. 27), dazu groß das Merkmal, um das es geht. */
window.Scene = (() => {
  const INK = '#131849';
  const COLOURS = {
    red: '#E53935', yellow: '#FDD835', blue: '#1E88E5', green: '#43A047', orange: '#FB8C00',
    brown: '#8D5B3F', pink: '#F48FB1', white: '#FFFFFF', black: '#2E2E2E', grey: '#9E9E9E'
  };
  const SUB = { frog: '🐸', cat: '🐱', ball: '⚽', monkey: '🐵', book: '📘', penguin: '🐧', dog: '🐶', mouse: '🐭', parrot: '🦜' };
  // top: Oberkante als Anteil der Schriftgröße.
  // pos: genaue Plätze, wo die allgemeine Regel nicht gut aussieht – dx/dy relativ zur Mitte und
  // zum Boden, s = Größe der Figur, back = hinter dem Gegenstand gezeichnet (teilweise verdeckt)
  const REF = {
    shoe: { e: '👞', size: 92, top: 0.52, under: 'lift', pos: {
      in: { dx: 18, dy: -46, s: 0.72, back: true },
      behind: { dx: 44, dy: -5, s: 0.86, back: true } } },
    bag: { e: '🎒', size: 88, top: 0.86, under: 'lift', pos: {
      in: { dx: 2, dy: -60, s: 0.95, back: true },
      behind: { dx: 34, dy: -12, s: 0.86, back: true } } },
    chair: { e: '🪑', size: 92, top: 0.5, under: 'between', pos: {
      under: { dx: -4, dy: 2, s: 0.82, back: true } } },
    tree: { e: '🌳', size: 112, top: 0.9, under: 'lift', pos: {
      in: { dx: 6, dy: -62, s: 0.8, back: false },
      behind: { dx: 40, dy: -18, s: 0.84, back: true } } },
    stone: { e: '🪨', size: 84, top: 0.62, under: 'lift', pos: {
      behind: { dx: 36, dy: -12, s: 0.86, back: true } } }
  };

  function emoji(ch, x, y, size, extra = '') {
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${extra}>${ch}</text>`;
  }

  // Offene Kiste als Zeichnung (Emoji-Kisten sind zu), damit "in" eindeutig aussieht
  function boxBack(cx, base, w, h) {
    const x = cx - w / 2, y = base - h;
    return `<path d="M${x + 6} ${y} L${x + 18} ${y - 16} L${x + w - 18} ${y - 16} L${x + w - 6} ${y} Z" fill="#C8955C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  function boxFront(cx, base, w, h) {
    const x = cx - w / 2, y = base - h;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#E0AE70" stroke="${INK}" stroke-width="3"/>
      <path d="M${x} ${y} L${x - 12} ${y - 12} M${x + w} ${y} L${x + w + 12} ${y - 12}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <line x1="${x + 10}" y1="${y + h / 2}" x2="${x + w - 10}" y2="${y + h / 2}" stroke="#B9824B" stroke-width="3"/>`;
  }

  // Figur (sub) relativ zum Gegenstand (ref) – wie die Bildchen im Buch
  function prep(sub, ref, p, opts = {}) {
    const W = 240, H = 160, base = 134, cx = 120;
    const s = SUB[sub] || sub;
    const bg = `<rect x="0" y="0" width="${W}" height="${H}" rx="18" fill="${opts.bg || '#FFF6DA'}"/>
      <ellipse cx="${cx}" cy="${base + 8}" rx="${opts.small ? 60 : 78}" ry="9" fill="rgba(19,24,73,.12)"/>`;
    let back = '', mid = '', front = '';

    if (ref === 'box') {
      const bw = 92, bh = 58, top = base - bh;
      const subSize = 48;
      const pos = {
        in: [cx + 2, top + 10, subSize, 'mid'],
        on: [cx, top - 12, subSize, 'front'],
        under: [cx, base + 4, subSize, 'back'],
        'next to': [cx + bw / 2 + 32, base + 2, subSize, 'front'],
        behind: [cx + bw / 2 + 8, base - 14, subSize * 0.95, 'back'],
        'in front of': [cx - 14, base + 14, subSize * 1.12, 'front']
      }[p];
      const fig = emoji(s, pos[0], pos[1], pos[2]);
      back = boxBack(cx, base, bw, bh);
      if (pos[3] === 'back') back = fig + back;
      if (pos[3] === 'mid') mid = fig;
      if (pos[3] === 'front') front = fig;
      return svg(W, H, bg + back + mid + boxFront(cx, base, bw, bh) + front);
    }

    const r = REF[ref];
    const rs = r.size;
    let refBase = base;
    const subSize = 46;
    const refTop = () => refBase - rs * r.top;
    let fig;
    const special = r.pos && r.pos[p];
    if (special) {
      fig = { x: cx + special.dx, y: base + special.dy, size: subSize * special.s, layer: special.back ? 'back' : 'front' };
    } else switch (p) {
      case 'on':
        fig = { x: cx + 2, y: refTop() + 8, size: subSize, layer: 'front' };
        break;
      case 'under':
        if (r.under === 'lift') {
          // Gegenstand liegt auf der Figur drauf (wie der Schuh im Buch)
          fig = { x: cx, y: base + 6, size: subSize, layer: 'back' };
          refBase = base - subSize * 0.62;
        } else {
          fig = { x: cx - 4, y: base + 2, size: subSize * 0.72, layer: 'back' };
        }
        break;
      case 'in':
        fig = { x: cx, y: refTop() + subSize * 0.55, size: subSize * 0.92, layer: "back" };
        break;
      case 'next to':
        fig = { x: cx + rs / 2 + subSize / 2 + 6, y: base + 2, size: subSize, layer: 'front' };
        break;
      case 'behind':
        fig = { x: cx + rs * 0.26, y: base - rs * 0.28, size: subSize * 0.86, layer: 'back' };
        break;
      case 'in front of':
        fig = { x: cx - rs * 0.12, y: base + 14, size: subSize * 1.14, layer: 'front' };
        break;
    }
    const figSvg = emoji(s, fig.x, fig.y, fig.size);
    const refSvg = emoji(r.e, cx, refBase, rs);
    const body = fig.layer === 'back' ? figSvg + refSvg : refSvg + figSvg;
    return svg(W, H, bg + body);
  }

  function svg(w, h, inner, cls = 'scene') {
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  }

  // ---------- Gezeichnete Schulsachen (eigene Farben) ----------
  function fill(c) { return COLOURS[c] || c; }
  const stroke = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`;

  const DRAW = {
    book(x, y, c) {   // liegend, x/y = linke untere Ecke
      return `<rect x="${x}" y="${y - 14}" width="46" height="14" rx="3" fill="${fill(c)}" ${stroke}/>
        <rect x="${x + 5}" y="${y - 10}" width="38" height="5" rx="1" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
    },
    pen(x, y, c) {
      return `<g><path d="M${x} ${y - 4} l6 -3 h32 a3 3 0 0 1 0 6 h-32 z" fill="${fill(c)}" ${stroke}/>
        <rect x="${x + 26}" y="${y - 8.5}" width="13" height="9" rx="2" fill="${fill(c)}" ${stroke}/>
        <line x1="${x + 30}" y1="${y - 8}" x2="${x + 44}" y2="${y - 12}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></g>`;
    },
    pencil(x, y, c) {
      return `<g><path d="M${x} ${y - 4} l9 -4 v8 z" fill="#F3D3A1" ${stroke}/>
        <path d="M${x} ${y - 4} l3 -1.4 v2.8 z" fill="${INK}"/>
        <rect x="${x + 9}" y="${y - 8}" width="30" height="8" fill="${fill(c)}" ${stroke}/>
        <rect x="${x + 39}" y="${y - 8}" width="7" height="8" rx="2" fill="#F48FB1" ${stroke}/></g>`;
    },
    ruler(x, y, c) {
      let ticks = '';
      for (let i = 6; i < 52; i += 6) ticks += `<line x1="${x + i}" y1="${y - 9}" x2="${x + i}" y2="${y - (i % 12 ? 6 : 4)}" stroke="${INK}" stroke-width="1.5"/>`;
      return `<rect x="${x}" y="${y - 9}" width="56" height="9" rx="2" fill="${fill(c)}" ${stroke}/>${ticks}`;
    },
    rubber(x, y, c) {
      return `<rect x="${x}" y="${y - 12}" width="24" height="12" rx="3" fill="${fill(c)}" ${stroke}/>
        <rect x="${x + 12}" y="${y - 12}" width="12" height="12" rx="2" fill="#fff" ${stroke}/>`;
    },
    pencilcase(x, y, c) {
      return `<rect x="${x}" y="${y - 24}" width="60" height="24" rx="10" fill="${fill(c)}" ${stroke}/>
        <path d="M${x + 6} ${y - 15} h48" stroke="${INK}" stroke-width="2" stroke-dasharray="3 3"/>
        <circle cx="${x + 52}" cy="${y - 15}" r="3.5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    },
    schoolbag(x, y, c) {
      return `<g><path d="M${x + 14} ${y - 54} a10 9 0 0 1 20 0" fill="none" stroke="${INK}" stroke-width="3"/>
        <rect x="${x}" y="${y - 52}" width="48" height="52" rx="12" fill="${fill(c)}" ${stroke}/>
        <path d="M${x} ${y - 30} q24 -14 48 0 v-12 a12 12 0 0 0 -12 -10 h-24 a12 12 0 0 0 -12 10 z" fill="rgba(0,0,0,.18)" ${stroke}/>
        <rect x="${x + 10}" y="${y - 22}" width="28" height="16" rx="5" fill="rgba(255,255,255,.28)" ${stroke}/></g>`;
    },
    ball(x, y, c) {
      return `<circle cx="${x + 13}" cy="${y - 13}" r="13" fill="${fill(c)}" ${stroke}/>
        <path d="M${x + 2} ${y - 18} q11 6 22 0 M${x + 3} ${y - 7} q10 -6 20 0" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2.5"/>`;
    },
    gluestick(x, y, c) {
      return `<rect x="${x}" y="${y - 30}" width="14" height="30" rx="4" fill="${fill(c)}" ${stroke}/>
        <rect x="${x - 1}" y="${y - 36}" width="16" height="9" rx="3" fill="#fff" ${stroke}/>`;
    },
    sharpener(x, y, c) {
      return `<rect x="${x}" y="${y - 14}" width="18" height="14" rx="3" fill="${fill(c)}" ${stroke}/>
        <circle cx="${x + 7}" cy="${y - 7}" r="3" fill="${INK}"/>`;
    }
  };
  // Breite und Höhe für das Platzieren und die Markierung
  const SIZE = {
    book: [46, 14], pen: [44, 12], pencil: [46, 8], ruler: [56, 9], rubber: [24, 12], pencilcase: [60, 24],
    schoolbag: [48, 58], ball: [26, 26], gluestick: [16, 36], sharpener: [18, 14]
  };

  function desk(x, top) {
    return `<rect x="${x + 6}" y="${top + 8}" width="9" height="${150 - top}" fill="#8A5A36" ${stroke}/>
      <rect x="${x + 141}" y="${top + 8}" width="9" height="${150 - top}" fill="#8A5A36" ${stroke}/>
      <rect x="${x}" y="${top}" width="156" height="12" rx="3" fill="#C98B55" ${stroke}/>`;
  }
  function chair(x, seat) {
    return `<rect x="${x + 50}" y="${seat - 52}" width="9" height="${200 - seat}" rx="3" fill="#6E7FA8" ${stroke}/>
      <rect x="${x + 4}" y="${seat + 6}" width="8" height="${152 - seat}" fill="#6E7FA8" ${stroke}/>
      <rect x="${x}" y="${seat}" width="60" height="10" rx="3" fill="#8FA0C8" ${stroke}/>`;
  }

  // Plätze im Zimmer: Unterkante (y) und waagrechter Bereich für die Sachen
  const PLACES = {
    'on-desk': { prep: 'on', ref: 'desk', y: 98, xs: [76, 124, 168] },
    'under-desk': { prep: 'under', ref: 'desk', y: 160, xs: [88, 142] },
    'next-desk': { prep: 'next to', ref: 'desk', y: 162, xs: [6] },
    'on-chair': { prep: 'on', ref: 'chair', y: 126, xs: [250] },
    'under-chair': { prep: 'under', ref: 'chair', y: 162, xs: [253] },
    'next-chair': { prep: 'next to', ref: 'chair', y: 162, xs: [310] },
    'front-desk': { prep: 'in front of', ref: 'desk', y: 194, xs: [104, 150] }
  };

  // items: [{ obj, colour, n, place, mark }]
  function room(items) {
    const W = 362, H = 205;
    let back = '', front = '', marks = '';
    const used = {};
    for (const it of items) {
      const pl = PLACES[it.place];
      const k = used[it.place] = (used[it.place] || 0);
      used[it.place]++;
      const [w, h] = SIZE[it.obj];
      const big = it.place === 'front-desk' ? 1.25 : 1;
      let x0 = pl.xs[Math.min(k, pl.xs.length - 1)];
      let g = '';
      for (let i = 0; i < (it.n || 1); i++) {
        const dy = it.obj === 'ball' || it.obj === 'schoolbag' || it.obj === 'gluestick' ? 0 : i * (h + 1);
        const dx = it.obj === 'ball' || it.obj === 'schoolbag' || it.obj === 'gluestick' ? i * (w + 4) : i * 4;
        g += DRAW[it.obj](0 + dx, 0 - dy, it.colour);
      }
      const totalW = (it.obj === 'ball' || it.obj === 'schoolbag' || it.obj === 'gluestick') ? (w + 4) * (it.n || 1) - 4 : w + 4 * ((it.n || 1) - 1);
      const totalH = (it.obj === 'ball' || it.obj === 'schoolbag' || it.obj === 'gluestick') ? h : h + (h + 1) * ((it.n || 1) - 1);
      const el = `<g transform="translate(${x0} ${pl.y}) scale(${big})">${g}</g>`;
      if (it.mark) {
        const cx = x0 + totalW * big / 2, cy = pl.y - totalH * big / 2;
        const rx = totalW * big / 2 + 12, ry = totalH * big / 2 + 11;
        marks += `<ellipse class="mark" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#FF5168" stroke-width="4" stroke-dasharray="7 6"/>`;
      }
      if (it.place === 'under-desk' || it.place === 'under-chair' || it.place === 'next-desk' || it.place === 'next-chair') back += el;
      else front += el;
    }
    const wall = `<rect width="${W}" height="${H}" rx="18" fill="#F3F5FF"/><rect y="150" width="${W}" height="${H - 150}" fill="#DCE3F7"/>
      <line x1="0" y1="150" x2="${W}" y2="150" stroke="#B8C3E6" stroke-width="2"/>`;
    return svg(W, H, wall + back + desk(64, 98) + chair(244, 126) + front + marks, 'scene room');
  }

  // Offenes Federpennal: jede Sorte bekommt einen Platz, mehrere gleiche liegen sichtbar übereinander
  function pencilCase(items) {
    const W = 330, H = 190;
    let inner = '';
    const slots = [[48, 96], [184, 96], [48, 146], [184, 146]];
    items.slice(0, 4).forEach((it, k) => {
      const [x, y] = slots[k];
      const sc = it.obj === 'gluestick' ? 1.15 : it.obj === 'ruler' ? 1.45 : 1.6;
      let g = '';
      for (let i = (it.n || 1) - 1; i >= 0; i--) g += `<g transform="translate(${i * 6} ${-i * 9})">${DRAW[it.obj](0, 0, it.colour)}</g>`;
      inner += `<g transform="translate(${x} ${y}) scale(${sc})">${g}</g>`;
    });
    const caseShape = `<rect width="${W}" height="${H}" rx="18" fill="#FFF6DA"/>
      <rect x="16" y="26" width="298" height="140" rx="38" fill="#5B6BD8" stroke="${INK}" stroke-width="3"/>
      <rect x="28" y="38" width="274" height="116" rx="30" fill="#EEF1FF" stroke="${INK}" stroke-width="2.5"/>
      <path d="M44 32 h242" stroke="#FFD23F" stroke-width="4" stroke-dasharray="6 5"/>`;
    return svg(W, H, caseShape + inner, 'scene case');
  }

  // ---------- Piraten zum Beschreiben (schreiben.js erfindet sie) ----------
  const HAAR = { black: '#2B2B33', brown: '#7A4A2B', blonde: '#F3CB52', red: '#D4552B', grey: '#A7ABB8', purple: '#8E4FC9' };
  const AUGE = { blue: '#1E88E5', green: '#35A04A', brown: '#7A4A2B' };
  const BUNT = { ...COLOURS, purple: '#8E4FC9' };
  const HAUT = ['#F6CDA8', '#E3AA7C', '#B97A4E', '#8A5636'];
  const st = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // Einzelteile, jeweils um (0,0) gezeichnet – dieselben für die Figur und für die Lupe
  const TEIL = {
    haarHinten(h, R) {   // lange Haare fallen über die Schultern
      return h.len === 'long' ? `<path d="M${-R - 5} ${-4} C${-R - 9} ${-R - 14} ${R + 9} ${-R - 14} ${R + 5} ${-4} L${R + 9} ${R + 30} Q${R - 2} ${R + 37} ${R - 9} ${R + 27} L${-R + 9} ${R + 27} Q${-R + 2} ${R + 37} ${-R - 9} ${R + 30} Z" fill="${HAAR[h.col]}" ${st()}/>` : '';
    },
    haarVorne(h, R) {
      const c = HAAR[h.col];
      return h.len === 'long'
        ? `<path d="M${-R - 1} ${2} C${-R - 6} ${-R - 13} ${R + 6} ${-R - 13} ${R + 1} ${2} C${R - 3} ${-9} ${R - 12} ${-R + 9} ${2} ${-R + 7} C${-R + 12} ${-R + 9} ${-R + 3} ${-9} ${-R - 1} 2 Z" fill="${c}" ${st()}/>`
        : `<path d="M${-R} ${-5} C${-R - 5} ${-R - 11} ${-6} ${-R - 13} ${3} ${-R - 6} C${R - 4} ${-R - 13} ${R + 6} ${-R + 4} ${R} ${-5} L${R - 6} ${-13} L${R - 13} ${-9} L${R - 21} ${-14} L${-3} ${-9} L${-11} ${-14} L${-R + 7} ${-9} Z" fill="${c}" ${st()}/>`;
    },
    bart(c, R) {
      return `<path d="M${-R + 1} ${5} C${-R + 2} ${R + 8} ${-10} ${R + 15} 0 ${R + 15} C10 ${R + 15} ${R - 2} ${R + 8} ${R - 1} ${5} C${R - 7} ${11} ${12} ${8} 0 ${8} C${-12} ${8} ${-R + 7} ${11} ${-R + 1} ${5} Z" fill="${HAAR[c] || BUNT[c]}" ${st()}/>`;
    },
    auge(c, r) {
      return `<ellipse rx="${r}" ry="${r * 1.12}" fill="#fff" ${st(r > 12 ? 3 : 1.6)}/><circle r="${r * 0.66}" fill="${AUGE[c]}"/><circle r="${r * 0.3}" fill="${INK}"/><circle cx="${r * 0.24}" cy="${-r * 0.26}" r="${r * 0.15}" fill="#fff"/>`;
    },
    haken(k = 1) {   // Manschette und Haken, Arm kommt von oben
      return `<g transform="scale(${k})"><path d="M0 7 v7 a9 9 0 1 0 9 9" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/><path d="M0 7 v7 a9 9 0 1 0 9 9" fill="none" stroke="#C9D2E6" stroke-width="3.6" stroke-linecap="round"/><rect x="-8" y="-3" width="16" height="11" rx="3" fill="#8D5B3F" ${st()}/></g>`;
    },
    holzbein(l, k = 1) {
      return `<g transform="scale(${k})"><path d="M-7 0 L7 0 L4 ${l} L-4 ${l} Z" fill="#C98B55" ${st()}/><path d="M-2 5 L-1.5 ${l - 5} M2.5 8 L2 ${l - 9}" stroke="#8A5A36" stroke-width="1.6" stroke-linecap="round"/><rect x="-9" y="-3" width="18" height="6" rx="2" fill="#8D5B3F" ${st(2)}/></g>`;
    },
    papagei(c, k = 1) {   // sitzt, Füße bei (0,0)
      const f = BUNT[c];
      return `<g transform="scale(${k})"><path d="M-3 -4 L-10 17 L-3 15 L1 -2 Z" fill="${f}" ${st(2)}/><path d="M-9 -8 C-12 -26 -4 -34 4 -34 C12 -34 14 -27 12 -21 C10 -12 8 -2 -1 0 C-6 0 -8 -3 -9 -8 Z" fill="${f}" ${st(2)}/><path d="M-8 -9 C-8 -19 -2 -21 1 -16 C2 -9 -2 -4 -5 -3 Z" fill="rgba(0,0,0,.2)" ${st(1.6)}/><path d="M12 -29 q8 1 5 9 q-4 -1 -6 -4 Z" fill="#FFB300" ${st(1.8)}/><circle cx="5" cy="-27" r="3.4" fill="#fff" ${st(1.4)}/><circle cx="5.6" cy="-27" r="1.4" fill="${INK}"/></g>`;
    },
    hut(c, R) {   // breite Krempe, sitzt über den Haaren
      return `<path d="M${-R - 12} ${-R + 7} Q0 ${-R - 6} ${R + 12} ${-R + 7} Q${R + 5} ${-R - 7} ${R - 4} ${-R - 9} C${R - 5} ${-R - 25} ${-R + 5} ${-R - 25} ${-R + 4} ${-R - 9} Q${-R - 5} ${-R - 7} ${-R - 12} ${-R + 7} Z" fill="${BUNT[c]}" ${st()}/><path d="M${-R + 4} ${-R - 6} Q0 ${-R - 15} ${R - 4} ${-R - 6}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="3.5"/>`;
    },
    nase(big, haut) {
      return big ? `<path d="M-2 -7 C-11 3 -10 10 0 10 C10 10 11 3 2 -7 Z" fill="${haut}" ${st(2.2)}/>` : `<path d="M-3 3 q3 3.4 6 0" fill="none" ${st(2.2)}/>`;
    },
    messstab(y0, y1) {
      let s = `<rect x="-6" y="${y0}" width="12" height="${y1 - y0}" rx="2" fill="#FFCC2E" ${st(2)}/>`;
      for (let y = y1 - 12, i = 1; y > y0 + 4; y -= 12, i++) s += `<line x1="-6" y1="${y}" x2="${i % 2 ? -1 : 2}" y2="${y}" stroke="${INK}" stroke-width="1.6"/>`;
      return s;
    }
  };

  // Eine Figur, Füße bei (x, y). mark: Merkmal, das eingekreist wird
  function figur(p, x, y, mark) {
    const R = 26, haut = HAUT[p.skin % HAUT.length];
    const bein = p.tall ? 60 : 28, rumpf = p.tall ? 54 : 40;
    const kopfY = -(bein + rumpf + R - 4), schulterY = -(bein + rumpf) + 9;
    const hose = p.pron === 'he' ? '#3E4C94' : '#9A3D6B';
    const beinL = `<rect x="-19" y="${-bein - 4}" width="16" height="${bein}" rx="4" fill="${hose}" ${st()}/><path d="M-23 0 q0 -8 9 -8 h11 v8 Z" fill="#2B2B33" ${st()}/>`;
    const beinR = p.leg
      ? `<rect x="3" y="${-bein - 4}" width="16" height="${bein * 0.45}" rx="4" fill="${hose}" ${st()}/><g transform="translate(11 ${-bein * 0.58})">${TEIL.holzbein(bein * 0.58)}</g>`
      : `<rect x="3" y="${-bein - 4}" width="16" height="${bein}" rx="4" fill="${hose}" ${st()}/><path d="M3 -8 h11 q9 0 9 8 h-20 Z" fill="#2B2B33" ${st()}/>`;
    // gestreiftes Leiberl
    let streifen = '';
    const leiberl = p.pron === 'he' ? '#E5484D' : '#2FA6C8';
    for (let sy = schulterY + 6; sy < -bein - 6; sy += 11) streifen += `<rect x="-24" y="${sy}" width="48" height="5" fill="${leiberl}"/>`;
    const koerper = `<path d="M-24 ${schulterY} q0 -9 10 -9 h28 q10 0 10 9 l-1 ${rumpf - 8} h-46 Z" fill="#fff"/><g>${streifen}</g>
      <path d="M-24 ${schulterY} q0 -9 10 -9 h28 q10 0 10 9 l-1 ${rumpf - 8} h-46 Z" fill="none" ${st()}/>
      <rect x="-24" y="${-bein - 8}" width="48" height="8" rx="2" fill="#5B3A22" ${st(2)}/><rect x="-6" y="${-bein - 9}" width="12" height="10" rx="2" fill="#FFCC2E" ${st(2)}/>`;
    const armLang = p.tall ? 40 : 32;
    const armL = `<path d="M-23 ${schulterY + 2} q-13 ${armLang * 0.4} -12 ${armLang - 6}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M-23 ${schulterY + 2} q-13 ${armLang * 0.4} -12 ${armLang - 6}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="-35" cy="${schulterY + armLang + 2}" r="6.5" fill="${haut}" ${st()}/>`;
    const handX = 35, handY = schulterY + armLang - 4;
    const armR = `<path d="M23 ${schulterY + 2} q13 ${armLang * 0.4} 12 ${armLang - 6}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M23 ${schulterY + 2} q13 ${armLang * 0.4} 12 ${armLang - 6}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`
      + (p.hook ? `<g transform="translate(${handX} ${handY})">${TEIL.haken()}</g>` : `<circle cx="${handX}" cy="${schulterY + armLang + 2}" r="6.5" fill="${haut}" ${st()}/>`);
    const kopf = `<g transform="translate(0 ${kopfY})">
      <circle cx="${-R}" cy="3" r="6" fill="${haut}" ${st(2)}/><circle cx="${R}" cy="3" r="6" fill="${haut}" ${st(2)}/>
      <ellipse rx="${R}" ry="${R + 1}" fill="${haut}" ${st()}/>
      ${p.beard ? TEIL.bart(p.beard, R) : ''}
      ${TEIL.haarVorne(p.hair, R)}
      <g transform="translate(-11 -1)">${TEIL.auge(p.eyes, 6.4)}</g><g transform="translate(11 -1)">${TEIL.auge(p.eyes, 6.4)}</g>
      ${p.pron === 'she' ? `<path d="M-17 -5 l-4 -3 M-18 -2 l-5 -1 M17 -5 l4 -3 M18 -2 l5 -1" ${st(1.8)}/><circle cx="${-R}" cy="13" r="3.4" fill="#FFCC2E" ${st(1.8)}/><circle cx="${R}" cy="13" r="3.4" fill="#FFCC2E" ${st(1.8)}/>` : ''}
      <g transform="translate(0 8)">${TEIL.nase(p.nose === 'big', haut)}</g>
      <path d="M-8 ${p.nose === 'big' ? 20 : 16} q8 6 16 0" fill="${p.beard || p.pron === 'she' ? (p.beard ? '#fff' : '#E5484D') : 'none'}" ${st(2.2)}/>
      ${p.hat ? TEIL.hut(p.hat, R) : ''}</g>`;
    const vogel = p.parrot ? `<g transform="translate(-27 ${schulterY - 4}) scale(-1 1)">${TEIL.papagei(p.parrot)}</g>` : '';
    const M = {
      tall: [0, -(bein + rumpf + 2 * R) / 2, 44, (bein + rumpf + 2 * R) / 2 + 8], hair: [0, kopfY - (p.hair.len === 'long' ? -6 : 14), 42, p.hair.len === 'long' ? 50 : 27],
      eyes: [0, kopfY - 1, 25, 14], nose: [0, kopfY + 8, 15, 15], beard: [0, kopfY + 25, 34, 23], hook: [handX + 3, handY + 15, 20, 27],
      leg: [11, -bein * 0.3, 19, bein * 0.36 + 8], parrot: [-29, schulterY - 14, 24, 32], hat: [0, kopfY - R - 5, 45, 22]
    }[mark];
    const kreis = M ? `<ellipse class="mark" cx="${M[0]}" cy="${M[1]}" rx="${M[2]}" ry="${M[3]}" fill="none" stroke="#FF5168" stroke-width="4" stroke-dasharray="7 6"/>` : '';
    return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="1" rx="40" ry="6" fill="rgba(19,24,73,.14)"/>
      <g transform="translate(0 ${kopfY})">${TEIL.haarHinten(p.hair, R)}</g>${beinL}${beinR}${armL}${armR}${koerper}${kopf}${vogel}${kreis}</g>`;
  }

  // Das Merkmal groß in der Lupe; fehlt es, wie ein Verbotsschild durchgestrichen
  function lupe(p, f, has, x, y, r) {
    const R = 26, haut = HAUT[p.skin % HAUT.length];
    const col = c => (has ? c : null);
    const bild = {
      tall: () => { const h = p.tall ? 62 : 32; return `<g transform="translate(-14 32)">${TEIL.messstab(-66, 0)}</g><g transform="translate(14 32)"><circle cx="0" cy="${-h + 9}" r="9" fill="${haut}" ${st(2)}/><path d="M-10 0 v${-h + 26} q0 -7 10 -7 q10 0 10 7 V0 Z" fill="#E5484D" ${st(2)}/></g><path d="M-1 ${32 - h} h30" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/>`; },
      hair: () => `<g transform="${p.hair.len === 'long' ? 'translate(0 -10) scale(.86)' : 'translate(0 3) scale(1.12)'}">${TEIL.haarHinten(p.hair, R)}<ellipse rx="${R}" ry="${R + 1}" fill="#fff" ${st()}/>${TEIL.haarVorne(p.hair, R)}</g>`,
      eyes: () => `<g transform="translate(-19 0)">${TEIL.auge(p.eyes, 16)}</g><g transform="translate(19 0)">${TEIL.auge(p.eyes, 16)}</g>`,
      nose: () => `<ellipse cy="0" rx="38" ry="40" fill="${haut}" ${st()}/><g transform="translate(-19 -13)">${TEIL.auge(p.eyes, 8)}</g><g transform="translate(19 -13)">${TEIL.auge(p.eyes, 8)}</g><g transform="translate(0 6) scale(${p.nose === 'big' ? 2 : 1.7})">${TEIL.nase(p.nose === 'big', haut)}</g>`,
      beard: () => `<g transform="translate(0 -14)"><path d="M${-R} -10 V4 a${R} ${R} 0 0 0 ${2 * R} 0 V-10" fill="${haut}" ${st()}/>${TEIL.bart(col(p.beard) || 'brown', R)}<path d="M-8 15 q8 6 16 0" fill="#fff" ${st(2.2)}/></g>`,
      hook: () => `<g transform="translate(-3 -19)">${TEIL.haken(1.7)}</g>`,
      leg: () => `<rect x="-14" y="-40" width="28" height="26" rx="4" fill="#3E4C94" ${st()}/><path d="M-24 34 h48" ${st(3)}/><g transform="translate(0 -13)">${TEIL.holzbein(31, 1.5)}</g>`,
      parrot: () => `<g transform="translate(-3 20)">${TEIL.papagei(col(p.parrot) || 'green', 1.45)}</g>`,
      hat: () => `<g transform="translate(0 32) scale(1.15)">${TEIL.hut(col(p.hat) || 'black', 22)}</g>`
    }[f]();
    const rand = has ? `<circle r="${r}" fill="#fff" ${st(3.5)}/>` : `<circle r="${r}" fill="#fff"/>`;
    const nein = has ? '' : `<circle r="${r - 1}" fill="none" stroke="#E5383B" stroke-width="8"/><path d="M${-r * 0.7} ${-r * 0.7} L${r * 0.7} ${r * 0.7}" stroke="#E5383B" stroke-width="8"/>`;
    const k = r / 46;
    return `<g transform="translate(${x} ${y})">${rand}<g transform="scale(${k})" ${has ? '' : 'opacity=".9"'}>${bild}</g>${nein}</g>`;
  }

  // who: ein oder zwei Personen · f: Merkmal, um das es geht (fehlt es: nur die Figur) · has: haben sie es?
  function person(who, f, has) {
    const W = 340, H = 206, boden = 194;
    const zwei = who.length > 1;
    const wand = `<rect width="${W}" height="${H}" rx="18" fill="#EAF4FF"/><path d="M0 168 q${W / 4} -14 ${W / 2} 0 t${W / 2} 0 V${H - 18} a18 18 0 0 1 -18 18 H18 a18 18 0 0 1 -18 -18 Z" fill="#7CC6E8"/>
      <rect x="0" y="${boden - 8}" width="${W}" height="${H - boden + 8}" fill="#D9A066"/><rect y="${boden - 8}" width="${W}" height="3" fill="${INK}" opacity=".5"/>`;
    const xs = zwei ? [74, 172] : [f ? 118 : 170];
    const stab = `<g transform="translate(${zwei ? 14 : f ? 40 : 92} 0)">${TEIL.messstab(18, boden - 6)}</g>`;
    const fig = who.map((p, i) => figur(p, xs[i], boden, f && (has || f === 'tall') ? f : '')).join('');
    const bild = svg(W, H, `<defs><clipPath id="wclip"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs><g clip-path="url(#wclip)">${wand}</g>${stab}${fig}${f ? lupe(who[0], f, has, zwei ? 280 : 262, 92, zwei ? 47 : 58) : ''}`, 'scene person');
    // Ohne Lupe steht eine Person allein da: näher heran
    return f || zwei ? bild : bild.replace(`viewBox="0 0 ${W} ${H}"`, 'viewBox="72 10 176 196"');
  }

  return { prep, room, pencilCase, person, COLOURS, PLACES, SIZE };
})();
