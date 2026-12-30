'use strict';
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Buttons' little icons ---------- */
const gl = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  home: gl('<path d="M3 11l9-8 9 8M6 10v10h12V10"/>'),
  back: gl('<path d="M15 4l-8 8 8 8"/>'),
  next: gl('<path d="M9 4l8 8-8 8"/>'),
  page: gl('<path d="M5 3h14v18H5zM9 8h6M9 13h6"/>'),
  gallery: gl('<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5"/><circle cx="16" cy="9" r="1"/>'),
  speak: gl('<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6M20 6q4 6 0 12"/>'),
  mute: gl('<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'),
  gear: gl('<circle cx="12" cy="12" r="3.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
  lock: gl('<path d="M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3"/>'),
  undo: gl('<path d="M8 4L3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3"/>'),
  eraser: gl('<path d="M4 15L14 5l6 6-9 9H8zM9 10l6 6"/>'),
  bin: gl('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>'),
  stamp: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${STAR}" fill="currentColor"/></svg>`
};
document.querySelectorAll('[data-i]').forEach(b => b.innerHTML = ICON[b.dataset.i]);

/* ---------- Saving on this device only ---------- */
const store = Object.assign({ s: '', a: '', from: '', sound: true, stars: {}, setup: false }, (() => {
  try { return JSON.parse(localStorage.getItem('sa-game') || '{}'); } catch { return {}; }
})());
const keep = () => { try { localStorage.setItem('sa-game', JSON.stringify(store)); } catch { /* private mode: play on without saving */ } };
const nameS = () => store.s || 'S', nameA = () => store.a || 'A';

const mem = { drawings: new Map(), kv: new Map(), n: 1 };
const dbReady = new Promise(ok => {
  try {
    const r = indexedDB.open('sa-game', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('drawings', { autoIncrement: true }); r.result.createObjectStore('kv'); };
    r.onsuccess = () => ok(r.result);
    r.onerror = r.onblocked = () => ok(null);
  } catch { ok(null); }
});
async function dbDo(name, mode, fn) {
  const db = await dbReady;
  if (!db) return undefined;
  return new Promise((ok, no) => {
    const t = db.transaction(name, mode), q = fn(t.objectStore(name));
    t.oncomplete = () => ok(q.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}
const files = {
  async add(blob) { if (!await dbReady) { mem.drawings.set(mem.n++, blob); return; } await dbDo('drawings', 'readwrite', s => s.add(blob)); },
  async all() {
    if (!await dbReady) return [...mem.drawings].reverse();
    const [k, v] = [await dbDo('drawings', 'readonly', s => s.getAllKeys()), await dbDo('drawings', 'readonly', s => s.getAll())];
    return k.map((id, i) => [id, v[i]]).reverse();
  },
  async drop(id) { if (!await dbReady) { mem.drawings.delete(id); return; } await dbDo('drawings', 'readwrite', s => s.delete(id)); },
  async voice(b) {
    const has = await dbReady;
    if (b === undefined) return has ? dbDo('kv', 'readonly', s => s.get('voice')) : mem.kv.get('voice');
    if (!has) { mem.kv.set('voice', b); return; }
    await dbDo('kv', 'readwrite', s => b ? s.put(b, 'voice') : s.delete('voice'));
  }
};

/* ---------- Sounds, made by the device ---------- */
let ac;
function note(f, at = 0, len = .16, type = 'triangle', to = f, vol = .16) {
  if (!store.sound) return;
  try {
    ac = ac || new AudioContext();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
  } catch { /* no audio: silent play */ }
}
const SFX = {
  flip: () => note(420, 0, .08, 'triangle', 560),
  match: () => [523, 659, 784].forEach((f, i) => note(f, i * .09)),
  miss: () => note(260, 0, .2, 'sine', 210),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .13, .22)),
  love: () => [523, 523, 659, 784, 880, 784, 659, 784, 1047].forEach((f, i) => note(f, i * .3, .5, 'sine')),
  star: () => [1047, 1319, 1568].forEach((f, i) => note(f, i * .07, .2, 'sine')),
  low: () => note(196, 0, .6, 'sine', 262),
  pop: () => note(300, 0, .12, 'sine', 700),
  leaf: () => [700, 500, 640].forEach((f, i) => note(f, i * .06, .06)),
  hi: () => [660, 880].forEach((f, i) => note(f, i * .12)),
  hi2: () => [550, 740].forEach((f, i) => note(f, i * .12)),
  snore: () => note(90, 0, .8, 'sawtooth', 60, .1),
  splash: () => [900, 1200, 700, 1000].forEach((f, i) => note(f, i * .06, .1, 'sine', f * .6)),
  whoosh: () => note(140, 0, .9, 'sawtooth', 900, .07)
};
const paintSound = () => { $('sound').innerHTML = store.sound ? ICON.speak : ICON.mute; $('sound').setAttribute('aria-label', store.sound ? 'Sound is on' : 'Sound is off'); };
$('sound').onclick = () => { store.sound = !store.sound; keep(); paintSound(); SFX.pop(); };
paintSound();

let toastT;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2200); }
function sheet(html) { $('sheetBody').innerHTML = html; $('sheet').hidden = false; $('sheetBody').querySelector('button')?.focus({ preventScroll: true }); }
const closeSheet = () => { $('sheet').hidden = true; };
$('sheet').addEventListener('click', ev => { if (ev.target === $('sheet') && !$('sheet').dataset.stay) closeSheet(); });

