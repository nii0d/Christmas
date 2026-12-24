// The opening's sounds: a rattle, a pop, a sparkle and soft thuds. All made here, so there's nothing to download.
window.Sfx = (() => {
  // Everything takes a kit: { c: audio context, out: dry output, wet: echo, hiss: noise }
  function kit(c, level = .8) {
    const out = c.createGain(), press = c.createDynamicsCompressor(), wet = c.createConvolver(), back = c.createGain();
    out.gain.value = level; press.threshold.value = -12; press.ratio.value = 6; press.attack.value = .002; press.release.value = .15;
    const n = c.sampleRate, hiss = c.createBuffer(1, n * 2, n), h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    const room = c.createBuffer(2, n * 1.4, n); for (const k of [0, 1]) { const d = room.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    wet.buffer = room; back.gain.value = .32; wet.connect(back).connect(out); out.connect(press).connect(c.destination);
    return { c, out, wet, hiss };
  }
  const swell = (c, t, peak, up, down) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + up); g.gain.exponentialRampToValueAtTime(.0001, t + up + down); return g; };
  function noise(k, t, { type = 'bandpass', from, to = from, q = 1, peak, up = .003, down, echo = 0 }) {
    const { c } = k, s = c.createBufferSource(), f = c.createBiquadFilter(), g = swell(c, t, peak * (k.boost ?? 1), up, down); s.buffer = k.hiss;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + up + down);
    s.connect(f).connect(g).connect(k.out); if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e).connect(k.wet); }
    s.start(t, Math.random() * 1.2); s.stop(t + up + down + .05);
  }
  function tone(k, t, { type = 'sine', from, to = from, glide, peak, up = .003, down, echo = 0, pan = 0 }) {
    const { c } = k, o = c.createOscillator(), g = swell(c, t, peak * (k.boost ?? 1), up, down), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); o.type = type;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + (glide ?? up + down)); if (p.pan) p.pan.value = pan;
    o.connect(g).connect(p).connect(k.out); if (echo) { const e = c.createGain(); e.gain.value = echo; p.connect(e).connect(k.wet); }
    o.start(t); o.stop(t + up + down + .05);
  }
  const bell = (k, t, hz, peak, down, pan) => { tone(k, t, { from: hz, peak, down, echo: .8, pan }); tone(k, t, { from: hz * 2.76, peak: peak * .3, down: down * .45, echo: .5, pan }); };

  const sounds = {
    // cardboard landing on wood
    thud(k, t, deep = .15) { const p = Math.min(1, deep * 5); tone(k, t, { from: 150, to: 48, glide: .12, peak: .75 * p, down: .24 }); noise(k, t, { type: 'lowpass', from: 900, to: 200, peak: .5 * p, down: .11, echo: .2 }); },
    // the lid coming off for the question
    lid(k, t) { tone(k, t, { from: 210, to: 620, glide: .07, peak: .4, down: .11, echo: .3 }); noise(k, t, { from: 1400, to: 500, peak: .22, down: .1 }); },
    // something knocking about inside, faster and harder, with little bells and a rising rush
    shake(k, t, ms = 900) {
      const long = ms / 1000; let at = 0, i = 0;
      while (at < long - .03) {
        const n = at / long, p = .16 + .5 * n * n;
        noise(k, t + at, { from: i % 2 ? 420 : 620, q: 2.2, peak: p * 1.5, down: .055, echo: .1 }); tone(k, t + at, { from: i % 2 ? 175 : 215, to: 120, peak: p * .5, down: .05 });
        tone(k, t + at + .012, { from: [4186, 4699, 5274][i % 3], peak: .035 + .06 * n, down: .13, echo: .4, pan: i % 2 ? .4 : -.4 });
        at += .125 - .06 * n; i++;
      }
      noise(k, t, { from: 500, to: 5200, q: .8, peak: .16, up: long, down: .06, echo: .2 });
    },
    // the lid goes
    pop(k, t) {
      tone(k, t, { from: 260, to: 1150, glide: .045, peak: .85, down: .07 }); tone(k, t + .012, { from: 190, to: 42, glide: .2, peak: .95, down: .42 });
      noise(k, t, { type: 'lowpass', from: 7000, to: 500, peak: .6, down: .2, echo: .5 }); noise(k, t + .04, { from: 900, to: 3800, q: .9, peak: .2, up: .09, down: .42, echo: .3 }); // and the lid flying off
      sounds.sparkle(k, t + .09);
    },
    sparkle(k, t) {
      [1047, 1319, 1568, 2093, 2637].forEach((hz, i) => bell(k, t + i * .055, hz, .2, .75, (i - 2) * .25));
      const high = [2093, 2349, 2637, 3136, 3520, 4186]; for (let i = 0; i < 13; i++) bell(k, t + .28 + i * .062 + Math.random() * .03, high[Math.floor(Math.random() * 6)], .1 * (1 - i / 16), .4, Math.random() * 1.6 - .8);
    },
  };

  const BOOST = { thud: 3.4, lid: 4.5, shake: 4.2, pop: 2.1, sparkle: 2 }; // set against the songs, so each one is heard over the music
  let live = null;
  const wake = () => { try { live ??= kit(new (window.AudioContext || window.webkitAudioContext)()); if (live.c.state !== 'running') live.c.resume().catch(() => {}); } catch { /* no sound here, the show goes on */ } };
  for (const e of ['pointerup', 'click', 'keydown']) document.addEventListener(e, wake, true); // phones only let sound start from a tap
  const play = (name, k, t, v) => sounds[name]({ ...k, boost: BOOST[name] }, t, v), api = { play, kit };
  for (const name in sounds) api[name] = v => { if (live?.c.state === 'running') try { play(name, live, live.c.currentTime + .005, v); } catch (e) { console.warn(e); } };
  return api;
})();
