// Draws the four banners of the profile. In the first and last one a thread weaves through big letters,
// in the two between it is a patch cable that runs from panel to panel.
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
const LANGS = [['TypeScript', 80.1], ['CSS', 9.3], ['C#', 6.3], ['JavaScript', 3.4]];

const K = {
  top: '#2d2d32', bottom: '#1b1b1f', white: '#ffffff', soft: '#e3d8dc', label: '#f9c0d4', pink: '#f5b0c8',
  rose: '#ee8fb0', ink: '#17171a', sub: '#5c565b', rule: '#eadfe3', grey: '#6b6b74',
};

const TEXT = {
  en: {
    name: 'English',
    locale: 'en-US',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    role: 'Fullstack Developer',
    now: ['Now', 'Software Engineer', '& Lead IT'],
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
    login: 'One sign-in',
    apps: ['One sign-in for staff', 'Attendance, leave, payroll', 'Quotations to lab reports', 'Customers follow samples', 'Requests, stock, vehicles', 'Quizzes and certificates', 'Quotes, orders, invoices', 'Customer orders', 'Consulting projects'],
    graph: share => ['contributions in the last year,', `${share === 50 ? 'half' : share + '%'} of them in the last six weeks`],
    write: 'Write to me',
  },
  id: {
    name: 'Indonesia',
    locale: 'id-ID',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    role: 'Fullstack Developer',
    now: ['Sekarang', 'Software Engineer', '& Lead IT'],
    school: ['Kuliah', 'Politeknik Negeri', 'Jakarta'],
    code: 'dari kode di 38 repositori saya, Des 2026',
    cards: [
      ['Door Lock', 'Nov 2023', 'Kunci pintu pintar, dibuka lewat panel web.', 'Arduino C++, Flask'],
      ['LIMS pertama', 'Jul 2025', 'Sistem pertama saya untuk menjalankan lab uji.', 'Next.js, Prisma'],
      ['Fire Detec', 'Agu 2025', 'Lima node ESP melapor ke satu dashboard web.', 'Arduino C++, Next.js'],
      ['Send to Others', 'Okt 2026', 'Memindahkan file antara HP dan laptop dengan kode.', 'Electron, Node.js'],
      ['SYK OS', 'Nov 2026', 'Windows yang lebih ringan dengan dynamic island.', 'C#, WPF, .NET 8'],
      ['TrackIt', 'Nov 2026', 'Tugas dan catatan kerja untuk tim IT.', 'Next.js, Prisma'],
    ],
    portal: ['Sembilan aplikasi web, satu kode,', 'dipakai tiap hari'],
    login: 'Satu login',
    apps: ['Satu login untuk staf', 'Absensi, cuti, gaji', 'Penawaran sampai laporan', 'Pelanggan pantau sampel', 'Pengadaan, stok, mobil', 'Kuis dan sertifikat', 'Penawaran, order, invoice', 'Pesanan pelanggan', 'Proyek konsultan'],
    graph: share => ['kontribusi setahun terakhir,', `${share === 50 ? 'separuhnya' : share + '% di antaranya'} dalam enam minggu terakhir`],
    write: 'Hubungi saya',
  },
};
const APPS = ['Portal', 'HRIS', 'LIMS', 'LIMS Portal', 'Purchasing & GA', 'M***Play', 'S*** ERP', 'S*** Portal', 'E***Desk'];

// ---- drawing helpers