/* ---------- Home ---------- */
$('gear').innerHTML = ICON.gear;
$('homeArt').innerHTML = `<svg viewBox="0 0 360 440" preserveAspectRatio="xMidYMax slice"><rect x="-400" y="-200" width="1200" height="700" fill="#1b3a6b"/>
<path d="M-400 260Q180 190 800 260V500H-400Z" fill="#2f74b5"/><path d="M-400 320Q180 260 800 320V500H-400Z" fill="#ff8f6b"/>
${[[30, 90], [330, 110], [60, 205], [300, 215], [180, 190], [18, 160], [345, 170], [120, 215], [240, 205]].map((a, i) => tw(a[0], a[1], .8 + (i % 3) * .25, i)).join('')}
<path d="M-400 400Q-100 330 180 372T800 360V500H-400Z" fill="#1f7f5c"/><path d="M-400 430Q120 380 400 416T800 420V500H-400Z" fill="#2e9e6b"/>
${tap(kid('s', 135, 424, 1.45, 0, 'bob'), 'hi', 'S')}${tap(kid('a', 228, 424, 1.45, 0, 'bob late'), 'hi2', 'A')}${tap(place('smiling star', 160, 216, .42, 'bob'), 'star', 'Little star')}</svg>`;
$('navCards').innerHTML = `<svg viewBox="0 0 128 76"><g transform="rotate(-8 34 40)"><rect x="8" y="6" width="54" height="64" rx="11" fill="#fffdf6"/>${place('cat', 13, 15, .44)}</g><g transform="rotate(8 92 40)"><rect x="66" y="6" width="54" height="64" rx="11" fill="#fffdf6"/>${place('cat', 71, 15, .44)}</g></svg>`;
$('navDraw').innerHTML = `<svg viewBox="0 0 100 100">${l('M12 80q14-24 26-6t28 4', '#ff6f59', 8)}<g transform="rotate(38 62 40)">${p('M52 4h20v52H52z', '#2f74b5') + p('M52 56h20L62 76z', '#ffd9a0') + p('M58 68h8l-4 8z', INK) + p('M52 4h20v9H52z', '#ff6f9c')}</g></svg>`;
$('navStory').innerHTML = `<svg viewBox="0 0 100 100">${p('M4 24q24-10 46 4v58q-22-14-46-4z', '#2f74b5') + p('M96 24q-24-10-46 4v58q22-14 46-4z', '#3f8fd4') + place('smiling star', 27, 4, .46)}</svg>`;
function poke(ev) {
  const g = ev.target.closest('.tap');
  if (!g) return;
  SFX[g.dataset.s]?.();
  const a = g.querySelector('.act');
  a.classList.remove('go-act'); a.getBoundingClientRect(); a.classList.add('go-act');
}
$('homeArt').addEventListener('click', poke);
$('scene').addEventListener('click', poke);

