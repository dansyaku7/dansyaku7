// Draws the four banners of the profile. One thread leaves each banner where it enters the next,
// and in the last one it becomes the weekly contribution graph.
// Usage: GITHUB_TOKEN=... node scripts/build.js   (or CONTRIBUTIONS=file.json to skip the API)
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const LOGIN = 'dansyaku7';
const MAIL = 'syakuronabdan49@gmail.com';
const SYKOS = 'github.com/dansyaku7/sykos';
const OUT = path.join(__dirname, '..', 'assets');
const FONT = fs.readFileSync(path.join(__dirname, 'onest.woff2')).toString('base64');

// Snapshot from December 2026: the token in Actions cannot read the private repositories.
const LANGS = [['TypeScript', 80.1], ['CSS', 9.3], ['C#', 6.3], ['JavaScript', 3.4], ['', 0.9]];

const K = {
  top: '#2d2d32', bottom: '#1b1b1f', on: '#ffffff', onSoft: '#e3d8dc', thread: '#f9c0d4', onLabel: '#e0709b',
  chart: '#f9d0de', chartSub: '#56404a', paper: '#ffffff', ink: '#17171a', sub: '#5c565b', rule: '#eadfe3',
  tint: '#fde4ec', pink: '#f5b0c8', grey: '#4a4a52',
};

const TEXT = {
  en: {
    name: 'English',
    locale: 'en-US',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    role: 'Full-stack developer, Jakarta',
    now: ['Now', 'Software for', 'a testing lab'],
    school: ['School', 'Politeknik Negeri', 'Jakarta'],
    code: 'of the code in my 38 repositories, Dec 2026',
    cards: [
      ['Door Lock', 'Nov 2023', 'A smart lock you can open from a web panel.', 'Arduino C++, Flask'],
      ['First LIMS', 'Jul 2025', 'My first system for running a testing lab.', 'Next.js, Prisma'],
      ['Fire Detec', 'Aug 2025', 'Five ESP nodes that report to one web dashboard.', 'Arduino C++, Next.js'],
      ['Send to Others', 'Oct 2026', 'Moves files between phones and laptops with a code.', 'Electron, Node.js'],
      ['SYK OS', 'Nov 2026', 'A lighter Windows with its own dynamic island.', 'C#, WPF, .NET 8'],
      ['TrackIt', 'Nov 2026', 'Tasks and work log for an IT team.', 'Next.js, Prisma'],
    ],
    portal: ['Nine web apps in one codebase,', 'in daily use'],
    apps: ['One sign-in for staff', 'Attendance, leave, payroll', 'Quotations to lab reports', 'Customers follow samples', 'Requests, stock, vehicles', 'Quizzes and certificates', 'Quotes, orders, invoices', 'Customer orders', 'Consulting projects'],
    graph: (total, share) => [`${total} contributions in the last year,`, `${share === 50 ? 'half' : share + '%'} of them in the last six weeks`],
    peak: n => `${n} in one week`,
    write: 'Write to me',
  },
  id: {
    name: 'Indonesia',
    locale: 'id-ID',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    role: 'Full-stack developer, Jakarta',
    now: ['Sekarang', 'Aplikasi untuk', 'laboratorium uji'],
    school: ['Kuliah', 'Politeknik Negeri', 'Jakarta'],
    code: 'dari kode di 38 repositori saya, Des 2026',
    cards: [
      ['Door Lock', 'Nov 2023', 'Kunci pintu pintar yang bisa dibuka dari panel web.', 'Arduino C++, Flask'],
      ['LIMS pertama', 'Jul 2025', 'Sistem pertama saya untuk menjalankan lab uji.', 'Next.js, Prisma'],
      ['Fire Detec', 'Agu 2025', 'Lima node ESP melapor ke satu dashboard web.', 'Arduino C++, Next.js'],
      ['Send to Others', 'Okt 2026', 'Memindahkan file antara HP dan laptop dengan kode.', 'Electron, Node.js'],
      ['SYK OS', 'Nov 2026', 'Windows yang lebih ringan dengan dynamic island.', 'C#, WPF, .NET 8'],
      ['TrackIt', 'Nov 2026', 'Tugas dan catatan kerja untuk tim IT.', 'Next.js, Prisma'],
    ],
    portal: ['Sembilan aplikasi web, satu kode,', 'dipakai tiap hari'],
    apps: ['Satu login untuk staf', 'Absensi, cuti, gaji', 'Penawaran sampai laporan', 'Pelanggan pantau sampel', 'Pengadaan, stok, mobil', 'Kuis dan sertifikat', 'Penawaran, order, invoice', 'Pesanan pelanggan', 'Proyek konsultan'],
    graph: (total, share) => [`${total} kontribusi setahun terakhir,`, `${share === 50 ? 'separuhnya' : share + '% di antaranya'} dalam enam minggu terakhir`],
    peak: n => `${n} dalam seminggu`,
    write: 'Hubungi saya',
  },
};
const APPS = ['Portal', 'HRIS', 'LIMS', 'LIMS Portal', 'Purchasing & GA', 'M***Play', 'S*** ERP', 'S*** Portal', 'E***Desk'];
const TILT = [-1.6, 1.2, -0.9, 1.5, -1.2, 1];

