(function () {
  'use strict';
  const T = THREE, PI = Math.PI, LIFE = .6;
  class G {
    constructor() { this.p = []; this.n = []; this.c = []; this.m = []; }
    tri(a, b, c, col, out, o = {}) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) return; n = n.map(q => q / l);
      if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) { [b, c] = [c, b]; n = n.map(q => -q); }
      const k = new T.Color(col).convertSRGBToLinear(); for (const q of [a, b, c]) { this.p.push(...q); this.n.push(...n); this.c.push(k.r, k.g, k.b); this.m.push(o.glow || 0, o.metal || 0, o.rough ?? .7); }
    }
    quad(a, b, c, d, col, out, o) { this.tri(a, b, c, col, out, o); this.tri(a, c, d, col, out, o); }
    plate(pts, h, top, bot, side, o = {}, f = q => q) {
      const y = o.y || 0, up = pts.map(q => f([q[0], y + h / 2, q[1]])), dn = pts.map(q => f([q[0], y - h / 2, q[1]])), N = pts.length, mid = L => L.reduce((a, q) => [a[0] + q[0] / N, a[1] + q[1] / N, a[2] + q[2] / N], [0, 0, 0]), mu = mid(up), md = mid(dn), U = [mu[0] - md[0], mu[1] - md[1], mu[2] - md[2]], D = U.map(q => -q), mm = mu.map((q, i) => (q + md[i]) / 2);
      for (let i = 1; i < N - 1; i++) { this.tri(up[0], up[i], up[i + 1], top, U, o); this.tri(dn[0], dn[i], dn[i + 1], bot, D, o); }
      for (let i = 0; i < N; i++) { const j = (i + 1) % N, e = [0, 1, 2].map(k => (up[i][k] + dn[j][k]) / 2 - mm[k]); this.quad(up[i], up[j], dn[j], dn[i], side, e, o); } return this;
    }
    box(x, y, z, w, h, d, top, bot, side, o = {}, f) { return this.plate([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], h, top, bot || top, side || top, { ...o, y }, f); }
    mark(x, z, w, d, y, col, rot = 0, o, f = q => q) { const c = Math.cos(rot), s = Math.sin(rot), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => f([x + a * w / 2 * c - b * d / 2 * s, y, z + a * w / 2 * s + b * d / 2 * c])); this.quad(...P, col, [0, 1, 0], o); return this; }
    strip(w, l, n, hy, top, bot, side, o = {}) {
      const h = o.h || .014, A = []; for (let i = 0; i <= n; i++) { const t = i / n, z = (t - .5) * l, y = hy(t), k = o.tw ? o.tw(t) : 0; A.push([[-w / 2, y - k + h / 2, z], [w / 2, y + k + h / 2, z], [w / 2, y + k - h / 2, z], [-w / 2, y - k - h / 2, z]]); }
      for (let i = 0; i < n; i++) { const [a, b, c, d] = A[i], [e, f, g, q] = A[i + 1], cu = typeof top === 'function' ? top(i) : top; this.quad(a, b, f, e, cu, [0, 1, 0], o); this.quad(d, c, g, q, bot, [0, -1, 0], o); this.quad(a, e, q, d, side, [-1, 0, 0], o); this.quad(b, f, g, c, side, [1, 0, 0], o); }
      this.quad(...A[0], side, [0, 0, -1], o); this.quad(...A[n], side, [0, 0, 1], o); return this;
    }
    ring(n, lv, top, bot, o = {}) {
      const X = o.x || 0, Z = o.z || 0, sx = o.sx || 1, sz = o.sz || 1, a0 = o.a || 0, R = lv.map(([r, y]) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * PI * 2; return [X + Math.cos(a) * r * sx, y, Z + Math.sin(a) * r * sz]; }));
      for (let k = 0; k < lv.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = a0 + (i + .5) / n * PI * 2, dy = lv[k][0] - lv[k + 1][0], dh = lv[k + 1][1] - lv[k][1]; this.quad(R[k][i], R[k][j], R[k + 1][j], R[k + 1][i], lv[k][2], [Math.cos(a) * dh, dy, Math.sin(a) * dh], o); }
      const cap = (L, c, u) => { for (let i = 1; i < n - 1; i++) this.tri(L[0], L[i], L[i + 1], c, u, o); }; cap(R[0], bot, [0, -1, 0]); cap(R[R.length - 1], top, [0, 1, 0]); return this;
    }
    geo() {
      const g = new T.BufferGeometry(), N = this.p.length / 3, S = {}, key = i => [0, 1, 2].map(k => Math.round(this.p[i * 3 + k] * 2000)).join(), oN = [];
      for (let i = 0; i < N; i++) { const s = S[key(i)] = S[key(i)] || [0, 0, 0]; for (let k = 0; k < 3; k++) s[k] += this.n[i * 3 + k]; } for (let i = 0; i < N; i++) { const s = S[key(i)], l = Math.hypot(...s) || 1; oN.push(s[0] / l, s[1] / l, s[2] / l); }
      for (const [n, a] of [['position', this.p], ['normal', this.n], ['color', this.c], ['aM', this.m], ['oN', oN]]) g.setAttribute(n, new T.Float32BufferAttribute(a, 3)); return g;
    }
  }
  const arc = h => t => h * (4 * (t - .5) * (t - .5)), wave = (h, k) => t => h * Math.sin(t * PI * k), MET = { metal: .12, rough: .3 };
  const cushion = (g, a, b, foam) => g.ring(4, [[.13, -.07, foam], [.20, -.03, a], [.21, .03, a], [.15, .085, b]], b, foam, { a: PI / 4, sx: 1.15 });
  const PART = {
    paper: { w: 0, f: g => { g.strip(.27, .36, 3, arc(.055), '#fff8e2', '#f2b63a', '#d98a2e', {}); g.mark(0, -.02, .19, .026, .016, '#c9a46a'); g.mark(0, .045, .19, .026, .017, '#c9a46a'); g.mark(-.02, -.135, .20, .045, .05, '#e0473c', 0, {}, q => [q[0], q[1] + (-.135 - q[2]) * .28, q[2]]); } },
    cover: { w: 1, f: g => { g.box(0, 0, 0, .34, .035, .27, '#e2574c', '#b83a34', '#f08a78', { rough: .5 }); g.box(-.155, .06, 0, .035, .12, .27, '#e2574c', '#b83a34', '#e2574c', { rough: .5 }); g.mark(.05, 0, .15, .10, .020, '#fff3d0'); } },
    stack: { w: 1, f: g => { g.box(0, -.025, 0, .25, .05, .21, '#fff0bd', '#e8b84a', '#eebf55'); g.box(.015, .025, .01, .25, .05, .21, '#fffaf0', '#f7dc92', '#f7dc92', {}, q => [q[0] * .97 - q[2] * .2, q[1], q[2] * .97 + q[0] * .2]); } },
    env: { w: 0, f: g => { g.plate([[-.20, -.15], [.10, -.15], [.05, -.07], [.14, -.01], [.06, .06], [.12, .15], [-.20, .15]], .03, '#4f65d6', '#7c8fe6', '#eef2ff'); g.mark(-.06, .035, .24, .026, .017, '#b9c6ff', .62); g.mark(-.06, -.035, .24, .026, .018, '#b9c6ff', -.62); } },
    wing: { w: 0, f: g => { for (let i = 0; i < 3; i++) { const a = -.45 + i * .45, L = .36 - i * .05, c = Math.cos(a), s = Math.sin(a), P = (u, v) => [u * c - v * s - .15, u * s + v * c]; g.plate([P(0, 0), P(L * .6, -.055), P(L, 0), P(L * .6, .055)], .022, i === 1 ? '#c9d5ff' : '#ffffff', '#a9b8ff', '#6f83e8', { y: i * .02 }); } } },
    alert: { w: 1, f: g => { g.ring(6, [[.055, -.10, '#e8302c'], [.115, -.04, '#ff4a40'], [.115, .04, '#ff6a58'], [.055, .10, '#ff4a40']], '#ff6a58', '#c92522', { rough: .3 }); g.mark(0, -.012, .024, .055, .102, '#ffffff'); g.mark(0, .034, .024, .020, .102, '#ffffff'); } },
    handset: { w: 1, f: g => { g.box(0, 0, -.05, .40, .075, .075, '#ffd23c', '#e0a51e', '#f3b92a', { rough: .4 }); for (const e of [-1, 1]) { g.box(e * .15, 0, .035, .12, .10, .10, '#ffdf6a', '#e0a51e', '#ffd23c', { rough: .4 }); g.mark(e * .15, .066, .122, .040, .052, '#6b4a10'); g.quad([e * .15 - .061, .05, .0865], [e * .15 + .061, .05, .0865], [e * .15 + .061, -.05, .0865], [e * .15 - .061, -.05, .0865], '#6b4a10', [0, 0, 1]); } } },
    pad: { w: 1, f: g => { g.box(0, 0, 0, .27, .06, .29, '#fff3e0', '#a87716', '#e3a820', { rough: .5 }); for (let i = 0; i < 9; i++) g.mark((i % 3 - 1) * .078, ((i / 3 | 0) - 1) * .084, .052, .056, .0325, i === 8 ? '#ee5a3a' : '#3d3142'); } },
    coil: { w: 0, f: g => g.strip(.075, .36, 5, t => Math.round(t * 5) % 2 ? .06 : -.03, '#9a6a12', '#6d4a0c', '#c08a20', { h: .03 }) },
    clip: { w: 1, f: g => { g.plate([[-.17, .06], [-.13, -.05], [.13, -.05], [.17, .06]], .07, '#dfe7f7', '#8d9bb8', '#b4c0d8', MET); g.plate([[-.08, -.05], [-.06, -.15], [.06, -.15], [.08, -.05]], .045, '#c2cde2', '#8d9bb8', '#9fadc9', MET); g.mark(0, -.105, .05, .045, .024, '#235f5c'); } },
    form: { w: 0, f: g => { g.strip(.27, .35, 3, arc(.05), '#fffdf2', '#5fb8ae', '#2f7f79'); for (const z of [-.11, -.055, 0]) g.mark(-.02, z, .17, .022, .042 - (z + .11) * .24, '#8fbcb2'); g.mark(.05, .095, .11, .11, .040, '#ea3a34', .5); g.mark(.05, .095, .055, .055, .043, '#fffdf2', .5); } },
    shard: { w: 1, f: g => g.plate([[-.18, -.13], [.09, -.15], [.19, -.02], [.05, .03], [.02, .16], [-.14, .11]], .045, '#2f8a82', '#235f5c', '#6fc9bd', { rough: .45 }) },
    lid: { w: 1, f: g => { g.ring(8, [[.185, -.045, '#f0862c'], [.175, .005, '#ffa24e'], [.12, .06, '#f0913f']], '#ffb870', '#b85f18', { rough: .35 }); g.mark(.05, 0, .05, .05, .062, '#5a2c1a', .4); } },
    drop: { w: 1, wet: 1, f: g => g.ring(6, [[.045, -.10, '#6b3216'], [.095, -.045, '#8a4520'], [.07, .035, '#a4582c'], [.004, .14, '#a4582c']], '#a4582c', '#4a2210', { rough: .14 }) },
    straw: { w: 1, f: g => { g.box(0, 0, .03, .055, .055, .30, '#4fc48c', '#2c8a5c', '#3aa874', { rough: .4 }); g.box(0, 0, -.17, .055, .055, .16, '#e9fff2', '#2c8a5c', '#4fc48c', { rough: .4 }, q => [q[0] + (-.10 - q[2]) * .8, q[1], q[2] + .02]); } },
    seat: { w: 1, f: g => cushion(g, '#7450b8', '#9d80dc', '#ffd98a') },
    wheel: { w: 1, f: g => { g.ring(8, [[.115, -.045, '#f2a052'], [.14, 0, '#f2a052'], [.115, .045, '#f2a052']], '#4b3c80', '#3a2f63', { rough: .4 }); g.mark(0, 0, .07, .07, .047, '#ffc98a', .78); } },
    rest: { w: 1, f: g => { g.box(0, .03, 0, .10, .07, .36, '#ffb568', '#c9772c', '#f2a052', { rough: .45 }); g.box(0, -.05, .06, .05, .10, .07, '#4b3c80', '#3a2f63', '#4b3c80'); } },
    card: { w: 0, f: g => { g.plate([[-.20, -.14], [.17, -.15], [.12, -.05], [.20, .02], [.12, .07], [.15, .15], [-.17, .14]], .045, '#dca365', '#b57d42', '#ffdca4', { rough: .88 }); g.mark(-.10, 0, .08, .27, .024, '#fbeac4'); } },
    fold: { w: 1, f: g => { g.box(.06, -.06, 0, .25, .04, .28, '#c98f55', '#b57d42', '#ffdca4', { rough: .88 }); g.box(-.06, .05, 0, .04, .24, .28, '#ffdca4', '#b57d42', '#dca365', { rough: .88 }); g.quad([-.082, .10, -.07], [-.082, .10, .07], [-.082, -.02, .07], [-.082, -.02, -.07], '#ee5647', [-1, 0, 0]); } },
    tape: { w: 0, f: g => g.strip(.095, .46, 5, wave(.055, 2.4), '#fff0c8', '#d9a850', '#d9a850', { h: .016, rough: .25, tw: t => .02 * Math.sin(t * 5) }) },
    tray: { w: 1, f: g => { g.box(0, 0, 0, .36, .05, .28, '#eef1f9', '#5f6f9e', '#7d8bb0', { rough: .4 }); g.box(0, .04, .125, .36, .07, .035, '#6f80b2', '#5f6f9e', '#5f6f9e', { rough: .4 }); g.mark(0, -.02, .26, .16, .027, '#8affc4', 0, { glow: .4 }); } },
    roll: { w: 1, f: g => g.box(0, 0, 0, .10, .10, .38, '#3f4a72', '#2f3a62', '#53608e', { rough: .3 }) },
    jam: { w: 0, f: g => g.strip(.25, .32, 5, t => Math.round(t * 5) % 2 ? .05 : -.03, i => i % 2 ? '#fffdf2' : '#dfe6f6', '#8d9ef0', '#5f6f9e') },
    crown: { w: 1, f: g => { g.box(0, 0, .07, .32, .05, .08, '#f3cf62', '#b98a24', '#e8c25c', MET); for (const i of [-1, 0, 1]) { g.plate([[i * .11 - .055, .03], [i * .11 + .055, .03], [i * .125, -.12 - (i ? 0 : .04)]], .045, '#ffe08a', '#b98a24', '#e8c25c', MET); g.mark(i * .11, .07, .04, .04, .027, i ? '#ff6a7a' : '#7ad0ff', .78); } } },
    throne: { w: 1, f: g => cushion(g, '#8a3f4c', '#b85c6a', '#e8c25c') },
    stud: { w: 1, f: g => g.ring(6, [[.05, -.09, '#c99a30'], [.10, -.035, '#e8c25c'], [.10, .035, '#ffe08a'], [.05, .09, '#ffe08a']], '#fff0b8', '#a87716', MET) }
  };
  const SET = {
    docs: [['paper', 1.1], ['paper', 1], ['cover', 1], ['paper', .9], ['stack', .95], ['paper', .8]],
    mail: [['env', 1.15], ['wing', 1.1], ['alert', 1], ['wing', .9], ['env', .8], ['wing', .7]],
    phone: [['handset', 1.25], ['pad', 1.05], ['coil', 1.1], ['pad', .6], ['coil', .8], ['handset', .65]],
    board: [['clip', 1.2], ['form', 1.1], ['shard', 1.15], ['form', .9], ['shard', .8], ['shard', .65]],
    cup: [['lid', 1.2], ['drop', 1.2], ['straw', 1.1], ['drop', 1], ['drop', .8], ['drop', .65]],
    chair: [['seat', 1.35], ['wheel', 1.25], ['rest', 1.25], ['wheel', 1.1], ['seat', .85], ['wheel', .95]],
    box: [['card', 1.3], ['tape', 1.15], ['fold', 1.1], ['card', .95], ['tape', .85], ['card', .7]],
    boss: [['tray', 1.8], ['jam', 1.7], ['roll', 1.6], ['jam', 1.4], ['tray', 1.2], ['jam', 1.1]],
    king: [['crown', 1.8], ['throne', 1.7], ['stud', 1.5], ['throne', 1.3], ['stud', 1.2], ['stud', 1]]
  };
  window.SHARDS3 = (scene, opt = {}) => {
    const MAX = opt.max || 260, [F3, F2] = opt.few || [240, 360], res = TOON.shared.res, rnd = opt.rnd || Math.random, live = [], P = {};
    const line = new T.ShaderMaterial({ side: T.BackSide, uniforms: { res, px: { value: 1.15 } }, vertexShader: 'attribute vec3 color,oN;varying vec3 c;uniform vec2 res;uniform float px;void main(){c=color;mat4 im=instanceMatrix;vec4 p=projectionMatrix*modelViewMatrix*im*vec4(position,1.);vec2 n=(projectionMatrix*vec4(normalMatrix*(mat3(im)*oN),0.)).xy*vec2(res.x/res.y,1.);n=normalize(n+1e-6);p.xy+=n*vec2(res.y/res.x,1.)*px*2./1080.*p.w;p.z+=.00006*p.w;gl_Position=p;}', fragmentShader: 'varying vec3 c;void main(){gl_FragColor=vec4(mix(c*vec3(.34,.24,.30),vec3(.09,.05,.11),.35),0.);}' });
    for (const k in PART) { const b = new G(); PART[k].f(b); const geo = b.geo(), m = new T.InstancedMesh(geo, opt.pbr, MAX), l = new T.InstancedMesh(geo, line, MAX); l.instanceMatrix = m.instanceMatrix; m.instanceMatrix.setUsage(T.DynamicDrawUsage); l.layers.set(1); m.frustumCulled = l.frustumCulled = false; m.receiveShadow = true; m.castShadow = !!opt.shadow; m.count = l.count = 0; m.visible = l.visible = false; scene.add(m, l); P[k] = { m, l, n: 0, w: PART[k].w, wet: PART[k].wet, tris: geo.attributes.position.count / 3 }; }
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), R = (a, b) => a + (b - a) * rnd(), flat = a => Math.round(a / PI) * PI;
    return {
      parts: P, sets: SET, live, has: t => t in SET,
      burst(type, x, y, z, o = {}) {
        const L = SET[type]; if (!L) return; const n = Math.min(o.n || 6, live.length >= F2 ? 2 : live.length >= F3 ? 3 : 6), z0 = live.length >= F2 ? .6 : live.length >= F3 ? .78 : 1, v = o.v || 1, a0 = rnd() * 7;
        for (let i = 0; i < n; i++) { const [k, s] = L[i], p = P[k], a = a0 + i * PI * 2 / n + R(-.4, .4), r = R(1.0, 2.1) * v; live.push({ k, x: x + Math.cos(a) * .12, y: y + R(-.1, .2), z: z + Math.sin(a) * .12, vx: Math.cos(a) * r + (o.dx || 0), vy: R(1.7, 2.9) * Math.sqrt(v), vz: Math.sin(a) * r + (o.dz || 0), rx: R(-.8, .8), ry: a, rz: R(-.8, .8), wx: R(5, 11) * (rnd() < .5 ? -1 : 1) * (p.w ? 1 : .7), wy: R(-5, 5), wz: R(-5, 5), s: s * (o.s || 1) * 1.22 * z0, t: 0, g: 0, d: R(0, .05) }); }
      },
      tick(dt) {
        for (let i = live.length - 1; i >= 0; i--) {
          const b = live[i], p = P[b.k]; b.t += dt; const t = b.t + b.d; if (t >= LIFE) { live[i] = live[live.length - 1]; live.pop(); continue; }
          if (!b.g) { b.vy -= (p.w ? 17 : 14) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rx += b.wx * dt; b.ry += b.wy * dt; b.rz += b.wz * dt; if (b.y < .05 && b.vy < 0) { b.y = .05; if (p.w && !p.wet && b.vy < -2 && !b.h) { b.h = 1; b.vy = -b.vy * .22; b.vx *= .5; b.vz *= .5; } else { b.g = 1e-6; b.fx = flat(b.rx); b.fz = flat(b.rz); } } }
          else { b.g += dt; const q = Math.min(1, dt * 26), e = Math.exp(-9 * dt); b.vx *= e; b.vz *= e; b.x += b.vx * dt; b.z += b.vz * dt; b.rx += (b.fx - b.rx) * q; b.rz += (b.fz - b.rz) * q; }
          if (p.n >= MAX) continue; const pop = 1 + .35 * Math.max(0, 1 - b.t / .08), out = Math.min(1, (LIFE - t) / .10), s = b.s * pop * out, w = p.wet && b.g ? Math.min(1, b.g / .05) : 0;
          if (w) E.set(0, b.ry, 0); else E.set(b.rx, b.ry, b.rz); M.compose(V.set(b.x, b.y - w * .035, b.z), Q.setFromEuler(E), S.set(s * (1 + w * .7), s * (1 - w * .86), s * (1 + w * .7))); M.toArray(p.m.instanceMatrix.array, p.n++ * 16);
        }
        for (const k in P) { const p = P[k]; p.m.count = p.l.count = p.n; p.m.visible = p.l.visible = p.n > 0; if (p.n) p.m.instanceMatrix.needsUpdate = true; p.n = 0; }
      },
      clear() { live.length = 0; this.tick(0); }
    };
  };
})();