const r1 = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attrs = (size, fill, o) => `font-size="${r1(size)}" fill="${fill}" font-weight="${o.w || 500}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${r1(o.ls)}"` : ''}`;
const text = (x, y, s, size, fill, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" ${attrs(size, fill, o)}>${esc(s)}</text>`;
const lines = (x, y, step, list, size, fill, o) => list.map((s, i) => text(x, y + i * step, s, size, fill, o)).join('');
const rect = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}"${rx ? ` rx="${rx}"` : ''} ${extra}/>`;
const circle = (x, y, r, fill, extra = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" ${extra}/>`;
const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const strand = (d, stroke, w) => line(d, stroke, w, 'class="thread" pathLength="1"');
const cable = (d, w) => `<g transform="translate(2 6)" opacity=".28">${strand(d, '#000000', w)}</g>` + strand(d, K.pink, w);
const SHADOW = 'filter="url(#shadow)"';
const percent = (t, v) => v.toLocaleString(t.locale) + '%';

function wrap(s, max, maxLines) {
  const out = [''];
  for (const word of s.split(' ')) {
    const last = out[out.length - 1];
    if (last && (last + ' ' + word).length > max) out.push(word);
    else out[out.length - 1] = last ? last + ' ' + word : word;
  }
  assert(out.length <= maxLines, `"${s}" needs ${out.length} lines, room for ${maxLines}`);
  return out;
}

// Smooth curve through the points.
function spline(pts) {
  const near = (i, j) => Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) ** 0.5;
  const last = pts.length - 1;
  return pts.slice(1).reduce((d, p2, i) => {
    const p1 = pts[i], b = near(i, i + 1);
    const control = k => {
      const step = p2[k] - p1[k];
      const a = i && near(i - 1, i), c = i + 1 < last && near(i + 1, i + 2);
      const out = a ? b * ((p1[k] - pts[i - 1][k]) / a - (p2[k] - pts[i - 1][k]) / (a + b) + step / b) : step;
      const into = c ? b * (step / b - (pts[i + 2][k] - p1[k]) / (b + c) + (pts[i + 2][k] - p2[k]) / c) : step;
      return [p1[k] + out / 3, p2[k] - into / 3].map(r1);
    };
    const [x1, x2] = control(0), [y1, y2] = control(1);
    return `${d}C${x1} ${y1} ${x2} ${y2} ${r1(p2[0])} ${r1(p2[1])}`;
  }, `M${pts[0].join(' ')}`);
}

// Each word is set twice, once under the thread and once above it, with the letters of the other layer hidden.
// `above(letter, index)` picks the letters that cover the thread.
function weave(d, w, words) {
  const layer = top => words.map(([x, y, s, size, above, tight = 0.055]) => `<text x="${x}" y="${y}" ${attrs(size, K.pink, { w: 800, ls: -size * tight })}>`
    + [...s].map((c, i) => above(c, i) === top ? esc(c) : `<tspan fill="none">${esc(c)}</tspan>`).join('') + '</text>').join('');
  return layer(false) + `<g transform="translate(2 6)" opacity=".3">${strand(d, '#000000', w)}</g>` + strand(d, K.white, w) + layer(true);
}

const plug = (x, y, colour, turn = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${turn})">` + circle(0, 0, 11, K.ink) + rect(-7, -5, 14, 21, colour, 4, `stroke="${K.ink}" stroke-width="2"`) + rect(-4.5, 16, 9, 7, K.ink, 2) + '</g>';
const socket = (x, y, r) => circle(x, y, r, K.ink) + circle(x, y, r / 2, '#55555e');