// ---- drawing helpers

const r1 = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x, y, s, size, fill, o = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" font-size="${size}" fill="${fill}"${o.w ? ` font-weight="${o.w}"` : ''}${o.a ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
const rect = (x, y, w, h, fill, rx = 0, extra = '') =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}"${rx ? ` rx="${rx}"` : ''} ${extra}/>`;
const circle = (x, y, r, fill, extra = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" ${extra}/>`;
const line = (d, stroke, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const SHADOW = 'filter="url(#shadow)"';

function wrap(s, max, maxLines) {
  const lines = [''];
  for (const word of s.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + word).length > max) lines.push(word);
    else lines[lines.length - 1] = last ? last + ' ' + word : word;
  }
  assert(!maxLines || lines.length <= maxLines, `"${s}" needs ${lines.length} lines, room for ${maxLines}`);
  return lines;
}
const lines = (x, y, step, list, size, fill, o) => list.map((s, i) => text(x, y + i * step, s, size, fill, o)).join('');

// Points become one path with rounded corners. A point may carry its own curve in `s`.
function route(points, radius = 20) {
  let d = '', prev = null;
  points.forEach((p, i) => {
    if (p.s) { d += p.s; prev = [p.x, p.y]; return; }
    const [x, y] = p, next = points[i + 1];
    if (!prev) d += `M${x} ${y}`;
    else if (!next || next.s) d += `L${r1(x)} ${r1(y)}`;
    else {
      const a = Math.hypot(x - prev[0], y - prev[1]) || 1, b = Math.hypot(next[0] - x, next[1] - y) || 1;
      const k = Math.min(radius, a / 2, b / 2);
      d += `L${r1(x - (x - prev[0]) / a * k)} ${r1(y - (y - prev[1]) / a * k)}Q${r1(x)} ${r1(y)} ${r1(x + (next[0] - x) / b * k)} ${r1(y + (next[1] - y) / b * k)}`;
    }
    prev = [x, y];
  });
  return d;
}

// One and a half turns around a sheet, starting at the middle of its top edge.
function wind(s, gap = 14, second = 8) {
  const x = s.x - gap, y = s.y - gap, r = s.r + gap, b = s.b + gap, c = (s.x + s.r) / 2;
  return [[c, y], [x, y], [x, b], [r, b], [r, y - second], [x - second, y - second], [x - second, b + second], [c, b + second]];
}

function sag(y, from, centres, to) {
  const xs = [from, ...centres, to];
  return xs.slice(1).map((x, i) => ({ s: `Q${(xs[i] + x) / 2} ${y + 15} ${x} ${y}`, x, y }));
}

const tilted = (s, angle, fill) =>
  rect(s.x, s.y, s.r - s.x, s.b - s.y, fill, 5, `transform="rotate(${angle} ${(s.x + s.r) / 2} ${(s.y + s.b) / 2})" ${SHADOW}`);

