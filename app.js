/* FlipDeck — free, ad-free flashcards & study games.
   Plain JavaScript, no build step, no dependencies. Data lives in localStorage. */
'use strict';

const APP_NAME = 'FlipDeck';
const STORE_KEY = 'flipdeck:v1';

/* ---------------- utilities ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const sizeClass = (t) => (t.length > 180 ? 's' : t.length > 60 ? 'm' : '');
const fmtTime = (ms) => (ms / 1000).toFixed(1) + 's';
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPRING = 'cubic-bezier(.34,1.4,.5,1)';
const ICONS = {
  speak: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.6 6.6 0 0 0 9.7 9.7z"/>',
  cards: '<rect x="3" y="8" width="14" height="12" rx="2"/><path d="M7 4.5h12a2 2 0 0 1 2 2V16"/>',
  learn: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  test: '<path d="M9 3.5h6v3H9z"/><path d="M15 5h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3"/><path d="m8.5 12.5 2 2 4-4M8.5 17.5h7"/>',
  match: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M11 7h4a2 2 0 0 1 2 2v4"/>',
  meteor: '<circle cx="15" cy="15" r="5"/><path d="M3 3l7.5 7.5M8 2.5l4.5 4.5M2.5 8 7 12.5"/>',
  blitz: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  trophy: '<path d="M8 21h8M12 16.5V21M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5.5h3v1.5a3.5 3.5 0 0 1-3.2 3.5M7 5.5H4v1.5a3.5 3.5 0 0 0 3.2 3.5"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  broken: '<path d="M9 15l-2 2a3.5 3.5 0 0 1-5-5l2-2M15 9l2-2a3.5 3.5 0 0 1 5 5l-2 2M8 4l1 3M4 8l3 1M16 20l-1-3M20 16l-3-1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
};
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
function confetti() {
  if (reduceMotion()) return;
  const c = document.createElement('canvas');
  c.className = 'confetti';
  const dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight;
  c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
  document.body.append(c);
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const cols = ['#2b3fd6', '#ffe35a', '#0d8558', '#cf3449', '#8796ff', '#ffffff'];
  const ps = Array.from({ length: 150 }, () => ({ x: W / 2 + (Math.random() - .5) * 160, y: H * .38, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 5, r: Math.random() * 6, vr: (Math.random() - .5) * .35, w: 6 + Math.random() * 7, h: 4 + Math.random() * 4, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now(), LIFE = 2300;
  (function frame(t) {
    const el = t - t0;
    x.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.vy += .38; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 2));
      x.globalAlpha = Math.max(0, 1 - el / LIFE); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
    }
    if (el < LIFE) requestAnimationFrame(frame); else c.remove();
  })(t0);
}
function countUp(el, to, fmt = (v) => Math.round(v), ms = 900) {
  if (!el) return;
  if (reduceMotion()) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  (function f(t) {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(to * e);
    if (k < 1 && el.isConnected) requestAnimationFrame(f);
  })(t0);
}
function bump(el, cls = 'bump') { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ---------------- storage ---------------- */
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && Array.isArray(s.sets)) return { settings: {}, ...s };
  } catch (e) { /* ignore */ }
  return { sets: [], settings: {} };
}
let state = loadState();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (e) { toast('Could not save — your browser storage may be full.'); }
}
const getSet = (id) => state.sets.find((s) => s.id === id);
const touch = (set) => { set.updated = Date.now(); save(); };

function makeCard(term, def) { return { id: uid(), term, def, starred: false, m: 0, seen: false }; }
function makeSet(title, description, pairs) {
  return { id: uid(), title, description: description || '', created: Date.now(), updated: Date.now(), best: {}, cards: pairs.map(([t, d]) => makeCard(t, d)) };
}
function normalizeSet(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Not a set');
  const cards = (raw.cards || [])
    .map((c) => (Array.isArray(c) ? { term: c[0], def: c[1] } : c))
    .map((c) => ({ ...makeCard(String(c.term ?? '').slice(0, 5000), String(c.def ?? c.definition ?? '').slice(0, 5000)), starred: !!c.starred }))
    .filter((c) => c.term.trim() || c.def.trim());
  if (!cards.length) throw new Error('No cards');
  const s = makeSet(String(raw.title || 'Imported set').slice(0, 200), String(raw.description || '').slice(0, 2000), []);
  s.cards = cards;
  return s;
}
function parsePairs(text, termSep, cardSep) {
  const chunks = cardSep === '\n' ? text.split(/\r?\n/) : text.split(cardSep);
  const out = [];
  for (const chunk of chunks) {
    if (!chunk.trim()) continue;
    const i = chunk.indexOf(termSep);
    const term = (i < 0 ? chunk : chunk.slice(0, i)).trim();
    const def = (i < 0 ? '' : chunk.slice(i + termSep.length)).trim();
    if (term || def) out.push([term, def]);
  }
  return out;
}

if (!state.settings.seeded) {
  state.settings.seeded = true;
  state.sets.push(
    makeSet('Spanish basics', 'Everyday words and phrases', [
      ['hola', 'hello'], ['adiós', 'goodbye'], ['por favor', 'please'], ['gracias', 'thank you'], ['el perro', 'the dog'], ['el gato', 'the cat'],
      ['la casa', 'the house'], ['el agua', 'the water'], ['la biblioteca', 'the library'], ['rojo', 'red'], ['azul', 'blue'], ['¿Dónde está el baño?', 'Where is the bathroom?'],
    ]),
    makeSet('Cell biology', 'Organelles and what they do', [
      ['Nucleus', 'Holds the cell’s DNA and controls its activities'], ['Mitochondria', 'Produce ATP through cellular respiration'],
      ['Ribosome', 'Builds proteins from amino acids'], ['Cell membrane', 'Controls what enters and leaves the cell'],
      ['Chloroplast', 'Site of photosynthesis in plant cells'], ['Golgi apparatus', 'Modifies, sorts and packages proteins'],
      ['Lysosome', 'Breaks down waste with digestive enzymes'], ['Endoplasmic reticulum', 'Network that transports materials; rough ER has ribosomes'],
      ['Vacuole', 'Stores water and nutrients'], ['Cell wall', 'Rigid outer layer that supports plant cells'],
    ]),
  );
  save();
}

/* ---------------- answer helpers ---------------- */
const ansWith = () => state.settings.answerWith || 'def';
const promptOf = (c) => (ansWith() === 'def' ? c.term : c.def);
const answerOf = (c) => (ansWith() === 'def' ? c.def : c.term);
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function checkAnswer(input, answer) {
  const i = norm(input);
  if (!i) return { ok: false };
  const exact = input.trim().toLowerCase() === String(answer).trim().toLowerCase();
  const variants = new Set([norm(answer), norm(answer.replace(/\([^)]*\)/g, ' '))]);
  answer.split(/[/;]/).forEach((p) => p.trim() && variants.add(norm(p)));
  for (const v of variants) {
    if (!v) continue;
    if (v === i) return { ok: true, exact };
    const tol = v.length <= 4 ? 0 : v.length <= 8 ? 1 : Math.floor(v.length * 0.15);
    if (lev(i, v) <= tol) return { ok: true, exact: false };
  }
  return { ok: false };
}
/** Up to n wrong-answer choices for card c (unique text, never equal to the right answer). */
function distractors(set, c, n) {
  const right = answerOf(c);
  const seen = new Set([norm(right)]);
  const out = [];
  for (const o of shuffle(set.cards)) {
    const a = answerOf(o);
    if (o.id === c.id || seen.has(norm(a)) || !a.trim()) continue;
    seen.add(norm(a)); out.push(a);
    if (out.length >= n) break;
  }
  return out;
}
function bumpMastery(card, correct, maxLevel = 3) {
  card.seen = true;
  card.m = correct ? Math.min(maxLevel, Math.max(card.m, card.m + 1)) : Math.max(0, card.m - 1);
}
function speak(text) {
  if (!('speechSynthesis' in window)) return toast('Read-aloud is not supported in this browser');
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

/* ---------------- UI helpers ---------------- */
const app = $('#app');
let cleanups = [];
const onCleanup = (fn) => cleanups.push(fn);
function listen(target, ev, fn, opts) { target.addEventListener(ev, fn, opts); onCleanup(() => target.removeEventListener(ev, fn, opts)); }
function later(fn, ms) { const t = setTimeout(fn, ms); onCleanup(() => clearTimeout(t)); return t; }
const render = (html) => { app.innerHTML = html; };
const typing = (e) => e.target.closest('input, textarea, select, [contenteditable]');

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  $('#toasts').append(t);
  setTimeout(() => t.classList.add('out'), 2200);
  setTimeout(() => t.remove(), 2600);
}
function modal(html) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  document.body.append(bg);
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    document.removeEventListener('keydown', kd);
    if (reduceMotion()) return bg.remove();
    bg.classList.add('closing'); setTimeout(() => bg.remove(), 170);
  };
  const kd = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', kd);
  bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
  onCleanup(close);
  return { el: bg, close };
}
function confirmModal(title, text, okLabel = 'Delete') {
  return new Promise((res) => {
    const m = modal(`<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row end"><button class="btn ghost" data-close>Cancel</button><button class="btn danger" id="mOk">${esc(okLabel)}</button></div>`);
    const obs = new MutationObserver(() => { if (!m.el.isConnected) { obs.disconnect(); res(false); } });
    obs.observe(document.body, { childList: true });
    $('#mOk', m.el).onclick = () => { obs.disconnect(); m.close(); res(true); };
    $('#mOk', m.el).focus();
  });
}
function download(name, text, type = 'application/json') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'flipdeck';
  a.download += type.includes('json') ? '.json' : '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function answerWithSelect() {
  return `<label class="muted small">Answer with <select id="ansWith"><option value="def"${ansWith() === 'def' ? ' selected' : ''}>Definition</option><option value="term"${ansWith() === 'term' ? ' selected' : ''}>Term</option></select></label>`;
}
function bindAnswerWith() {
  const sel = $('#ansWith');
  if (sel) sel.onchange = () => { state.settings.answerWith = sel.value; save(); route(); };
}
function modeHeader(set, title, extra = '') {
  return `<div class="mode-head"><a class="btn ghost sm" href="#/set/${set.id}">← ${esc(set.title)}</a><h2>${title}</h2><div class="row">${extra}</div></div>`;
}
function setStats(s) {
  const n = s.cards.length;
  const mastered = s.cards.filter((c) => c.m >= 3).length;
  const learning = s.cards.filter((c) => c.seen && c.m < 3).length;
  return { n, mastered, learning, fresh: n - mastered - learning, pct: n ? Math.round((mastered / n) * 100) : 0 };
}