// One front panel per project, 69 high and `w` wide.
const INK = `stroke="${K.ink}" stroke-width="3"`;
const PANEL = [
  // keypad and latch
  w => [0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => rect(c * 25, r * 25, 19, 19, K.ink, 4))).join('') + rect(w - 78, 16, 78, 36, K.pink, 18, INK) + circle(w - 19, 34, 11, K.ink),
  // sample levels
  w => [0.72, 0.4, 0.86, 0.55, 0.3, 0.64].map((v, i) => { const x = i * (w - 26) / 5; return rect(x, 0, 26, 69, K.white, 0, INK) + rect(x + 4, 65 - v * 57, 18, v * 57, i % 2 ? K.ink : K.rose); }).join(''),
  // five sensor lamps
  w => [0, 1, 2, 3, 4].map(i => { const r = Math.min(21, w / 11.5), x = r + i * (w - 2 * r) / 4; return circle(x, 34, r, K.ink) + circle(x, 34, r * 0.66, i === 2 ? K.white : K.rose); }).join(''),
  // phone patched to a laptop
  w => rect(0, 0, 40, 69, K.ink, 7) + rect(5, 7, 30, 51, K.white, 2) + rect(w - 104, 4, 92, 56, K.ink, 6) + rect(w - 98, 10, 80, 44, K.white, 2) + rect(w - 116, 60, 116, 9, K.ink, 4) + line(`M20 32C60 78 ${w - 110} 78 ${w - 58} 32`, K.ink, 5) + circle(20, 32, 6, K.ink) + circle(w - 58, 32, 6, K.ink),
  // dynamic island
  w => rect(0, 8, w, 54, K.ink, 27) + rect(13, 19, 32, 32, K.pink, 8) + line('M58 29h54M58 42h32', K.white, 5) + line([6, 13, 9, 14, 5].map((v, i) => `M${w - 78 + i * 12} ${35 - v}v${2 * v}`).join(''), K.pink, 5),
  // task switches
  w => [0, 1, 2].map(i => { const on = i < 2, y = i * 25; return rect(0, y, 38, 19, on ? K.ink : K.white, 9.5, `stroke="${K.ink}" stroke-width="2.5"`) + circle(on ? 28.5 : 9.5, y + 9.5, 5.5, on ? K.pink : K.ink) + line(`M54 ${y + 9.5}h${w - [56, 96, 72][i]}`, K.ink, 4.5); }).join(''),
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
  const share = total ? Math.round(recent / total * 100) : 0;
  return { weeks, total, share: Math.abs(share - 50) <= 2 ? 50 : share, peak: Math.max(1, ...weeks.map(w => w.n)) };
}

async function contributions() {
  if (process.env.CONTRIBUTIONS) return JSON.parse(fs.readFileSync(process.env.CONTRIBUTIONS));
  // The API counts days in UTC; asking for Jakarta's date keeps the total equal to the one on the profile after midnight.
  const day = ago => new Date(Date.now() + 7 * 36e5 - ago * 864e5).toISOString().slice(0, 10);
  const query = `{user(login:"${LOGIN}"){contributionsCollection(from:"${day(364)}T00:00:00Z",to:"${day(0)}T23:59:59Z"){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'profile-readme' },
    body: JSON.stringify({ query }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(body.errors || body.message)}`);
  return body;
}

// The weeks as one line across the whole banner, with the months below it.
function chart(t, { weeks, peak }, { w, x0, x1, top, base, drop, every }) {
  const last = weeks.length - 1;
  const X = i => r1(x0 + i * (x1 - x0) / last), Y = n => r1(base - n / peak * (base - top));
  let d = `M-20 ${Y(weeks[0].n)}H${x0}`, months = '';
  weeks.forEach(({ date, n }, i) => {
    if (!i) return;
    const mid = r1((X(i - 1) + X(i)) / 2), month = +date.slice(5, 7) - 1;
    d += `C${mid} ${Y(weeks[i - 1].n)} ${mid} ${Y(n)} ${X(i)} ${Y(n)}`;
    if (month !== +weeks[i - 1].date.slice(5, 7) - 1 && month % every === 0 && X(i) < x1 - 22) months += text(X(i), base + drop, t.months[month], 14.5, K.soft);
  });
  return { d: `${d}H${w + 20}`, months };
}

// Advance widths of Onest at weight 800, in hundredths of the font size. Digits stay looser than the name: 7 runs into 9 otherwise.
const DIGIT_TIGHT = 0.02;
const ADVANCE = { 0: 65.9, 1: 39.9, 2: 55.9, 3: 61.7, 4: 63.8, 5: 61.4, 6: 62.4, 7: 51.4, 8: 62.6, 9: 62.2, ',': 31.5, '.': 29 };
const fit = (s, width, max) => Math.min(max, width / [...s].reduce((sum, c) => sum + ADVANCE[c] / 100 - DIGIT_TIGHT, 0));

// ---- shared frame