const ART = [
  // door lock
  rect(-26, -42, 52, 84, K.ink, 10) + [0, 1, 2].flatMap(i => [0, 1, 2].map(j => circle(-13 + i * 13, -28 + j * 13, 4, K.tint))).join('') + rect(-9, 15, 70, 13, K.paper, 6.5, `stroke="${K.ink}" stroke-width="4"`) + circle(0, 21.5, 11, K.ink),
  // flask
  `<path d="M-11-38V-12L-35 27Q-41 41-26 41H26Q41 41 35 27L11-12V-38z" fill="${K.paper}" stroke="${K.ink}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-22 10H22L33 29Q37 38.5 26 38.5H-26Q-37 38.5-33 29z" fill="${K.pink}"/>` + line('M-17-39H17', K.ink, 5.5) + circle(-6, 23, 4, K.paper) + circle(9, 18, 3, K.paper),
  // flame between two signals
  `<path d="M3-43C22-23 33-7 33 11A33 32 0 0 1-33 11C-33-3-25-13-17-22C-14-12-8-8-2-10C7-20 6-32 3-43z" fill="${K.ink}"/><path d="M1-2C12 8 16 15 16 24A16 15 0 0 1-16 24C-16 16-11 11-7 6C-5 11-2 12 0 11C3 7 3 2 1-2z" fill="${K.pink}"/>` + line('M-56-14Q-66 6-56 26M56-14Q66 6 56 26M-72-24Q-86 6-72 36M72-24Q86 6 72 36', K.ink, 4),
  // two arrows
  line('M-46-18H40M22-36L40-18 22 0M46 20H-40M-22 2L-40 20-22 38', K.ink, 7),
  // dynamic island
  rect(-84, -25, 168, 50, K.ink, 25) + rect(-72, -15, 30, 30, K.pink, 8) + line('M-28-6H18M-28 8H2', K.paper, 5) + line('M40-6V6M50-12V12M60-8V8M70-3V3', K.pink, 5),
  // checklist
  [0, 1, 2].map(i => rect(-66, -37 + i * 28, 20, 20, i < 2 ? K.ink : K.paper, 5, `stroke="${K.ink}" stroke-width="3.5"`) + (i < 2 ? line(`M-61 ${-27 + i * 28}l4 4 7-8`, K.pink, 3.5) : '') + line(`M-32 ${-27 + i * 28}H${[62, 40, 54][i]}`, K.ink, 6)).join(''),
];

// ---- contributions

// Seven-day windows ending today, so the last point never dips just because a new week began.
function summarise(calendar) {
  const days = calendar.weeks.flatMap(w => w.contributionDays).slice(-364);
  assert.strictEqual(days.length, 364, 'expected a full year of days');
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push({ date: days[i].date, n: days.slice(i, i + 7).reduce((sum, d) => sum + d.contributionCount, 0) });
  }
  const total = calendar.totalContributions;
  const recent = weeks.slice(-6).reduce((sum, w) => sum + w.n, 0);
  return { weeks, total, share: total ? Math.round(recent / total * 100) : 0, peak: Math.max(1, ...weeks.map(w => w.n)) };
}

async function contributions() {
  if (process.env.CONTRIBUTIONS) return JSON.parse(fs.readFileSync(process.env.CONTRIBUTIONS));
  const query = `{user(login:"${LOGIN}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'profile-readme' },
    body: JSON.stringify({ query }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(body.errors || body.message)}`);
  return body;
}

// The graph as a piece of thread, plus everything drawn around it.
function chart(t, data, g) {
  const { weeks, peak } = data, last = weeks.length - 1;
  const X = i => g.x0 + i * (g.x1 - g.x0) / last, Y = n => g.base - n / peak * (g.base - g.top);
  const path = weeks.slice(1).map((w, i) => {
    const mid = r1((X(i) + X(i + 1)) / 2), from = r1(Y(weeks[i].n)), to = r1(Y(w.n));
    return { s: `C${mid} ${from} ${mid} ${to} ${r1(X(i + 1))} ${to}`, x: X(i + 1), y: to };
  });
  let labels = '';
  weeks.forEach((w, i) => {
    const month = +w.date.slice(5, 7) - 1;
    if (!i || month === +weeks[i - 1].date.slice(5, 7) - 1 || month % g.every || X(i) > g.x1 - 22) return;
    labels += text(X(i), g.base + 30, t.months[month], 14.5, K.chartSub, { w: 500 });
  });
  const at = Math.min(Math.max(X(weeks.findIndex(w => w.n === peak)), g.x0 + 72), g.x1 - 72);
  const start = r1(Y(weeks[0].n)), end = r1(Y(weeks[last].n));
  return {
    start, end, path,
    svg: labels + text(at, g.top - 14, t.peak(peak.toLocaleString(t.locale)), 15.5, K.ink, { w: 600, a: 'middle' }) + circle(g.x1, end, 7, K.ink, `stroke="${K.chart}" stroke-width="3"`),
  };
}
const headline = (t, data) => t.graph(data.total.toLocaleString(t.locale), Math.abs(data.share - 50) <= 2 ? 50 : data.share);

