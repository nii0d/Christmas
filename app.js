{
const $ = id => document.getElementById(id), body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const BULBS = ['#ff5a5f', '#ffd35c', '#5ed39b', '#6db7ff', '#ff9a4d'];

/* ---------- the pile ---------- */
// The pictures are rendered from 3D models (see the art folder). For each present: how high its opening is and half its width, as fractions of the picture.
const PRESENTS = [[.491, .35], [.639, .288], [.421, .355], [.534, .335], [.453, .341], [.547, .309], [.604, .317], [.566, .315], [.45, .355]];
// Which present stands where: [present, centre %, bottom %, width %], back row first
const PILE = [[1, 21, 8, 39], [6, 78, 9, 39], [7, 50, 8, 42], [3, 0, 3, 40], [5, 99, 4, 38], [4, 36, 1, 38], [2, 66, .5, 41], [0, 17, -2, 42], [8, 88, -2, 40]];
const SPARKS = [[73.5, 88.4], [18.6, 87], [85.5, 81.7], [41.2, 86.1], [69.7, 74], [19.9, 69.7], [33.8, 68.7], [76.7, 64.9], [25.9, 57.5], [72.4, 54.9], [40, 49.9], [47.4, 43.3], [44.6, 33], [50.8, 28.6]];
$('grove').insertAdjacentHTML('beforeend',
  SPARKS.map(([x, y], i) => `<i class="spark" style="left:${x}%;top:${y * .977}%;--d:${-(i * 1.37 % 3.2)}s"></i>`).join('') +
  PILE.map(([i, x, y, w]) => `<div class="p" id="p${i}" style="left:${x}%;bottom:${y}%;width:${w}%"><img src="img/gift${i}g.webp" alt=""><img src="img/gift${i}s.webp" alt=""></div>`).join(''));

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
function confetti() {
  if (calm) return;
  const r = document.querySelector('.front').getBoundingClientRect();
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
async function unlockFile(m) {
  const data = await download(m.file).data, raw = Uint8Array.from(atob(m.key), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const url = URL.createObjectURL(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12))], { type: m.type }));
  urls.push(url); return url;
}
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
let friend = null, tries = 0;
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
  await Promise.all([...['closed', 'back', 'front', 'lid'].map(s => pic(s).decode().catch(() => {})), keyboardAway()]);
  const from = $('p' + i).getBoundingClientRect(), to = gift.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2, k = from.width / to.width;
  if (!calm) {
    const go = (el, start, easing) => el.animate([{ transform: start }, { transform: 'none' }], { duration: 1500, easing, fill: 'both' });
    const moves = [go(gift, `translateY(${y}px)`, 'cubic-bezier(.4,0,.1,1)'), go($('drift'), `translateX(${x}px)`, 'cubic-bezier(.6,0,.2,1)'), go($('body'), `scale(${k})`, 'cubic-bezier(.55,0,.15,1)')];
    moves.forEach(m => m.pause());
    body.dataset.state = 'pick'; $('p' + i).classList.add('gone');
    await nextFrame(); // let the first frame settle, then set off together
    const t = document.timeline.currentTime; moves.forEach(m => { m.play(); m.startTime = t; });
    await Promise.all(moves.map(m => m.finished)); moves.forEach(m => m.cancel()); getComputedStyle(gift).transform; // reading it lets the next glide start from here instead of jumping
  } else { body.dataset.state = 'pick'; $('p' + i).classList.add('gone'); }
  body.dataset.state = 'ask'; $('tag').hidden = false;
  // On a small phone, or with a long question, let the present sink further so the whole tag fits.
  const size = gift.offsetHeight, top = gift.offsetTop + size * (1.11 - PRESENTS[i][0]) + $('stage').offsetHeight * .2 - $('tag').offsetHeight;
  gift.style.setProperty('--sink', Math.min(Math.max(0, 28 - top), size * .4) + 'px');
  if (!touch) $('askInput').focus({ preventScroll: true }); // on phones the keyboard waits for a tap
}
function putBack() {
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
    body.dataset.state = 'burst'; await wait(250); confetti(); await wait(900);
    body.dataset.state = 'open'; $('reveal').hidden = false; scrollTo(0, 0);
    $('wish').focus({ preventScroll: true });
    if ($('screen').querySelector('iframe')) Music.hush(); // YouTube can't tell us when it starts, so stop the song first
    $('screen').querySelector('video')?.play().catch(() => {}); // if the browser blocks it, the play button is there
  });
};

/* ---------- what's inside ---------- */
const make = (tag, props) => Object.assign(document.createElement(tag), props);
function fill(c) {
  const only = c.message.trim(), short = only && only.length < 60 && !only.includes('\n'); // a one-line wish is the heading itself
  $('wish').textContent = short ? only : `Merry Christmas, ${c.name}!`;
  $('screen').replaceChildren(); $('frame').querySelectorAll('i').forEach(i => i.remove());
  $('frame').hidden = !c.video;
  if (c.video) {
    const yt = typeof c.video === 'string' && c.video.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
    if (yt) $('screen').append(make('iframe', { referrerPolicy: 'strict-origin-when-cross-origin', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, title: 'Your Christmas video', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&playsinline=1` }));
    else if (c.video.file) showVideo(c.video);
    else $('screen').append(make('video', { controls: true, playsInline: true, preload: 'auto', src: c.video + '#t=0.001' }));
    for (let i = 0; i < 40; i++) { // bulbs around the frame
      const side = i % 4, at = (Math.floor(i / 4) + .5) * 10 + '%', b = make('i', {});
      b.style.cssText = `--c:${BULBS[i % 5]};--d:${-(i % 5) * .36}s;` + (side % 2 ? `top:${at};${side === 1 ? 'right' : 'left'}:calc(clamp(20px,3.2vw,30px)/2)` : `left:${at};${side ? 'bottom' : 'top'}:calc(clamp(20px,3.2vw,30px)/2)`);
      $('frame').append(b);
    }
  }
  $('letter').replaceChildren(
    ...(short ? '' : only).split(/\n\s*\n/).filter(Boolean).map(t => make('p', { textContent: t.trim() })),
    ...(c.from ? [make('p', { className: 'from', textContent: `Love, ${c.from}` })] : []));
  $('letter').hidden = !only;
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

$('again').onclick = () => {
  urls.splice(0).forEach(u => URL.revokeObjectURL(u)); $('screen').replaceChildren(); $('reveal').hidden = true; Music.resume(); putBack(); };
}