/* ---------------- theme ---------------- */
function applyTheme() {
  const t = state.settings.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t;
  $('#themeBtn').innerHTML = ic(t === 'dark' ? 'sun' : 'moon');
}
$('#themeBtn').onclick = () => {
  state.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  save(); applyTheme(); bump($('#themeBtn'), 'pop');
};
applyTheme();

/* ---------------- share links (data lives in the URL hash, never sent to a server) ---------------- */
function b64url(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
}
async function encodeSet(set) {
  let bytes = new TextEncoder().encode(JSON.stringify({ title: set.title, description: set.description, cards: set.cards.map((c) => [c.term, c.def]) }));
  let prefix = '0';
  if ('CompressionStream' in window) {
    try {
      const st = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      bytes = new Uint8Array(await new Response(st).arrayBuffer()); prefix = '1';
    } catch (e) { /* fall back to uncompressed */ }
  }
  return prefix + b64url(bytes);
}
async function decodeSet(str) {
  let bytes = fromB64url(str.slice(1));
  if (str[0] === '1') {
    const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes = new Uint8Array(await new Response(st).arrayBuffer());
  }
  return normalizeSet(JSON.parse(new TextDecoder().decode(bytes)));
}

/* ---------------- router ---------------- */
const MODES = {
  flashcards: { min: 1, view: (s) => viewFlashcards(s) },
  learn: { min: 2, view: (s) => viewLearn(s) },
  test: { min: 2, view: (s) => viewTest(s) },
  match: { min: 2, view: (s) => viewMatch(s) },
  meteor: { min: 1, view: (s) => viewMeteor(s) },
  blitz: { min: 2, view: (s) => viewBlitz(s) },
};
function route() {
  routeInner();
  if (!reduceMotion()) app.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function routeInner() {
  cleanups.forEach((f) => { try { f(); } catch (e) { /* ignore */ } });
  cleanups = [];
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const raw = location.hash.slice(1) || '/';
  const [path, qs = ''] = raw.split('?');
  const [a, b, c] = path.split('/').filter(Boolean);
  window.scrollTo(0, 0);
  document.title = `${APP_NAME} — free flashcards & study games`;
  if (!a) return viewHome();
  if (a === 'new') return viewEditor(null);
  if (a === 'about') return viewAbout();
  if (a === 'import') return viewImport(new URLSearchParams(qs).get('d'));
  const set = a === 'set' || a === 'edit' ? getSet(b) : null;
  if (!set) return viewNotFound();
  document.title = `${set.title} · ${APP_NAME}`;
  if (a === 'edit') return viewEditor(set);
  if (!c) return viewSet(set);
  const mode = MODES[c];
  if (!mode) return viewNotFound();
  if (set.cards.length < mode.min) {
    return render(`${modeHeader(set, '')}<div class="game-card"><div class="big">${ic('cards')}</div><h2>Add a few more cards</h2><p class="muted">This mode needs at least ${mode.min} cards.</p><div class="row"><a class="btn primary" href="#/edit/${set.id}">Edit set</a></div></div>`);
  }
  mode.view(set);
}
window.addEventListener('hashchange', route);

/* ---------------- views: home ---------------- */
function viewHome() {
  const sets = [...state.sets].sort((x, y) => y.updated - x.updated);
  const tile = (s) => {
    const st = setStats(s);
    return `<a class="tile paper ruled" href="#/set/${s.id}" data-q="${esc((s.title + ' ' + s.description).toLowerCase())}"><h3>${esc(s.title)}</h3><span class="meta">${plural(s.cards.length, 'term')}${st.pct ? `, ${st.pct}% mastered` : ''}</span><div class="bar"><i class="g" style="width:${st.pct}%"></i></div></a>`;
  };
  const firstVisit = !state.settings.heroSeen;
  state.settings.heroSeen = true; save();
  render(`
    <section class="hero">
      <div>
        <h1>Flashcards that stay free.</h1>
        <p>Make a set, then study it with flashcards, Learn mode, practice tests and three games. No ads, no account, and your cards never leave this device.</p>
        <div class="row">
          <a class="btn primary lg" href="#/new">Create a set</a>
          <button class="btn lg" id="importBtn">${ic('upload')} Import a file</button>
          <input type="file" id="fileIn" accept=".json,.txt,.csv,.tsv" multiple hidden>
        </div>
      </div>
      <div class="deck-demo${firstVisit && !reduceMotion() ? ' stacked' : ''}" id="demo" aria-hidden="true">
        <div class="dc d1 paper"><div class="face">mitochondria</div></div>
        <div class="dc d2 paper"><div class="face">el gato</div></div>
        <div class="dc d3" id="demoCard"><div class="face paper">Click to flip</div><div class="face back paper ruled">That’s the whole idea. Paste cards from Quizlet, Sheets or Docs and start studying in under a minute.</div></div>
        <span class="hint">Try the card</span>
      </div>
    </section>
    <div class="home-head"><h2>Your sets</h2>${sets.length > 4 ? '<input class="input search" id="q" placeholder="Search your sets" aria-label="Search sets">' : ''}</div>
    <div class="grid" id="grid">${sets.map(tile).join('')}<a class="tile empty" href="#/new"><span><b>New set</b><span class="small">Type, paste or import cards</span></span></a></div>
    <div class="row backup-row"><button class="btn ghost sm" id="backup">${ic('download')} Back up all sets</button><span class="muted small">Sets are saved in this browser. A backup file moves them to another device.</span></div>`);

  const demo = $('#demo');
  if (demo.classList.contains('stacked')) later(() => demo.classList.remove('stacked'), 250);
  $('#demoCard').onclick = (e) => e.currentTarget.classList.toggle('flipped');
  // deal the tiles in once, in order
  if (!reduceMotion()) $$('#grid .tile').forEach((t, k) => t.animate([{ opacity: 0, transform: 'translateY(16px) rotate(-1.5deg)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + k * 45, easing: SPRING, fill: 'backwards' }));
  $('#importBtn').onclick = () => $('#fileIn').click();
  $('#fileIn').onchange = async (e) => {
    let added = 0;
    for (const f of e.target.files) added += await importFile(f);
    if (added) { toast(`Imported ${plural(added, 'set')}`); route(); } else toast('No cards found in that file');
  };
  $('#backup').onclick = () => download(`flipdeck-backup-${new Date().toISOString().slice(0, 10)}`, JSON.stringify({ app: APP_NAME, version: 1, sets: state.sets }, null, 1));
  const q = $('#q');
  if (q) q.oninput = () => $$('#grid .tile[data-q]').forEach((t) => { t.hidden = !t.dataset.q.includes(q.value.toLowerCase().trim()); });
}
async function importFile(file) {
  const text = await file.text();
  let added = 0;
  const trimmed = text.trim();
  if (/\.json$/i.test(file.name) || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const data = JSON.parse(text);
      const list = Array.isArray(data) ? data : Array.isArray(data.sets) ? data.sets : [data];
      for (const raw of list) {
        try {
          const s = normalizeSet(raw);
          // keep progress & stars from FlipDeck backups
          if (Array.isArray(raw.cards)) raw.cards.forEach((rc, i) => { if (s.cards[i] && rc && typeof rc === 'object' && !Array.isArray(rc)) { s.cards[i].m = Number(rc.m) || 0; s.cards[i].seen = !!rc.seen; } });
          if (raw.best && typeof raw.best === 'object') s.best = { ...raw.best };
          state.sets.push(s); added++;
        } catch (e) { /* skip invalid */ }
      }
    } catch (e) { toast(`${file.name} is not valid JSON`); }
  } else {
    const sep = text.includes('\t') ? '\t' : ',';
    const pairs = parsePairs(text, sep, '\n');
    if (pairs.length) { state.sets.push(makeSet(file.name.replace(/\.[^.]+$/, ''), '', pairs)); added++; }
  }
  save();
  return added;
}

/* ---------------- views: set overview ---------------- */
function viewSet(set) {
  const st = setStats(set);
  const starred = set.cards.filter((c) => c.starred).length;
  const modes = [
    ['flashcards', 'cards', 'Flashcards', 'Flip and sort cards'],
    ['learn', 'learn', 'Learn', 'Adaptive practice'],
    ['test', 'test', 'Test', 'Graded practice test'],
    ['match', 'match', 'Match', 'Race the clock'],
    ['meteor', 'meteor', 'Meteor', 'Type before impact'],
    ['blitz', 'blitz', 'Blitz', '60 seconds of true or false'],
  ];
  const best = (k) => {
    const v = set.best?.[k];
    if (v == null) return '';
    return `<em>Best: ${k === 'match' ? fmtTime(v) : v}</em>`;
  };
  const row = (c) => `<li data-id="${c.id}"><span class="lvl lvl-${c.m >= 3 ? 2 : c.seen ? 1 : 0}"></span><div class="t">${esc(c.term)}</div><div class="d">${esc(c.def)}</div><div class="acts"><button class="icon" data-act="speak" title="Read aloud" aria-label="Read aloud">${ic('speak')}</button><button class="icon star${c.starred ? ' on' : ''}" data-act="star" title="Star" aria-label="Star">${ic('star')}</button></div></li>`;
  let filter = 'all';
  render(`
    <div class="set-head">
      <div><h1>${esc(set.title)}</h1>${set.description ? `<p class="muted">${esc(set.description)}</p>` : ''}<span class="muted small">${plural(set.cards.length, 'term')}</span></div>
      <div class="row" style="align-items:flex-start">
        <a class="btn" href="#/edit/${set.id}">${ic('edit')} Edit</a>
        <button class="btn" id="share">${ic('link')} Share</button>
        <div class="menu-wrap"><button class="btn" id="more" aria-haspopup="true">More ▾</button>
          <div class="menu" id="menu" hidden>
            <button data-act="json">Export as JSON</button>
            <button data-act="txt">Export as text (Quizlet format)</button>
            <button data-act="print">Print</button>
            <button data-act="dup">Duplicate</button>
            <button data-act="reset">Reset progress</button>
            <button data-act="del" class="danger-text">Delete set</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modes">${modes.map(([k, i, t, d]) => `<a class="mode" href="#/set/${set.id}/${k}"><span class="mi">${ic(i)}</span><b>${t}</b><small>${d}</small>${best(k)}</a>`).join('')}</div>
    <div class="progress-card">
      <div class="stat"><b>${st.fresh}</b><span>not studied</span></div>
      <div class="stat y"><b>${st.learning}</b><span>still learning</span></div>
      <div class="stat g"><b>${st.mastered}</b><span>mastered</span></div>
    </div>
    <div class="bar" style="margin-bottom:30px"><i class="g" style="width:${(st.mastered / st.n) * 100}%"></i><i class="y" style="width:${(st.learning / st.n) * 100}%"></i></div>
    <div class="row between"><h2>Terms</h2><div class="seg" id="seg"><button class="on" data-f="all">All</button><button data-f="star">Starred (<span id="starN">${starred}</span>)</button></div></div>
    <ul class="terms" id="terms">${set.cards.map(row).join('')}</ul>
    <div class="row center"><a class="btn" href="#/edit/${set.id}">Add or remove terms</a></div>`);

  const list = $('#terms');
  const applyFilter = () => $$('li', list).forEach((li) => { li.hidden = filter === 'star' && !set.cards.find((c) => c.id === li.dataset.id)?.starred; });
  list.onclick = (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const card = set.cards.find((c) => c.id === b.closest('li').dataset.id);
    if (b.dataset.act === 'speak') speak(`${card.term}. ${card.def}`);
    if (b.dataset.act === 'star') {
      card.starred = !card.starred; b.classList.toggle('on', card.starred); save(); if (card.starred) bump(b, 'pop');
      $('#starN').textContent = set.cards.filter((c) => c.starred).length;
      applyFilter();
    }
  };
  $('#seg').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.f;
    $$('#seg button').forEach((x) => x.classList.toggle('on', x === b));
    applyFilter();
  };
  const menu = $('#menu');
  $('#more').onclick = (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; };
  listen(document, 'click', () => { menu.hidden = true; });
  menu.onclick = async (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'json') download(set.title, JSON.stringify({ title: set.title, description: set.description, cards: set.cards.map(({ term, def, starred }) => ({ term, def, starred })) }, null, 1));
    if (act === 'txt') download(set.title, set.cards.map((c) => `${c.term.replace(/[\t\n]/g, ' ')}\t${c.def.replace(/[\t\n]/g, ' ')}`).join('\n'), 'text/plain');
    if (act === 'print') window.print();
    if (act === 'dup') {
      const copy = normalizeSet({ ...set, title: set.title + ' (copy)' });
      state.sets.push(copy); save(); location.hash = `#/set/${copy.id}`; toast('Set duplicated');
    }
    if (act === 'reset' && (await confirmModal('Reset progress?', 'Mastery levels and best scores for this set will be cleared.', 'Reset'))) {
      set.cards.forEach((c) => { c.m = 0; c.seen = false; }); set.best = {}; touch(set); route();
    }
    if (act === 'del' && (await confirmModal('Delete this set?', `“${set.title}” and its ${plural(set.cards.length, 'card')} will be permanently removed from this device.`))) {
      state.sets = state.sets.filter((s) => s !== set); save(); location.hash = '#/'; toast('Set deleted');
    }
  };
  $('#share').onclick = async () => {
    const link = location.href.split('#')[0] + '#/import?d=' + (await encodeSet(set));
    const m = modal(`<h3>Share “${esc(set.title)}”</h3><p>Anyone with this link can add a copy of the set to their own FlipDeck. The cards live inside the link itself — nothing is uploaded anywhere.</p>
      <input class="input mono" id="shareLink" readonly value="${esc(link)}"><div class="row end" style="margin-top:14px"><button class="btn ghost" data-close>Close</button><button class="btn primary" id="copyLink">Copy link</button></div>
      ${link.length > 8000 ? '<p class="small" style="margin-top:10px">This set is large, so the link is long. If it doesn’t work somewhere, use More → Export as JSON instead.</p>' : ''}`);
    const inp = $('#shareLink', m.el); inp.focus(); inp.select();
    $('#copyLink', m.el).onclick = async () => {
      try { await navigator.clipboard.writeText(link); toast('Link copied'); m.close(); }
      catch (e) { inp.select(); document.execCommand('copy'); toast('Link copied'); m.close(); }
    };
  };
}

/* ---------------- views: import shared link ---------------- */
async function viewImport(data) {
  if (!data) return viewNotFound();
  render('<p class="muted center">Opening shared set…</p>');
  let set;
  try { set = await decodeSet(data); } catch (e) {
    return render(`<div class="game-card"><div class="big">${ic('broken')}</div><h2>That link didn’t work</h2><p class="muted">It may have been cut off when it was copied. Ask for the link again.</p><div class="row"><a class="btn primary" href="#/">Go to my sets</a></div></div>`);
  }
  render(`<div class="game-card paper" style="max-width:680px;text-align:left">
    <span class="muted small">Someone shared a set with you</span>
    <h1>${esc(set.title)}</h1>${set.description ? `<p class="muted">${esc(set.description)}</p>` : ''}
    <p><b>${plural(set.cards.length, 'term')}</b></p>
    <ul class="summary-list">${set.cards.slice(0, 6).map((c) => `<li><span class="dot ok"></span><b>${esc(c.term)}</b><span>${esc(c.def)}</span></li>`).join('')}</ul>
    ${set.cards.length > 6 ? `<p class="muted small">…and ${set.cards.length - 6} more</p>` : ''}
    <div class="row" style="justify-content:flex-start"><button class="btn primary lg" id="add">Add to my sets</button><a class="btn ghost" href="#/">Cancel</a></div></div>`);
  $('#add').onclick = () => { state.sets.push(set); save(); toast('Set added'); location.hash = `#/set/${set.id}`; };
}

/* ---------------- views: editor ---------------- */
function viewEditor(set) {
  const isNew = !set;
  const startCards = set ? set.cards : [{}, {}, {}, {}, {}];
  const rowHtml = (c = {}) => `<li class="erow paper" data-id="${esc(c.id || '')}"><div class="erow-num"></div>
    <textarea class="input t" rows="1" placeholder="Term" aria-label="Term">${esc(c.term || '')}</textarea>
    <textarea class="input d" rows="1" placeholder="Definition" aria-label="Definition">${esc(c.def || '')}</textarea>
    <div class="erow-acts"><button class="icon" data-act="up" title="Move up" tabindex="-1">${ic('up')}</button><button class="icon" data-act="down" title="Move down" tabindex="-1">${ic('down')}</button><button class="icon" data-act="del" title="Delete card" tabindex="-1">${ic('trash')}</button></div></li>`;
  render(`
    <div class="row between"><h1>${isNew ? 'Create a new set' : 'Edit set'}</h1>
      <div class="row"><a class="btn ghost" href="${isNew ? '#/' : `#/set/${set.id}`}" id="cancel">Cancel</a><button class="btn primary" data-save>${isNew ? 'Create' : 'Save'}</button></div></div>
    <div class="card-form">
      <input class="input lg" id="title" placeholder="Title, e.g. “Biology — Chapter 3”" maxlength="200" value="${esc(set?.title || '')}" aria-label="Title">
      <textarea class="input" id="desc" rows="2" placeholder="Description (optional)" aria-label="Description">${esc(set?.description || '')}</textarea>
    </div>
    <details class="importer"${isNew ? '' : ''}>
      <summary>Import from Quizlet, Word, Excel or Google Docs</summary>
      <p class="muted small">Paste one card per line. On Quizlet: open a set → ⋯ → Export → Copy text, then paste here.</p>
      <textarea class="input mono" id="bulk" rows="6" placeholder="Word 1&#9;Definition 1&#10;Word 2&#9;Definition 2"></textarea>
      <div class="row" style="margin-top:10px">
        <label>Between term and definition <select id="sepT"><option value="tab">Tab</option><option value="comma">Comma</option><option value="dash">Dash ( - )</option><option value="colon">Colon</option><option value="custom">Custom</option></select></label>
        <input class="input tiny" id="sepTc" placeholder="e.g. =" hidden>
        <label>Between cards <select id="sepC"><option value="nl">New line</option><option value="semi">Semicolon</option><option value="custom">Custom</option></select></label>
        <input class="input tiny" id="sepCc" placeholder="e.g. |" hidden>
        <span class="muted small" id="bulkCount"></span>
        <button class="btn" id="bulkAdd" disabled>Add cards</button>
      </div>
    </details>
    <div class="row between" style="margin-bottom:10px"><span class="muted small">Press Tab in the last definition to add a card, or ${navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'}+Enter to save.</span><button class="btn ghost sm" id="swap">Swap terms and definitions</button></div>
    <ol class="rows" id="rows">${startCards.map(rowHtml).join('')}</ol>
    <button class="btn add-row" id="addRow">+ Add card</button>
    <div class="row end"><button class="btn primary lg" data-save>${isNew ? 'Create set' : 'Save changes'}</button></div>`);

  const rows = $('#rows');
  let dirty = false;
  const autosize = (ta) => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
  const sizeAll = () => $$('textarea', rows).forEach(autosize);
  requestAnimationFrame(sizeAll);
  listen(window, 'resize', sizeAll);
  listen(window, 'beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  listen(app, 'input', (e) => { dirty = true; if (e.target.matches('.erow textarea')) autosize(e.target); });
  $('#cancel').onclick = async (e) => {
    if (!dirty) return;
    e.preventDefault();
    if (await confirmModal('Discard changes?', 'Your unsaved edits will be lost.', 'Discard')) { dirty = false; location.hash = e.target.getAttribute('href'); }
  };
  const addRow = (c, focus = true) => {
    rows.insertAdjacentHTML('beforeend', rowHtml(c));
    const li = rows.lastElementChild;
    $$('textarea', li).forEach(autosize);
    if (focus) $('.t', li).focus();
    return li;
  };
  $('#addRow').onclick = () => addRow();
  rows.onclick = (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const li = b.closest('.erow'); dirty = true;
    if (b.dataset.act === 'del') {
      if (rows.children.length === 1) { $$('textarea', li).forEach((t) => { t.value = ''; }); return; }
      li.classList.add('leaving'); li.style.pointerEvents = 'none';
      setTimeout(() => li.remove(), reduceMotion() ? 0 : 190);
    }
    const flipMove = (fn) => {
      const sib = $$('.erow', rows); const before = new Map(sib.map((r) => [r, r.getBoundingClientRect().top]));
      fn();
      if (reduceMotion()) return;
      sib.forEach((r) => { const dy = before.get(r) - r.getBoundingClientRect().top; if (dy) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 320, easing: SPRING }); });
    };
    if (b.dataset.act === 'up' && li.previousElementSibling) flipMove(() => li.previousElementSibling.before(li));
    if (b.dataset.act === 'down' && li.nextElementSibling) flipMove(() => li.nextElementSibling.after(li));
  };
  rows.onkeydown = (e) => {
    if (e.key === 'Tab' && !e.shiftKey && e.target.matches('.d') && e.target.closest('.erow') === rows.lastElementChild) { e.preventDefault(); addRow(); }
  };
  $('#swap').onclick = () => { dirty = true; $$('.erow', rows).forEach((li) => { const t = $('.t', li), d = $('.d', li); [t.value, d.value] = [d.value, t.value]; }); sizeAll(); };

  // bulk import
  const SEPS_T = { tab: '\t', comma: ',', dash: ' - ', colon: ':' };
  const SEPS_C = { nl: '\n', semi: ';' };
  const bulkPairs = () => {
    const t = $('#sepT').value === 'custom' ? $('#sepTc').value : SEPS_T[$('#sepT').value];
    const c = $('#sepC').value === 'custom' ? $('#sepCc').value : SEPS_C[$('#sepC').value];
    if (!t || !c) return [];
    return parsePairs($('#bulk').value, t, c);
  };
  const autoDetect = () => {
    const v = $('#bulk').value;
    if (v.includes('\t')) $('#sepT').value = 'tab';
    else if (/ - /.test(v)) $('#sepT').value = 'dash';
  };
  const updateBulk = () => {
    $('#sepTc').hidden = $('#sepT').value !== 'custom';
    $('#sepCc').hidden = $('#sepC').value !== 'custom';
    const n = bulkPairs().length;
    $('#bulkCount').textContent = n ? `${plural(n, 'card')} found` : '';
    $('#bulkAdd').disabled = !n;
  };
  $('#bulk').addEventListener('paste', () => setTimeout(() => { autoDetect(); updateBulk(); }));
  ['#bulk', '#sepT', '#sepTc', '#sepC', '#sepCc'].forEach((s) => $(s).addEventListener('input', updateBulk));
  $('#bulkAdd').onclick = () => {
    const pairs = bulkPairs();
    // drop empty rows first
    $$('.erow', rows).forEach((li) => { if (!$('.t', li).value.trim() && !$('.d', li).value.trim()) li.remove(); });
    pairs.forEach(([term, def]) => addRow({ term, def }, false));
    $('#bulk').value = ''; updateBulk(); dirty = true;
    $('.importer').open = false;
    toast(`Added ${plural(pairs.length, 'card')}`);
  };

  const doSave = () => {
    const title = $('#title').value.trim();
    const desc = $('#desc').value.trim();
    const items = $$('.erow', rows).map((li) => ({ id: li.dataset.id, term: $('.t', li).value.trim(), def: $('.d', li).value.trim() })).filter((c) => c.term || c.def);
    if (!title) { toast('Give your set a title'); $('#title').focus(); return; }
    if (!items.length) { toast('Add at least one card'); return; }
    dirty = false;
    if (isNew) {
      const s = makeSet(title, desc, items.map((c) => [c.term, c.def]));
      state.sets.push(s); save();
      location.hash = `#/set/${s.id}`;
      toast('Set created');
    } else {
      const old = new Map(set.cards.map((c) => [c.id, c]));
      set.title = title; set.description = desc;
      set.cards = items.map((c) => {
        const o = old.get(c.id);
        if (!o) return makeCard(c.term, c.def);
        const changed = o.term !== c.term || o.def !== c.def;
        return { ...o, term: c.term, def: c.def, ...(changed ? { m: 0, seen: false } : {}) };
      });
      touch(set);
      location.hash = `#/set/${set.id}`;
      toast('Saved');
    }
  };
  $$('[data-save]').forEach((b) => { b.onclick = doSave; });
  listen(document, 'keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); doSave(); } });
  if (isNew) $('#title').focus();
}

/* ---------------- views: flashcards ---------------- */
let fcOverride = null;
function viewFlashcards(set) {
  const S = state.settings;
  let pool = S.fcStarred ? set.cards.filter((c) => c.starred) : set.cards;
  if (!pool.length) { pool = set.cards; S.fcStarred = false; }
  let order = fcOverride || (S.fcShuffle ? shuffle(pool) : [...pool]);
  fcOverride = null;
  let i = 0, flipped = false, known = [], learning = [], history = [], busy = false;
  const THRESH = 110;

  render(`${modeHeader(set, 'Flashcards')}
    <div class="fc-wrap" id="fcWrap">
      <div class="fc-progress"><span id="fcCount"></span><div class="bar"><i id="fcBar"></i></div><span class="tally"><span class="tl" id="nLearn" title="Still learning">0</span><span class="tk" id="nKnow" title="Know it">0</span></span></div>
      <div class="fc-stage" id="fcStage">
        <div class="fc" id="fc" tabindex="0" role="button" aria-label="Flashcard. Press space to flip.">
          <div class="fc-inner">
            <div class="fc-face fc-front"><span class="fc-label" id="lblF"></span><div class="fc-text" id="fcFront"></div></div>
            <div class="fc-face fc-back ruled"><span class="fc-label" id="lblB"></span><div class="fc-text" id="fcBack"></div></div>
          </div>
          <span class="fc-stamp k" id="stK">Know it</span><span class="fc-stamp l" id="stL">Still learning</span>
          <div class="fc-tools"><button class="icon" id="fcSpeak" title="Read aloud" aria-label="Read aloud">${ic('speak')}</button><button class="icon fc-star" id="fcStar" title="Star (S)" aria-label="Star">${ic('star')}</button></div>
        </div>
      </div>
      <div class="fc-controls">
        <button class="btn bad" id="fcNo">${ic('x')} Still learning <kbd>←</kbd></button>
        <button class="btn" id="fcFlip">Flip <kbd>Space</kbd></button>
        <button class="btn good" id="fcYes">${ic('check')} Know it <kbd>→</kbd></button>
      </div>
      <div class="row center">
        <button class="btn ghost sm" id="fcUndo">${ic('undo')} Undo</button>
        <label class="chk"><input type="checkbox" id="optShuffle"${S.fcShuffle ? ' checked' : ''}> Shuffle</label>
        <label class="chk"><input type="checkbox" id="optStar"${S.fcStarred ? ' checked' : ''}> Starred only</label>
        <label class="chk"><input type="checkbox" id="optDef"${S.fcDefFirst ? ' checked' : ''}> Definition first</label>
      </div>
      <p class="muted small center" style="margin-top:14px">Click the card to flip it. Drag it right if you know it, left if you’re still learning.</p>
    </div>`);

  const fc = $('#fc'), stage = $('#fcStage');
  const setStamp = (dx) => {
    $('#stK').style.opacity = Math.max(0, Math.min(1, dx / THRESH));
    $('#stL').style.opacity = Math.max(0, Math.min(1, -dx / THRESH));
  };
  const updateTop = () => {
    $('#fcCount').textContent = `${Math.min(i + 1, order.length)} / ${order.length}`;
    $('#fcBar').style.width = `${(i / order.length) * 100}%`;
    $('#nLearn').textContent = learning.length; $('#nKnow').textContent = known.length;
    stage.classList.toggle('empty', order.length - i <= 1);
  };
  /** Put card i on the table. from: 'deck' (rises from the stack) or -1/1 (slides back in from that side, for undo). */
  const show = (from = 'deck') => {
    if (i >= order.length) return finish();
    const c = order[i];
    const [f, b, lf, lb] = S.fcDefFirst ? [c.def, c.term, 'Definition', 'Term'] : [c.term, c.def, 'Term', 'Definition'];
    fc.classList.add('no-anim'); fc.classList.remove('flipped'); flipped = false;
    $('#fcFront').textContent = f; $('#fcFront').className = 'fc-text ' + sizeClass(f);
    $('#fcBack').textContent = b; $('#fcBack').className = 'fc-text ' + sizeClass(b);
    $('#lblF').textContent = lf; $('#lblB').textContent = lb;
    void fc.offsetWidth; fc.classList.remove('no-anim');
    $('#fcStar').classList.toggle('on', c.starred);
    setStamp(0); updateTop();
    if (reduceMotion()) return;
    const start = from === 'deck' ? 'translate(6px, 8px) rotate(1deg) scale(.97)' : `translateX(${from * 120}%) rotate(${from * 16}deg)`;
    fc.animate([{ transform: start, opacity: from === 'deck' ? .6 : 0 }, { transform: 'none', opacity: 1 }], { duration: from === 'deck' ? 380 : 420, easing: SPRING });
  };
  const flip = () => {
    if (busy || i >= order.length) return;
    flipped = !flipped; fc.classList.toggle('flipped', flipped);
  };
  const springBack = () => {
    fc.style.transition = 'transform .5s ' + SPRING; fc.style.transform = '';
    setStamp(0);
    setTimeout(() => { fc.style.transition = ''; }, 500);
  };
  const mark = (good, fromDx = 0) => {
    if (busy || i >= order.length) return;
    busy = true;
    const c = order[i];
    history.push({ i, good, prevM: c.m, prevSeen: c.seen });
    (good ? known : learning).push(c);
    if (good) bumpMastery(c, true, 2); else { c.seen = true; c.m = Math.min(c.m, 1); }
    save();
    const dir = good ? 1 : -1;
    $('#nLearn').textContent = learning.length; $('#nKnow').textContent = known.length;
    bump(good ? $('#nKnow') : $('#nLearn'));
    setStamp(dir * THRESH);
    const done = () => { fc.style.transform = ''; fc.style.transition = ''; i++; busy = false; show(); };
    if (reduceMotion()) return done();
    const start = fromDx ? `translateX(${fromDx}px) rotate(${fromDx / 18}deg)` : 'none';
    fc.style.transition = 'none'; fc.style.transform = '';
    const anim = fc.animate([{ transform: start, opacity: 1 }, { transform: `translateX(${dir * 135}%) translateY(30px) rotate(${dir * 22}deg)`, opacity: 0 }], { duration: fromDx ? 260 : 340, easing: 'cubic-bezier(.45,0,.75,.4)', fill: 'forwards' });
    anim.onfinish = () => { anim.cancel(); done(); };
  };
  const undo = () => {
    if (busy) return;
    const h = history.pop(); if (!h) return toast('Nothing to undo');
    const c = order[h.i];
    (h.good ? known : learning).pop();
    c.m = h.prevM; c.seen = h.prevSeen; save();
    i = h.i;
    show(h.good ? 1 : -1);
  };

  // drag / swipe (mouse, pen and touch)
  let drag = null;
  fc.addEventListener('pointerdown', (e) => {
    if (busy || e.button > 0 || e.target.closest('.fc-tools')) return;
    drag = { x: e.clientX, dx: 0, moved: false };
    fc.setPointerCapture(e.pointerId);
  });
  fc.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) { drag.moved = true; fc.classList.add('dragging'); }
    drag.dx = dx;
    fc.style.transition = 'none';
    fc.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    setStamp(dx);
  });
  const endDrag = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    fc.classList.remove('dragging');
    if (!d.moved) { if (e.type === 'pointerup') flip(); return; }
    if (Math.abs(d.dx) > THRESH) mark(d.dx > 0, d.dx); else springBack();
  };
  fc.addEventListener('pointerup', endDrag);
  fc.addEventListener('pointercancel', endDrag);

  function finish() {
    const all = !learning.length;
    $('#fcWrap').innerHTML = `<div class="game-card"><div class="big">${ic(all ? 'trophy' : 'cards')}</div>
      <h2>${all ? 'You know every card' : 'Round finished'}</h2>
      <p class="muted"><b style="color:var(--good)">${known.length}</b> known, <b style="color:var(--bad)">${learning.length}</b> still learning</p>
      <div class="row">${learning.length ? `<button class="btn primary" id="again">Study the ${plural(learning.length, 'card')} you missed</button>` : ''}
      <button class="btn" id="restart">Start over</button><a class="btn" href="#/set/${set.id}/learn">Try Learn mode</a></div></div>`;
    if (all) confetti();
    $('#again')?.addEventListener('click', () => { fcOverride = S.fcShuffle ? shuffle(learning) : learning; route(); });
    $('#restart').onclick = () => route();
  }
  const optChange = (key) => (e) => { S[key] = e.target.checked; save(); route(); };
  $('#optShuffle').onchange = optChange('fcShuffle');
  $('#optStar').onchange = (e) => { if (e.target.checked && !set.cards.some((c) => c.starred)) { e.target.checked = false; return toast('Star some cards first (press S on a card)'); } optChange('fcStarred')(e); };
  $('#optDef').onchange = (e) => { S.fcDefFirst = e.target.checked; save(); show(); };
  $('#fcFlip').onclick = flip;
  $('#fcYes').onclick = () => mark(true);
  $('#fcNo').onclick = () => mark(false);
  $('#fcUndo').onclick = undo;
  $('#fcSpeak').onclick = () => { const c = order[i]; if (c) speak(flipped !== !!S.fcDefFirst ? c.def : c.term); };
  $('#fcStar').onclick = () => { const c = order[i]; if (!c) return; c.starred = !c.starred; save(); $('#fcStar').classList.toggle('on', c.starred); if (c.starred) bump($('#fcStar'), 'pop'); };
  listen(document, 'keydown', (e) => {
    if (typing(e) || e.metaKey || e.ctrlKey || e.altKey || !$('#fc')) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); flip(); }
    else if (e.key === 'ArrowRight') mark(true);
    else if (e.key === 'ArrowLeft') mark(false);
    else if (e.key.toLowerCase() === 's') $('#fcStar').click();
    else if (e.key === 'Backspace' || e.key.toLowerCase() === 'z') undo();
  });
  show();
}