/* ---------- Memory cards ---------- */
const LEVELS = [[2, 'animals'], [3, 'animals'], [4, 'animals'], [5, 'treats'], [6, 'treats'], [6, 'treats'], [8, 'skysea'], [8, 'skysea'], [10, 'skysea'], [10, 'love']];
const SPOTS = [[24, 92], [56, 88], [82, 79], [54, 71], [22, 63], [46, 53], [78, 46], [52, 36], [22, 28], [54, 13]];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const starPic = (on, cls = '') => `<svg viewBox="0 0 100 100" class="${on ? '' : 'off'} ${cls}" aria-hidden="true"><path d="${STAR}" fill="${on ? '#ff6f59' : '#b98f1e'}"/></svg>`;
function openLevel(n) { return n === 1 || !!store.stars[n - 1]; }
function drawMap() {
  const line = SPOTS.map((s, i) => `${i ? 'L' : 'M'}${s[0]} ${s[1]}`).join('');
  $('map').innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-300 82Q50 66 400 84V110H-300Z" fill="#1f7f5c"/><path d="M-300 94Q30 86 400 96V110H-300Z" fill="#2e9e6b"/><path d="${line}" fill="none" stroke="#fff0b8" stroke-width="5" stroke-dasharray="1 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>` +
    SPOTS.map(([x, y], i) => {
      const n = i + 1, open = openLevel(n), st = store.stars[n] || 0;
      const inner = open ? `<span>${n}</span>${st && n < 10 ? `<small>${[1, 2, 3].map(k => starPic(k <= st)).join('')}</small>` : ''}` : (n === 10 ? `<span>${n}</span>` : ICON.lock);
      return `<button class="lv ${n === 10 ? 'ten' : ''} ${open && !st ? 'now' : ''}" style="left:${x}%;top:${y}%" data-n="${n}" ${open ? '' : 'disabled'} aria-label="Level ${n}${open ? (st ? `, ${st} stars` : '') : ', locked'}">${n === 10 ? `<svg class="h" viewBox="0 0 100 100"><path d="${HEART}" fill="${open ? '#f0394d' : '#41639a'}"/></svg>` : ''}${inner}</button>`;
    }).join('');
}
$('map').addEventListener('click', ev => { const b = ev.target.closest('.lv'); if (b) { SFX.pop(); startLevel(+b.dataset.n); } });

let game = null;
function startLevel(n) {
  const [pairs, set] = LEVELS[n - 1], picks = shuffle([...SETS[set]]).slice(0, pairs);
  clearTimeout(game?.timer);
  game = { n, pairs, open: [], found: 0, tries: 0, busy: true, timer: 0 };
  $('playTitle').textContent = `Level ${n}`;
  $('table').innerHTML = shuffle([...picks, ...picks]).map(k => `<button class="mc up" data-k="${k}"><i><b class="bk">&amp;</b><b class="fr">${pic(k)}</b></i></button>`).join('');
  tell();
  closeSheet();
  if (location.hash !== '#play') location.hash = 'play'; else sizeCards();
  // Everyone gets a quick look before the cards turn over.
  game.timer = setTimeout(() => { document.querySelectorAll('.mc').forEach(m => m.classList.remove('up')); game.busy = false; label(); SFX.flip(); }, 1100 + pairs * 170);
  label();
}
const tell = () => { $('found').textContent = `${game.found} of ${game.pairs}`; };
const label = () => document.querySelectorAll('.mc').forEach((m, i) => m.setAttribute('aria-label', `Card ${i + 1}${m.classList.contains('up') ? `, ${m.dataset.k}` : ''}`));
function sizeCards() {
  if (!game) return;
  const n = game.pairs * 2, w = $('table').clientWidth, h = $('table').clientHeight, gap = 10;
  let best = 0, top = 0, bc = 2;
  for (let col = 2; col <= Math.min(n, 7); col++) {
    const row = Math.ceil(n / col), s = Math.min((w - gap * (col - 1)) / col, (h - gap * (row - 1)) / row, 190);
    const score = n % col ? s * .8 : s; // full rows look tidier
    if (score > top + .5) { top = score; best = s; bc = col; }
  }
  const s = Math.floor(best);
  $('table').style.paddingInline = Math.max(0, Math.floor((w - bc * s - (bc - 1) * gap) / 2) - 1) + 'px';
  document.querySelectorAll('.mc').forEach(m => { m.style.width = m.style.height = s + 'px'; m.style.fontSize = s * .62 + 'px'; });
}
addEventListener('resize', () => { if (!$('play').hidden) { $('table').style.paddingInline = 0; sizeCards(); } });
$('table').addEventListener('click', ev => {
  const m = ev.target.closest('.mc'), g = game;
  if (!m || g.busy || m.classList.contains('up')) return;
  m.classList.add('up'); SFX.flip(); g.open.push(m); label();
  if (g.open.length < 2) return;
  g.tries++;
  const [a, b] = g.open; g.open = [];
  if (a.dataset.k === b.dataset.k) {
    g.found++; tell();
    setTimeout(() => { a.classList.add('ok'); b.classList.add('ok'); SFX.match(); }, 300);
    if (g.found === g.pairs) { g.busy = true; g.timer = setTimeout(() => won(g), 1200); }
  } else {
    g.busy = true;
    g.timer = setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); SFX.miss(); g.busy = false; label(); }, 1000);
  }
});
function won(g) {
  const st = g.tries <= g.pairs * 2 ? 3 : g.tries <= g.pairs * 3 ? 2 : 1;
  store.stars[g.n] = Math.max(st, store.stars[g.n] || 0); keep();
  if (g.n === 10) { finale(() => { location.hash = 'levels'; }); return; }
  SFX.win();
  sheet(`<h2>You found them all!</h2><div class="stars" role="img" aria-label="${st} stars">${[1, 2, 3].map(k => starPic(k <= st)).join('')}</div><div class="row"><button class="pill" id="goNext">Level ${g.n + 1}</button><button class="pill alt" id="again">Again</button></div>`);
  $('sheet').dataset.stay = 1;
  $('goNext').onclick = () => { delete $('sheet').dataset.stay; startLevel(g.n + 1); };
  $('again').onclick = () => { delete $('sheet').dataset.stay; startLevel(g.n); };
}

