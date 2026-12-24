{
const $ = id => document.getElementById(id), body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const BULBS = ['#ff5a5f', '#ffd35c', '#5ed39b', '#6db7ff', '#ff9a4d'];

/* ---------- real 3D presents ---------- */
// Fetched while they choose a song. Anything that goes wrong just means the pictures are used instead.
let load3d = null, real = null, rocker = null;
const get3d = () => load3d ??= calm || navigator.connection?.saveData ? Promise.resolve(null) : import('./3d/present.js').then(m => { m.cue.on = (name, v) => { if (name === 'shake') Music.dip?.(v + 1300); Sfx[name](v); }; return m; }).catch(e => { console.warn('No 3D here, using pictures.', e); return null; });
async function ready3d(i) {
  try { return await Promise.race([get3d().then(async m => m && await m.prepare(i) ? m : null), new Promise(r => setTimeout(r, 2500, null))]); }
  catch (e) { console.warn('No 3D here, using pictures.', e); return null; }
}
function end3d() { rocker?.stop(); rocker = null; real?.unmount(); real = null; body.classList.remove('three', 'boom'); }

/* ---------- the pile ---------- */
// The pictures are rendered from 3D models (see the art folder). For each present: how high its opening is and half its width, as fractions of the picture.
const PRESENTS = [[.491, .35], [.639, .288], [.421, .355], [.534, .335], [.453, .341], [.547, .309], [.604, .317], [.566, .315], [.45, .355]];
// Which present stands where: [present, centre %, bottom %, width %], back row first
const PILE = [[1, 21, 8, 39], [6, 78, 9, 39], [7, 50, 8, 42], [3, 0, 3, 40], [5, 99, 4, 38], [4, 36, 1, 38], [2, 66, .5, 41], [0, 17, -2, 42], [8, 88, -2, 40]];
const SPARKS = [[73.5, 88.4], [18.6, 87], [85.5, 81.7], [41.2, 86.1], [69.7, 74], [19.9, 69.7], [33.8, 68.7], [76.7, 64.9], [25.9, 57.5], [72.4, 54.9], [40, 49.9], [47.4, 43.3], [44.6, 33], [50.8, 28.6]];
$('grove').insertAdjacentHTML('beforeend',
  // Lights that blink together share one layer, so a phone animates three things instead of fourteen.
  [0, 1, 2].map(g => `<b class="glints" style="--d:${-g * 1.07}s">${SPARKS.filter((_, i) => i % 3 === g).map(([x, y]) => `<i class="spark" style="left:${x}%;top:${y * .977}%"></i>`).join('')}</b>`).join('') +
  PILE.map(([i, x, y, w]) => `<div class="p" id="p${i}" style="left:${x}%;bottom:${y}%;width:${w}%"><img src="img/gift${i}g.webp" alt=""><img src="img/gift${i}s.webp" alt=""></div>`).join(''));

// Now and then a present can't keep still, and any of them hops when it's touched.
function hop(p) {
  const pic = p?.lastElementChild; if (calm || !pic || pic.getAnimations().length || p.classList.contains('gone')) return;
  pic.animate([{ scale: '1 1', translate: '0 0', rotate: '0deg' }, { scale: '1.09 .88', translate: '0 0', offset: .16 }, { scale: '.94 1.09', translate: '0 -13%', rotate: '-5deg', offset: .4 }, { scale: '.97 1.04', translate: '0 -9%', rotate: '4deg', offset: .55 }, { scale: '1.08 .9', translate: '0 0', rotate: '0deg', offset: .74 }, { scale: '.98 1.03', offset: .88 }, { scale: '1 1', translate: '0 0', rotate: '0deg' }], { duration: 820, easing: 'ease-in-out' });
}
setInterval(() => { if (['name', 'music'].includes(body.dataset.state) && !body.classList.contains('asleep') && !$('picker').open && !document.hidden) hop($('p' + Math.floor(Math.random() * PRESENTS.length))); }, 1900);
$('grove').addEventListener('pointerdown', e => { const p = e.target.closest('.p'); if (p) { navigator.vibrate?.(8); hop(p); } });
// The title falls into place letter by letter.
$('greeting').ariaLabel = $('greeting').textContent; let nth = 0;
$('greeting').innerHTML = $('greeting').textContent.split(' ').map(w => `<span class="word" aria-hidden="true">${[...w].map(l => `<i style="--n:${nth++}">${l}</i>`).join('')}</span>`).join(' ');

function hang() {
  const w = innerWidth, n = Math.max(1, Math.round(w / 380)), span = w / n, sag = w < 740 ? 34 : 70, el = document.querySelector('.lights');
  const defs = BULBS.map((c, i) => `<radialGradient id="b${i}" cx=".4" cy=".45" r=".7"><stop stop-color="#fff"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".75"/></radialGradient><radialGradient id="h${i}"><stop stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
  let wire = 'M0 4', bulbs = '';
  for (let s = 0; s < n; s++) {
    wire += `Q${(s + .5) * span} ${4 + sag * 1.3} ${(s + 1) * span} 4`;
    for (let k = 0; k < 7; k++) {
      const t = (k + .5) / 7, c = (s * 7 + k) % 5;
      bulbs += `<g transform="translate(${(s + t) * span} ${4 + 2 * t * (1 - t) * sag * 1.3}) rotate(${(t - .5) * 22})"><circle cy="13" r="21" fill="url(#h${c})"/><path fill="#0c211d" d="M-3-2h6v7h-6z"/><path fill="url(#b${c})" d="M0 21C-8 14-6 5 0 5s8 9 0 16"/></g>`;
    }
  }
  el.innerHTML = `<defs>${defs}</defs><path d="${wire}" fill="none" stroke="#0c211d" stroke-width="2.5"/>${bulbs}`;
}
hang();

/* ---------- lights around the name and question windows ---------- */
// Bulbs sit on the middle of the border, evenly spaced, pointing outwards.
function trim(layer, panel, outline) {
  const lay = () => {
    const w = panel.offsetWidth, h = panel.offsetHeight; if (!w) return;
    const { pts, closed } = outline(w, h), legs = [];
    for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; legs.push([a, b, Math.hypot(b[0] - a[0], b[1] - a[1])]); }
    const total = legs.reduce((s, l) => s + l[2], 0), n = Math.max(5, Math.round(total / 31 / 5) * 5);
    const lit = ['', '', ''];
    layer.innerHTML = Array.from({ length: n }, (_, i) => {
      let d = (i + .5) / n * total, k = 0; while (d > legs[k][2] && k < legs.length - 1) d -= legs[k++][2];
      const [a, b, len] = legs[k], t = d / len;
      const place = `--c:${BULBS[i % 5]};transform:translate(${(a[0] + (b[0] - a[0]) * t).toFixed(1)}px,${(a[1] + (b[1] - a[1]) * t).toFixed(1)}px) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(3)}rad)`;
      lit[i % 3] += `<u style="${place}"></u>`;
      return `<i style="${place}"></i>`;
    }).join('') + lit.map((g, k) => `<b style="--d:${-k * .6}s">${g}</b>`).join('');
  };
  new ResizeObserver(lay).observe(panel); return lay;
}
trim($('nameBulbs'), $('nameForm'), (w, h) => ({ closed: true, pts: [[20, 8], [w - 20, 8], [w - 8, 20], [w - 8, h - 20], [w - 20, h - 8], [20, h - 8], [8, h - 20], [8, 20]] }));
const tagLights = trim($('tagBulbs'), $('askForm'), (w, h) => { // open at the bottom, where the window meets the present
  const g = $('gift').offsetWidth, n = g * (parseFloat($('gift').style.getPropertyValue('--half')) || .33) * .62, y = h - g * .2;
  return { closed: false, pts: [[w / 2 - n, h - 8], [8, y - 4], [8, 51], [51, 8], [w - 51, 8], [w - 8, 51], [w - 8, y - 4], [w / 2 + n, h - 8]] };
});

trim($('frameBulbs'), $('frame'), (w, h) => { const m = $('screen').offsetLeft / 2; return { closed: true, pts: [[m + 10, m], [w - m - 10, m], [w - m, m + 10], [w - m, h - m - 10], [w - m - 10, h - m], [m + 10, h - m], [m, h - m - 10], [m, m + 10]] }; });

/* ---------- the room wakes up when a song is chosen ---------- */
const SPRING = getComputedStyle(document.documentElement).getPropertyValue('--spring').trim() || 'ease-out';
function wake() {
  if (!body.classList.contains('asleep')) return;
  body.classList.remove('asleep');
  PILE.forEach(([i], k) => $('p' + i).animate([{ translate: '0 -70%', opacity: 0 }, { opacity: 1, offset: .16 }, { translate: '0 0', opacity: 1 }], { duration: 1000, delay: 260 + k * 75, easing: SPRING, fill: 'backwards' }));
  $('nameForm').animate([{ transform: 'translateY(60px) scale(.9)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }], { duration: 950, delay: 760, easing: SPRING, fill: 'backwards' });
}
if (window.SONGS?.length && !calm) { body.classList.add('asleep'); document.addEventListener('songchosen', wake, { once: true }); }

// The welcome: the title steps out, the tree settles into its place, then the songs come up.
$('begin').onclick = async () => {
  $('begin').disabled = true;
  if (!calm) await Promise.all(['greeting', 'begin'].map(id => $(id).animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-18px)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished));
  const a = $('grove').getBoundingClientRect(); body.dataset.state = 'name'; const b = $('grove').getBoundingClientRect();
  $('greeting').getAnimations().forEach(x => x.cancel()); // it's needed again at the end
  if (!calm) $('grove').animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.45,0,.15,1)' });
  Music.menu?.(); setTimeout(get3d, 700);
};

/* ---------- sparks from the fire, and confetti ---------- */
const canvas = $('snow'), ctx = canvas.getContext('2d');
let W, H, flakes = [], bits = [], last = 0;
function size() {
  const d = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  flakes = Array.from({ length: Math.min(60, W / 13) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 1.3, p: Math.random() * 7 }));
}
function frame(t) {
  const dt = Math.min((t - last) / 1000, .05); last = t;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#ffc878'; ctx.globalAlpha = .75; ctx.beginPath();
  for (const f of flakes) {
    f.y -= (7 + f.r * 9) * dt; f.x += Math.sin(t / 1400 + f.p) * 14 * dt;
    if (f.y < -5) { f.y = H + 5; f.x = Math.random() * W; }
    ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 7);
  }
  ctx.fill(); ctx.globalAlpha = 1;
  for (const b of bits) {
    b.vy += 620 * dt; b.vx *= 1 - dt; b.vy *= 1 - dt * .8; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.scale(1, Math.cos(b.a * 2)); ctx.fillStyle = b.c; ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
  bits = bits.filter(b => b.y < H + 20);
  requestAnimationFrame(frame);
}
let oldW = innerWidth;
addEventListener('resize', () => { if (innerWidth !== oldW) { oldW = innerWidth; hang(); } if (!calm) size(); });
if (!calm) { size(); requestAnimationFrame(frame); }
function confetti(from = document.querySelector('.front')) {
  if (calm) return;
  const r = from.getBoundingClientRect();
  for (let i = 0; i < (W < 740 ? 90 : 150); i++) bits.push({
    x: r.left + r.width * (.2 + Math.random() * .6), y: r.top + r.height * .45, vx: (Math.random() - .5) * 900,
    vy: -500 - Math.random() * 900, a: Math.random() * 7, s: (Math.random() - .5) * 14, c: BULBS[i % 5] });
}

/* ---------- locked videos and photos ---------- */
const fetched = new Map(), urls = [];
// Downloads a locked file once, reporting how much has arrived.
function download(file) {
  if (fetched.has(file)) return fetched.get(file);
  const job = { done: 0, watch: null };
  job.data = (async () => {
    const r = await fetch(file); if (!r.ok) throw new Error('Download failed: ' + r.status);
    const total = +r.headers.get('content-length'), parts = [], reader = r.body.getReader(); let got = 0;
    for (let c; !(c = await reader.read()).done;) { parts.push(c.value); got += c.value.length; job.done = total ? Math.min(1, got / total) : 0; job.watch?.(job.done); }
    return new Blob(parts).arrayBuffer();
  })();
  job.data.catch(() => fetched.delete(file)); // a failed download can be tried again
  fetched.set(file, job); return job;
}
async function unlockBlob(m) {
  const data = await download(m.file).data, raw = Uint8Array.from(atob(m.key), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12))], { type: m.type });
}
const blobUrl = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };
const unlockFile = async m => blobUrl(await unlockBlob(m));
function showVideo(m) {
  const screen = $('screen'), wait = make('p', { className: 'loading', textContent: 'Unwrapping your video…' }); screen.replaceChildren(wait);
  const job = download(m.file); job.watch = n => { if (n) wait.textContent = `Unwrapping your video… ${Math.round(n * 100)}%`; };
  unlockFile(m).then(src => {
    if (!wait.isConnected) return; // they closed the present first
    const v = make('video', { controls: true, playsInline: true, preload: 'auto', src: src + '#t=0.001' });
    screen.replaceChildren(v); if (body.dataset.state === 'open') v.play().catch(() => {}); // if the browser blocks it, the play button is there
  }).catch(e => {
    console.error(e); if (!wait.isConnected) return;
    const b = make('button', { type: 'button', textContent: 'Try again' }); b.onclick = () => showVideo(m);
    wait.textContent = 'The video didn’t load. Check your connection.'; screen.append(b);
  });
}

/* ---------- opening the present ---------- */
let friend = null, tries = 0, extra = null;
const say = (id, text) => { $(id).textContent = text; };
function shake(id) { const t = $(id); t.classList.remove('no'); void t.offsetWidth; t.classList.add('no'); }
const present = () => friend.vault % PRESENTS.length;
const touch = matchMedia('(pointer: coarse)').matches;
const nextFrame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

// Put the phone keyboard away before anything moves, so the screen isn't resizing mid-flight.
async function keyboardAway() {
  document.activeElement.blur();
  const v = window.visualViewport;
  for (let i = 0; touch && v && i < 14 && innerHeight - v.height * v.scale > 120; i++) await new Promise(r => setTimeout(r, 50));
  scrollTo(0, 0);
}

// The friend's present leaves its place in the pile and glides to the centre.
async function pick() {
  const i = present(), gift = $('gift'), pic = s => gift.querySelector('.' + s);
  gift.style.setProperty('--rim', PRESENTS[i][0]); gift.style.setProperty('--half', PRESENTS[i][1]);
  pic('closed').src = `img/gift${i}.webp`; pic('back').src = `img/gift${i}b.webp`; pic('front').src = `img/gift${i}f.webp`; pic('lid').src = `img/gift${i}l.webp`;
  // Have every picture ready first: nothing loads or decodes while it moves.
  const [three] = await Promise.all([ready3d(i), ...['closed', 'back', 'front', 'lid'].map(s => pic(s).decode().catch(() => {})), keyboardAway()]);
  if (three?.mount($('body'), i)) { real = three; body.classList.add('three'); }
  const chosen = $('p' + i); $('nameForm').getAnimations().forEach(a => a.finish()); chosen.getAnimations({ subtree: true }).forEach(a => a.finish());
  navigator.vibrate?.(12);
  // It stirs before it flies.
  if (!calm) await chosen.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '-5deg', translate: '0 -3%' }, { rotate: '5deg', translate: '0 -6%' }, { rotate: '-3deg', translate: '0 -3%' }, { rotate: '0deg', translate: '0 0' }], { duration: 420, easing: 'ease-in-out' }).finished;
  const from = chosen.getBoundingClientRect(), to = gift.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2, k = from.width / to.width;
  if (!calm) {
    const go = (el, start, easing) => el.animate([{ transform: start }, { transform: 'none' }], { duration: 1500, easing, fill: 'both' });
    const moves = [go(gift, `translateY(${y}px)`, 'cubic-bezier(.4,0,.1,1)'), go($('drift'), `translateX(${x}px)`, 'cubic-bezier(.6,0,.2,1)'), go($('body'), `scale(${k})`, 'cubic-bezier(.55,0,.15,1)')];
    moves.forEach(m => m.pause());
    body.dataset.state = 'pick'; $('p' + i).classList.add('gone');
    await nextFrame(); // let the first frame settle, then set off together
    const t = document.timeline.currentTime; moves.forEach(m => { m.play(); m.startTime = t; }); real?.fly(1500);
    await Promise.all(moves.map(m => m.finished)); moves.forEach(m => m.cancel()); getComputedStyle(gift).transform; // reading it lets the next glide start from here instead of jumping
  } else { body.dataset.state = 'pick'; $('p' + i).classList.add('gone'); }
  body.dataset.state = 'ask'; $('tag').hidden = false; tagLights(); real?.lift();
  // On a small phone, or with a long question, let the present sink further so the whole tag fits.
  const size = gift.offsetHeight, top = gift.offsetTop + size * (1.11 - PRESENTS[i][0]) + $('stage').offsetHeight * .2 - $('tag').offsetHeight;
  gift.style.setProperty('--sink', Math.min(Math.max(0, 28 - top), size * .4) + 'px');
  if (!touch) $('askInput').focus({ preventScroll: true }); // on phones the keyboard waits for a tap
}
function putBack() {
  end3d();
  if (friend) $('p' + present()).classList.remove('gone');
  friend = null; $('tag').hidden = true; $('tag').classList.remove('no');
  $('nameInput').value = $('askInput').value = ''; say('nameNote', ''); say('askNote', '');
  body.dataset.state = 'name'; scrollTo(0, 0); if (!touch) $('nameInput').focus({ preventScroll: true });
}
async function busy(form, work) {
  const b = form.querySelector('[type=submit]');
  if (b.disabled) return;
  b.disabled = true;
  try { await work(); }
  catch (e) { console.error(e); say(form.id === 'nameForm' ? 'nameNote' : 'askNote', 'The present got stuck. Reload the page and try again.'); }
  finally { b.disabled = false; }
}

$('nameForm').onsubmit = e => {
  e.preventDefault();
  busy(e.target, async () => {
    const typed = Gift.squash($('nameInput').value);
    if (!typed) return say('nameNote', 'Type your name so I can find your present.');
    const d = await Gift.derive('name:' + typed, GIFTS.salt), found = GIFTS.names[d.id];
    if (!found) { shake('nameForm'); return say('nameNote', 'No present under that name. Try your nickname or full name.'); }
    friend = await Gift.unlock(found, d.key); tries = 0;
    if (friend.soon) download(friend.soon); // still locked, but it's here by the time they've answered
    say('nameNote', ''); say('askNote', ''); $('askInput').value = '';
    $('hello').textContent = `Hi ${friend.name}! Prove it’s you`;
    $('question').textContent = friend.question;
    await pick();
  });
};
$('notMe').onclick = putBack;

$('askForm').onsubmit = e => {
  e.preventDefault();
  busy(e.target, async () => {
    const typed = Gift.answer($('askInput').value);
    if (!typed) return say('askNote', 'Type your answer first.');
    const vault = GIFTS.vaults[friend.vault], { key } = await Gift.derive(friend.secret + typed, GIFTS.salt);
    let raw = null;
    for (const k of vault.keys) { try { raw = await Gift.unlock(k, key); break; } catch { /* not this answer */ } }
    if (!raw) {
      shake('tag'); tries++;
      return say('askNote', tries > 1 && friend.hint ? `Hint: ${friend.hint}` : 'That’s not it. Have another go.');
    }
    const content = await Gift.unlock(vault.content, Uint8Array.from(atob(raw), c => c.charCodeAt(0)));
    fill(content);
    await keyboardAway();
    body.dataset.state = 'burst';
    if (real) await real.burst(() => navigator.vibrate?.(30), () => { body.classList.add('boom'); navigator.vibrate?.([20, 40, 60]); confetti($('body')); });
    else { await wait(250); Sfx.pop(); navigator.vibrate?.([15, 60, 25]); confetti(); await wait(720); }
    body.dataset.state = 'open'; end3d(); $('reveal').hidden = false; scrollTo(0, 0);
    $('wish').focus({ preventScroll: true });
    if ($('screen').querySelector('iframe')) Music.hush(); // YouTube can't tell us when it starts, so stop the song first
    $('screen').querySelector('video')?.play().catch(() => {}); // if the browser blocks it, the play button is there
  });
};

/* ---------- what's inside ---------- */
const make = (tag, props) => Object.assign(document.createElement(tag), props);
function fill(c) {
  $('pair').hidden = true;
  extra = c.gift || c.video ? { file: c.gift, note: c.note, seen: false } : null; // no gift: straight to the ending
  const only = c.message.trim(), short = only && only.length < 60 && !only.includes('\n'); // a one-line wish is the heading itself
  $('wish').textContent = short ? only : `Merry Christmas, ${c.name}!`;
  $('screen').replaceChildren();
  $('frame').hidden = !c.video;
  if (c.video) {
    const yt = typeof c.video === 'string' && c.video.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
    if (yt) $('screen').append(make('iframe', { referrerPolicy: 'strict-origin-when-cross-origin', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, title: 'Your Christmas video', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&playsinline=1` }));
    else if (c.video.file) showVideo(c.video);
    else $('screen').append(make('video', { controls: true, playsInline: true, preload: 'auto', src: c.video + '#t=0.001' }));
  }
  $('letter').replaceChildren(
    ...(short ? '' : only).split(/\n\s*\n/).filter(Boolean).map(t => make('p', { textContent: t.trim() })),
    ...(c.from ? [make('p', { className: 'from', textContent: `Love, ${c.from}` })] : []));
  $('letter').hidden = !only; $('letter').classList.toggle('signed', !!short); // a one-line wish only needs a signature
  $('more').replaceChildren(...c.more.map(m => {
    const s = make('section', {});
    if (m.title) s.append(make('h3', { textContent: m.title }));
    const load = (el, f) => { s.append(el); if (f.file) unlockFile(f).then(u => { el.src = u; }).catch(console.error); else el.src = f; };
    if (m.photo) load(make('img', { alt: m.title || 'A photo for you' }), m.photo);
    if (m.audio) load(make('audio', { controls: true }), m.audio);
    if (m.text) s.append(make('p', { textContent: m.text }));
    if (m.link) s.append(make('a', { href: m.link, textContent: m.linkText || m.link, target: '_blank', rel: 'noopener' }));
    return s;
  }));
}