/* ---------------- views: learn ---------------- */
function viewLearn(set) {
  const pool = set.cards;
  const prog = new Map(pool.map((c) => [c.id, 0])); // 0 new · 1 passed multiple choice · 2 passed written (done)
  const ROUND = 7;
  let round = [], ri = 0, results = [], requeued = new Set();

  render(`${modeHeader(set, 'Learn', answerWithSelect())}
    <div class="learn-top"><div class="lbls"><span id="lRound"></span><span id="lDone"></span></div><div class="bar"><i class="g" id="lBarG"></i><i class="y" id="lBarY"></i></div></div>
    <div id="stage"></div>`);
  bindAnswerWith();
  const stage = $('#stage');
  let roundNo = 0;

  const updateTop = () => {
    const n = pool.length;
    let done = 0, half = 0;
    prog.forEach((v) => { if (v >= 2) done++; else if (v === 1) half++; });
    $('#lBarG').style.width = (done / n) * 100 + '%';
    $('#lBarY').style.width = (half / n) * 100 + '%';
    $('#lDone').textContent = `${done} / ${n} mastered`;
    $('#lRound').textContent = `Round ${roundNo}`;
  };
  const nextRound = () => {
    const remaining = pool.filter((c) => prog.get(c.id) < 2);
    if (!remaining.length) return complete();
    // favour cards that are partly learned so rounds feel like progress
    round = shuffle(remaining).sort((a, b) => prog.get(b.id) - prog.get(a.id)).slice(0, ROUND);
    round = shuffle(round);
    ri = 0; results = []; requeued = new Set(); roundNo++;
    updateTop(); ask();
  };
  let keyHandler = null;
  listen(document, 'keydown', (e) => keyHandler && keyHandler(e));

  const ask = () => {
    if (ri >= round.length) return summary();
    const c = round[ri];
    const lvl = prog.get(c.id);
    const opts = distractors(set, c, 3);
    if (lvl === 0 && opts.length >= 1) askMC(c, shuffle([answerOf(c), ...opts]));
    else askWritten(c);
  };
  const record = (c, ok) => {
    results.push({ c, ok });
    const lvl = prog.get(c.id);
    if (ok) { prog.set(c.id, lvl + 1); if (lvl + 1 >= 2) { c.seen = true; c.m = 3; } else bumpMastery(c, true, 2); }
    else {
      prog.set(c.id, 0); bumpMastery(c, false);
      if (!requeued.has(c.id)) { requeued.add(c.id); round.push(c); }
    }
    save(); updateTop();
  };
  const header = (kind) => `<div class="q-kind"><span>${kind}</span><button class="icon" id="qSpeak" title="Read aloud" aria-label="Read aloud">${ic('speak')}</button></div>`;
  const bindSpeak = (c) => { $('#qSpeak').onclick = () => speak(promptOf(c)); };

  function askMC(c, options) {
    const right = answerOf(c);
    stage.innerHTML = `<div class="q-card enter">${header(ansWith() === 'def' ? 'Term' : 'Definition')}
      <div class="q-prompt">${esc(promptOf(c))}</div>
      <p class="muted small">Choose the matching ${ansWith() === 'def' ? 'definition' : 'term'}</p>
      <div class="opts">${options.map((o, k) => `<button class="opt" data-k="${k}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>
      <div id="fb"></div></div>`;
    bindSpeak(c);
    let answered = false;
    const pick = (k) => {
      if (answered || k == null || !options[k]) return;
      answered = true;
      const ok = norm(options[k]) === norm(right);
      $$('.opt', stage).forEach((b, j) => { b.disabled = true; if (norm(options[j]) === norm(right)) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); else b.classList.add('dim'); });
      record(c, ok);
      feedback(ok, ok ? null : right);
    };
    $$('.opt', stage).forEach((b) => { b.onclick = () => pick(+b.dataset.k); });
    keyHandler = (e) => { if (!answered && /^[1-4]$/.test(e.key)) pick(+e.key - 1); };
  }
  function askWritten(c) {
    const right = answerOf(c);
    stage.innerHTML = `<div class="q-card enter">${header(ansWith() === 'def' ? 'Term' : 'Definition')}
      <div class="q-prompt">${esc(promptOf(c))}</div>
      <form class="write-row" id="wf" autocomplete="off"><input class="input" id="win" placeholder="Type the ${ansWith() === 'def' ? 'definition' : 'term'}" aria-label="Your answer" autocapitalize="off" spellcheck="false"><button class="btn primary">Answer</button></form>
      <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="idk">Don’t know?</button></div>
      <div id="fb"></div></div>`;
    bindSpeak(c);
    keyHandler = null;
    const inp = $('#win'); inp.focus();
    let answered = false;
    const submit = (val) => {
      if (answered) return; answered = true;
      const res = checkAnswer(val, right);
      inp.disabled = true; $('#idk').remove();
      $('#wf button').disabled = true;
      record(c, res.ok);
      if (res.ok && !res.exact) feedback(true, right, 'Close enough!');
      else feedback(res.ok, res.ok ? null : right, null, !res.ok && val.trim() ? () => {
        // "I was right" override
        results.pop(); prog.set(c.id, 1); round = round.filter((x, j) => j <= ri || x !== c); requeued.delete(c.id);
        record(c, true); next();
      } : null, val);
    };
    $('#wf').onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) submit(inp.value); else inp.focus(); };
    $('#idk').onclick = () => submit('');
  }
  function feedback(ok, right, label, override, given) {
    const fb = $('#fb');
    if (ok && !right) {
      fb.innerHTML = `<div class="feedback ok">${['Nice.', 'Correct.', 'You got it.', 'Exactly right.'][Math.floor(Math.random() * 4)]}</div>`;
      later(next, 850);
      keyHandler = null;
      return;
    }
    fb.innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><div>${ok ? label : given ? 'Not quite' : 'Study this one'}<div class="ans">Correct answer: <mark>${esc(right)}</mark></div>${given && !ok ? `<div class="ans muted small">You said: ${esc(given)}</div>` : ''}</div>
      <div class="row">${override ? '<button class="btn ghost sm" id="ovr">I was right</button>' : ''}<button class="btn primary" id="cont">Continue ↵</button></div></div>`;
    $('#cont').focus();
    $('#cont').onclick = next;
    if (override) $('#ovr').onclick = override;
    keyHandler = null;
  }
  function next() { ri++; ask(); }
  function summary() {
    keyHandler = null;
    const remaining = pool.filter((c) => prog.get(c.id) < 2).length;
    if (!remaining) return complete();
    const seen = new Map();
    results.forEach((r) => { if (!seen.has(r.c.id)) seen.set(r.c.id, r.ok); });
    stage.innerHTML = `<div class="q-card enter"><h2>Round ${roundNo} done</h2><p class="muted">${remaining} ${remaining === 1 ? 'term' : 'terms'} left to master. Here’s what you studied:</p>
      <ul class="summary-list">${[...seen].map(([id, ok]) => { const c = pool.find((x) => x.id === id); return `<li><span class="dot${ok ? ' ok' : ''}"></span><b>${esc(c.term)}</b><span>${esc(c.def)}</span></li>`; }).join('')}</ul>
      <div class="row end"><button class="btn primary" id="go">Continue to round ${roundNo + 1} ↵</button></div></div>`;
    $('#go').focus();
    $('#go').onclick = nextRound;
  }
  function complete() {
    keyHandler = null;
    updateTop();
    confetti();
    stage.innerHTML = `<div class="game-card"><div class="big">${ic('trophy')}</div><h2>You’ve mastered all ${pool.length} terms</h2><p class="muted">Lock it in with a practice test, or play a game.</p>
      <div class="row"><a class="btn primary" href="#/set/${set.id}/test">Take a test</a><a class="btn" href="#/set/${set.id}/match">Play Match</a><button class="btn" id="again">Learn again</button></div></div>`;
    $('#again').onclick = () => route();
  }
  nextRound();
}