// ---- shared frame

// Layers go back to front. The optional chart paints [0, chart] pink and the thread dark there;
// the optional label is the paper tag the thread ends in.
function frame({ w, h, shown, chart: foot = 0, label, points, behind = '', front }) {
  const thread = route(points);
  const tag = label && `M${label.x + 6} ${label.y}H${label.r - 44}L${label.r} ${label.y + 40}V${label.b - 40}L${label.r - 44} ${label.b}H${label.x + 6}Q${label.x} ${label.b} ${label.x} ${label.b - 6}V${label.y + 6}Q${label.x} ${label.y} ${label.x + 6} ${label.y}z`;
  const strand = colour => line(thread, colour, 3.6, 'class="thread" pathLength="1"');
  const run = (colour, clip) => `<g clip-path="url(#${clip})">${strand(colour)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${shown}" height="${Math.round(h * shown / w)}" font-family="Onest, 'Segoe UI', Arial, sans-serif">
<title>dan syake</title>
<style>
${FACE}
.thread{stroke-dasharray:1;animation:draw 3s cubic-bezier(.45,0,.25,1)}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.thread{animation:none}}
</style>
<defs>
<linearGradient id="ground" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}"><stop stop-color="${K.top}"/><stop offset="1" stop-color="${K.bottom}"/></linearGradient>
<filter id="shadow" x="-20%" y="-60%" width="140%" height="260%"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-opacity=".14"/><feDropShadow dx="0" dy="12" stdDeviation="11" flood-opacity=".22"/></filter>
<clipPath id="card"><rect width="${w}" height="${h}" rx="10"/></clipPath>
${foot ? `<clipPath id="on-ground"><path d="M0 ${foot}H${w}V${h}H0z"/></clipPath><clipPath id="on-chart"><path d="M0 0H${w}V${foot}H0z"/></clipPath>` : ''}
${tag ? `<clipPath id="on-label"><path d="${tag}"/></clipPath>` : ''}
</defs>
<g clip-path="url(#card)">
${rect(0, 0, w, h, 'url(#ground)')}${foot ? rect(0, 0, w, foot, K.chart) : ''}
${behind}
${tag ? `<path d="${tag}" fill="${K.paper}" ${SHADOW}/>${circle(label.hole.x, label.hole.y, 12, K.pink)}${circle(label.hole.x, label.hole.y, 6, K.ink)}` : ''}
<g transform="translate(2 5)" opacity=".17">${strand('#000000')}</g>
${foot ? run(K.thread, 'on-ground') + run(K.ink, 'on-chart') : strand(K.thread)}${tag ? run(K.onLabel, 'on-label') : ''}
${front.join('\n')}
</g>
</svg>
`;
}

const FACE = `@font-face{font-family:Onest;font-weight:400 700;src:url(data:font/woff2;base64,${FONT}) format("woff2")}`;
const peg = (x, y) => rect(x - 8, y - 14, 16, 40, K.thread, 4) + rect(x - 8, y + 2, 16, 3, K.ink);
const percent = (t, v) => v.toLocaleString(t.locale) + '%';
const FILL = [K.paper, K.pink, K.ink, K.paper, K.pink];

