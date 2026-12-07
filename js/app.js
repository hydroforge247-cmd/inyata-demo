import { sunAt, saNow, saDate, dayTimes, hhmm, skyColour } from './sun.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement, WA = '27835562367';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const phone = () => innerWidth <= 760;
let tier = 'high';

/* ---------- gallery data (their own Facebook photos) ---------- */
const G = [
  ['g01', 'Powder blue: the couple\'s stage with a white settee, blue cushions and gold-rimmed place settings'],
  ['g02', 'Powder blue: white and blue roses in front of the stage'],
  ['g03', 'Powder blue: a long table with blue chargers, crystal glasses and gold cutlery'],
  ['g04', 'Powder blue: the long table set towards the stage'],
  ['g05', 'Blush and gold: crystal stands and pink and white flowers in the hall'],
  ['g06', 'Blush and gold: gold glasses and pink napkins under a floral stand'],
  ['g07', 'Blush and gold: a pink blossom tree over the dessert table'],
  ['g08', 'Blush and gold: the stage with floral arches and lilac-lit blossom trees', 1],
  ['g09', 'Blush and gold: floral arches, the couple\'s settee and set tables', 1],
  ['g10', 'Blush and gold: an arch of pink roses over the settee'],
  ['g11', 'Blush and gold: gold glasses and roses in front of the stage'],
  ['g12', 'Mauve and brass: a round table with mauve flowers and brass vases'],
  ['g13', 'Mauve and brass: a hammered brass vase of roses and lavender'],
  ['g14', 'Mauve and brass: a long table under tiers of crystal'],
  ['g15', 'Mauve and brass: a long table with flowers and crystal glasses'],
  ['g16', 'Mauve and brass: tables in the hall beside the chequered window wall'],
  ['g17', 'Mauve and brass: a vase of flowers in the glass lounge'],
  ['g18', 'The hall: tables set beside the chequered window wall'],
  ['g19', 'The hall: long tables under the crystal ring chandeliers'],
  ['g20', 'The hall: the aisle under the chandeliers to the stage']
];