/* ---------- the second present, after the video ---------- */
// Fetched once the video is in, so the two don't compete for the connection.
const prize = () => extra.blob ??= unlockBlob(extra.file).catch(e => { extra && (extra.blob = null); throw e; });
$('screen').addEventListener('playing', () => { if (extra?.file) prize().catch(() => {}); }, true);
$('screen').addEventListener('ended', async e => {
  if (extra?.file && extra.seen) return $('pair').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); // a replay: bring the buttons into view
  if (!extra) return;
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
  else if (e.target.webkitDisplayingFullscreen) e.target.webkitExitFullscreen();
  await wait(500); showExtra();
}, true);

// A few words first, if there are any; Proceed leads on to the present.
function showNote() {
  $('chest').hidden = $('prize').hidden = $('choose').hidden = $('after').hidden = true; $('extra').classList.remove('done');
  $('extraTitle').textContent = ''; say('extraNote', extra.note); $('extra').classList.add('words'); $('proceed').hidden = false;
  $('extra').hidden = false; $('reveal').inert = true; body.classList.add('more-to-come');
  $('proceed').focus({ preventScroll: true });
}
$('proceed').onclick = () => { extra.note = ''; showExtra(); };
async function showExtra() {
  if (!extra || (extra.file && extra.seen) || body.dataset.state !== 'open') return;
  if (extra.note) { $('screen').querySelector('video')?.pause(); return showNote(); }
  extra.seen = true; $('screen').querySelector('video')?.pause();
  $('proceed').hidden = true; $('extra').classList.remove('words');
  if (!extra.file) { // nothing more to unwrap: just the two buttons
    $('chest').hidden = $('prize').hidden = $('extraLink').hidden = true; $('extraTitle').textContent = 'Merry Christmas!'; say('extraNote', '');
    $('extra').hidden = false; $('reveal').inert = true; body.classList.add('more-to-come');
    return finish(false);
  }
  const i = (present() + 4) % PRESENTS.length, box = $('chest'), pic = s => box.querySelector('.c-' + s);
  box.style.setProperty('--rim', PRESENTS[i][0]);
  for (const [s, f] of [['closed', ''], ['back', 'b'], ['front', 'f'], ['lid', 'l']]) pic(s).src = `img/gift${i}${f}.webp`;
  const [three] = await Promise.all([ready3d(i), ...['closed', 'back', 'front', 'lid'].map(s => pic(s).decode().catch(() => {}))]);
  $('extraTitle').textContent = 'Now time for your actual present'; say('extraNote', 'Tap the box to open it');
  $('prize').replaceChildren(); $('prize').hidden = $('choose').hidden = $('after').hidden = $('extraLink').hidden = true; $('extra').classList.remove('done');
  box.hidden = false; box.disabled = false; box.className = 'chest';
  $('extra').hidden = false; $('reveal').inert = true; body.classList.add('more-to-come');
  if (three?.mount(box, i, { shade: 1 })) {
    real = three; body.classList.add('three'); say('extraNote', 'Drag to spin it, tap to open it');
    real.drop().then(() => { if (real) rocker = real.rock(box); });
  }
  box.focus({ preventScroll: true });
}
function finish(kept) { // the menu once they've accepted or declined
  $('choose').hidden = true; $('after').hidden = $('pair').hidden = false; // the same two buttons wait under the video
  document.querySelectorAll('.replay').forEach(b => { b.hidden = $('frame').hidden; }); $('extra').classList.add('done');
  const { link, linkText } = extra.file ?? {};
  if (kept && link) { $('extraLink').hidden = false; $('extraLink').href = link; $('extraLink').textContent = linkText; }
  (kept && link ? $('extraLink') : $('after').querySelector('.enjoy')).focus({ preventScroll: true });
}
function hideExtra() { $('extra').hidden = true; $('reveal').inert = false; body.classList.remove('more-to-come'); }

