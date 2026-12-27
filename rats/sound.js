// 로켓 쥐 — 효과음·배경음 전부 Web Audio 합성(원작 소리 파일은 쓰지 않음).
// 이름은 원작 사운드 이름(snd_*)을 따른다. 주소에 ?mute 가 있으면 처음부터 무음(테스트용).
(function () {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master = null, sfxBus = null, bgmBus = null, noiseBuf = null;
  const muted0 = /[?&]mute\b/.test(location.search);
  const vol = { sfx: .7, bgm: .45 };
  try { const v = JSON.parse(localStorage.getItem('rats_vol') || 'null'); if (v) { vol.sfx = +v.sfx; vol.bgm = +v.bgm; } } catch (e) {}
  if (muted0) { vol.sfx = 0; vol.bgm = 0; }
  function init() {
    if (ctx || !AC) return;
    try {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = vol.sfx; sfxBus.connect(comp);
      bgmBus = ctx.createGain(); bgmBus.gain.value = vol.bgm; bgmBus.connect(comp);
      const len = ctx.sampleRate; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate); const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // 작은 방 울림: 소리가 마르지 않게 조금 섞는다
      const rl = Math.floor(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, rl, ctx.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let lp = 0; for (let i = 0; i < rl; i++) { lp += (Math.random() * 2 - 1 - lp) * .35; q[i] = lp * Math.pow(1 - i / rl, 3.2); } }
      const cv = ctx.createConvolver(); cv.buffer = ir; cv.connect(comp); for (const [b, v] of [[sfxBus, .16], [bgmBus, .30]]) { const w = ctx.createGain(); w.gain.value = v; b.connect(w); w.connect(cv); }
    } catch (e) { ctx = null; }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }, { passive: true }));

  // 기본 소리 조각
  function tone(f0, f1, dur, type = 'square', gain = .2, at = 0, bus = sfxBus) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .005); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, freq, gain = .2, at = 0, q = 1, type = 'bandpass', f1) {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  const r = (a, b) => a + Math.random() * (b - a);
  // 말랑한 소리: 사인과 삼각파가 바탕, 때리는 맛은 낮은 북소리와 잡음으로
  const bell = (f, at = 0, g = .09, d = .35) => { tone(f, f, d, 'sine', g, at); tone(f * 2.01, f * 2, d * .5, 'sine', g * .35, at); tone(f * 3.98, f * 3.98, d * .18, 'sine', g * .18, at); };
  const thump = (f, d, g, at = 0) => tone(f, f * .32, d, 'sine', g, at);
  const SFX = {
    weapon_shoot: () => { const k = r(.94, 1.06); tone(760 * k, 210 * k, .10, 'triangle', .15); thump(210, .07, .13); noise(.045, 3200, .07, 0, .8); },
    weapon_shotgun_shoot: () => { thump(170, .16, .26); noise(.18, 1500, .2, 0, .6, 'lowpass', 260); tone(420, 120, .12, 'triangle', .1); },
    enemy_hit: () => { const k = r(.9, 1.1); tone(330 * k, 170 * k, .075, 'triangle', .13); noise(.035, 1800, .07, 0, 1); },
    enemy_critical_hit: () => { thump(260, .10, .16); bell(r(1150, 1250), 0, .07, .16); noise(.06, 4200, .07, 0, .8); },
    enemy_death: () => { const k = r(.9, 1.12); thump(190 * k, .18, .2); tone(480 * k, 1150 * k, .11, 'sine', .09, .02); noise(.13, 1300, .1, 0, .7, 'lowpass', 300); },
    coin_collect: () => { const k = Math.pow(2, Math.floor(r(0, 4)) * 2 / 12); bell(1175 * k, 0, .05, .16); },
    coin_tick_up: () => { tone(1500, 1700, .04, 'sine', .05); },
    player_hurt: () => { thump(220, .28, .28); tone(520, 180, .24, 'triangle', .15); noise(.12, 700, .12); },
    player_dodge: () => { noise(.16, 1800, .11, 0, 1.4, 'bandpass', 5200); },
    player_heal: () => { [659, 880, 1175].forEach((f, i) => bell(f, i * .07, .08)); },
    player_death: () => { [523, 415, 330, 220].forEach((f, i) => tone(f, f * .86, .3, 'triangle', .14, i * .15)); thump(150, .5, .24, .55); },
    lightning_summon: () => { noise(.22, 5200, .15, 0, .4, 'highpass'); tone(1500, 90, .22, 'triangle', .13); thump(130, .26, .2, .02); },
    arrow_shoot: () => { noise(.10, 4200, .08, 0, 2, 'bandpass', 1500); tone(900, 1500, .07, 'sine', .045); },
    star_attack: () => { tone(r(1250, 1400), 2200, .09, 'sine', .07); },
    star_summon: () => { [988, 1319, 1760].forEach((f, i) => bell(f, i * .07, .07)); },
    curse_trigger: () => { tone(150, 330, .34, 'triangle', .13); tone(156, 342, .34, 'sine', .1); },
    explosion: () => { thump(150, .42, .34); noise(.38, 700, .24, 0, .5, 'lowpass', 90); },
    reloading_tick: () => { noise(.02, 2600, .05, 0, 3); },
    reload_done: () => { noise(.03, 1900, .08, 0, 2); tone(620, 930, .08, 'triangle', .09, .02); },
    upgrade_hover: () => { tone(880, 940, .045, 'sine', .07); },
    upgrade_choose: () => { [523, 659, 784, 1047].forEach((f, i) => bell(f, i * .06, .09)); thump(180, .16, .14); },
    upgrade_roll: () => { for (let i = 0; i < 5; i++) tone(480 + i * 110, 520 + i * 110, .06, 'triangle', .08, i * .035); },
    upgrade_rare_pops: () => { [784, 988, 1175, 1568, 1976].forEach((f, i) => bell(f, i * .055, .075, .5)); },
    upgrade_normal_pops: () => { tone(520, 880, .08, 'sine', .1); },
    wave_clear: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, i * .08, .09, .5)); [262, 392].forEach(f => tone(f, f, .6, 'triangle', .07, .32)); },
    wave_ticking: () => { tone(980, 980, .05, 'sine', .08); },
    wave_over: () => { tone(880, 440, .3, 'triangle', .1); },
    game_over_title: () => { [392, 330, 294, 220].forEach((f, i) => { tone(f, f, .5, 'triangle', .12, i * .24); tone(f / 2, f / 2, .5, 'sine', .09, i * .24); }); },
    win_title: () => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => bell(f, i * .11, .1, .6)); [262, 330, 392].forEach(f => tone(f, f, 1.2, 'triangle', .06, .66)); },
    click: () => { tone(760, 560, .05, 'sine', .11); },
    select: () => { tone(560, 880, .08, 'triangle', .11); },
    pause: () => { tone(620, 330, .13, 'triangle', .1); },
    footsteps: () => { noise(.035, 520, .045, 0, 1.2); },
    buy: () => { bell(880, 0, .09); bell(1319, .08, .09); thump(200, .12, .12); },
    hit_ground: () => { thump(130, .2, .3); noise(.14, 400, .14, 0, .7, 'lowpass'); },
  };
  const last = {};
  function play(name) {
    if (!ctx || vol.sfx <= 0) return; const f = SFX[name]; if (!f) return;
    const now = performance.now(); if (last[name] && now - last[name] < 30) return; last[name] = now;   // 같은 소리 연타 제한
    try { f(); } catch (e) {}
  }

  // 배경음: 새로 지은 짧은 곡(대기실 / 전투). 네 마디 화음 위에 가락, 낮은음, 북. 원작 곡과 무관하다
  const SONGS = {
    lobby: { bpm: 88, ch: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], lead: [[76, 0, 79, 0, 83, 0, 79, 76], [72, 0, 76, 0, 79, 76, 0, 0], [69, 0, 72, 76, 0, 77, 76, 72], [74, 0, 71, 0, 74, 0, 79, 0]], drum: 0 },
    level: { bpm: 126, ch: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], lead: [[69, 0, 72, 76, 0, 74, 72, 0], [72, 0, 69, 72, 77, 0, 76, 72], [76, 0, 79, 76, 0, 72, 74, 76], [74, 0, 71, 74, 79, 0, 78, 74]], drum: 1 },
  };
  let song = null, songTimer = 0, step = 0, nextT = 0;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function pad(f, t, d, g) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), a = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f * 1.002; o2.frequency.value = f * .998; l.type = 'lowpass'; l.frequency.value = 1100; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + d * .25); a.gain.linearRampToValueAtTime(g * .7, t + d * .8); a.gain.linearRampToValueAtTime(0, t + d * 1.08); o.connect(l); o2.connect(l); l.connect(a); a.connect(bgmBus); for (const q of [o, o2]) { q.start(t); q.stop(t + d * 1.1); } }
  function hat(at, g) { const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0004, t + .05); s.connect(f); f.connect(a); a.connect(bgmBus); s.start(t, Math.random() * .5, .06); }
  function music(name) {
    if (song === name) return; song = name; step = 0; nextT = 0; clearInterval(songTimer); songTimer = 0;
    if (!name) return; const S = SONGS[name]; if (!S) return; const dt = 60 / S.bpm / 2;
    songTimer = setInterval(() => {
      if (!ctx || ctx.state !== 'running' || vol.bgm <= 0 || document.hidden) { nextT = 0; return; }
      if (nextT < ctx.currentTime) nextT = ctx.currentTime + .05;
      while (nextT < ctx.currentTime + .22) {   // 조금 앞서 적어 두어 화면이 바빠도 박자가 안 흔들린다
        const at = nextT - ctx.currentTime, bar = Math.floor(step / 8) % 4, k = step % 8, big = Math.floor(step / 32) % 4, C = S.ch[bar];
        if (k === 0) for (const m of C) pad(mtof(m), nextT, dt * 8, .035);
        if (S.drum ? k % 2 === 0 || k === 7 : k % 4 === 0) tone(mtof(C[0] - 12 + (k === 6 ? 7 : 0)), mtof(C[0] - 12 + (k === 6 ? 7 : 0)), dt * (S.drum ? 1.2 : 3.2), 'triangle', .13, at, bgmBus);
        let l = S.lead[bar][k]; if (big === 3 && l) l += k % 4 === 2 ? 12 : 0; if (l && big !== 2) { tone(mtof(l), mtof(l), dt * 2.4, 'sine', .075, at, bgmBus); tone(mtof(l) * 2, mtof(l) * 2, dt * .9, 'triangle', .018, at, bgmBus); } else if (big === 2 && k % 2) tone(mtof(C[(k >> 1) % 4] + 12), mtof(C[(k >> 1) % 4] + 12), dt * 1.6, 'sine', .055, at, bgmBus);
        if (S.drum) { if (k === 0 || k === 4 || k === 5 && big % 2) tone(140, 46, .16, 'sine', .22, at, bgmBus); hat(at, k % 2 ? .030 : .016); if (k === 4) hat(at, .07); } else if (k === 4) hat(at, .012);
        step++; nextT += dt;
      }
    }, 60);
  }
  function setVolume(kind, v) { vol[kind] = v; if (kind === 'sfx' && sfxBus) sfxBus.gain.value = v; if (kind === 'bgm' && bgmBus) bgmBus.gain.value = v; if (!muted0) try { localStorage.setItem('rats_vol', JSON.stringify(vol)); } catch (e) {} }
  window.RatsSound = { init, play, music, setVolume, vol, get muted() { return vol.sfx <= 0 && vol.bgm <= 0; } };
})();