/* ---------- loader ---------- */
const lc = $('#loader-c'), lx = lc.getContext('2d');
let lp = 0, lshow = 0, lopen = 0, lW = 0, lH = 0, lDpr = 1;
function sizeLoader() { lDpr = Math.min(2, devicePixelRatio || 1); lW = lc.clientWidth; lH = lc.clientHeight; lc.width = Math.round(lW * lDpr); lc.height = Math.round(lH * lDpr); }
function drawLoader(t) {
  const W = lW, H = lH, x = lx; x.setTransform(lDpr, 0, 0, lDpr, 0, 0);
  const k = lshow, hz = H * (phone() ? .7 : .72);
  // sky: pre-dawn indigo -> rose -> clear morning, following real load progress
  const sky = (a, b) => skyColour(-10 + k * 26 + a * b);
  const top = sky(10, -0.6), mid = sky(0, 0), low = skyColour(-4 + k * 14);
  const rgb = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, rgb(top.map(v => v * .8))); g.addColorStop(.6, rgb(mid)); g.addColorStop(1, rgb(low.map((v, i) => Math.min(1, v + [.18, .1, 0][i] * (1 - k)))));
  x.fillStyle = g; x.fillRect(0, 0, W, hz);
  // sun rising behind the panes
  const sx = W * .62, sy = hz + 30 - k * H * .34, sr = Math.max(18, Math.min(W, H) * .045);
  const halo = x.createRadialGradient(sx, sy, 0, sx, sy, sr * 9); halo.addColorStop(0, `rgba(255,236,200,${.55 * k + .1})`); halo.addColorStop(.25, `rgba(255,190,130,${.25 * k + .05})`); halo.addColorStop(1, 'rgba(255,190,130,0)');
  x.fillStyle = halo; x.fillRect(0, 0, W, hz);
  x.fillStyle = `rgba(255,246,226,${clamp(k * 1.4)})`; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill();
  // two slow soft cloud bands (smooth gradients, no noise)
  for (let i = 0; i < 2; i++) {
    const cy = hz * (.28 + i * .2), off = ((t * .006 * (i ? 1.4 : 1)) % (W * 1.6)) - W * .3;
    const cg = x.createRadialGradient(off + W * .3 * i, cy, 0, off + W * .3 * i, cy, W * .45); cg.addColorStop(0, `rgba(255,${210 + i * 20},${200 + i * 20},${.16 + k * .1})`); cg.addColorStop(1, 'rgba(255,220,210,0)');
    x.save(); x.scale(1, .18); x.translate(0, cy / .18 - cy); x.fillStyle = cg; x.fillRect(0, 0, W, hz / .18); x.restore();
  }
  // veld
  const v = x.createLinearGradient(0, hz, 0, H); v.addColorStop(0, `rgb(${60 + k * 70},${58 + k * 70},${44 + k * 30})`); v.addColorStop(1, `rgb(${20 + k * 30},${22 + k * 28},${20 + k * 14})`);
  x.fillStyle = v; x.fillRect(0, hz, W, H - hz);
  // the curtain wall: black steel mullions, sliding apart when the page opens
  const cols = phone() ? 3 : 5, rows = 4, open = lopen * lopen * (3 - 2 * lopen), mw = phone() ? 7 : 10;
  x.fillStyle = '#15181c';
  for (let c = 0; c <= cols; c++) { const bx = W * c / cols, d = (bx - W / 2) / (W / 2); x.fillRect(bx - mw / 2 + d * open * W * .6, 0, mw, H); }
  for (let r = 0; r <= rows; r++) { const by = H * r / rows, d = (by - H / 2) / (H / 2); x.fillRect(0, by - mw / 2 + d * open * H * .6, W, mw); }
  // transom band carrying the wordmark
  x.fillStyle = `rgba(21,24,28,${.92 * (1 - open)})`; x.fillRect(0, H / 2 - 92, W, 184);
  x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, H / 2 - 92, W, 1.5);
}
let lstart = performance.now(), frames = 0, fpsT0 = 0;
function loaderLoop(t) {
  if (html.classList.contains('iy-gone')) return;
  lshow += (lp - lshow) * .06; if (lp >= 1 && lshow > .985) lshow = 1;
  $('#loader-n').textContent = Math.round(lshow * 100);
  if (!fpsT0 && t - lstart > 400) fpsT0 = t; if (fpsT0) frames++;
  drawLoader(t); requestAnimationFrame(loaderLoop);
}
sizeLoader(); addEventListener('resize', sizeLoader); requestAnimationFrame(loaderLoop);

const tasks = []; let done = 0;
const track = p => { tasks.push(p); p.finally(() => { done++; lp = Math.max(lp, done / tasks.length * .98); }); return p; };
const imgReady = img => new Promise(r => { const fin = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(r); if (img.complete && img.naturalWidth) fin(); else { img.addEventListener('load', fin, { once: true }); img.addEventListener('error', r, { once: true }); } setTimeout(r, 15000); });

/* ---------- gallery build (before tracking images) ---------- */
const row = $('#row');
G.forEach(([f, alt, land], i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ph' + (land ? ' land' : ''); b.dataset.i = i;
  b.innerHTML = `<img src="${(window.__IMG && __IMG['img/' + f + '.jpg']) || 'img/' + f + '.jpg'}" alt="${alt}" width="${land ? 1000 : 750}" height="${land ? 524 : 1000}" loading="eager" decoding="async">`;
  row.append(b);
});

/* ---------- pane reveal grids ---------- */
$$('.panes').forEach(p => { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const b = document.createElement('b'); b.dataset.k = (r + c) / 5; p.append(b); } });
const dusk = $('#dusk'); for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { const b = document.createElement('b'); b.style.setProperty('--r', r); b.style.setProperty('--c', c); dusk.append(b); }