// Language bar with its legend: `w` wide, the legend and the caption sit below it.
function languages(t, x, y, w, h) {
  let left = x;
  const bar = LANGS.map(([, v], i) => { const part = v / 100 * w; left += part; return rect(left - part, y, part, h, FILL[i]); }).join('');
  const legend = LANGS.slice(1, 4).map(([name, v], i) => {
    const l = x + [0, 96, 186][i];
    return rect(l, y + h + 14, 12, 12, FILL[i + 1], 3, `stroke="${K.on}" stroke-width="1.5"`) + text(l + 19, y + h + 25, `${name} ${percent(t, v)}`, 14.5, K.on, { w: 600 });
  }).join('');
  return rect(x, y, w, h, K.paper, 0, SHADOW) + bar + text(x + 16, y + h / 2 + 6.5, `TypeScript ${percent(t, LANGS[0][1])}`, 18, K.ink, { w: 700, ls: -0.3 })
    + legend + text(x, y + h + 51, t.code, 14.5, K.onSoft, { w: 500 });
}

// ---- desktop

const desktop = {
  hero(t) {
    const W = 846, H = 424, sheet = { x: 590, y: 84, r: 796, b: 320 }, loop = wind(sheet);
    const fact = (y, [k, ...v]) => text(612, y, k, 14.5, K.sub, { w: 500 }) + lines(612, y + 23, 22, v, 19, K.ink, { w: 700, ls: -0.4 });
    return frame({
      w: W, h: H, shown: W,
      points: [[W + 20, 46], [693, 46], ...loop.slice(0, 6), [loop[6][0], 392], [18, 392], [18, H + 20]],
      behind: tilted(sheet, 7, K.grey) + tilted(sheet, -6, K.pink),
      front: [
        text(28, 150, 'dan syake', 104, K.on, { w: 700, ls: -5 }) + text(34, 206, t.role, 21, K.thread, { w: 600, ls: -0.3 }),
        languages(t, 34, 258, 486, 52),
        rect(sheet.x, sheet.y, 206, 236, K.paper, 5, SHADOW) + fact(122, t.now) + rect(612, 184, 162, 1.5, K.rule) + fact(211, t.school)
          + line('M700 298c10-20 18-22 16-8s-4 16 6 4 12-14 12-2 8 8 14-2 8-6 12 0 8 4 14 0', K.ink, 2.6),
      ],
    });
  },

  projects(t) {
    const W = 846, H = 664, CX = [151, 423, 695], ROWS = [50, 372];
    const card = ([name, date, what, tech], i) => {
      const c = CX[i % 3], y = ROWS[Math.floor(i / 3)], l = c - 119, top = y + 10;
      return `<g transform="rotate(${TILT[i]} ${c} ${y})">` + rect(l, top, 238, 250, K.paper, 5, SHADOW) + rect(l + 12, top + 12, 214, 108, K.tint, 3)
        + `<g transform="translate(${c} ${top + 67})">${ART[i]}</g>` + text(l + 14, top + 150, name, 20, K.ink, { w: 700, ls: -0.7 }) + text(l + 224, top + 149, date, 14, K.sub, { a: 'end', w: 500 })
        + lines(l + 14, top + 175, 20, wrap(what, 27, 2), 15.5, K.ink) + text(l + 14, top + 228, tech, 14.5, K.sub, { w: 600 }) + '</g>' + peg(c, y);
    };
    return frame({
      w: W, h: H, shown: W,
      points: [[18, -20], [18, ROWS[0]], [40, ROWS[0]], ...sag(ROWS[0], 40, CX, 806), [828, ROWS[0]], [828, 336], [18, 336],
        [18, ROWS[1]], [40, ROWS[1]], ...sag(ROWS[1], 40, CX, 806), [828, ROWS[1]], [828, H + 20]],
      front: t.cards.map(card),
    });
  },

  portal(t) {
    const W = 846, H = 520, s = { x: 88, y: 72, r: 758, b: 454 };
    const app = (name, i) => {
      const l = s.x + 34 + i % 3 * 206, y = s.y + 122 + Math.floor(i / 3) * 82;
      return rect(l, y, 190, 2, K.ink) + text(l, y + 30, name, 19, K.ink, { w: 700, ls: -0.4 }) + text(l, y + 52, t.apps[i], 14.8, K.sub, { w: 500 });
    };
    return frame({
      w: W, h: H, shown: W,
      points: [[828, -20], [828, 32], [423, 32], ...wind(s), [423, 494], [18, 494], [18, H + 20]],
      behind: tilted(s, 2.2, K.grey) + tilted(s, -1.8, K.pink),
      front: [rect(s.x, s.y, 670, 382, K.paper, 5, SHADOW) + text(s.x + 34, s.y + 60, 'Portal SSO (MyM****)', 42, K.ink, { w: 700, ls: -1.8 })
        + text(s.x + 34, s.y + 92, t.portal.join(' '), 16, K.ink, { w: 500 }) + text(s.r - 34, s.y + 92, 'Next.js, Prisma, MySQL', 15, K.sub, { a: 'end', w: 600 }) + APPS.map(app).join('')],
    });
  },

  activity(t, data) {
    const W = 846, H = 650, FOOT = 424, label = { x: 46, y: 466, r: 766, b: 602, hole: { x: 736, y: 534 } }, hy = label.hole.y;
    const graph = chart(t, data, { x0: 44, x1: 812, top: 142, base: 368, every: 1 });
    return frame({
      w: W, h: H, shown: W, chart: FOOT, label,
      points: [[18, -20], [18, graph.start], [44, graph.start], ...graph.path, [830, graph.end], [830, hy - 60],
        { s: `C830 ${hy - 10} 800 ${hy - 4} 736 ${hy}`, x: 736, y: hy }, { s: `C770 ${hy + 34} 812 ${hy + 26} 806 ${hy + 84}`, x: 806, y: hy + 84 }],
      front: [
        lines(44, 62, 36, headline(t, data), 30, K.ink, { w: 700, ls: -1 }) + graph.svg,
        text(78, 510, t.write, 17, K.sub, { w: 500 }) + text(698, 510, SYKOS, 15.5, K.ink, { a: 'end', w: 600 }) + text(78, 558, MAIL, 37, K.ink, { w: 700, ls: -1.3 }),
      ],
    });
  },
};