/* ---------- The level 10 surprise ---------- */
let finaleAudio, finaleRun = 0;
async function finale(after) {
  const run = ++finaleRun;
  $('to').textContent = `${nameS()} and ${nameA()},`;
  $('sign').textContent = store.from;
  $('finaleArt').innerHTML = `<svg viewBox="0 -36 200 186" aria-hidden="true">${kid('s', 62, 142, 1.15, 0, 'bob')}${kid('a', 138, 142, 1.15, 0, 'bob late')}${place('smiling heart', 77, -34, .46, 'beat')}</svg>`;
  const cols = ['#f0394d', '#ff7fae', '#ff6f59', '#ffc93c'];
  $('hearts').innerHTML = Array.from({ length: 22 }, (_, i) => { const z = 26 + (i * 17) % 52; return `<svg viewBox="0 0 100 100" style="left:${(i * 37) % 97}%;width:${z}px;height:${z}px;animation-duration:${6 + (i * 7) % 6}s;animation-delay:-${(i * 13) % 11}s;${still ? `top:${(i * 29) % 95}%;` : ''}opacity:.55"><path d="${HEART}" fill="${cols[i % 4]}"/></svg>`; }).join('');
  $('finale').hidden = false; $('finaleDone').focus({ preventScroll: true });
  $('finaleDone').onclick = () => { finaleRun++; finaleAudio?.pause(); $('finale').hidden = true; after?.(); };
  if (still) $('count').textContent = '3,000';
  else {
    const t0 = performance.now(), D = 3000;
    const tick = t => { if (run !== finaleRun) return; const q = Math.min(1, Math.max(0, (t - t0) / D)); $('count').textContent = Math.round(3000 * (1 - (1 - q) ** 3)).toLocaleString('en-US'); if (q < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  let v; try { v = await files.voice(); } catch { /* fall back to the tune */ }
  if (run !== finaleRun) return;
  if (v) playVoice(v).catch(() => SFX.love()); else SFX.love();
}
function playVoice(blob) {
  finaleAudio?.pause();
  const url = URL.createObjectURL(blob);
  finaleAudio = new Audio(url);
  finaleAudio.onended = () => URL.revokeObjectURL(url);
  return finaleAudio.play();
}

/* ---------- Drawing ---------- */
const cv = $('cv'), cx = cv.getContext('2d');
const COLORS = [['#1c2748', 'Dark blue'], ['#f0394d', 'Red'], ['#ff8a3c', 'Orange'], ['#ffd43b', 'Yellow'], ['#4cb85c', 'Green'], ['#1f9a8a', 'Teal'], ['#7fd0f2', 'Light blue'], ['#2f74b5', 'Blue'], ['#a35bd6', 'Purple'], ['#ff7fae', 'Pink'], ['#a4673f', 'Brown'], ['#e9b48a', 'Peach']];
const STAMPS = ['smiling star', 'smiling heart', 'cat', 'bunny', 'chick', 'frog', 'strawberry', 'cupcake', 'fish', 'whale', 'rocket', 'sun'];
const SIZES = [14, 34, 70];
const pen = { color: COLORS[1][0], size: 1, tool: 'brush', stamp: STAMPS[0], page: 0 };
const dataSvg = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const loadImg = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = dataSvg(s); });
const stampImg = {};
STAMPS.forEach(k => loadImg(pic(k)).then(i => { stampImg[k] = i; }));
let dirty = false;
const history_ = [];
const wipe = () => { cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, 900, 1200); };
wipe();
function remember() {
  const k = document.createElement('canvas'); k.width = 900; k.height = 1200; k.getContext('2d').drawImage(cv, 0, 0);
  history_.push(k); if (history_.length > 12) history_.shift();
}
const xy = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * 900 / r.width, (ev.clientY - r.top) * 1200 / r.height]; };
const fingers = new Map();
function ink(a, b) {
  cx.strokeStyle = pen.tool === 'eraser' ? '#ffffff' : pen.color;
  cx.lineWidth = SIZES[pen.size] * (pen.tool === 'eraser' ? 1.6 : 1); cx.lineCap = cx.lineJoin = 'round';
  cx.beginPath(); cx.moveTo(...a); cx.lineTo(b[0] + .01, b[1]); cx.stroke();
}
cv.addEventListener('pointerdown', ev => {
  if (ev.pointerType === 'mouse' && ev.button) return;
  ev.preventDefault();
  if (!fingers.size) remember();
  dirty = true;
  const q = xy(ev);
  if (pen.tool === 'stamp') {
    const i = stampImg[pen.stamp], z = [130, 220, 340][pen.size];
    if (i) cx.drawImage(i, q[0] - z / 2, q[1] - z / 2, z, z);
    SFX.pop(); return;
  }
  try { cv.setPointerCapture(ev.pointerId); } catch { /* drawing still works */ }
  fingers.set(ev.pointerId, q); ink(q, q);
});
cv.addEventListener('pointermove', ev => {
  if (!fingers.has(ev.pointerId)) return;
  const many = ev.getCoalescedEvents?.() || [];
  for (const m of many.length ? many : [ev]) { const q = xy(m); ink(fingers.get(ev.pointerId), q); fingers.set(ev.pointerId, q); }
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, ev => fingers.delete(ev.pointerId));

function drawTray() {
  $('swatches').innerHTML = pen.tool === 'stamp'
    ? STAMPS.map(k => `<button class="st" data-k="${k}" aria-label="${k} stamp" aria-pressed="${k === pen.stamp}">${pic(k)}</button>`).join('')
    : COLORS.map(([h, n]) => `<button data-c="${h}" style="background:${h}" aria-label="${n}" aria-pressed="${pen.tool === 'brush' && h === pen.color}"></button>`).join('');
  $('tools').innerHTML = [10, 18, 28].map((d, i) => `<button data-z="${i}" aria-label="${['Small', 'Medium', 'Big'][i]}" aria-pressed="${pen.size === i}"><span class="dot" style="width:${d}px;height:${d}px"></span></button>`).join('') +
    `<button data-t="stamp" aria-label="Stamps" aria-pressed="${pen.tool === 'stamp'}">${ICON.stamp}</button><button data-t="eraser" aria-label="Eraser" aria-pressed="${pen.tool === 'eraser'}">${ICON.eraser}</button><button data-t="undo" aria-label="Undo">${ICON.undo}</button><button data-t="bin" aria-label="Clear the page">${ICON.bin}</button>`;
}
$('swatches').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.k) pen.stamp = b.dataset.k; else { pen.color = b.dataset.c; pen.tool = 'brush'; }
  SFX.flip(); drawTray();
});
$('tools').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.z) pen.size = +b.dataset.z;
  else if (b.dataset.t === 'undo') { const k = history_.pop(); if (k) { cx.drawImage(k, 0, 0); dirty = true; } }
  else if (b.dataset.t === 'bin') { if (dirty) { remember(); wipe(); dirty = false; toast('All clean! Undo brings it back.'); } }
  else pen.tool = pen.tool === b.dataset.t ? 'brush' : b.dataset.t;
  SFX.flip(); drawTray();
});
drawTray();
function setPage(i) { pen.page = i; $('overlay').innerHTML = PAGES[i].svg; }
$('pagesBtn').onclick = () => {
  sheet(`<h2>Pick a page</h2><div class="pgs">${PAGES.map((q, i) => `<button data-p="${i}" aria-label="${q.name}">${q.svg}</button>`).join('')}</div>`);
  $('sheetBody').querySelector('.pgs').onclick = async ev => {
    const b = ev.target.closest('button'); if (!b) return;
    // Keep the old picture safe before starting a new one.
    if (dirty && !await savePicture()) return;
    wipe(); history_.length = 0; dirty = false; setPage(+b.dataset.p); closeSheet(); SFX.pop();
  };
};
async function savePicture() {
  try {
    const k = document.createElement('canvas'); k.width = 900; k.height = 1200;
    const g = k.getContext('2d'); g.drawImage(cv, 0, 0);
    if (PAGES[pen.page].svg) { g.globalCompositeOperation = 'multiply'; g.drawImage(await loadImg(PAGES[pen.page].svg), 0, 0, 900, 1200); }
    const blob = await new Promise(ok => k.toBlob(ok, 'image/png'));
    await files.add(blob);
    dirty = false; toast('Saved to My drawings'); SFX.star();
    return true;
  } catch { toast('This device is full. Delete some drawings, then save again.'); return false; }
}
$('save').onclick = async () => { if (!dirty) { toast('Draw something new first'); return; } $('save').disabled = true; await savePicture(); $('save').disabled = false; };