// every image with a src, incl. lazy ones (the loader means downloaded AND decoded)
$$('img[src]').forEach(i => { i.loading = 'eager'; track(imgReady(i)); });
if (document.fonts) track(document.fonts.ready);
let hall = null;
track(import('./hall3d.js').then(m => m.initHall($('#hall3d'), () => tier)).then(h => { hall = h; html.classList.add('iy-3d'); }).catch(e => { console.warn('3D off', e && e.message); }));

const minWait = new Promise(r => setTimeout(r, 1800));
Promise.race([Promise.all([...tasks, minWait]), new Promise(r => setTimeout(r, 60000))]).then(openPage);
function openPage() {
  lp = 1;
  const go = () => {
    if (lshow < .99) return requestAnimationFrame(go);
    // speed tier from the loader's own frame rate, measured after everything decoded
    const fps = frames / Math.max(.001, (performance.now() - fpsT0) / 1000), mem = navigator.deviceMemory || 4;
    tier = fps < 30 || mem <= 2 ? 'low' : fps < 48 || mem <= 3 ? 'mid' : 'high'; html.dataset.tier = tier;
    const t0 = performance.now();
    const op = t => { lopen = clamp((t - t0) / 900); if (lopen < 1) requestAnimationFrame(op); };
    requestAnimationFrame(op);
    setTimeout(() => { html.classList.add('iy-open'); html.classList.remove('iy-loading'); }, 450);
    setTimeout(() => { html.classList.add('iy-ready'); hall && hall.render(); }, 750);
    setTimeout(() => html.classList.add('iy-gone'), 1500);
  };
  go();
}

/* ---------- header sky pane: the real sky over Roshnee ---------- */
function sky() {
  const n = saNow(), s = sunAt(new Date()), c = skyColour(s.alt), dt = dayTimes(n.y, n.m, n.d);
  $('#sky-pane').style.setProperty('--sky', `rgb(${c.map(v => Math.round(v * 255)).join(',')})`);
  const az = ((s.az - 45) % 360 + 360) % 360; // east (90) left, west (270) right
  $('#sky-pane i').style.setProperty('--sx', `${clamp((az - 45) / 180, .1, .9) * 100}%`);
  $('#sky-pane i').style.setProperty('--sy', `${clamp(.8 - s.alt / 70, .15, .9) * 100}%`);
  $('#sky-pane i').style.opacity = s.alt > -3 ? 1 : 0;
  $('#sky-now').textContent = `Roshnee ${hhmm(n.min)}`;
  $('#sky-gold').textContent = n.min < dt.goldEnd ? `Golden hour ${hhmm(dt.goldStart)}` : `Sunset was ${hhmm(dt.sunset)}`;
}
sky(); setInterval(sky, 60000);

/* ---------- day / night: dusk falls down the glass ---------- */
const modeBtn = $('#mode');
const setPressed = () => modeBtn.setAttribute('aria-pressed', html.dataset.theme === 'night');
setPressed();
let switching = false;
modeBtn.addEventListener('click', () => {
  if (switching) return; switching = true;
  const to = html.dataset.theme === 'night' ? 'day' : 'night';
  dusk.style.setProperty('--to', to === 'night' ? '#0c1020' : '#fbfaf7');
  html.classList.add('iy-dusk'); requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('iy-dusk-shut')));
  setTimeout(() => {
    html.dataset.theme = to; try { localStorage.setItem('iy-theme', to); } catch (e) {} setPressed();
    $('meta[name=theme-color]').content = to === 'night' ? '#0c1020' : '#fbfaf7';
    hall && hall.render(); drawPrisms();
    requestAnimationFrame(() => requestAnimationFrame(() => { html.classList.add('iy-dusk-lift'); html.classList.remove('iy-dusk-shut'); }));
    setTimeout(() => { html.classList.remove('iy-dusk', 'iy-dusk-lift'); switching = false; }, 1000);
  }, 960);
});