$('chest').onclick = async e => {
  const box = $('chest'); if (real && (!rocker || (e.detail && rocker.dragged()))) return; // still landing, or they were only turning it
  box.disabled = true;
  try {
    const slow = setTimeout(() => say('extraNote', 'Untying the ribbon…'), 250);
    const blob = await prize().finally(() => clearTimeout(slow));
    const img = make('img', { alt: 'Your present', src: blobUrl(blob) }); await img.decode();
    extra.ready = blob; say('extraNote', '');
    if (real) {
      rocker.stop(); await real.open(() => { navigator.vibrate?.([20, 40, 60]); confetti(box); }); await real.sink(); end3d();
    } else { box.classList.add('open'); Sfx.pop(); navigator.vibrate?.([15, 60, 25]); await wait(420); confetti(box); await wait(480); }
    box.hidden = true; $('extraTitle').textContent = 'This one’s yours';
    $('prize').replaceChildren(img); $('prize').style.setProperty('--pic', `url("${img.src}")`); $('prize').classList.add('lit'); $('prize').hidden = $('choose').hidden = false;
    const { link } = extra.file; // a gift that lives on another page: Accept is the way there
    $('accept').hidden = !!link; $('acceptLink').hidden = !link; if (link) $('acceptLink').href = link;
    (link ? $('acceptLink') : $('accept')).focus({ preventScroll: true });
  } catch (e) { console.error(e); say('extraNote', 'It didn’t load. Check your connection and tap the box again.'); box.disabled = false; }
};

