(function () {
  'use strict';
  const G = {};

  const KO = ['', '만', '억', '조', '경', '해'], EN = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
  G.fmt = function (n) {
    if (!isFinite(n)) return '∞';
    if (n < 0) return '-' + G.fmt(-n);
    const ko = G.lang === 'ko', base = ko ? 1e4 : 1e3, u = ko ? KO : EN;
    let i = 0;
    while (n >= base && i < u.length - 1) { n /= base; i++; }
    if (i === u.length - 1 && n >= base) return n.toExponential(2) + u[i];
    const d = i === 0 || n >= 100 ? 0 : n >= 10 ? 1 : 2, p = Math.pow(10, d);
    return (Math.floor(n * p + 1e-9) / p).toLocaleString('en-US') + u[i]; // 내림: 살 수 없는데 살 수 있어 보이지 않게
  };

  G.lang = (navigator.language || 'en').startsWith('ko') ? 'ko' : 'en';
  G.words = { ko: {}, en: {} };
  G.t = k => G.words[G.lang][k] ?? G.words.en[k] ?? k;

  G.save = {
    id: 'game_change_me', version: 1,
    write(state) {
      try { localStorage.setItem(this.id, JSON.stringify({ v: this.version, at: Date.now(), state })); return true; }
      catch (e) { return false; }
    },
    read(fresh, upgrade) {
      let raw = null;
      try { raw = localStorage.getItem(this.id); } catch (e) {}
      if (!raw) return fresh;
      try {
        const d = JSON.parse(raw);
        if (!d || typeof d.state !== 'object' || !d.state) throw new Error('bad save');
        const s = d.v !== this.version && upgrade ? upgrade(d.state, d.v) : d.state;
        return Object.assign({}, fresh, s);
      } catch (e) {
        try { localStorage.setItem(this.id + '_broken', raw); } catch (_) {}
        return fresh;
      }
    },
    clear() { try { localStorage.removeItem(this.id); } catch (e) {} }
  };

  let ac = null, master = null, last = 0;
  G.sound = {
    on: true,
    unlock() {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        ac = new C(); master = ac.createGain(); master.gain.value = this.on ? 0.35 : 0;
        const limit = ac.createDynamicsCompressor(); master.connect(limit); limit.connect(ac.destination);
      }
      if (ac.state === 'suspended' && !G.paused) ac.resume();
    },
    set(on) { this.on = on; if (master) master.gain.value = on ? 0.35 : 0; },
    tone(f, len = 0.12, type = 'triangle', vol = 0.5, slide = 1) {
      if (!ac || !this.on || G.paused) return;
      const t = ac.currentTime; if (t - last < 0.02) return; last = t; // 한꺼번에 겹쳐 찢어지는 것 방지
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + len);
    },
    noise(len = 0.12, vol = 0.4, f = 2500, q = 0.8, slide = 1) {
      if (!ac || !this.on || G.paused) return; const t = ac.currentTime; if (t - (this.ln || 0) < 0.03) return; this.ln = t;
      if (!this.nb) { this.nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); o.buffer = this.nb; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f * slide, t + len); b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(b); b.connect(g); g.connect(master); o.start(t, Math.random() * 0.5); o.stop(t + len);
    },
    pop(step = 0) { this.tone(420 * Math.pow(2, Math.min(step, 12) / 12), 0.09, 'triangle', 0.5, 1.5); },
    coin(step = 0) { this.tone(880 * Math.pow(2, Math.min(step, 12) / 12), 0.14, 'sine', 0.45, 1.33); },
    buy() { this.tone(330, 0.22, 'square', 0.18, 2); }
  };

  G.paused = false;
  G.loop = function (update, draw) {
    const STEP = 1 / 60; let prev = performance.now(), acc = 0;
    function frame(now) {
      const dt = Math.min(0.25, (now - prev) / 1000); prev = now;
      if (!G.paused) { acc += dt; while (acc >= STEP) { update(STEP); acc -= STEP; } }
      draw(acc / STEP, dt);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };

  let busy = false;
  async function run(fn, fallback) {
    if (busy) return fallback;
    busy = true; const was = G.paused; G.paused = true; if (ac) ac.suspend();
    try { return await fn(); } catch (e) { return fallback; }
    finally { busy = false; G.paused = was; if (ac && !was) ac.resume(); }
  }
  G.ads = {
    provider: null,
    get ready() { return !!this.provider; }, // false 면 광고 단추를 숨긴다
    rewarded() { return this.provider ? run(async () => (await this.provider.rewarded()) === true, false) : Promise.resolve(false); },
    between() { return this.provider ? run(() => this.provider.between()) : Promise.resolve(); }
  };

  addEventListener('pointerdown', () => G.sound.unlock());
  addEventListener('keydown', () => G.sound.unlock());
  window.G = G;
})();