/* ---------- louvre menu ---------- */
const burger = $('#burger'), louv = $('#louvres');
$$('.slat', louv).forEach((s, i) => s.style.setProperty('--i', i));
function menu(open) {
  html.classList.toggle('iy-navopen', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  louv.setAttribute('aria-hidden', !open); $$('a', louv).forEach(a => a.tabIndex = open ? 0 : -1);
}
menu(false);
burger.addEventListener('click', () => menu(!html.classList.contains('iy-navopen')));
addEventListener('keydown', e => { if (e.key === 'Escape' && html.classList.contains('iy-navopen')) { menu(false); burger.focus(); } });

/* ---------- glide to in-page links ---------- */
let glideId = 0;
function glide(y) {
  const id = ++glideId, y0 = scrollY, d = y - y0, t0 = performance.now(), dur = clamp(Math.abs(d) / 2400, .7, 1.1) * 1000;
  const stop = () => { glideId++; }; addEventListener('wheel', stop, { once: true, passive: true }); addEventListener('touchstart', stop, { once: true, passive: true });
  const step = t => { if (id !== glideId) return; const k = clamp((t - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({ top: y0 + d * e, behavior: 'instant' }); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return;
  const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); menu(false);
  const bar = $('.bar').offsetHeight; glide(el.getBoundingClientRect().top + scrollY - (el.id === 'top' || el.id === 'sun' ? 0 : bar));
  setTimeout(() => el.focus({ preventScroll: true }), 900); if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
});

/* ---------- scroll spy + rise ---------- */
const navA = $$('.nav a');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navA.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('main section, footer').forEach(s => navObs.observe(s));
const riseObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); riseObs.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.sec-head, .room-txt, .day li, .card, .chips').forEach(el => { el.classList.add('rise'); riseObs.observe(el); });

/* ---------- one scroll loop: read everything, then write ---------- */
const prog = $('#prog'), rooms = $$('.room-ph'), sunSec = $('#sun');
let ticking = false, lastProg = -1;
const sunDate = $('#sun-date'), n0 = saNow();
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
sunDate.value = iso(n0.y, n0.m, n0.d); $('#q-date').min = sunDate.min = sunDate.value;
let dt = dayTimes(n0.y, n0.m, n0.d), sunT = -1;
function parseDate(v) { const [y, m, d] = (v || '').split('-').map(Number); return y ? { y, m, d } : null; }
function readSunDay() {
  const p = parseDate(sunDate.value) || n0; dt = dayTimes(p.y, p.m, p.d);
  $('#sun-rise').textContent = hhmm(dt.sunrise); $('#sun-set').textContent = hhmm(dt.sunset);
  $('#sun-gold').textContent = hhmm(dt.goldStart);
  const nice = new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  $('#sun-ask').href = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi Inyata, is ${nice} available? Golden hour that day is about ${hhmm(dt.goldStart)} to ${hhmm(dt.sunset)}.`)}`;
  sunT = -1; frame();
}
sunDate.addEventListener('change', readSunDay);
function frame() {
  ticking = false;
  const y = scrollY, vh = document.documentElement.clientHeight, H = document.documentElement.scrollHeight;
  const rr = rooms.map(r => r.getBoundingClientRect()), sr = sunSec.getBoundingClientRect();
  // writes
  const pg = clamp(y / Math.max(1, H - vh)); if (Math.abs(pg - lastProg) > .0005) { prog.style.transform = `scaleX(${pg})`; lastProg = pg; }
  rr.forEach((r, i) => {
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = clamp((vh - r.top) / (vh * .42));
    $$('b', rooms[i].querySelector('.panes')).forEach(b => { const k = +b.dataset.k, v = clamp(1 - (p * 2.1 - k)); if (b._v !== v) { b._v = v; b.style.setProperty('--p', v.toFixed(3)); } });
    rooms[i].querySelector('.panes').style.opacity = p >= 1 ? 0 : 1;
  });
  const t = clamp(-sr.top / Math.max(1, sr.height - vh));
  if (Math.abs(t - sunT) > .0004) {
    sunT = t; const a = dt.sunrise - 40, b = dt.goldEnd + 70, min = a + (b - a) * t;
    $('#sun-time').textContent = hhmm(min); $('#sun-bar').style.transform = `scaleX(${t})`;
    const p = parseDate(sunDate.value) || n0;
    if (hall) hall.setSun(sunAt(saDate(p.y, p.m, p.d, min)), (min - dt.sunset) / 60);
  }
  if (hall) hall.visible(sr.bottom > 0 && sr.top < vh);
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { glassClip(); onScroll(); });
readSunDay();

/* ---------- hero: glint only on the glass panes ---------- */
// glass polygons in image percent (hand-traced on their photo)
const GLASS = { wide: [[11, 38], [30, 18], [50, 2], [54, 2], [62, 12], [79, 30], [79, 55], [53, 51], [11, 52]], tall: [[0, 13], [30, 2], [39, 2], [56, 12], [94, 30], [94, 55], [37, 51], [0, 52]] };
function glassClip() {
  const fig = $('.hero-ph'), img = $('img', fig), W = fig.clientWidth, Hh = fig.clientHeight, tall = phone();
  const iw = tall ? 660 : 1440, ih = 810, s = Math.max(W / iw, Hh / ih), dw = iw * s, dh = ih * s, ox = (W - dw) / 2, oy = (Hh - dh) / 2;
  const pts = GLASS[tall ? 'tall' : 'wide'].map(([px, py]) => `${(ox + px / 100 * dw).toFixed(1)}px ${(oy + py / 100 * dh).toFixed(1)}px`);
  $('.glint').style.setProperty('--glass', `polygon(${pts.join(',')})`);
  void img;
}
glassClip();

/* ---------- gallery: arrows, chips, viewer ---------- */
const items = $$('.ph', row), bar = $('#row-bar'), chips = $$('.chips button');
const groupOf = i => i >= 17 ? 3 : i >= 11 ? 2 : i >= 4 ? 1 : 0;
function toItem(i) { const el = items[clamp(i, 0, items.length - 1)]; row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' }); }
function current() { const c = row.scrollLeft + row.clientWidth / 2; let best = 0, bd = 1e9; items.forEach((el, i) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } }); return best; }
$('.floor .prev').addEventListener('click', () => toItem(current() - 1));
$('.floor .next').addEventListener('click', () => toItem(current() + 1));
chips.forEach(c => c.addEventListener('click', () => toItem(+c.dataset.go)));
row.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); toItem(current() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); toItem(current() - 1); } });
let rowTick = false;
row.addEventListener('scroll', () => { if (rowTick) return; rowTick = true; requestAnimationFrame(() => {
  rowTick = false; const max = row.scrollWidth - row.clientWidth, k = max > 0 ? row.scrollLeft / max : 0; bar.style.transform = `scaleX(${.1 + .9 * k})`;
  const g = groupOf(current()); chips.forEach((c, i) => c.setAttribute('aria-pressed', i === g));
}); }, { passive: true });
const viewer = $('#viewer'), vImg = $('#v-img'), vCap = $('#v-cap'); let vi = 0, opener = null;
function show(i) { vi = (i + items.length) % items.length; const im = $('img', items[vi]); vImg.src = im.src; vImg.alt = im.alt; vCap.textContent = im.alt; }
items.forEach((b, i) => b.addEventListener('click', () => { opener = b; show(i); viewer.showModal(); }));
$('.v-x').addEventListener('click', () => viewer.close());
$('.v-prev').addEventListener('click', () => show(vi - 1)); $('.v-next').addEventListener('click', () => show(vi + 1));
viewer.addEventListener('close', () => opener && opener.focus());
viewer.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(vi + 1); if (e.key === 'ArrowLeft') show(vi - 1); });
let sx0 = null; viewer.addEventListener('touchstart', e => { sx0 = e.touches[0].clientX; }, { passive: true });
viewer.addEventListener('touchend', e => { if (sx0 == null) return; const d = e.changedTouches[0].clientX - sx0; if (Math.abs(d) > 50) show(vi + (d < 0 ? 1 : -1)); sx0 = null; });