// iPhones only put a picture in Photos through the share sheet; everywhere else a download does it.
const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function save(blob) {
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[blob.type] ?? 'jpg';
  const file = new File([blob], `christmas-present.${ext}`, { type: blob.type });
  if (apple && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
  const a = make('a', { href: $('prize').querySelector('img').src, download: file.name }); body.append(a); a.click(); a.remove();
}
$('accept').onclick = async () => {
  $('accept').disabled = true;
  try {
    await save(extra.ready);
    $('extraTitle').textContent = 'It’s yours. Enjoy!';
    say('extraNote', 'Not in your photos or downloads? Press and hold the picture to save it.');
    finish(true);
  } catch (e) {
    if (e.name !== 'AbortError') { console.error(e); say('extraNote', 'That didn’t save. Press and hold the picture to save it.'); } // AbortError: they closed the share sheet
  } finally { $('accept').disabled = false; }
};
$('acceptLink').onclick = () => setTimeout(() => { // the link opens by itself; this is what's waiting when they come back
  $('extraTitle').textContent = 'It’s yours. Enjoy!'; say('extraNote', 'Press and hold the picture to save it.'); finish(true);
}, 300);
$('decline').onclick = async () => {
  $('choose').hidden = true; $('extraTitle').textContent = ''; say('extraNote', ''); $('prize').classList.remove('lit');
  if (!calm) await shred($('prize').querySelector('img'));
  $('prize').hidden = true; $('prize').replaceChildren(); extra.ready = null;
  $('extraTitle').textContent = 'Fairs'; finish(false);
};
// The picture feeds down through a slot and comes out underneath in strips.
async function shred(img) {
  const r = img.getBoundingClientRect(), k = Math.min(1, innerHeight * .36 / r.height), w = r.width * k, h = r.height * k, n = 14;
  const paper = make('img', { src: img.src, alt: '' }), above = make('div', { className: 'above' }), slot = make('i', { className: 'slot' }), below = make('div', { className: 'below' });
  above.append(paper);
  const strips = Array.from({ length: n }, (_, i) => {
    const s = make('i', {}); s.style.cssText = `left:${i / n * 100}%;width:${100 / n}%;background:url("${img.src}") ${i / (n - 1) * 100}% 0/${n * 100}% 100%`;
    below.append(s); return s;
  });
  $('prize').style.cssText = `width:${w}px;height:${h * 2 + 26}px`; above.style.height = below.style.height = h + 'px';
  $('prize').replaceChildren(above, slot, below);
  const feed = { duration: 1700, easing: 'linear', fill: 'both' };
  slot.animate([{ transform: 'none' }, { transform: 'translateX(1.5px)' }, { transform: 'translateX(-1.5px)' }, { transform: 'none' }], { duration: 90, iterations: 19 });
  strips.forEach(s => s.animate([{ transform: `translateY(${-h}px)` }, { transform: 'none' }], feed));
  await paper.animate([{ transform: 'none' }, { transform: `translateY(${h}px)` }], feed).finished;
  below.classList.add('loose');
  await Promise.all(strips.map(s => s.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .6 }, { transform: `translate(${(Math.random() - .5) * 90}px,${innerHeight * .5}px) rotate(${(Math.random() - .5) * 70}deg)`, opacity: 0 }],
    { duration: 700 + Math.random() * 500, delay: Math.random() * 160, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }).finished));
  $('prize').style.cssText = '';
}
// Back to the tree with only the songs: no name box, nothing left to open.
const enjoy = () => {
  hideExtra(); clearAway(); $('p' + present()).classList.remove('gone'); friend = extra = null; $('tag').hidden = true;
  body.dataset.state = 'music'; scrollTo(0, 0);
  $('pickTitle').textContent = 'Enjoy the music'; $('pickNote').textContent = 'Your present’s open. Stay as long as you like.';
  Music.resume(); Music.menu?.();
};
function replay() {
  hideExtra(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  const v = $('screen').querySelector('video'); if (v) { v.currentTime = 0; v.play().catch(() => {}); } // still loading? It starts by itself
}
document.querySelectorAll('.enjoy').forEach(b => { b.onclick = enjoy; });
document.querySelectorAll('.replay').forEach(b => { b.onclick = replay; });
function clearAway() { urls.splice(0).forEach(u => URL.revokeObjectURL(u)); $('screen').replaceChildren(); $('reveal').hidden = true; }
$('extraDone').onclick = () => { hideExtra(); $('again').focus({ preventScroll: true }); };

$('again').onclick = () => {
  if (extra && !extra.seen) return showExtra(); // skipped the video? They still get their present
  extra = null;
  clearAway(); Music.resume(); putBack();
};
}
