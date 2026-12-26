/* 소리는 전부 여기서 합성한다. 받는 파일이 없다. */
(function () {
  const VOL = 1.7, UP = { soup: 2.6, sauce: 2.4, top: 2.2, step: 9, stir: 4.5, rev: 2.2, roar: 1.1, crank: 1.0, grab: 2.2, take: 2.4, coin: 0.85, coins: 0.9, horn: 2.4, no: 2.4, bump: 1.6, done: 0.8, put: 1.8, load: 1.8, door: 1.5, tap: 2.2, ride: 1.5, scoop: 1.2, pour: 1.15, boom: 1.5, bub: 5, buy: 1.2, quake: 1.5, thud: 1.5, stage: 0.9, sight: 1.1, shot: 1.2 }; let vg = 1; // 소리마다 크기를 맞춘다(tools/soundtest.js 로 잼). 큰 사건이 알림음보다 크다
  let A = null, bus = null, out = null, mg = null, noise = null, on = true, held = false; const last = {}, V = [1, 1]; // V: 효과음, 음악 크기(0~1.5)
  try { on = localStorage.getItem('ramen.snd') !== '0'; } catch (e) { }
  try { const q = (localStorage.getItem('ramen.vol') || '').split(',').map(Number); if (q.length === 2 && q.every(x => x >= 0 && x <= 1.5)) { V[0] = q[0]; V[1] = q[1]; } } catch (e) { }
  function start() {
    if (A) { if (A.state === 'suspended') A.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    A = new C(); bus = A.createGain(); bus.gain.value = on ? VOL : 0; out = A.createGain(); out.gain.value = V[0]; out.connect(bus); mg = A.createGain(); mg.gain.value = V[1]; mg.connect(bus);
    const c = A.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 8; c.attack.value = 0.002; c.release.value = 0.16; const m = A.createGain(); m.gain.value = 0.57; bus.connect(c); c.connect(m); m.connect(A.destination);
    noise = A.createBuffer(1, A.sampleRate * 0.5, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f, f2, len, vol, type, at) {
    const t = A.currentTime + (at || 0), o = A.createOscillator(), g = A.createGain(); g.gain.value = 0; o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * vg, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(f, q, len, vol, at) {
    const t = A.currentTime + (at || 0), s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); g.gain.value = 0; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(vol * vg, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.2, len + 0.02);
  }
  const S = {
    grab(k) { hiss(2600, 1.2, 0.05, 0.5); tone(320 + k * 24, 520 + k * 30, 0.07, 0.25, 'triangle'); },
    load() { hiss(700, 0.8, 0.28, 0.5); tone(240, 130, 0.16, 0.3); },
    rip() { tone(1500, 1900, 0.05, 0.03, 'triangle'); for (let i = 0; i < 13; i++) hiss(2300 + i * 190 + Math.random() * 900, 2.2, 0.03, 0.22 + 0.02 * i, 0.12 + i * 0.013 + Math.random() * 0.006); hiss(5200, 0.8, 0.16, 0.22, 0.29); for (let i = 0; i < 6; i++) hiss(4300 + Math.random() * 2600, 4, 0.02, 0.14, 0.36 + Math.random() * 0.2); },
    plop() { tone(210, 74, 0.13, 0.42); tone(330, 760, 0.07, 0.16, 'sine', 0.07); hiss(900, 0.8, 0.2, 0.34); hiss(5200, 0.7, 0.45, 0.1, 0.06); },
    bub(k) { const f = 210 + Math.random() * 190; tone(f, f * 1.9, 0.055, 0.05 * k); },
    done() { tone(1320, 1320, 0.22, 0.13); tone(1760, 1760, 0.3, 0.12, 'sine', 0.09); },
    take(k) { tone(420 + k * 20, 640, 0.08, 0.25, 'triangle'); },
    put() { tone(190, 95, 0.1, 0.4); hiss(1500, 1, 0.05, 0.3); },
    coin(k) { const f = 1050 * Math.pow(2, [0, 2, 4, 7, 9][(k | 0) % 5] / 12); tone(f, f, 0.06, 0.09, 'square'); tone(f * 1.5, f * 1.5, 0.16, 0.07, 'square', 0.05); },
    coins(k) { const W = [[0, 4, 7, 12, 9, 14, 16], [7, 4, 0, 7, 12, 16, 12], [0, 7, 5, 12, 9, 7, 16], [12, 9, 7, 4, 7, 12, 19]][Math.random() * 4 | 0], b = 780 * Math.pow(2, Math.min(1, k) * 0.8); for (let i = 0; i < 7; i++) { const f = b * Math.pow(2, W[i] / 12) * (0.985 + Math.random() * 0.03), at = i * 0.036 + Math.random() * 0.012; tone(f, f, 0.09, 0.085, 'triangle', at); tone(f * 2.76, f * 2.76, 0.05, 0.022, 'sine', at); } },
    buy() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 0.2, 'triangle', i * 0.055)); tone(120, 60, 0.18, 0.5); },
    fresh() { [659, 880, 1175, 1568].forEach((f, i) => { tone(f, f, 0.2, 0.16, 'triangle', i * 0.045); tone(f * 2, f * 2, 0.12, 0.04, 'sine', i * 0.045); }); hiss(5200, 0.8, 0.3, 0.12, 0.12); },
    no() { tone(233, 226, 0.07, 0.13, 'square'); tone(165, 156, 0.13, 0.15, 'square', 0.085); },
    thud() { tone(150, 46, 0.32, 0.8); tone(330, 190, 0.12, 0.45, 'triangle'); tone(520, 410, 0.06, 0.22, 'square', 0.012); hiss(420, 0.7, 0.2, 0.9); hiss(1900, 1.2, 0.06, 0.3); for (let i = 0; i < 4; i++) tone(260 + i * 40, 180, 0.05, 0.12, 'triangle', 0.13 + i * 0.05 + Math.random() * 0.02); },
    pour() { for (let i = 0; i < 12; i++) { hiss(420 + i * 70 + Math.random() * 160, 3.2, 0.16, 0.5, i * 0.07); const f = 260 + Math.random() * 420; tone(f, f * 1.7, 0.06, 0.13, 'sine', i * 0.07 + Math.random() * 0.05); } tone(210, 120, 0.8, 0.2); },
    boom() { tone(620, 1500, 0.22, 0.05); tone(190, 60, 0.42, 0.5, 'sine', 0.22); hiss(620, 0.5, 0.35, 0.55, 0.22); for (let i = 0; i < 16; i++) { const at = 0.36 + Math.random() * 0.7; hiss(3600 + Math.random() * 3000, 6, 0.025, 0.42 * (1.3 - at), at); } },
    quake() { tone(82, 30, 1.4, 1); tone(240, 90, 0.7, 0.5, 'triangle'); hiss(210, 0.5, 1.2, 1); hiss(520, 0.5, 1.0, 1, 0.05); hiss(1500, 0.7, 0.5, 0.4, 0.1); for (let i = 0; i < 18; i++) hiss(700 + Math.random() * 1600, 2.2, 0.06, 0.4 * (1 - i / 20), 0.2 + i * 0.07 + Math.random() * 0.05); },
    stir(k) { hiss(k > 2 ? 480 : 850, 1.6, 0.17, k > 2 ? 0.34 : 0.2); const f = 230 + Math.random() * 160; tone(f, f * 1.5, 0.07, 0.07); if (k < 2) tone(1900 + Math.random() * 500, 1500, 0.02, 0.05, 'triangle'); },
    soup() { for (let i = 0; i < 9; i++) hiss(4200 + Math.random() * 3200, 2.4, 0.03, 0.3, i * 0.036 + Math.random() * 0.012); tone(520, 300, 0.05, 0.1, 'triangle'); hiss(2400, 0.8, 0.28, 0.12, 0.1); },
    sauce() { hiss(620, 2.6, 0.3, 0.34); tone(170, 420, 0.26, 0.13, 'sawtooth'); for (let i = 0; i < 4; i++) { const f = 300 + Math.random() * 260; tone(f, f * 1.6, 0.06, 0.13, 'sine', 0.1 + i * 0.07); } },
    top() { tone(420, 900, 0.12, 0.12, 'triangle'); for (let i = 0; i < 6; i++) { const f = 210 + Math.random() * 280; tone(f, f * 1.8, 0.07, 0.2, 'sine', 0.24 + i * 0.05); hiss(700 + i * 90, 2, 0.05, 0.2, 0.24 + i * 0.05); } },
    step(k) { hiss(k ? 700 : 420, 1, 0.045, k ? 0.13 : 0.1); },
    tap() { tone(230, 170, 0.05, 0.16); hiss(700, 1, 0.03, 0.12); },
    door() { for (let i = 0; i < 11; i++) hiss(900 + (i & 1) * 500, 3, 0.05, 0.16, i * 0.05); tone(90, 70, 0.5, 0.14); },
    ride() { tone(150, 95, 0.12, 0.4); hiss(900, 1, 0.07, 0.35); tone(300, 240, 0.05, 0.14, 'square', 0.08); },
    horn() { tone(392, 392, 0.3, 0.09, 'square'); tone(494, 494, 0.3, 0.08, 'square'); },
    scoop() { tone(690, 650, 0.12, 0.09, 'square'); tone(1130, 1090, 0.18, 0.06, 'triangle', 0.01); for (let i = 0; i < 12; i++) hiss(2600 + Math.random() * 3200, 3, 0.028, 0.4, 0.03 + i * 0.019 + Math.random() * 0.02); tone(150, 80, 0.16, 0.34, 'sine', 0.05); },
    rev(k) { const n = 3 + Math.round(5 * k); for (let i = 0; i < n; i++) { const f = 130 + Math.random() * (190 + 190 * k); tone(f, f * (1.7 + 0.5 * Math.random()), 0.05 + Math.random() * 0.05, 0.2 + 0.14 * k, 'sine', i * 0.2 / n + Math.random() * 0.02); } hiss(420 + 380 * k, 1.1, 0.24, 0.1 + 0.2 * k); }, // 통 속에서 보글보글. 이어 돌릴수록 잦고 세다
    crank(k) { for (let i = 0; i < 3; i++) { hiss(1900 + 900 * k, 3, 0.03, 0.4, i * 0.06); tone(300 + 260 * k + i * 30, 240 + 200 * k, 0.05, 0.2, 'square', i * 0.06); } tone(80 + 60 * k, 120 + 90 * k, 0.18, 0.4, 'triangle'); }, // 큰 기어. 빨라질수록 높아진다
    roar() { for (let i = 0; i < 9; i++) tone(60 + i * 13, 90 + i * 17, 0.1, 0.34, 'sawtooth', i * 0.055); hiss(300, 0.8, 0.7, 0.4); },
    bump(k) { tone(120, 50, 0.2, 0.5 * k); hiss(300, 0.7, 0.16, 0.5 * k); },
    sight() { [0, 7, 12, 16, 19].forEach((n, i) => { const f = 440 * Math.pow(2, n / 12); tone(f, f, 0.34, 0.13, 'triangle', i * 0.075); tone(f * 2, f * 2, 0.22, 0.05, 'sine', i * 0.075 + 0.01); }); },
    shot() { tone(230, 60, 0.3, 0.7); hiss(380, 0.6, 0.22, 0.8); tone(420, 1900, 0.55, 0.05, 'sine', 0.08); },
    stage() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, 0.4, 0.2, 'triangle', i * 0.1); tone(f / 2, f / 2, 0.4, 0.14, 'sine', i * 0.1); }); hiss(500, 0.5, 0.45, 0.7); }
  };
  let eng = null; // 레미콘 엔진: 타는 동안만 난다. v 0~1.6, null 이면 끈다
  function engine(v) {
    if (!A) return; if (v === null || !on || document.hidden) { if (eng) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, A.currentTime, 0.08); for (const o of e.o) o.stop(A.currentTime + 0.5); } return; }
    if (!eng) { const g = A.createGain(), f = A.createBiquadFilter(), o = [['sawtooth', 1], ['square', 0.5], ['triangle', 2.02]].map(([t, k]) => { const q = A.createOscillator(); q.type = t; q.k = k; q.frequency.value = 40 * k; q.connect(f); q.start(); return q; }); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 260; f.connect(g); g.connect(out); eng = { g, f, o, at: -1 }; }
    const t = A.currentTime; if (t - eng.at < 0.1) return; eng.at = t; for (const q of eng.o) q.frequency.setTargetAtTime((38 + v * 46) * q.k, t, 0.12); eng.f.frequency.setTargetAtTime(210 + v * 420, t, 0.12); eng.g.gain.setTargetAtTime(0.055 + 0.05 * Math.min(1.3, v), t, 0.1);
  }
  /* 바탕: 끓는 소리(가까울수록 크게), 낮 새소리와 밤벌레.
   * 음악: 여덟 마디 주제 하나를 단계마다 다르게 편곡한다. 주제 → 반주와 화답 → 꾸민 주제 → 잠깐 쉼. 7 은 끝 장면 */
  const _ = null, TH = [[4, _, 7, _, 9, _, 7, _], [4, _, 2, 0, 2, _, 4, _], [9, _, 9, 7, 9, _, 12, _], [7, _, _, _, _, _, 4, 5], [4, _, 7, _, 9, _, 7, 4], [12, _, 9, _, 7, _, 4, _], [5, _, 4, 2, 4, _, 2, _], [0, _, _, _, _, _, _, _]],
    AN = [[_, _, _, _, 16, _, 14, _], [12, _, _, _, _, _, _, _], [_, _, _, _, 12, _, 14, _], [11, _, _, _, _, _, _, _], [_, _, _, _, 16, _, 19, _], [16, _, _, _, _, _, _, _], [_, _, 14, _, 12, _, 9, _], [7, _, _, _, _, _, _, _]],
    CH = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [0, 4, 7], [-3, 0, 4], [2, 5, 9], [0, 4, 7]];
  const MUS = [null,
    { bpm: 88, root: 523, w: 'sine', pad: 1, rest: 9 },
    { bpm: 102, root: 587, w: 'triangle', pad: 1, bass: 1, rest: 9 },
    { bpm: 92, root: 440, w: 'triangle', pad: 1, bass: 1, drum: 1, rest: 9 },
    { v: 2.1, bpm: 114, root: 523, w: 'triangle', bass: 2, off: 1, shk: 1, drum: 1, rest: 8 },
    { v: 2.1, bpm: 120, root: 466, w: 'triangle', bass: 2, arp: 1, off: 1, shk: 1, drum: 1, rest: 8 },
    { v: 1.6, bpm: 126, root: 587, w: 'triangle', bass: 2, arp: 1, off: 1, shk: 1, drum: 2, oct: 1, rest: 2 },
    { bpm: 68, root: 523, w: 'sine', pad: 2, arp: 1, bass: 1, rest: 0 }];
  let mv = 1, mus = null, bed = null, chirp = 6, bubs = 0;
  function note(f, at, len, vol, type, f2) { const o = A.createOscillator(), g = A.createGain(); g.gain.value = 0; o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + len * 0.6); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol * mv, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g); g.connect(mg); o.start(at); o.stop(at + len + 0.02); }
  function amb(dt, boil, big, st) {
    if (!A) return; const t = A.currentTime, quiet = !on || document.hidden || st === 0;
    if (!bed) { const mk = (f, q) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(); return { b, g }; }; bed = { lo: mk(260, 0.9), hi: mk(3400, 0.6) }; mus = { at: t + 2, beat: 0, st: st }; }
    const b = quiet ? 0 : boil; if (!(t - bed.at < 0.1)) { bed.at = t; bed.lo.g.gain.setTargetAtTime(b * (big ? 0.2 : 0.1), t, 0.25); bed.hi.g.gain.setTargetAtTime(b * 0.022, t, 0.25); bed.lo.b.frequency.setTargetAtTime(big ? 170 : 280, t, 0.3); }
    if (quiet) { mus.at = Math.max(mus.at, t + 0.4); return; }
    if ((bubs -= dt * b) < 0) { bubs = 0.09 + Math.random() * 0.16; const f = (big ? 110 : 210) + Math.random() * (big ? 90 : 190); tone(f, f * 1.8, 0.06, 0.06 * b); }
    if ((chirp -= dt) < 0) { if (st < 6) { chirp = 7 + Math.random() * 14; const f = 2500 + Math.random() * 900, n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) tone(f, f * (1.12 + Math.random() * 0.2), 0.07, 0.022, 'sine', i * 0.13); } else { chirp = 1.6 + Math.random() * 2.5; for (let i = 0; i < 4; i++) tone(4100, 4150, 0.035, 0.012, 'sine', i * 0.06); } }
    const M = MUS[st] || MUS[1]; mv = M.v || 1; const q = 60 / M.bpm / 2; if (mus.st !== st) { mus.st = st; mus.beat = 0; mus.at = t + (st === 7 ? 0.5 : 2.2); } if (mus.at < t) mus.at = t + 0.05;
    while (mus.at < t + 0.25) {
      const n = mus.beat % 8, bar = (mus.beat >> 3) % 8, part = (mus.beat >> 6) % 3, at = mus.at, R = M.root, hz = s => R * Math.pow(2, s / 12), c = CH[bar];
      let m = part === 1 ? AN[bar][n] : TH[bar][n]; if (part === 2 && m === null && n % 2 === 1 && bar % 2 === 0 && TH[bar][n - 1] !== null) m = c[(n >> 1) % 3] + 12 > 14 ? c[(n >> 1) % 3] : c[(n >> 1) % 3] + 12;
      if (m !== null) { note(hz(m), at, q * (st === 7 ? 5 : 3), part === 1 ? 0.05 : 0.085, M.w); note(hz(m) * 2, at, q * 1.2, 0.016, 'sine'); if (M.oct && part !== 1) note(hz(m) / 2, at, q * 2.4, 0.04, 'triangle'); }
      if (n === 0 && M.pad) for (const s of c) note(hz(s) / 2, at, q * 8, 0.024 * M.pad, 'sine');
      if (M.bass && (n === 0 || n === 4)) note(hz(c[n ? 2 : 0]) / 4, at, q * 3, 0.1, 'triangle'); if (M.bass > 1 && (n === 3 || n === 6)) note(hz(c[0]) / 4, at, q * 1.2, 0.06, 'triangle');
      if (M.off && n % 2 === 1 && n !== 7) for (const s of c) note(hz(s) / 1, at, q * 0.7, 0.012, 'triangle');
      if (M.arp) note(hz(c[[0, 1, 2, 1][n % 4]]), at, q * 1.6, st === 7 ? 0.03 : 0.02, 'sine');
      if (M.shk) hissTo(6200, 0.03, n & 1 ? 0.014 : 0.026, at); if (M.drum && n % 4 === 0) note(120, at, 0.16, 0.13, 'sine', 45); if (M.drum && n % 4 === 2 && M.drum > 1) hissTo(1500, 0.07, 0.05, at);
      mus.at += q; if (++mus.beat % 192 === 0) mus.at += M.rest * (0.8 + Math.random() * 0.5);
    }
  }
  function hissTo(f, len, vol, at) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); g.gain.value = 0; s.buffer = noise; b.type = 'highpass'; b.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol * mv, at + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(b); b.connect(g); g.connect(mg); s.start(at, Math.random() * 0.3, len + 0.02); }
  window.Snd = {
    engine, amb,
    start, get on() { return on; },
    vol(i, v) { if (v === undefined) return V[i]; V[i] = v; if (A) (i ? mg : out).gain.setTargetAtTime(v, A.currentTime, 0.03); try { localStorage.setItem('ramen.vol', V.join()); } catch (e) { } return v; },
    sleep(b) { if (!A) return; if (b) A.suspend(); else A.resume(); }, // 창이 가려지면 모두 멈춘다
    hold(b) { held = b; }, // 멈춘 동안에는 새 소리를 내지 않는다
    toggle() { on = !on; if (bus) bus.gain.value = on ? VOL : 0; try { localStorage.setItem('ramen.snd', on ? '1' : '0'); } catch (e) { } return on; },
    play(n, k, v) { if (!A || !on || held || document.hidden) return; const t = A.currentTime; if (t - (last[n] || -1) < 0.045) return; last[n] = t; vg = (UP[n] || 1) * (v === undefined ? 1 : v); S[n](k || 0); vg = 1; }
  };
})();