/* ---------- enquiry: write your date ---------- */
const qDate = $('#q-date');
qDate.addEventListener('change', () => { const p = parseDate(qDate.value); if (!p) return; const d = dayTimes(p.y, p.m, p.d); $('#q-sun').textContent = `That day: golden hour from about ${hhmm(d.goldStart)}, sunset ${hhmm(d.sunset)} in Roshnee.`; });
$('#enq').addEventListener('submit', e => {
  e.preventDefault();
  const ev = $('#q-ev').value, p = parseDate(qDate.value), n = parseInt($('#q-n').value, 10), name = $('#q-name').value.trim().slice(0, 60);
  let msg = `Hi Inyata, I'd like to ask about a ${ev}`;
  if (p) msg += ` on ${new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`;
  if (n > 0 && n < 5001) msg += ` for about ${n} guests`;
  msg += '. Is the hall available, and could you send your rates?'; if (name) msg += ` My name is ${name}.`;
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});

/* ---------- map: tap to load ---------- */
$('#map-btn').addEventListener('click', () => { $('#map').innerHTML = '<iframe title="Map to Inyata, 11 Othman Gani Dr, Roshnee" src="https://maps.google.com/maps?q=-26.5505465,27.9465677&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>'; });
$('#yr').textContent = n0.y;