// ---- phone

const phone = {
  hero(t) {
    const W = 400, H = 442, s = { x: 44, y: 176, r: 356, b: 272 };
    const fact = (l, [k, ...v]) => text(l, s.y + 26, k, 14, K.sub, { w: 500 }) + lines(l, s.y + 49, 20, v, 16, K.ink, { w: 700, ls: -0.3 });
    return frame({
      w: W, h: H, shown: 480,
      points: [[W + 20, 22], [18, 22], [18, 138], [200, 138], ...wind(s, 14, 12).slice(0, 6), [18, H + 20]],
      behind: tilted(s, 4, K.grey) + tilted(s, -3.4, K.pink),
      front: [
        text(30, 88, 'dan syake', 66, K.on, { w: 700, ls: -3.2 }) + text(34, 122, t.role, 16.5, K.thread, { w: 600 }),
        rect(s.x, s.y, 312, 96, K.paper, 5, SHADOW) + fact(62, t.now) + fact(206, t.school),
        languages(t, 34, 316, 334, 48),
      ],
    });
  },

  projects(t) {
    const W = 400, H = 966, CX = [110, 290], ROWS = [50, 368, 686];
    const card = ([name, date, what, tech], i) => {
      const c = CX[i % 2], y = ROWS[Math.floor(i / 2)], l = c - 81, top = y + 10;
      return `<g transform="rotate(${TILT[i]} ${c} ${y})">` + rect(l, top, 162, 242, K.paper, 5, SHADOW) + rect(l + 10, top + 10, 142, 90, K.tint, 3)
        + `<g transform="translate(${c} ${top + 56}) scale(.76)">${ART[i]}</g>` + text(l + 12, top + 126, name, 18, K.ink, { w: 700, ls: -0.5 }) + text(l + 12, top + 145, date, 13.5, K.sub, { w: 500 })
        + lines(l + 12, top + 168, 18, wrap(what, 19, 3), 14.5, K.ink) + text(l + 12, top + 228, tech, 13.5, K.sub, { w: 600 }) + '</g>' + peg(c, y);
    };
    const row = (y, i) => [[18, y], [30, y], ...sag(y, 30, CX, 372), [385, y], ...(i < 2 ? [[385, y + 284], [18, y + 284]] : [[385, H + 20]])];
    return frame({ w: W, h: H, shown: 480, points: [[18, -20], ...ROWS.flatMap(row)], front: t.cards.map(card) });
  },

  portal(t) {
    const W = 400, H = 624, s = { x: 32, y: 62, r: 368, b: 564 };
    const app = (name, i) => {
      const y = s.y + 136 + i * 40;
      return rect(s.x + 16, y, 304, 1.5, K.ink) + text(s.x + 16, y + 26, name, 16, K.ink, { w: 700, ls: -0.3 }) + text(s.r - 16, y + 26, t.apps[i], 14, K.sub, { w: 500, a: 'end' });
    };
    return frame({
      w: W, h: H, shown: 480,
      points: [[385, -20], [385, 24], [200, 24], ...wind(s, 10, 7), [200, 600], [18, 600], [18, H + 20]],
      behind: tilted(s, 1.6, K.grey) + tilted(s, -1.3, K.pink),
      front: [rect(s.x, s.y, 336, 502, K.paper, 5, SHADOW) + text(s.x + 16, s.y + 44, 'Portal SSO (MyM****)', 28, K.ink, { w: 700, ls: -1.1 })
        + lines(s.x + 16, s.y + 72, 21, t.portal, 15, K.ink, { w: 500 }) + text(s.x + 16, s.y + 116, 'Next.js, Prisma, MySQL', 14, K.sub, { w: 600 }) + APPS.map(app).join('')],
    });
  },

  activity(t, data) {
    const W = 400, H = 542, FOOT = 340, label = { x: 18, y: 372, r: 364, b: 496, hole: { x: 340, y: 434 } }, hy = label.hole.y;
    const graph = chart(t, data, { x0: 34, x1: 366, top: 142, base: 292, every: 2 });
    return frame({
      w: W, h: H, shown: 480, chart: FOOT, label,
      points: [[18, -20], [18, graph.start], [34, graph.start], ...graph.path, [385, graph.end], [385, hy - 50],
        { s: `C385 ${hy - 10} 368 ${hy - 4} 340 ${hy}`, x: 340, y: hy }, { s: `C356 ${hy + 30} 388 ${hy + 26} 382 ${hy + 76}`, x: 382, y: hy + 76 }],
      front: [
        lines(34, 42, 28, wrap(headline(t, data).join(' '), 28, 3), 22.5, K.ink, { w: 700, ls: -0.6 }) + graph.svg,
        text(34, 402, t.write, 15, K.sub, { w: 500 }) + text(34, 435, MAIL, 20.5, K.ink, { w: 700, ls: -0.5 }) + text(34, 468, SYKOS, 14.5, K.ink, { w: 600 }),
      ],
    });
  },
};