/* ---------------- views: test ---------------- */
function viewTest(set) {
  const n = set.cards.length;
  const S = state.settings;
  const types = S.testTypes || { tf: true, mc: true, wr: true };
  render(`${modeHeader(set, 'Practice test')}
    <div class="game-card" style="text-align:left">
      <h2>Set up your test</h2>
      <div class="stack">
        <label class="row">Questions <input class="input" type="number" id="tN" min="1" max="${n}" value="${Math.min(20, n)}" style="width:90px"> <span class="muted small">of ${n}</span></label>
        <div class="row"><label class="chk"><input type="checkbox" id="tTF"${types.tf ? ' checked' : ''}> True / False</label><label class="chk"><input type="checkbox" id="tMC"${types.mc ? ' checked' : ''}> Multiple choice</label><label class="chk"><input type="checkbox" id="tWR"${types.wr ? ' checked' : ''}> Written</label></div>
        <div class="row">${answerWithSelect()}</div>
      </div>
      <div class="row" style="justify-content:flex-start"><button class="btn primary lg" id="gen">Create test</button></div>
    </div>`);
  bindAnswerWith();
  $('#gen').onclick = () => {
    const chosen = { tf: $('#tTF').checked, mc: $('#tMC').checked, wr: $('#tWR').checked };
    if (!chosen.tf && !chosen.mc && !chosen.wr) return toast('Pick at least one question type');
    S.testTypes = chosen; save();
    const count = Math.max(1, Math.min(n, parseInt($('#tN').value, 10) || 1));
    build(count, Object.keys(chosen).filter((k) => chosen[k]));
  };

  function build(count, kinds) {
    const cards = shuffle(set.cards).slice(0, count);
    const qs = cards.map((c, idx) => {
      let kind = kinds[idx % kinds.length];
      const others = distractors(set, c, 3);
      if ((kind === 'tf' || kind === 'mc') && !others.length) kind = 'wr';
      const q = { c, kind };
      if (kind === 'tf') { q.truth = Math.random() < 0.5; q.shown = q.truth ? answerOf(c) : others[0]; }
      if (kind === 'mc') q.options = shuffle([answerOf(c), ...others]);
      return q;
    });
    // group by type like a real test
    const orderK = { tf: 0, mc: 1, wr: 2 };
    qs.sort((a, b) => orderK[a.kind] - orderK[b.kind]);
    const label = { tf: 'True or false', mc: 'Multiple choice', wr: 'Written' };
    const qHtml = (q, k) => {
      let body = '';
      if (q.kind === 'tf') body = `<div class="tf-cand">${esc(q.shown)}</div><div class="radio-opts two"><label><input type="radio" name="q${k}" value="1"> True</label><label><input type="radio" name="q${k}" value="0"> False</label></div>`;
      if (q.kind === 'mc') body = `<div class="radio-opts">${q.options.map((o, j) => `<label><input type="radio" name="q${k}" value="${j}"> <span>${esc(o)}</span></label>`).join('')}</div>`;
      if (q.kind === 'wr') body = `<input class="input" name="q${k}" placeholder="Type the ${ansWith() === 'def' ? 'definition' : 'term'}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
      return `<div class="q-card test-q" data-k="${k}"><div class="q-kind"><span>${label[q.kind]}</span><span>${k + 1} / ${qs.length}</span></div><div class="q-prompt">${esc(promptOf(q.c))}</div>${body}<div class="correction"></div></div>`;
    };
    render(`${modeHeader(set, 'Practice test', `<span class="muted small">${plural(qs.length, 'question')}</span>`)}
      <div id="result"></div><form id="testForm">${qs.map(qHtml).join('')}
      <div class="row center" style="margin:24px 0"><button class="btn primary lg" id="submit">Submit test</button></div></form>`);
    const form = $('#testForm');
    form.onsubmit = (e) => { e.preventDefault(); grade(); };
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input[type=text], input:not([type])')) { e.preventDefault(); const nxt = $$('input:not([type=radio])', form); const idx = nxt.indexOf(e.target); if (nxt[idx + 1]) nxt[idx + 1].focus(); } });

    function grade() {
      let correct = 0;
      const unanswered = qs.filter((q, k) => q.kind === 'wr' ? !form[`q${k}`].value.trim() : !form.querySelector(`input[name=q${k}]:checked`)).length;
      if (unanswered && !form.dataset.warned) { form.dataset.warned = '1'; toast(`${plural(unanswered, 'question')} unanswered — press Submit again to finish`); return; }
      qs.forEach((q, k) => {
        const el = $(`.test-q[data-k="${k}"]`);
        let ok = false;
        const right = answerOf(q.c);
        if (q.kind === 'wr') {
          const v = form[`q${k}`].value; ok = checkAnswer(v, right).ok;
          form[`q${k}`].readOnly = true;
          $('.correction', el).textContent = ok ? (v.trim().toLowerCase() === right.trim().toLowerCase() ? '' : `Accepted. Exact answer: ${right}`) : `Correct answer: ${right}`;
        } else {
          const sel = form.querySelector(`input[name=q${k}]:checked`);
          const labels = $$('label', el);
          if (q.kind === 'tf') {
            ok = !!sel && (sel.value === '1') === q.truth;
            labels.forEach((l) => { const v = $('input', l).value === '1'; if (v === q.truth) l.classList.add('right'); else if ($('input', l).checked) l.classList.add('wrong'); });
            if (!q.truth) $('.correction', el).textContent = `Correct answer: ${right}`;
          } else {
            ok = !!sel && norm(q.options[+sel.value]) === norm(right);
            labels.forEach((l, j) => { if (norm(q.options[j]) === norm(right)) l.classList.add('right'); else if ($('input', l).checked) l.classList.add('wrong'); });
          }
          $$('input', el).forEach((x) => { x.disabled = true; });
        }
        el.classList.add(ok ? 'correct' : 'incorrect');
        bumpMastery(q.c, ok);
        if (ok) correct++;
      });
      save();
      const pct = Math.round((correct / qs.length) * 100);
      const prevBest = set.best.test;
      if (prevBest == null || pct > prevBest) { set.best.test = pct; save(); }
      $('#submit').remove();
      $('#result').innerHTML = `<div class="q-card enter result-head" style="margin-bottom:20px"><div class="score-ring" id="ring"><b id="ringN">0%</b></div>
        <div><h2>${pct >= 90 ? 'Outstanding' : pct >= 70 ? 'Nice work' : pct >= 50 ? 'Getting there' : 'Keep practicing'}</h2>
        <p class="muted">${correct} correct · ${qs.length - correct} incorrect</p>
        <div class="row"><button class="btn primary" id="retake">New test</button><a class="btn" href="#/set/${set.id}/learn">Practice with Learn</a></div></div></div>`;
      $('#retake').onclick = () => route();
      window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
      requestAnimationFrame(() => requestAnimationFrame(() => { $('#ring').style.setProperty('--p', pct); }));
      countUp($('#ringN'), pct, (v) => Math.round(v) + '%', 1100);
      if (pct >= 90) later(confetti, 500);
    }
  }
}

/* ---------------- views: match ---------------- */
function viewMatch(set) {
  const best = set.best.match;
  render(`${modeHeader(set, 'Match')}
    <div id="stage"><div class="game-card"><div class="big">${ic('match')}</div><h2>Ready to play?</h2>
      <p class="muted">Match each term to its definition as fast as you can. Wrong matches add 1 second.</p>
      ${best != null ? `<p><b>Your best: ${fmtTime(best)}</b></p>` : ''}
      <div class="row"><button class="btn primary lg" id="start">Start game</button></div></div></div>`);
  $('#start').onclick = play;
  $('#start').focus();

  function play() {
    const pick = shuffle(set.cards).slice(0, 6);
    const tiles = shuffle(pick.flatMap((c) => [{ c, kind: 't', text: c.term }, { c, kind: 'd', text: c.def }]));
    $('#stage').innerHTML = `<div class="match-bar"><span class="timer" id="timer">0.0s</span><span class="muted" id="pen"></span></div>
      <div class="match-grid">${tiles.map((t, k) => `<button class="mt" data-k="${k}" style="animation-delay:${k * 35}ms">${esc(t.text)}</button>`).join('')}</div>`;
    const t0 = performance.now();
    let penalty = 0, sel = null, left = pick.length, running = true, raf;
    const tick = () => { if (!running) return; $('#timer').textContent = fmtTime(performance.now() - t0 + penalty); raf = requestAnimationFrame(tick); };
    tick();
    onCleanup(() => { running = false; cancelAnimationFrame(raf); });
    const els = $$('.mt');
    const isPair = (a, b) => a.kind !== b.kind && (a.c.id === b.c.id || (a.kind === 't' ? a.c.def === b.c.def || a.c.term === b.c.term : b.c.def === a.c.def || b.c.term === a.c.term));
    els.forEach((el) => {
      el.onclick = () => {
        const k = +el.dataset.k;
        if (sel === null) { sel = k; el.classList.add('sel'); return; }
        if (sel === k) { el.classList.remove('sel'); sel = null; return; }
        const a = tiles[sel], b = tiles[k], ea = els[sel];
        sel = null; ea.classList.remove('sel');
        if (isPair(a, b)) {
          [ea, el].forEach((x) => { x.style.animation = 'none'; x.classList.add('good'); setTimeout(() => x.classList.add('gone'), 180); });
          if (--left === 0) finish(performance.now() - t0 + penalty);
        } else {
          penalty += 1000;
          $('#pen').textContent = `+${penalty / 1000}s penalty`;
          [ea, el].forEach((x) => { x.style.animationDelay = '0ms'; bump(x, 'bad'); setTimeout(() => x.classList.remove('bad'), 420); });
        }
      };
    });
    function finish(ms) {
      running = false;
      const record = set.best.match == null || ms < set.best.match;
      if (record) { set.best.match = Math.round(ms); save(); }
      later(() => {
        if (record) confetti();
        $('#stage').innerHTML = `<div class="game-card">${record ? '<span class="record">New record</span>' : ''}<div class="big">${ic('clock')}</div><div class="score-big" id="mtime">0.0s</div>
          <p class="muted">${record ? 'Your fastest time yet.' : `Your best is ${fmtTime(set.best.match)}. Can you beat it?`}</p>
          <div class="row"><button class="btn primary lg" id="again">Play again</button><a class="btn lg" href="#/set/${set.id}">Done</a></div></div>`;
        countUp($('#mtime'), ms, fmtTime, 700);
        $('#again').onclick = play; $('#again').focus();
      }, 350);
    }
  }
}

/* ---------------- views: meteor (gravity-style game) ---------------- */
function viewMeteor(set) {
  const startScreen = () => {
    render(`${modeHeader(set, 'Meteor', answerWithSelect())}
      <div class="game-card"><div class="big">${ic('meteor')}</div><h2>Protect the planet</h2>
        <p class="muted">Meteors fall carrying a ${ansWith() === 'def' ? 'term' : 'definition'}. Type the matching ${ansWith() === 'def' ? 'definition' : 'term'} and press Enter to destroy them before they hit. You have 3 lives, and it speeds up as you level up.</p>
        ${set.best.meteor != null ? `<p><b>High score: ${set.best.meteor}</b></p>` : ''}
        <div class="row"><button class="btn primary lg" id="start">Start game</button></div></div>`);
    bindAnswerWith();
    $('#start').onclick = play; $('#start').focus();
  };
  startScreen();

  function play() {
    render(`${modeHeader(set, 'Meteor')}
      <div class="space" id="space"><div class="hud"><span id="hScore">Score 0</span><span id="hLevel">Level 1</span><span id="hLives">❤️❤️❤️</span></div><div class="ground"></div></div>
      <form id="mf" class="write-row meteor-input" autocomplete="off"><input class="input" id="min" placeholder="Type an answer and press Enter" aria-label="Answer" autocapitalize="off" spellcheck="false"><button class="btn primary">Fire</button></form>
      <p class="muted small center" style="margin-top:8px">Esc to pause</p>`);
    const space = $('#space'), inp = $('#min');
    inp.focus();
    let meteors = [], score = 0, level = 1, lives = 3, correct = 0, paused = false, over = false;
    let last = null, sinceSpawn = 99999, raf;
    const missed = new Map();
    let bag = [];
    const nextCard = () => {
      if (!bag.length) bag = shuffle(set.cards);
      const active = new Set(meteors.map((m) => m.c.id));
      const idx = bag.findIndex((c) => !active.has(c.id));
      if (idx < 0) return null;
      return bag.splice(idx, 1)[0];
    };
    const H = () => space.clientHeight;
    const fallSeconds = () => Math.max(5.5, 15 - (level - 1) * 1.1);
    const spawnGap = () => Math.max(1400, 4200 - (level - 1) * 380);
    const maxActive = () => Math.min(1 + Math.floor((level + 1) / 2), 5, set.cards.length);
    const updHud = () => {
      $('#hScore').textContent = `Score ${score}`; $('#hLevel').textContent = `Level ${level}`;
      $('#hLives').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
    };
    const spawn = () => {
      const c = nextCard(); if (!c) return;
      const el = document.createElement('div');
      el.className = 'meteor'; el.textContent = promptOf(c);
      space.append(el);
      const w = el.offsetWidth, sw = space.clientWidth;
      el.style.left = Math.max(8, Math.random() * (sw - w - 16)) + 'px';
      meteors.push({ c, el, y: -el.offsetHeight - 10, h: el.offsetHeight });
    };
    const loop = (t) => {
      if (over) return;
      raf = requestAnimationFrame(loop);
      if (paused || document.hidden) { last = null; return; }
      const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000);
      last = t;
      sinceSpawn += dt * 1000;
      if ((meteors.length === 0 || (sinceSpawn > spawnGap() && meteors.length < maxActive()))) { spawn(); sinceSpawn = 0; }
      const speed = H() / fallSeconds();
      for (const m of meteors) {
        m.y += speed * dt;
        m.el.style.transform = `translateY(${m.y}px)`;
        if (m.y + m.h >= H() - 10) { hit(m); break; }
      }
    };
    raf = requestAnimationFrame(loop);
    onCleanup(() => { over = true; cancelAnimationFrame(raf); });

    $('#mf').onsubmit = (e) => {
      e.preventDefault();
      if (paused || over) return;
      const v = inp.value;
      if (!v.trim()) return;
      // destroy the lowest meteor that matches
      const target = [...meteors].sort((a, b) => b.y - a.y).find((m) => checkAnswer(v, answerOf(m.c)).ok);
      if (target) {
        meteors = meteors.filter((m) => m !== target);
        target.el.style.setProperty('--pos', `translateY(${target.y}px)`);
        target.el.classList.add('boom');
        setTimeout(() => target.el.remove(), 400);
        score += 10 * level + Math.round((1 - target.y / H()) * 10);
        correct++;
        bumpMastery(target.c, true, 2); save();
        if (correct % 8 === 0) {
          level++;
          const b = document.createElement('div'); b.className = 'level-banner'; b.textContent = `Level ${level}`;
          space.append(b); setTimeout(() => b.remove(), 1400);
        }
        updHud();
        inp.value = '';
      } else {
        inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake');
        inp.select();
      }
    };

    function hit(m) {
      meteors = meteors.filter((x) => x !== m);
      m.el.remove();
      lives--; updHud();
      bump(space, 'quake'); bump($('.ground', space), 'hit');
      missed.set(m.c.id, m.c);
      bumpMastery(m.c, false); save();
      paused = true;
      // make the player retype the answer — it helps it stick
      const ov = document.createElement('div');
      ov.className = 'space-overlay';
      ov.innerHTML = `<div class="q-card"><div class="q-kind"><span>${lives > 0 ? 'Impact! Type the answer to continue' : 'Game over — type the answer to finish'}</span></div>
        <div class="q-prompt" style="font-size:1.2rem;margin:10px 0">${esc(promptOf(m.c))}</div>
        <div class="feedback no" style="margin:0 0 12px"><div class="ans">${esc(answerOf(m.c))}</div></div>
        <form class="write-row" id="rf" autocomplete="off"><input class="input" id="rin" placeholder="Type the answer above" autocapitalize="off" spellcheck="false"><button class="btn primary">OK</button></form></div>`;
      space.append(ov);
      const rin = $('#rin', ov); rin.focus();
      $('#rf', ov).onsubmit = (e) => {
        e.preventDefault();
        if (!checkAnswer(rin.value, answerOf(m.c)).ok) { rin.classList.remove('shake'); void rin.offsetWidth; rin.classList.add('shake'); return; }
        ov.remove();
        if (lives <= 0) return gameOver();
        paused = false; inp.value = ''; inp.focus();
      };
    }
    function pauseToggle() {
      if (over || $('.space-overlay', space)) return;
      paused = true;
      const ov = document.createElement('div');
      ov.className = 'space-overlay';
      ov.innerHTML = `<div class="game-card" style="margin:0"><h2>Paused</h2><div class="row"><button class="btn primary" id="resume">Resume</button><button class="btn" id="quit">Quit</button></div></div>`;
      space.append(ov);
      meteors.forEach((m) => { m.el.style.visibility = 'hidden'; });
      $('#resume', ov).focus();
      $('#resume', ov).onclick = () => { ov.remove(); meteors.forEach((m) => { m.el.style.visibility = ''; }); paused = false; inp.focus(); };
      $('#quit', ov).onclick = () => { ov.remove(); gameOver(); };
    }
    listen(document, 'keydown', (e) => { if (e.key === 'Escape') pauseToggle(); });
    function gameOver() {
      over = true; cancelAnimationFrame(raf);
      const record = set.best.meteor == null || score > set.best.meteor;
      if (record && score > 0) { set.best.meteor = score; save(); }
      const miss = [...missed.values()];
      render(`${modeHeader(set, 'Meteor')}
        <div class="game-card">${record && score > 0 ? '<span class="record">New high score</span>' : ''}<div class="big">${ic('meteor')}</div><div class="score-big" id="msc">0</div>
        <p class="muted">Level ${level} · ${correct} destroyed${set.best.meteor != null ? ` · High score ${set.best.meteor}` : ''}</p>
        ${miss.length ? `<p style="text-align:left;margin-top:16px"><b>Review these</b></p><ul class="summary-list" style="text-align:left">${miss.map((c) => `<li><span class="dot"></span><b>${esc(c.term)}</b><span>${esc(c.def)}</span></li>`).join('')}</ul>` : ''}
        <div class="row"><button class="btn primary lg" id="again">Play again</button><a class="btn lg" href="#/set/${set.id}">Done</a></div></div>`);
      countUp($('#msc'), score);
      if (record && score > 0) confetti();
      $('#again').onclick = play; $('#again').focus();
    }
    updHud();
  }
}

/* ---------------- views: blitz (60s true/false) ---------------- */
function viewBlitz(set) {
  const canPlay = set.cards.some((c) => distractors(set, c, 1).length);
  render(`${modeHeader(set, 'Blitz')}
    <div id="stage"><div class="game-card"><div class="big">${ic('blitz')}</div><h2>60-second Blitz</h2>
      <p class="muted">Is the pair a match? Answer as many as you can in 60 seconds. Streaks multiply your points.</p>
      <p class="small muted">Keys: <b>←</b> or <b>F</b> = false · <b>→</b> or <b>J</b> = true</p>
      ${set.best.blitz != null ? `<p><b>High score: ${set.best.blitz}</b></p>` : ''}
      <div class="row"><button class="btn primary lg" id="start"${canPlay ? '' : ' disabled'}>Start</button></div>
      ${canPlay ? '' : '<p class="small muted">This set needs at least two different definitions.</p>'}</div></div>`);
  if (!canPlay) return;
  $('#start').onclick = play; $('#start').focus();

  function play() {
    const DURATION = 60000;
    let score = 0, streak = 0, right = 0, total = 0, q = null, over = false, raf;
    const misses = new Map();
    const t0 = performance.now();
    $('#stage').innerHTML = `<div class="blitz-card"><div class="match-bar"><span class="timer" id="bt">60.0s</span><span>Score <b id="bs">0</b> <span class="muted small" id="bm"></span></span></div>
      <div class="timebar"><i id="tb" style="width:100%"></i></div>
      <div class="q-card" id="bq"><div class="q-kind"><span>Term</span></div><div class="q-prompt" id="bp"></div><div class="q-kind"><span>Definition</span></div><div class="blitz-pair" id="bd"></div>
      <div class="blitz-btns"><button class="btn bad" id="bf">${ic('x')} False <kbd>←</kbd></button><button class="btn good" id="bT">${ic('check')} True <kbd>→</kbd></button></div></div></div>`;
    const nextQ = () => {
      let c, others;
      do { c = set.cards[Math.floor(Math.random() * set.cards.length)]; others = distractors(set, c, 1); } while (!others.length);
      const truth = Math.random() < 0.5;
      q = { c, truth };
      $('#bp').textContent = c.term;
      $('#bd').textContent = truth ? c.def : others[0];
      bump($('#bd'), 'blitz-swap'); bump($('#bp'), 'blitz-swap');
    };
    const answer = (yes) => {
      if (over || !q) return;
      total++;
      const ok = yes === q.truth;
      const card = $('#bq');
      card.classList.remove('flash-good', 'flash-bad'); void card.offsetWidth;
      card.classList.add(ok ? 'flash-good' : 'flash-bad');
      if (ok) { right++; streak++; score += 10 * Math.min(5, 1 + Math.floor(streak / 4)); }
      else { streak = 0; misses.set(q.c.id, q.c); }
      const mult = Math.min(5, 1 + Math.floor(streak / 4));
      $('#bs').textContent = score;
      $('#bm').innerHTML = mult > 1 ? `<span class="streak">×${mult} streak</span>` : '';
      nextQ();
    };
    $('#bf').onclick = () => answer(false);
    $('#bT').onclick = () => answer(true);
    listen(document, 'keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'f') answer(false);
      if (k === 'arrowright' || k === 'j') answer(true);
    });
    const tick = () => {
      if (over) return;
      const left = Math.max(0, DURATION - (performance.now() - t0));
      $('#bt').textContent = fmtTime(left);
      const tb = $('#tb'); tb.style.width = (left / DURATION) * 100 + '%'; tb.classList.toggle('low', left < 10000);
      if (left <= 0) return end();
      raf = requestAnimationFrame(tick);
    };
    onCleanup(() => { over = true; cancelAnimationFrame(raf); });
    nextQ(); tick();
    function end() {
      over = true;
      const record = set.best.blitz == null || score > set.best.blitz;
      if (record && score > 0) { set.best.blitz = score; save(); }
      const miss = [...misses.values()];
      if (record && score > 0) confetti();
      $('#stage').innerHTML = `<div class="game-card">${record && score > 0 ? '<span class="record">New high score</span>' : ''}<div class="big">${ic('blitz')}</div><div class="score-big" id="bsc">0</div><p class="muted" style="margin:0">points</p>
        <p class="muted">${right} / ${total} correct${total ? ` (${Math.round((right / total) * 100)}%)` : ''}${set.best.blitz != null ? ` · High score ${set.best.blitz}` : ''}</p>
        ${miss.length ? `<p style="text-align:left;margin-top:16px"><b>You mixed these up</b></p><ul class="summary-list" style="text-align:left">${miss.map((c) => `<li><span class="dot"></span><b>${esc(c.term)}</b><span>${esc(c.def)}</span></li>`).join('')}</ul>` : ''}
        <div class="row"><button class="btn primary lg" id="again">Play again</button><a class="btn lg" href="#/set/${set.id}">Done</a></div></div>`;
      countUp($('#bsc'), score);
      $('#again').onclick = () => { cleanups.forEach((f) => f()); cleanups = []; play(); };
      $('#again').focus();
    }
  }
}

/* ---------------- views: about / 404 ---------------- */
function viewAbout() {
  render(`<div class="prose"><h1>About FlipDeck</h1>
    <p>FlipDeck is a free, open-source study tool. It has no ads, no accounts, no paywall, and no tracking.</p>
    <ul>
      <li><b>Private by design.</b> Your sets are stored in your browser (localStorage). Nothing is sent to a server.</li>
      <li><b>Share without servers.</b> Share links contain the whole set inside the link itself.</li>
      <li><b>Works offline.</b> After your first visit, FlipDeck works without an internet connection, and you can install it to your home screen.</li>
      <li><b>Bring your cards.</b> Paste exported text from Quizlet, Excel or Google Sheets, or import .json / .csv / .txt files.</li>
      <li><b>Back up often.</b> Clearing browser data deletes your sets. Use “Back up all sets” on the home page to save a file you can import anywhere.</li>
    </ul>
    <h2>Study modes</h2>
    <ul>
      <li><b>Flashcards</b>: flip, star and sort cards into “know it” and “still learning”.</li>
      <li><b>Learn</b>: adaptive rounds that start with multiple choice and move to typed answers.</li>
      <li><b>Test</b>: a graded practice test with true/false, multiple-choice and written questions.</li>
      <li><b>Match</b>: clear the board of term–definition pairs against the clock.</li>
      <li><b>Meteor</b>: type answers to destroy falling meteors.</li>
      <li><b>Blitz</b>: 60 seconds of rapid-fire true/false.</li>
    </ul>
    <h2>Keyboard shortcuts</h2>
    <p class="muted">Flashcards: Space flip · ← still learning · → know it · S star · Z undo. Learn: 1–4 pick an answer · Enter continue. Blitz: ←/F false · →/J true. Meteor: Esc pause.</p>
    <p><a class="btn primary" href="#/">Back to my sets</a></p></div>`);
}
function viewNotFound() {
  render(`<div class="game-card"><div class="big">${ic('search')}</div><h2>Set not found</h2><p class="muted">It may have been deleted, or it was saved in a different browser.</p><div class="row"><a class="btn primary" href="#/">Go to my sets</a></div></div>`);
}

/* ---------------- boot ---------------- */
// keep tabs in sync if the user has FlipDeck open twice
window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) { state = loadState(); } });
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
route();