let urls = [];
async function drawShelf() {
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  let all = []; try { all = await files.all(); } catch { /* shown as empty */ }
  $('shelf').innerHTML = all.length ? '' : '<p>Your saved drawings will hang here.</p>';
  all.forEach(([id, blob], i) => {
    const u = URL.createObjectURL(blob), b = document.createElement('button'), im = new Image();
    urls.push(u); im.src = u; im.alt = ''; b.setAttribute('aria-label', `Drawing ${all.length - i}`); b.append(im);
    b.onclick = () => {
      sheet(`<img alt="My drawing" src="${u}"><div class="row"><button class="pill" id="shut">Close</button><button class="pill alt" id="del">Delete</button></div>`);
      $('shut').onclick = closeSheet;
      let sure = false;
      $('del').onclick = async () => { if (!sure) { sure = true; $('del').textContent = 'Really delete?'; return; } await files.drop(id); closeSheet(); drawShelf(); };
    };
    $('shelf').append(b);
  });
}

/* ---------- Story ---------- */
let leaf = 0;
const words = () => STORY[leaf].t.replaceAll('{S}', nameS()).replaceAll('{A}', nameA());
const hush = () => { try { speechSynthesis.cancel(); } catch { /* no voice on this device */ } };
function turn(i) {
  hush(); leaf = i;
  $('scene').innerHTML = `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">${STORY[i].art}</svg>`;
  $('words').textContent = words();
  $('prev').disabled = i === 0;
  const last = i === STORY.length - 1;
  $('next').innerHTML = last ? ICON.home : ICON.next; $('next').setAttribute('aria-label', last ? 'Home' : 'Next page');
  $('dots').innerHTML = STORY.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
}
$('prev').onclick = () => { SFX.flip(); turn(leaf - 1); };
$('next').onclick = () => { SFX.flip(); if (leaf < STORY.length - 1) turn(leaf + 1); else location.hash = 'home'; };
if (!('speechSynthesis' in window)) $('read').hidden = true;
else $('read').onclick = () => { hush(); const u = new SpeechSynthesisUtterance(words()); u.lang = 'en-US'; u.rate = .82; u.pitch = 1.1; speechSynthesis.speak(u); };

