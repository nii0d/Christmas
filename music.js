// The song picker and the small player. Songs come from the my-music folder.
window.Music = { hush() {}, resume() {} };
if (window.SONGS?.length) {
  const $ = id => document.getElementById(id), audio = new Audio(), picker = $('picker'), mini = $('mini');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.5v10.2a3.4 3.4 0 1 0 2 3.1V8.4l7-1.6v5.9a3.4 3.4 0 1 0 2 3.1V2z"/></svg>';
  const TINTS = [['#c8202f', '#5f0d18'], ['#1f8a5b', '#0c3b2b'], ['#d99a2b', '#7a4508'], ['#3b6fd0', '#182d66'], ['#8a3f9d', '#3d1650']];
  let now = -1, hushed = false, failed = 0, auto = false, tries = 0, again, place = 0, wanted = false; // wanted: they'd like music on, whoever or whatever paused it

  function dress(el, i) {
    const { cover } = SONGS[i], [a, b] = TINTS[i % TINTS.length];
    el.style.backgroundImage = cover ? `url("${cover}")` : `linear-gradient(135deg,${a},${b})`;
    el.innerHTML = cover ? '' : NOTE;
    return el;
  }
  const art = i => dress(Object.assign(document.createElement('span'), { className: 'art' }), i);

  // four little covers, like a playlist
  $('collage').append(...[0, 1, 2, 3].map(k => art(k % SONGS.length)));
  $('songs').append(...SONGS.map((s, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), words = document.createElement('span');
    const t = document.createElement('b'), who = document.createElement('small'), eq = document.createElement('span');
    t.textContent = s.title; who.textContent = s.artist; eq.className = 'eq'; eq.innerHTML = '<i></i><i></i><i></i>';
    b.type = 'button'; words.append(t, who); b.append(art(i), words, eq); b.onclick = () => choose(i); li.append(b);
    return li;
  }));

  const start = () => audio.play().catch(e => { if (e.name === 'NotAllowedError') show(); });
  function show() {
    const off = audio.paused || !!audio.error;
    mini.classList.toggle('paused', off); $('toggle').setAttribute('aria-label', off ? 'Play' : 'Pause');
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = off ? 'paused' : 'playing';
  }
  function play(i, from = 0) {
    now = i; place = from; hushed = false; clearTimeout(again); const s = SONGS[i];
    audio.src = s.src; start();
    dress($('nowArt'), i); $('nowTitle').textContent = s.title; $('nowArtist').textContent = s.artist;
    [...$('songs').children].forEach((li, k) => { li.firstChild.classList.toggle('on', k === i); li.firstChild.toggleAttribute('aria-current', k === i); });
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist, artwork: s.cover ? [{ src: new URL(s.cover, location).href }] : [] });
  }
  const step = () => { tries = 0; play((now + 1) % SONGS.length); };
  const next = () => { auto = false; wanted = true; step(); };
  const toggle = () => { hushed = false; wanted = audio.paused || !!audio.error; if (audio.error) { tries = 0; return play(now, place); } audio.paused ? start() : audio.pause(); };

  function choose(i) {
    failed = tries = 0; auto = false; wanted = true;
    if (i === now && !audio.error) { hushed = false; if (audio.paused) start(); } // already on: carry on, don't start it over
    else play(i);
    minimise();
  }
  async function minimise() {
    document.dispatchEvent(new Event('songchosen'));
    const from = picker.getBoundingClientRect(); mini.hidden = false; document.body.classList.add('docked');
    const to = mini.getBoundingClientRect();
    if (!calm) {
      const ease = 'cubic-bezier(.5,0,.15,1)', x = to.right - from.right, y = to.bottom - from.bottom;
      picker.style.transformOrigin = '100% 100%';
      mini.animate([{ opacity: 0, transform: 'scale(1.25)' }, { opacity: 0, transform: 'scale(1.25)', offset: .45 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'ease-out' });
      await picker.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(${to.width / from.width},${to.height / from.height})`, opacity: 0 }], { duration: 560, easing: ease }).finished;
    }
    picker.close();
  }
  function openPicker() {
    $('closePicker').hidden = now < 0; picker.showModal();
    if (!calm) picker.animate([{ transform: 'translateY(40px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  $('shuffle').onclick = () => choose(Math.floor(Math.random() * SONGS.length));
  $('closePicker').onclick = minimise;
  $('reopen').onclick = openPicker; $('toggle').onclick = toggle; $('next').onclick = next;
  picker.addEventListener('cancel', e => { e.preventDefault(); if (now >= 0) minimise(); }); // Esc or Back only once a song is chosen
  picker.addEventListener('close', () => { if (now < 0) openPicker(); });
  audio.onplay = audio.onpause = show;
  audio.onplaying = () => { failed = tries = 0; };
  audio.onended = () => { auto = true; step(); };
  // A song someone picked is never swapped for another: try it again, then say so. Only songs that follow on by themselves are skipped.
  audio.onerror = () => {
    if (now < 0) return;
    if (tries < 2) { again = setTimeout(() => play(now, place), 1200 * ++tries); return; }
    if (auto && ++failed < SONGS.length) return step();
    $('nowArtist').textContent = 'Tap play to retry'; show();
  };
  // Remember where the song is, in case a phone forgets while the video has the speaker.
  const catchUp = () => { if (place - audio.currentTime > 1) audio.currentTime = place; };
  audio.onloadedmetadata = catchUp;
  audio.ontimeupdate = () => {
    if (!hushed && audio.currentTime) place = audio.currentTime; $('bar').style.transform = `scaleX(${audio.currentTime / audio.duration || 0})`; };
  if ('mediaSession' in navigator) for (const [k, f] of [['play', toggle], ['pause', toggle], ['nexttrack', next]]) try { navigator.mediaSession.setActionHandler(k, f); } catch { /* not supported */ }

  // Dip the song while a present opens. (iPhones don't let a page change the volume; there it simply plays on.)
  let dip; Music.dip = ms => {
    const slide = to => { clearInterval(dip); dip = setInterval(() => { const d = to - audio.volume; if (Math.abs(d) < .03) { audio.volume = to; clearInterval(dip); } else audio.volume = Math.min(1, Math.max(0, audio.volume + Math.sign(d) * .03)); }, 16); };
    slide(.35); setTimeout(slide, ms, 1);
  };
  Music.menu = openPicker;
  // Step aside for the friend's video or a voice note, then carry on.
  // Phones often pause the song themselves before we can, so what counts is whether it was wanted, not whether it was still playing.
  Music.hush = () => { if (!hushed) { place = audio.currentTime || place; hushed = true; } audio.pause(); };
  const carryOn = () => { if (wanted && !hushed && audio.paused && !audio.error && !talking()) { catchUp(); start(); } };
  Music.resume = () => { if (!hushed) return; hushed = false; carryOn(); setTimeout(carryOn, 1200); }; // a second try, if the phone was still busy with the video
  document.addEventListener('click', e => { if (!mini.contains(e.target) && !picker.contains(e.target)) carryOn(); }, true); // some phones only allow sound from a tap: take the next one
  const talking = () => [...$('reveal').querySelectorAll('video,audio')].some(m => !m.paused && !m.ended);
  const inside = e => $('reveal').contains(e.target);
  document.addEventListener('play', e => { if (inside(e)) Music.hush(); }, true);
  for (const k of ['pause', 'ended']) document.addEventListener(k, e => {
    if (inside(e)) setTimeout(() => { if (!talking()) Music.resume(); }, 500);
  }, true);
}
