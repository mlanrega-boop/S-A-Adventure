// All pictures in S&A are drawn here as SVG, so the game needs no image downloads.
const INK = '#1c2748';
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const e = (x, y, rx, ry, f, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const l = (d, s = INK, w = 3) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const face = (x, y, g = 11, s = 1) =>
  c(x - g, y, 3.6 * s, INK) + c(x + g, y, 3.6 * s, INK) + l(`M${x - 6 * s} ${y + 7 * s}q${6 * s} ${7 * s} ${12 * s} 0`, INK, 3 * s);
const cheeks = (x, y, g) => e(x - g, y, 5, 3.5, '#ff9ebb') + e(x + g, y, 5, 3.5, '#ff9ebb');

const HEART = 'M50 88C20 66 8 50 8 33a21 21 0 0 1 42-7a21 21 0 0 1 42 7c0 17-12 33-42 55z';
const STAR = 'M50 7l13 27 30 4-22 21 6 30-27-15-27 15 6-30L7 38l30-4z';

const ART = {
  cat: p('M18 14l24 16-20 20z', '#f59a3c') + p('M82 14l-24 16 20 20z', '#f59a3c') + e(50, 56, 37, 32, '#f59a3c') + e(50, 68, 17, 12, '#fff3df') + face(50, 54, 17) + p('M46 60h8l-4 5z', '#ff6f8f') + l('M12 58l14 3M12 70l14-3M88 58l-14 3M88 70l-14-3', INK, 2.5),
  bunny: e(35, 27, 10, 25, '#cfc6e8', -8) + e(65, 27, 10, 25, '#cfc6e8', 8) + e(35, 29, 5, 17, '#ff9ebb', -8) + e(65, 29, 5, 17, '#ff9ebb', 8) + c(50, 64, 30, '#cfc6e8') + cheeks(50, 72, 19) + face(50, 61, 12) + p('M46 63h8l-4 5z', '#ff6f8f'),
  bear: c(23, 27, 14, '#a4673f') + c(77, 27, 14, '#a4673f') + c(23, 27, 7, '#e0ab7d') + c(77, 27, 7, '#e0ab7d') + c(50, 54, 37, '#a4673f') + e(50, 67, 19, 15, '#f2d3b0') + c(35, 48, 4, INK) + c(65, 48, 4, INK) + e(50, 61, 7, 5, INK) + l('M42 71q8 8 16 0'),
  chick: l('M50 20q-8-12-2-16M52 20q4-10 10-10', '#e8a400', 4) + e(16, 60, 9, 16, '#ffb400', 25) + e(84, 60, 9, 16, '#ffb400', -25) + c(50, 56, 37, '#ffd43b') + cheeks(50, 62, 25) + c(36, 48, 4.5, INK) + c(64, 48, 4.5, INK) + p('M39 57h22L50 71z', '#ff7a2f'),
  frog: c(28, 28, 16, '#4cb85c') + c(72, 28, 16, '#4cb85c') + e(50, 58, 42, 33, '#4cb85c') + c(28, 27, 9, '#ffffff') + c(72, 27, 9, '#ffffff') + c(29, 28, 5, INK) + c(71, 28, 5, INK) + cheeks(50, 58, 30) + l('M27 64q23 20 46 0', INK, 4),
  pig: p('M16 16l26 12-20 20z', '#f57fa3') + p('M84 16l-26 12 20 20z', '#f57fa3') + c(50, 55, 37, '#ffacc4') + e(50, 62, 16, 12, '#f57fa3') + e(44, 62, 3, 5, INK) + e(56, 62, 3, 5, INK) + c(32, 46, 4, INK) + c(68, 46, 4, INK) + l('M43 79q7 5 14 0'),

  strawberry: p('M50 94C22 80 10 56 14 38c3-14 20-16 36-10 16-6 33-4 36 10 4 18-8 42-36 56z', '#f0394d') + p('M50 34L26 22l16-4 8-14 8 14 16 4z', '#3da35d') + [[30, 46], [50, 50], [70, 46], [38, 64], [62, 64], [50, 78]].map(a => e(a[0], a[1], 2.5, 4, '#ffd43b')).join(''),
  watermelon: p('M6 32h88a44 44 0 0 1-88 0z', '#2e9e6b') + p('M12 32h76a38 38 0 0 1-76 0z', '#eafbe0') + p('M18 32h64a32 32 0 0 1-64 0z', '#ff5a68') + [[34, 42], [50, 48], [66, 42], [42, 56], [58, 56]].map(a => e(a[0], a[1], 2.5, 4, INK)).join(''),
  icecream: p('M28 48h44L50 97z', '#e5a55b') + l('M36 52l20 28M64 52L44 80', '#b8752f', 2.5) + c(33, 41, 16, '#ff9ebb') + c(67, 41, 16, '#8bdcc4') + c(50, 27, 18, '#fff0b8') + c(50, 8, 6, '#f0394d'),
  donut: c(50, 50, 42, '#d99a55') + p('M50 12c24 0 39 17 38 38-1 12-7 11-10 20-4 9-12 6-19 12-7 5-15 5-22-1-6-5-13-2-17-11C15 60 12 60 12 50c0-22 15-38 38-38z', '#ff7fae') + c(50, 50, 14, '#fffdf6') + l('M30 32l5 5M62 25l-3 6M75 42l-7 2M70 66l-5-5M42 74l2-7M24 55l7-1', '#ffffff', 4) + l('M45 22l5 4M27 45l3-6M58 76l-4-5', '#ffd43b', 4),
  cupcake: p('M22 56h56l-8 38H30z', '#4aa8d8') + l('M36 60l3 30M50 60v30M64 60l-3 30', '#ffffff', 3) + e(50, 52, 36, 13, '#fff0b8') + e(50, 38, 27, 12, '#ffd9e4') + e(50, 25, 17, 10, '#ff9ebb') + c(50, 12, 7, '#f0394d'),
  cherry: l('M32 62Q38 30 62 10Q66 40 70 58', '#3da35d', 5) + p('M62 10q22-6 30 10-20 8-30-10z', '#4cb85c') + c(30, 70, 21, '#d9203f') + c(71, 68, 21, '#f0394d') + e(23, 62, 5, 7, '#ff9aa8', 30) + e(64, 60, 5, 7, '#ffc2ca', 30),
  lollipop: l('M50 60v36', '#cfd6e6', 7) + c(50, 36, 32, '#ff6f59') + l('M50 36c0-8 12-6 12 3 0 13-24 13-24-3 0-20 36-20 36 3', '#ffffff', 6),

  fish: p('M66 50l28-24v48z', '#ff8a3c') + e(42, 50, 36, 27, '#ffb03b') + p('M36 26q14-16 28 6z', '#ff8a3c') + l('M52 32q9 18 0 36', '#ffffff', 6) + c(26, 44, 7, '#ffffff') + c(25, 44, 4, INK) + l('M12 58q8 6 14 1'),
  octopus: l('M22 60q-8 22-16 18M36 66q-4 24-14 26M50 68v26M64 66q4 24 14 26M78 60q8 22 16 18', '#a35bd6', 11) + e(50, 40, 34, 33, '#b46ce6') + cheeks(50, 50, 21) + face(50, 42, 13),
  whale: p('M78 48q-2-18-14-22 14-2 18 8 6-8 16-2-6 14-12 20z', '#2f74b5') + p('M6 56c0-22 20-28 38-28 24 0 34 12 46 14 0 30-20 44-46 44C22 86 6 76 6 56z', '#3f8fd4') + p('M8 66c14 10 40 10 62 6-8 9-16 14-26 14C24 86 11 78 8 66z', '#d8f0fb') + c(24, 52, 4.5, INK) + l('M14 62q8 6 16 1') + l('M40 26V14M40 14q-8-10-14-2M40 14q8-10 14-2', '#7fd0f2', 5),
  crab: l('M22 62L8 72M26 72l-12 12M78 62l14 10M74 72l12 12', '#d9402b', 6) + l('M24 50Q12 44 14 32M76 50q12-6 10-18', '#d9402b', 7) + p('M14 36A14 14 0 1 1 28 18L16 22z', '#ff5f45') + p('M86 36A14 14 0 1 0 72 18l12 4z', '#ff5f45') + l('M40 42V30M60 42V30', '#d9402b', 5) + e(50, 62, 32, 23, '#ff5f45') + c(40, 28, 7, '#ffffff') + c(60, 28, 7, '#ffffff') + c(40, 28, 4, INK) + c(60, 28, 4, INK) + l('M41 66q9 8 18 0'),
  jelly: l('M26 52q-8 14 0 22t-2 20M42 54q-8 14 0 22t-2 20M58 54q8 14 0 22t2 20M74 52q8 14 0 22t2 20', '#ff9ebb', 6) + p('M12 54a38 44 0 0 1 76 0q-9 9-19 0-9 9-19 0-10 9-19 0-10 9-19 0z', '#ff6f9c') + face(50, 36, 13),
  rocket: p('M32 60L14 82l22-4z', '#2f74b5') + p('M68 60l18 22-22-4z', '#2f74b5') + p('M40 80h20L50 98z', '#ffc93c') + p('M50 4c20 16 24 44 16 76H34C26 48 30 20 50 4z', '#dbe5f5') + p('M50 4c9 7 14 16 17 26H33C36 20 41 11 50 4z', '#ff6f59') + c(50, 48, 11, '#2f74b5') + c(50, 48, 7, '#a9e2f7'),
  planet: c(50, 50, 29, '#f7a13d') + l('M25 40q25 12 49-2M23 56q28 14 54-2', '#ffcf7a', 5) + l('M24 62C4 74 2 82 20 78c22-4 56-22 70-40 8-12-2-14-18-8', '#8bdcc4', 6),
  moon: p('M66 8A44 44 0 1 0 92 66 36 36 0 0 1 66 8z', '#ffe27a') + c(34, 62, 6, '#f0c64a') + c(52, 78, 4, '#f0c64a') + c(28, 42, 4, '#f0c64a') + l('M42 48q4 5 9 1', INK, 3),
  sun: l('M50 4v12M50 84v12M4 50h12M84 50h12M18 18l8 8M74 74l8 8M82 18l-8 8M26 74l-8 8', '#ff9d2e', 7) + c(50, 50, 28, '#ffc93c') + cheeks(50, 56, 18) + face(50, 47, 10),
  ufo: p('M28 72h44l12 24H16z', '#fff0b8') + p('M26 48a24 28 0 0 1 48 0z', '#a9e2f7') + c(50, 38, 10, '#4cb85c') + c(46, 36, 2.6, INK) + c(54, 36, 2.6, INK) + e(50, 56, 44, 17, '#8b95b8') + [20, 40, 60, 80].map((x, i) => c(x, 58, 5, i % 2 ? '#ff6f59' : '#ffc93c')).join('')
};

// Level 10: five hearts and five stars that differ by pattern as well as colour.
{
  const deco = {
    smile: ['smiling', face(50, 44, 12, 1.1)],
    dots: ['dotted', [[32, 36], [68, 36], [50, 46], [38, 58], [62, 58]].map(a => c(a[0], a[1], 5, '#ffffff')).join('')],
    stripe: ['striped', l('M26 42h48M30 54h40M40 66h20', '#ffffff', 6)],
    bow: ['bow', p('M50 48L30 36v24zM50 48l20-12v24z', '#ffffff') + c(50, 48, 6, INK)],
    mini: ['double', '']
  };
  const cols = { smile: ['#f0394d', '#ffc93c'], dots: ['#a35bd6', '#ff8a3c'], stripe: ['#2f8fd4', '#2e9e6b'], bow: ['#ff8a3c', '#ff7fae'], mini: ['#ff7fae', '#2f74b5'] };
  for (const k in deco) for (const [i, [n, d]] of [['heart', HEART], ['star', STAR]].entries()) {
    const extra = k === 'mini' ? `<g transform="translate(25 24) scale(.5)">${p(d, '#ffffff')}</g>` : deco[k][1];
    ART[`${deco[k][0]} ${n}`] = p(d, cols[k][i]) + extra;
  }
}

const SETS = {
  animals: ['cat', 'bunny', 'bear', 'chick', 'frog', 'pig'],
  treats: ['strawberry', 'watermelon', 'icecream', 'donut', 'cupcake', 'cherry', 'lollipop'],
  skysea: ['fish', 'octopus', 'whale', 'crab', 'jelly', 'rocket', 'planet', 'moon', 'sun', 'ufo'],
  love: Object.keys(ART).filter(k => / (heart|star)$/.test(k))
};

const NS = 'xmlns="http://www.w3.org/2000/svg"';
const pic = name => `<svg ${NS} viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">${ART[name]}</svg>`;
const place = (name, x, y, s, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${ART[name] || name}</g></g>`;

// The two heroes. Feet stand at 0,0 and heads reach up to about -112.
const SKIN = '#e9b48a', HAIR = '#33211c';
const kidFace = c(-9, -80, 2.8, INK) + c(9, -80, 2.8, INK) + l('M-6 -72q6 6 12 0', INK, 2.6) + e(-15, -73, 4, 2.8, '#f58f86') + e(15, -73, 4, 2.8, '#f58f86');
const letter = (t, y) => `<text x="0" y="${y}" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="18" fill="#ffffff">${t}</text>`;
const KID = {
  s: (wave = 0) => l('M-7 -22V-3M7 -22V-3', SKIN, 7) + e(-9, -2, 7, 4, '#1b3a6b') + e(9, -2, 7, 4, '#1b3a6b') +
    l('M-13 -48L-27 -32', SKIN, 7) + l(wave ? 'M13 -48L29 -66' : 'M13 -48L27 -32', SKIN, 7) +
    e(-28, -76, 9, 15, HAIR, 18) + e(28, -76, 9, 15, HAIR, -18) + c(0, -82, 26, HAIR) +
    p('M-13 -54Q0 -60 13 -54L25 -16Q0 -8 -25 -16Z', '#ff6f59') + letter('S', -26) +
    e(0, -77, 21, 20, SKIN) + p('M-22 -80Q-20 -104 0 -104T22 -80Q12 -86 4 -96Q-6 -84 -22 -80Z', HAIR) +
    c(-23, -89, 4.5, '#ffc93c') + c(23, -89, 4.5, '#ffc93c') + kidFace,
  a: (wave = 0) => l('M-7 -22V-3M7 -22V-3', SKIN, 7) + e(-9, -2, 7.5, 4, '#ff6f59') + e(9, -2, 7.5, 4, '#ff6f59') +
    l(wave ? 'M-13 -48L-29 -66' : 'M-13 -48L-27 -32', SKIN, 7) + l('M13 -48L27 -32', SKIN, 7) +
    p('M-16 -30H16V-12H3V-20H-3V-12H-16Z', '#1b3a6b') + p('M-14 -54Q0 -60 14 -54L18 -26H-18Z', '#1f9a8a') + letter('A', -33) +
    c(-21, -77, 5, SKIN) + c(21, -77, 5, SKIN) + e(0, -77, 21, 20, SKIN) +
    p('M-23 -80Q-26 -106 -2 -106Q26 -108 23 -80Q18 -90 10 -92Q-8 -88 -14 -92Q-20 -88 -23 -80Z', HAIR) + kidFace
};
const kid = (k, x, y, s = 1, wave = 0, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${KID[k](wave)}</g></g>`;

// Turn any picture into a colouring page: white shapes with dark outlines.
const toOutline = svg => svg.replace(/<(circle|ellipse|path)([^>]*?)\/>/g, (m, tag, a) => {
  if (a.includes('fill="none"')) return `<${tag}${a.replace(/stroke="[^"]*"/, `stroke="${INK}"`).replace(/stroke-width="[^"]*"/, 'stroke-width="2"')}/>`;
  const dark = a.includes(`fill="${INK}"`);
  return `<${tag}${a.replace(/fill="[^"]*"/, `fill="${dark ? INK : '#ffffff'}"`)} stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
}).replace(/<text[\s\S]*?<\/text>/g, '');
const page34 = inner => `<svg ${NS} viewBox="0 0 90 120" width="900" height="1200"><rect width="90" height="120" fill="#ffffff"/>${inner}</svg>`;
const big = (n, x = 7, y = 20, s = .76) => `<g transform="translate(${x} ${y}) scale(${s})">${ART[n]}</g>`;
const PAGES = [
  ['Blank page', ''],
  ['S and A', kid('s', 25, 108, .64, 0) + kid('a', 65, 108, .64, 0) + place('sun', 32, 2, .22)],
  ['Bear', big('bear')],
  ['Rocket', big('rocket') + place('smiling star', 3, 5, .2) + place('smiling star', 68, 96, .2)],
  ['Whale', big('whale', 7, 30) + place('fish', 8, 6, .24) + place('fish', 60, 96, .24)],
  ['Cat', big('cat')],
  ['Ice cream', big('icecream')],
  ['Cupcake', big('cupcake')]
].map(([name, inner]) => ({ name, svg: inner && page34(toOutline(inner)) }));

// Story scenes, 360 x 480. Anything with class "tap" reacts when touched.
const tw = (x, y, s, i = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="twinkle" style="animation-delay:-${i * .7}s"><path d="M0-10Q1.500-1.500 10 0 1.500 1.500 0 10-1.500 1.500-10 0-1.500-1.500 0-10z" fill="#fff0b8"/></g></g>`;
const sky = (f, n = 14) => `<rect width="360" height="480" fill="${f}"/>` + Array.from({ length: n }, (_, i) => tw((i * 137 + 30) % 350, (i * 89 + 20) % 250, .4 + (i % 3) * .22, i)).join('');
const hill = (d, f) => `<path d="${d}" fill="${f}"/>`;
const tree = (x, y, s) => `<g class="tap" data-s="leaf"><g transform="translate(${x} ${y}) scale(${s})"><g class="act">${l('M0 0V-40', '#6b4630', 12) + c(0, -72, 34, '#1f7f5c') + c(-20, -52, 22, '#2e9e6b') + c(20, -52, 22, '#2e9e6b')}</g></g></g>`;
const tap = (inner, sound, name) => `<g class="tap" data-s="${sound}" role="button" aria-label="${name}"><g class="act">${inner}</g></g>`;
const lostStar = (x, y, s, cls = 'bob') => tap(place('smiling star', x, y, s, cls), 'star', 'Little star');
const trail = pts => pts.map((a, i) => tw(a[0], a[1], 1.1, i)).join('');
const G1 = hill('M0 330Q90 270 200 320T360 300V480H0Z', '#1f7f5c'), G2 = hill('M0 400Q120 340 240 390T360 380V480H0Z', '#2e9e6b');
const kids = (x, y, s, ws = 0, wa = 0, cls = 'step', gap = 66) => tap(kid('s', x, y, s, ws, cls), 'hi', 'S') + tap(kid('a', x + gap * s, y + 4, s, wa, cls + ' late'), 'hi2', 'A');

const STORY = [
  { t: 'One night, {S} and {A} saw a little star fall from the sky. Plop!',
    art: sky('#1b3a6b') + tap(place('moon', 30, 36, .8), 'low', 'Moon') + G1 + tree(56, 340, .9) + G2 + tap(place('smiling star', 215, 70, .75, 'fall'), 'star', 'Falling star') + kids(110, 440, 1.15, 1, 0, 'bob') },
  { t: '“Are you lost?” asked {S}. The little star nodded.',
    art: sky('#1b3a6b', 10) + G1 + tree(310, 330, 1) + G2 + lostStar(226, 340, 1) + kids(74, 440, 1.3, 0, 0, 'bob') },
  { t: '“We will take you home,” said {A}. So they followed the sparkly trail.',
    art: sky('#234c86') + G1 + tree(50, 325, .8) + tree(300, 320, 1.1) + G2 + trail([[250, 420], [280, 385], [262, 350], [225, 325], [232, 292], [270, 270], [300, 240]]) + lostStar(178, 250, .62) + kids(76, 445, 1.15, 0, 0) },
  { t: 'They passed a sleepy bear. Shhh! Tiptoe, tiptoe.',
    art: sky('#1b3a6b', 8) + tree(60, 300, 1.7) + tree(318, 300, 1.5) + G1 + tap(`<g class="snore">${place(e(50, 100, 58, 42, '#8a5433') + ART.bear.replace(new RegExp(c(35, 48, 4, INK).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), l('M30 48q5 5 10 0')).replace(c(65, 48, 4, INK), l('M60 48q5 5 10 0')), 190, 225, 1.25)}</g>`, 'snore', 'Sleepy bear') + `<g class="zzz" fill="#fffdf6" font-family="Grandstander, sans-serif" font-weight="800"><text x="292" y="222" font-size="26">z</text><text x="312" y="198" font-size="34">z</text></g>` + G2 + lostStar(12, 250, .5) + kids(56, 448, 1.05, 0, 0) },
  { t: 'At the big lake, a kind whale said, “Hop on!”',
    art: sky('#234c86') + tap(place('moon', 262, 28, .7), 'low', 'Moon') + `<rect y="290" width="360" height="190" fill="#2f74b5"/>` + `<g class="float">${kids(202, 274, .72, 0, 1, 'bob', 60)}${lostStar(82, 200, .46)}${tap(place('whale', 60, 190, 2.4), 'splash', 'Whale')}</g>` + `<g class="wave">${hill('M-40 400q30-22 60 0t60 0 60 0 60 0 60 0 60 0 60 0V500H-40Z', '#3f8fd4')}</g>` + tap(place('fish', 268, 416, .55, 'bob'), 'pop', 'Fish') },
  { t: 'Then up, up, up! They zoomed past the moon in a rocket.',
    art: sky('#142b57', 24) + tap(place('moon', 18, 40, 1.1), 'low', 'Moon') + tap(place('planet', 262, 330, .85), 'pop', 'Planet') + tap(`<g transform="translate(92 120) rotate(12 90 150)"><g class="shake"><path class="flame" d="M60 262h64L92 340z" fill="#ff8a3c"/><g transform="scale(1.84 3)">${ART.rocket.split('<circle')[0]}</g><circle cx="92" cy="150" r="52" fill="#2f74b5"/><circle cx="92" cy="150" r="45" fill="#a9e2f7"/><svg x="47" y="105" width="90" height="90" viewBox="47 105 90 90"><g>${kid('s', 72, 224, .72)}${kid('a', 113, 226, .72)}</g></svg></g></g>`, 'whoosh', 'Rocket') + lostStar(278, 120, .5) },
  { t: '“There is my family!” The star jumped into a big, warm hug.',
    art: sky('#142b57', 24) + tap(place('smiling star', 40, 110, 1.35, 'bob'), 'star', 'Big star') + tap(place('smiling star', 188, 100, 1.35, 'bob late'), 'star', 'Big star') + tap(place('smiling star', 137, 185, .85, 'bob'), 'star', 'Little star') + tap(place('smiling heart', 150, 40, .6, 'beat'), 'pop', 'Heart') + `<g fill="#fffdf6">${[[40, 440, 60], [120, 455, 66], [210, 450, 70], [300, 445, 66], [360, 460, 60]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}"/>`).join('')}</g>` + kids(144, 418, 1.1, 1, 1, 'bob') },
  { t: 'Every star waved goodnight. {S} and {A} walked home, hand in hand. The end.',
    art: sky('#1b3a6b', 20) + tap(place('smiling star', 150, 24, .7, 'bob'), 'star', 'Little star') + tap(place('smiling star', 70, 50, .5, 'bob late'), 'star', 'Star') + tap(place('smiling star', 246, 50, .5, 'bob late'), 'star', 'Star') + G1 + `<g class="tap" data-s="pop" role="button" aria-label="House"><g class="act">${p('M218 250h100v90H218z', '#ffd9a0') + p('M204 254l64-58 64 58z', '#ff6f59') + p('M256 296h26v44h-26z', '#a4673f') + p('M230 266h20v20h-20zM290 266h20v20h-20z', '#ffc93c')}</g></g>` + G2 + tree(36, 400, 1) + kids(110, 446, 1.2, 0, 0, 'step', 55) }
];