/* ---------- crystal light: small prism rainbows drifting on the page ---------- */
const pc = $('#prisms'), px = pc.getContext('2d');
const spots = Array.from({ length: 6 }, (_, i) => ({ x: (i * 0.37 + .12) % 1, y: (i * 0.61 + .15) % 1, len: 18 + (i * 7) % 16, rot: -.5 + (i * .43) % 1, s: .4 + (i % 4) * .15, a: i * 1.3 }));
let pW = 0, pH = 0, lastY = scrollY, lean = 0;
function sizePrisms() { const s = .5; pW = Math.round(innerWidth * s); pH = Math.round(innerHeight * s); pc.width = pW; pc.height = pH; }
const BANDS = ['255,70,70', '255,170,60', '255,240,90', '90,220,120', '80,160,255', '150,90,255'];
function drawPrisms() {
  const night = html.dataset.theme === 'night', t = performance.now() / 1000;
  px.clearRect(0, 0, pW, pH);
  spots.forEach(p => {
    const x = ((p.x + Math.cos(t * .05 * p.s + p.a) * .04 + lean * .02 * p.s) % 1 + 1) % 1 * pW, y = ((p.y + Math.sin(t * .04 * p.s + p.a) * .05) % 1 + 1) % 1 * pH;
    px.save(); px.translate(x, y); px.rotate(p.rot + lean * .15);
    if (night) { const g = px.createRadialGradient(0, 0, 0, 0, 0, 3); g.addColorStop(0, 'rgba(255,226,170,.5)'); g.addColorStop(1, 'rgba(255,226,170,0)'); px.fillStyle = g; px.fillRect(-4, -4, 8, 8); px.restore(); return; }
    // a short spectrum band, soft at both ends, like light split by a crystal drop
    const w = p.len, hgt = w * .34, g = px.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
    BANDS.forEach((c, i) => g.addColorStop(i / (BANDS.length - 1), `rgba(${c},.11)`));
    px.fillStyle = g; px.beginPath(); px.ellipse(0, 0, w / 2, hgt / 2, 0, 0, 7); px.fill();
    const fade = px.createLinearGradient(-w / 2, 0, w / 2, 0); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(.35, 'rgba(0,0,0,0)'); fade.addColorStop(.65, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    px.globalCompositeOperation = 'destination-out'; px.fillStyle = fade; px.fill(); px.globalCompositeOperation = 'source-over';
    px.restore();
  });
}
sizePrisms(); addEventListener('resize', sizePrisms);
let pLast = 0;
(function pl(t) {
  requestAnimationFrame(pl);
  if (document.hidden || t - pLast < 50 || (tier === 'low' && pLast)) return; pLast = t;
  const dy = scrollY - lastY; lastY = scrollY; lean += (clamp(dy / 40, -1, 1) - lean) * .08;
  drawPrisms();
})(0);