const FACE = `@font-face{font-family:Onest;font-weight:400 800;src:url(data:font/woff2;base64,${FONT}) format("woff2")}`;
const FAMILY = `font-family="Onest, 'Segoe UI', Arial, sans-serif"`;
const frame = (w, h, body, shown = w) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${shown}" height="${Math.round(h * shown / w)}" ${FAMILY}>
<title>dan syake</title>
<style>
${FACE}
.thread{stroke-dasharray:1;animation:draw 3s cubic-bezier(.45,0,.25,1)}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.thread{animation:none}}
</style>
<defs>
<linearGradient id="ground" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}"><stop stop-color="${K.top}"/><stop offset="1" stop-color="${K.bottom}"/></linearGradient>
<filter id="shadow" x="-20%" y="-60%" width="140%" height="260%"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-opacity=".14"/><feDropShadow dx="0" dy="10" stdDeviation="10" flood-opacity=".22"/></filter>
<clipPath id="card"><rect width="${w}" height="${h}" rx="10"/></clipPath>
</defs>
<g clip-path="url(#card)">
${rect(0, 0, w, h, 'url(#ground)')}
${body}
</g>
</svg>
`;

// ---- banners

const NAME_THREAD = spline([[-20, 176], [60, 132], [170, 170], [300, 128], [440, 170], [540, 176], [552, 236], [470, 262], [260, 258], [80, 268], [22, 330], [90, 392], [220, 356], [370, 404], [520, 350], [680, 402], [800, 356], [870, 366]]);
const bigName = w => weave(NAME_THREAD, w, [[14, 236, 'dan', 300, (c, i) => i !== 1], [14, 474, 'syake', 316, (c, i) => i % 2 === 1]]);

// Modules in rows, daisy-chained: out of one, into the next, and round the left side to the next row.
function rack(t, o) {
  const { x: left, rows, widths, mh, inset, plugY, fall, back } = o;
  let plates = '', chain = '', plugs = '', rail = -20, k = 0;
  rows.forEach((y, r) => {
    const foot = y + mh, seat = y + plugY + 20;
    let x = left, out;
    widths[r].forEach((w, i) => {
      const card = t.cards[k], pink = k % 2 === 1, into = x + inset;
      chain += i ? cable(`M${out} ${seat}C${out} ${seat + 58} ${into} ${seat + 58} ${into} ${seat}`, 6)
        : cable(`${rail === -20 ? `M14 ${rail}` : rail}V${foot + fall - 24}Q14 ${foot + fall} ${(14 + into) / 2} ${foot + fall}Q${into} ${foot + fall} ${into} ${foot + fall - 24}V${seat}`, 6);
      out = x + w - inset;
      plates += rect(x, y, w, mh, pink ? K.pink : K.white, 8, SHADOW) + [x + 13, x + w - 13].map(a => circle(a, y + 13, 4, 'none', `stroke="${K.ink}" stroke-opacity=".35" stroke-width="1.5"`)).join('')
        + `<g transform="translate(${x + o.pad} ${y + o.art}) scale(${o.scale})">${PANEL[k](r1((w - 2 * o.pad) / o.scale))}</g>` + o.words(card, x, y, w, pink ? K.ink : K.sub);
      plugs += [into, out].map(a => plug(a, y + plugY, pink ? K.white : K.pink)).join('');
      x += w + o.gap;
      k++;
    });
    if (r === rows.length - 1) chain += cable(`M${out} ${seat}V${o.h + 20}`, 6);
    else rail = `M${out} ${seat}V${foot + back - 24}Q${out} ${foot + back} ${out - 24} ${foot + back}H34Q14 ${foot + back} 14 ${foot + back + 20}`;
  });
  return plates + chain + plugs;
}

const desktop = {
  hero(t) {
    const fact = (y, [k, ...v]) => text(596, y, k, 14.5, K.soft) + lines(596, y + 23, 22, v, 19, K.white, { w: 700, ls: -0.4 });
    return frame(846, 640, bigName(10) + text(596, 62, t.role, 23, K.label, { w: 700, ls: -0.6 }) + fact(100, t.now) + fact(174, t.school)
      + LANGS.map(([name, v], i) => text([34, 236, 356, 466][i], 594, `${name} ${percent(t, v)}`, 18, K.white, { w: 700, ls: -0.3 })).join('') + text(34, 618, t.code, 14.5, K.soft));
  },

  projects(t) {
    const h = 700;
    return frame(846, h, rack(t, {
      h, x: 28, gap: 10, rows: [28, 382], widths: [[228, 252, 290], [252, 290, 228]], mh: 240, inset: 34, plugY: 219, fall: 48, back: 82, pad: 22, art: 30, scale: 1,
      words: ([name, date, what, tech], x, y, w, sub) => text(x + 22, y + 132, name, 21, K.ink, { w: 700, ls: -0.7 }) + lines(x + 22, y + 155, 19, wrap(what, Math.floor((w - 44) / 7.6), 2), 15, K.ink)
        + text(x + 22, y + 196, tech, 14.5, sub, { w: 600 }) + text(x + w / 2, y + 224, date, 14.5, sub, { a: 'middle' }),
    }));
  },

  portal(t) {
    const px = 410, py = 30, oy = 440, Y = i => py + 40 + i * 53;
    return frame(846, 560, lines(32, 92, 62, ['Portal SSO', '(MyM****)'], 62, K.white, { w: 700, ls: -3 }) + lines(34, 196, 24, t.portal, 17, K.white, { w: 600, ls: -0.2 }) + text(34, 250, 'Next.js, Prisma, MySQL', 15, K.label, { w: 600 })
      + rect(px, py, 408, 500, K.white, 8, SHADOW) + rect(34, oy - 62, 124, 124, K.white, 8, SHADOW) + text(96, oy + 44, t.login, 16, K.ink, { w: 700, a: 'middle', ls: -0.3 }) + socket(96, oy - 12, 27)
      + APPS.map((_, i) => cable(`M170 ${oy}C320 ${oy} ${px - 110} ${Y(i)} ${px + 6} ${Y(i)}`, 5.5)).join('')
      + rect(116, oy - 13, 58, 26, K.pink, 6, `stroke="${K.ink}" stroke-width="2.5"`) + rect(170, oy - 9, 12, 18, K.ink, 3)
      + APPS.map((name, i) => (i ? rect(px + 56, Y(i) - 27, 328, 1.5, K.rule) : '') + text(px + 56, Y(i) + 6, name, 18, K.ink, { w: 700, ls: -0.4 }) + text(px + 384, Y(i) + 6, t.apps[i], 14.5, K.sub, { a: 'end' }) + plug(px + 27, Y(i), K.pink, 90)).join(''));
  },

  activity(t, data) {
    const w = 846, total = data.total.toLocaleString(t.locale), graph = chart(t, data, { w, x0: 34, x1: 812, top: 56, base: 300, drop: 62, every: 1 });
    return frame(w, 640, weave(graph.d, 7, [[34, 264, total, fit(total, 782, 306), c => c in { ',': 1, '.': 1 }, DIGIT_TIGHT]]) + graph.months
      + lines(34, 420, 36, t.graph(data.share), 29, K.white, { w: 700, ls: -1 }) + rect(34, 488, 778, 2, K.pink)
      + text(34, 524, t.write, 17, K.soft) + text(812, 524, SYKOS, 15.5, K.label, { a: 'end', w: 600 }) + text(32, 592, MAIL, 57.5, K.white, { w: 800, ls: -2.6 }));
  },
};

const phone = {
  hero(t) {
    const fact = (x, [k, ...v]) => text(x, 306, k, 14, K.soft) + lines(x, 328, 20, v, 16, K.white, { w: 700, ls: -0.3 });
    return frame(400, 456, `<g transform="scale(${r1(400 / 846 * 1000) / 1000})">${bigName(13)}</g>` + lines(268, 42, 24, t.role.split(' '), 20, K.label, { w: 700, ls: -0.6 }) + fact(20, t.now) + fact(212, t.school)
      + LANGS.map(([name, v], i) => text([20, 212][i % 2], [386, 411][i >> 1], `${name} ${percent(t, v)}`, 16, K.white, { w: 700, ls: -0.3 })).join('') + text(20, 437, t.code, 14, K.soft), 480);
  },

  projects(t) {
    const h = 980;
    return frame(400, h, rack(t, {
      h, x: 28, gap: 8, rows: [24, 354, 684], widths: [[176, 176], [176, 176], [176, 176]], mh: 232, inset: 25, plugY: 211, fall: 42, back: 72, pad: 14, art: 26, scale: 0.72,
      words: ([name, date, what, tech], x, y, w, sub) => text(x + 14, y + 104, name, 18, K.ink, { w: 700, ls: -0.5 }) + lines(x + 14, y + 125, 18, wrap(what, 20, 3), 14.5, K.ink)
        + text(x + 14, y + 183, tech, 13.5, sub, { w: 600 }) + text(x + w / 2, y + 216, date, 14, sub, { a: 'middle' }),
    }), 480);
  },

  // The nine cables leave the sign-in plug as a flat ribbon and peel off one row at a time.
  portal(t) {
    const px = 92, py = 256, Y = i => py + 34 + i * 48, X = i => 74 - i * 6.5;
    return frame(400, 730, lines(19, 56, 44, ['Portal SSO', '(MyM****)'], 44, K.white, { w: 700, ls: -2 }) + lines(20, 130, 21, t.portal, 15, K.white, { w: 600 }) + text(388, 151, 'Next.js, Prisma, MySQL', 14, K.label, { w: 600, a: 'end' })
      + rect(px, py, 296, 448, K.white, 8, SHADOW) + rect(12, 172, 376, 60, K.white, 8, SHADOW) + socket(48, 202, 18) + text(92, 208, t.login, 18, K.ink, { w: 700, ls: -0.4 })
      + APPS.map((_, i) => cable(`M${X(i)} 240V${Y(i) - 14}Q${X(i)} ${Y(i)} ${X(i) + 14} ${Y(i)}H${px + 8}`, 4)).join('')
      + rect(15, 222, 66, 20, K.pink, 5, `stroke="${K.ink}" stroke-width="2.5"`) + rect(20, 241, 56, 7, K.ink, 2)
      + APPS.map((name, i) => (i ? rect(px + 52, Y(i) - 24, 230, 1.5, K.rule) : '') + text(px + 52, Y(i) - 2, name, 16.5, K.ink, { w: 700, ls: -0.3 }) + text(px + 52, Y(i) + 16, t.apps[i], 14, K.sub) + plug(px + 27, Y(i), K.pink, 90)).join(''), 480);
  },

  activity(t, data) {
    const w = 400, total = data.total.toLocaleString(t.locale), graph = chart(t, data, { w, x0: 18, x1: 384, top: 30, base: 150, drop: 48, every: 2 });
    const [first, second] = t.graph(data.share), words = [first, ...wrap(second, 37, 2)];
    return frame(w, 424, weave(graph.d, 4.5, [[18, 128, total, fit(total, 368, 144), c => c in { ',': 1, '.': 1 }, DIGIT_TIGHT]]) + graph.months
      + lines(20, 284 - 26 * (words.length - 1), 26, words, 19, K.white, { w: 700, ls: -0.5 }) + rect(20, 308, 360, 1.5, K.pink)
      + text(20, 338, t.write, 15, K.soft) + text(19, 371, MAIL, 26.5, K.white, { w: 800, ls: -1.2 }) + text(20, 402, SYKOS, 14.5, K.label, { w: 600 }), 480);
  },
};

const button = (name, on) => `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="32" ${FAMILY}><title>${name}</title><style>${FACE}</style>`
  + rect(1, 1, 110, 30, on ? K.pink : K.top, 15, `stroke="${on ? K.pink : K.grey}"`) + text(56, 21, name, 14.5, on ? K.ink : K.white, { w: 600, a: 'middle' }) + '</svg>\n';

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
