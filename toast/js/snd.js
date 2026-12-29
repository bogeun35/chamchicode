/* 소리는 모두 그 자리에서 만든다 */
(function () {
  let A, M, FX, MU, NB, siz, sizF, last = {}, on = false, fxV = 1, muV = .55; const Snd = {};
  const now = () => A.currentTime;
  Snd.start = () => { if (A) { A.resume(); return; } A = new (window.AudioContext || window.webkitAudioContext)(); M = A.createDynamicsCompressor(); M.threshold.value = -14; M.ratio.value = 5; { const g = A.createGain(); g.gain.value = .68; M.connect(g); g.connect(A.destination); } FX = A.createGain(); FX.connect(M); MU = A.createGain(); MU.connect(M);
    NB = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // 지글지글: 잔잔한 바탕 위에 톡톡 튀는 알갱이
    const sb = A.createBuffer(1, A.sampleRate * 3, A.sampleRate), s = sb.getChannelData(0); for (let i = 0; i < s.length; i++) s[i] = (Math.random() * 2 - 1) * .16; for (let n = 0; n < 900; n++) { const a = Math.floor(Math.random() * (s.length - 900)), v = Math.pow(Math.random(), 3) * .95, l = 40 + Math.random() * 420; for (let i = 0; i < l; i++) s[a + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / l * 5); }
    const q = A.createBufferSource(); q.buffer = sb; q.loop = true; sizF = A.createBiquadFilter(); sizF.type = 'bandpass'; sizF.frequency.value = 5200; sizF.Q.value = .45; siz = A.createGain(); siz.gain.value = 0; q.connect(sizF); sizF.connect(siz); siz.connect(FX); q.start(); on = true; Snd.vol(fxV, muV); setInterval(music, 90); Snd.rain(Snd.rv || 0); };
  Snd.vol = (f, m) => { fxV = f; muV = m; if (A) { FX.gain.value = f; MU.gain.value = m * .5; } };
  Snd.sizzle = (n, hot, wet = .5) => { if (on) { siz.gain.setTargetAtTime(n ? Math.min(.5, (.12 + .07 * Math.sqrt(n)) * (.6 + wet * .8)) : 0, now(), .12); sizF.frequency.setTargetAtTime(hot ? 6400 : 3300 + wet * 2700, now(), .25); } };
  // 거리의 웅성거림: 말소리 높이의 바람 소리 세 줄이 제각각 커졌다 작아진다
  let cr = null, crV = 0; Snd.crowd = v => { if (!on || Math.abs(v - crV) < .01) return; crV = v; if (!cr) { cr = [310, 520, 880].map((f, i) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = NB; s.loop = true; s.playbackRate.value = .5 + i * .13; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 3.2; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(FX); s.start(0, i * .5); return { g, b, f }; }); setInterval(() => { if (A.state === 'running') for (const q of cr) { q.g.gain.setTargetAtTime(crV * (.25 + Math.random() * .75), now(), .07); q.b.frequency.setTargetAtTime(q.f * (.82 + Math.random() * .4), now(), .09); } }, 150); } };
  let rn = null; Snd.rain = v => { Snd.rv = v; if (!on) return; if (!rn) { const s = A.createBufferSource(), b = A.createBiquadFilter(); rn = A.createGain(); s.buffer = NB; s.loop = true; b.type = 'bandpass'; b.frequency.value = 2100; b.Q.value = .35; rn.gain.value = 0; s.connect(b); b.connect(rn); rn.connect(FX); s.start(); } rn.gain.setTargetAtTime(v * .045, now(), .6); };
  const noise = (t, d, type, f0, f1, v, q = 1, at = .003) => { const s = A.createBufferSource(); s.buffer = NB; const f = A.createBiquadFilter(), g = A.createGain(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(FX); s.start(t, Math.random()); s.stop(t + d + .02); };
  const tone = (t, d, type, f0, f1, v, out = FX, at = .004) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); };
  const PEN = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], hz = n => 440 * Math.pow(2, n / 12);
  const D = {
    put: (t, v) => { tone(t, .09, 'sine', 190, 80, .5 * v); noise(t + .01, .55, 'highpass', 3200, 5600, .34 * v, .6); noise(t, .06, 'lowpass', 900, 300, .4 * v); },
    whoosh: (t, v) => noise(t, .2, 'bandpass', 500, 2400, .3 * v, 1.4, .06),
    land: (t, v) => { tone(t, .1, 'sine', 240, 90, .55 * v); noise(t, .75, 'highpass', 2600, 6200, .42 * v, .5); noise(t, .05, 'bandpass', 1500, 700, .5 * v, 1); },
    press: (t, v) => { noise(t, .3, 'highpass', 3600, 5200, .3 * v, .6); tone(t, .07, 'sine', 150, 90, .3 * v); },
    wrap: (t, v) => { for (let i = 0; i < 6; i++) noise(t + i * .035 + Math.random() * .015, .05 + Math.random() * .04, 'bandpass', 2600 + Math.random() * 3200, 2200, .34 * v, 1.6); noise(t, .12, 'lowpass', 600, 300, .25 * v); },
    cash: (t, v, n = 0) => { const b = hz(12 + PEN[Math.min(10, n)]); tone(t, .28, 'triangle', b, b, .17 * v); tone(t + .045, .4, 'triangle', b * 1.5, b * 1.5, .17 * v); tone(t + .045, .3, 'sine', b * 4.02, b * 4.02, .05 * v); noise(t, .04, 'highpass', 7000, 9000, .16 * v); },
    gold: (t, v, k = 1) => { const b = [0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, Math.max(0, k - 1))]; [12, 16, 19, 24].forEach((n, i) => { tone(t + i * .05, .55, 'triangle', hz(n + b), hz(n + b), .13 * v * (v > .9 ? 1.9 : 1)); if (v > .9) tone(t + i * .05, .35, 'sine', hz(n + b + 12), hz(n + b + 12), .10); }); if (v > .9) for (const [g, k] of [[siz, .3], [MU, .35]]) { const x = g.gain.value; g.gain.setTargetAtTime(x * k, t, .02); g.gain.setTargetAtTime(g === MU ? muV * .5 : x, t + .5, .15); } },
    cut: (t, v) => { for (let i = 0; i < 9; i++) noise(t + i * .016, .03, 'bandpass', 2600 + Math.random() * 2600, 1800, .55 * v, 1.1); noise(t, .16, 'highpass', 4200, 2600, .28 * v); tone(t + .15, .07, 'sine', 170, 90, .4 * v); },
    bite: (t, v) => { for (let i = 0; i < 7; i++) noise(t + i * .017 + Math.random() * .008, .035, 'bandpass', 1500 + Math.random() * 3200, 1100, .6 * v * (1 - i * .09), 1.3); for (let k = 1; k < 3; k++) noise(t + .12 + k * .13, .06, 'bandpass', 1000, 700, .2 * v, 1.2); },
    fire: (t, v) => { for (const o of [0, .13]) noise(t + o, .025, 'highpass', 3000, 5000, .5 * v); noise(t + .22, .6, 'lowpass', 260, 900, .8 * v, .7, .08); tone(t + .22, .4, 'sine', 70, 120, .4 * v); },
    yay: (t, v) => { [7, 12, 16].forEach((n, i) => tone(t + i * .09, .16, 'triangle', hz(n), hz(n + 2), .2 * v)); },
    ready: (t, v) => tone(t, .12, 'sine', 1320, 1500, .07 * v),
    buy: (t, v) => { [0, 4, 7, 12].forEach((n, i) => { tone(t + i * .06, .3, 'triangle', hz(n + 3), hz(n + 3), .24 * v); }); noise(t, .1, 'highpass', 5000, 8000, .2 * v); tone(t, .14, 'sine', 130, 60, .6 * v); },
    no: (t, v) => tone(t, .12, 'square', 170, 120, .07 * v),
    move: (t, v) => { [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((n, i) => { tone(t + i * .1, .55, 'triangle', hz(n), hz(n), .22 * v); tone(t + i * .1, .5, 'sawtooth', hz(n - 12), hz(n - 12), .05 * v); }); },
    bus: (t, v) => { for (const o of [0, .24]) { tone(t + o, .19, 'sawtooth', 392, 392, .13 * v); tone(t + o, .19, 'sawtooth', 494, 494, .13 * v); } noise(t + .5, .5, 'bandpass', 300, 2600, .3 * v, 1, .2); },
    clear: (t, v) => { [12, 16, 19, 24, 28, 31, 36].forEach((n, i) => tone(t + i * .055, .5, 'triangle', hz(n), hz(n), .2 * v)); for (let i = 0; i < 12; i++) tone(t + .2 + i * .04, .2, 'sine', hz(36 + Math.random() * 12), hz(40), .06 * v); },
    butter: (t, v) => { noise(t, .5, 'highpass', 4200, 6400, .3 * v, .5, .05); tone(t, .1, 'sine', 320, 190, .12 * v); },
    sauce: (t, v) => { noise(t, .26, 'bandpass', 700, 1500, .5 * v, 2.5, .04); tone(t, .22, 'sawtooth', 120, 210, .07 * v); },
    burn: (t, v) => { noise(t, .9, 'bandpass', 1800, 500, .4 * v, .7); tone(t, .4, 'sawtooth', 220, 90, .12 * v); },
    angry: (t, v) => { tone(t, .16, 'square', 260, 200, .1 * v); tone(t + .17, .3, 'square', 190, 110, .1 * v); },
    boom: (t, v) => { tone(t, .7, 'sine', 120, 34, .9 * v); noise(t, 1.1, 'highpass', 2200, 5200, .5 * v, .5); }
  }, GAP = { put: .03, land: .035, whoosh: .06, wrap: .05, cash: .04, gold: .09, ready: .07, press: .05 };
  Snd.play = (k, v = 1, n) => { if (!on || A.state !== 'running') return; const t = now(); if (t - (last[k] || -9) < (GAP[k] || .05)) return; const near = t - (last[k] || -9); last[k] = t; D[k](t + .002, v * Math.min(1, .45 + near * 3), n); };
  // 음악: 가볍게 통통거리는 네 마디. 단체 손님이면 빨라진다
  let nt = 0, st = 0; Snd.hot = 0; Snd.stage = 0; const CH = [[0, 4, 7, 9], [9, 12, 16, 7], [5, 9, 12, 4], [7, 11, 14, 5]], ME = [12, -1, 16, -1, 19, 16, -1, 14, 12, -1, 9, 12, -1, 7, 9, -1, 12, -1, 17, -1, 21, 19, -1, 16, 14, -1, 11, 14, -1, 19, 16, 14];
  function music() { if (A.state !== 'running' || muV <= 0) return; const t = now(); if (nt < t) nt = t + .05; while (nt < t + .25) { const sp = Snd.hot ? .115 : .155, b = st % 32, c = CH[Math.floor(st / 8) % 4], k = -9 + [0, 2, 3, 5, 0, 7][Snd.stage];
        if (st % 8 === 0 || st % 8 === 5) tone(nt, .26, 'triangle', hz(c[0] - 24 + k), hz(c[0] - 24 + k), .36, MU); if (st % 4 === 2) for (let i = 0; i < 3; i++) tone(nt, .09, 'square', hz(c[i] + k), hz(c[i] + k), .035, MU);
        const m = ME[(b + (Math.floor(st / 64) % 2 ? 8 : 0)) % 32]; if (m >= 0 && Math.floor(st / 32) % 4 !== 3) { tone(nt, .22, 'sine', hz(m + k), hz(m + k), .13, MU); tone(nt, .08, 'triangle', hz(m + k + 12), hz(m + k + 12), .05, MU); } if (Snd.hot && st % 2 === 0) tone(nt, .06, 'sine', st % 4 ? 900 : 130, st % 4 ? 700 : 50, st % 4 ? .05 : .5, MU); nt += sp * (st % 2 ? .92 : 1.08); st++; } }
  Snd.voice = f => { if (on && A.state === 'running') { const k = f * (.88 + Math.random() * .3); tone(now(), .075, 'triangle', k, k * 1.12, .2); } };
  Snd.pause = p => { if (A) p ? A.suspend() : A.resume(); };
  window.Snd = Snd;
})();