/* ---------- Grown-ups ---------- */
let answer = 0;
function gate() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  answer = a * b; $('gateQ').textContent = `What is ${a} × ${b}?`; $('sum').value = ''; $('gateMsg').textContent = '';
  $('gate').hidden = !store.setup; $('settings').hidden = store.setup;
  if (!store.setup) fillSettings();
}
$('gate').onsubmit = ev => {
  ev.preventDefault();
  if (+$('sum').value === answer) { $('gate').hidden = true; $('settings').hidden = false; fillSettings(); }
  else { gate(); $('gateMsg').textContent = 'Not quite. Here is a new one.'; }
};
async function fillSettings() {
  $('nameS').value = store.s; $('nameA').value = store.a; $('from').value = store.from;
  let v; try { v = await files.voice(); } catch { /* treated as no recording */ }
  $('hear').hidden = $('forget').hidden = !v;
  $('rec').textContent = v ? 'Record again' : 'Record';
  $('voiceMsg').textContent = v ? 'Your recording plays at the end of level 10.' : 'Say “I love you 3,000”. Without a recording, a tune plays.';
}
$('names').onsubmit = ev => {
  ev.preventDefault();
  store.s = $('nameS').value.trim(); store.a = $('nameA').value.trim(); store.from = $('from').value.trim(); store.setup = true; keep();
  document.activeElement?.blur(); toast('Names saved');
};
let recorder;
$('rec').onclick = async () => {
  if (recorder) { recorder.stop(); return; }
  let mic;
  try { mic = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { $('voiceMsg').textContent = 'The microphone is blocked here. Open the installed app and allow the microphone, then try again.'; return; }
  const bits = [];
  recorder = new MediaRecorder(mic);
  recorder.ondataavailable = d => bits.push(d.data);
  recorder.onstop = async () => {
    clearTimeout(stopper); mic.getTracks().forEach(t => t.stop());
    const blob = new Blob(bits, { type: recorder.mimeType }); recorder = null;
    try { await files.voice(blob); await fillSettings(); } catch { $('rec').textContent = 'Record'; $('voiceMsg').textContent = 'The recording could not be saved. Free some space, then try again.'; }
  };
  const stopper = setTimeout(() => recorder?.stop(), 20000);
  recorder.start(); $('rec').textContent = 'Stop'; $('voiceMsg').textContent = 'Recording… up to 20 seconds.';
};
$('hear').onclick = async () => playVoice(await files.voice()).catch(() => { $('voiceMsg').textContent = 'The recording could not be played.'; });
$('forget').onclick = async () => { await files.voice(null); fillSettings(); };
$('peek').onclick = () => finale();
$('reset').onclick = ev => {
  if (ev.target.dataset.sure) { store.stars = {}; keep(); delete ev.target.dataset.sure; ev.target.textContent = 'Lock levels 2 to 10'; toast('Back to level 1'); }
  else { ev.target.dataset.sure = 1; ev.target.textContent = 'Really? Tap again'; }
};

/* ---------- Moving between screens (the phone's Back button works too) ---------- */
const VIEWS = ['home', 'levels', 'play', 'draw', 'gallery', 'story', 'grownups'];
function show() {
  let v = location.hash.slice(1);
  if (!VIEWS.includes(v)) v = 'home';
  if (v === 'play' && !game) { location.replace('#levels'); return; }
  VIEWS.forEach(k => { $(k).hidden = k !== v; });
  delete $('sheet').dataset.stay; closeSheet(); hush();
  if (recorder) recorder.stop();
  if (!$('finale').hidden) { finaleRun++; finaleAudio?.pause(); $('finale').hidden = true; }
  if (v !== 'play' && game) { clearTimeout(game.timer); game = null; }
  if (v === 'levels') drawMap();
  if (v === 'play') { $('table').style.paddingInline = 0; sizeCards(); }
  if (v === 'gallery') drawShelf();
  if (v === 'story') turn(0);
  if (v === 'grownups') gate();
}
addEventListener('hashchange', show);
show();
addEventListener('contextmenu', ev => { if (!ev.target.closest('input')) ev.preventDefault(); });

/* ---------- Works offline once opened ---------- */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { /* preview pages cannot install */ });
try { navigator.storage?.persist?.().catch(() => {}); } catch { /* optional */ }