const button = (name, on) => `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="32" font-family="Onest, 'Segoe UI', Arial, sans-serif"><title>${name}</title><style>${FACE}</style>`
  + rect(1, 1, 110, 30, on ? K.pink : K.top, 15, `stroke="${on ? K.pink : '#6b6b74'}"`) + text(56, 21, name, 14.5, on ? K.ink : K.on, { w: 600, a: 'middle' }) + '</svg>\n';

async function main() {
  const data = summarise((await contributions()).data.user.contributionsCollection.contributionCalendar);
  for (const [lang, t] of Object.entries(TEXT)) {
    fs.mkdirSync(path.join(OUT, lang), { recursive: true });
    for (const name of Object.keys(desktop)) {
      fs.writeFileSync(path.join(OUT, lang, `${name}.svg`), desktop[name](t, data));
      fs.writeFileSync(path.join(OUT, lang, `${name}-phone.svg`), phone[name](t, data));
    }
    fs.writeFileSync(path.join(OUT, lang, 'button.svg'), button(t.name, false));
    fs.writeFileSync(path.join(OUT, lang, 'button-on.svg'), button(t.name, true));
  }
  console.log(`${data.total} contributions, ${data.share}% in six weeks, peak ${data.peak}`);
}
main().catch(e => { console.error(e); process.exit(1); });
