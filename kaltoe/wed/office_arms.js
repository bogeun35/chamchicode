(function () {
  'use strict';
  const T = THREE, PI = Math.PI, W = '#f7f8fb', LG = '#d9dee8', MG = '#aab2c2', DK = '#3a4054', INK = '#23283a', PAPER = '#fffdf6';
  const ST = { metal: .9, rough: .22 }, SAT = { metal: .55, rough: .35 }, GLOSS = { rough: .22 }, MATTE = { rough: .75 };
  const HUE = { stapler: '#e2402f', pencil: '#f4b41e', spray: '#7fbf2e', shred: '#7359c4', water: '#2c8fe6', fan: '#22b39b', tape: '#f07a26', laser: '#e23b4e', copy: '#46506a', coffee: '#7b4528' };

  const crease = (g, deg = 38) => {
    g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = p.count, fn = [], at = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), N = new Float32Array(n * 3), lim = Math.cos(deg * PI / 180);
    for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); fn.push(b.clone().cross(c)); }
    const key = i => `${Math.round(p.getX(i) * 4e3)},${Math.round(p.getY(i) * 4e3)},${Math.round(p.getZ(i) * 4e3)}`; for (let i = 0; i < n; i++) { const k = key(i); if (!at.has(k)) at.set(k, []); at.get(k).push(i / 3 | 0); }
    const u = fn.map(q => q.clone().normalize()); for (let i = 0; i < n; i++) { const f = i / 3 | 0; a.set(0, 0, 0); for (const q of at.get(key(i))) if (u[q].dot(u[f]) > lim) a.add(fn[q]); a.normalize().toArray(N, i * 3); }
    g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
  };
  const path = (P, H) => { const s = H ? new T.Path() : new T.Shape(), n = P.length; P.forEach((q, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], r = q[2] || .001, la = Math.hypot(a[0] - q[0], a[1] - q[1]), lc = Math.hypot(c[0] - q[0], c[1] - q[1]), ra = Math.min(r, la * .49) / la, rc = Math.min(r, lc * .49) / lc, x0 = q[0] + (a[0] - q[0]) * ra, y0 = q[1] + (a[1] - q[1]) * ra; if (i) s.lineTo(x0, y0); else s.moveTo(x0, y0); s.quadraticCurveTo(q[0], q[1], q[0] + (c[0] - q[0]) * rc, q[1] + (c[1] - q[1]) * rc); }); s.closePath(); return s; };
  const push = (s, w, bv, cs) => { const g = new T.ExtrudeGeometry(s, { depth: w - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: w < .24 ? 1 : 2, curveSegments: cs }); g.translate(0, 0, -w / 2 + bv); return crease(g); };
  const ext = (P, w, bv, holes) => { const s = path(P); for (const h of holes || []) s.holes.push(path(h, 1)); return push(s, w, bv, w < .1 ? 2 : 3); };
  const side = (P, w, bv = .012, holes) => ext(P, w, bv, holes).rotateY(-PI / 2); // 점은 [앞뒤 z, 높이 y, 둥글기]
  const ring = (R, r, w, bv = .006) => { const s = new T.Shape(), h = new T.Path(); s.absarc(0, 0, R, 0, PI * 2); h.absarc(0, 0, r, 0, PI * 2, true); s.holes.push(h); return push(s, w, bv, 14).rotateY(-PI / 2); }; // 축이 x 인 고리

  const lathe = (r0, r1, h, b, seg) => { b = Math.min(b, h / 2, Math.max(r0, r1)); const m = Math.max(r0, r1) > .1 ? 2 : 1, pt = [new T.Vector2(0, -h / 2)]; for (let i = 0; i <= m; i++) { const a = i / m * PI / 2; pt.push(new T.Vector2(Math.max(.001, r0 - b + Math.sin(a) * b), -h / 2 + b - Math.cos(a) * b)); } for (let i = 0; i <= m; i++) { const a = i / m * PI / 2; pt.push(new T.Vector2(Math.max(.001, r1 - b + Math.cos(a) * b), h / 2 - b + Math.sin(a) * b)); } pt.push(new T.Vector2(0, h / 2)); return new T.LatheGeometry(pt, seg); };
  class LB extends K3.B {
    box(x, y, z, w, h, d, r, c, o) { const L = [w, h, d].sort((a, b) => a - b); return L[1] < .075 || L[0] < .009 ? this.add(new T.BoxGeometry(w, h, d), x, y, z, c, o) : this.add(K3.rbox(w, h, d, r, 1), x, y, z, c, o); }
    can(x, y, z, r0, r1, h, b, c, o) { const R = Math.max(r0, r1); return this.add(lathe(r0, r1, h, b, R < .02 ? 6 : R < .05 ? 10 : R < .1 ? 12 : 18), x, y, z, c, o); }
    turn(x, y, z, p, c, o) { return this.add(new T.LatheGeometry(new T.SplineCurve(p.map(q => new T.Vector2(Math.max(q[0], .0005), q[1]))).getPoints(Math.round(p.length * 1.6)), 16), x, y, z, c, o); }
    tor(x, y, z, R, r, c, o) { return this.add(new T.TorusGeometry(R, r, r < .008 ? 3 : 4, R < .06 ? 10 : 20, o && o.arc || PI * 2), x, y, z, c, o); }
    tube(p, r, c, o) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), Math.max(4, p.length * 2), r, r < .008 ? 3 : 5), 0, 0, 0, c, o); }
    taper(p, f, c, o) { return this.add(K3.taper(p, f, Math.min(o && o.n || 8, 9), 5), 0, 0, 0, c, o); }
  }

  const paper = (b, x, y, z, w, d, n = 1) => { for (let i = 0; i < n; i++) b.box(x + Math.sin(i * 5) * .004, y + i * .007, z + Math.cos(i * 7) * .004, w, .006, d, .002, i % 3 === 1 ? '#efece2' : PAPER, { rot: [0, Math.sin(i * 3) * .02, 0], rough: .8, k: 1 }); };
  const swivel = (b, r, two) => { b.can(0, .035, 0, r + .06, r + .08, .07, .02, DK, GLOSS); b.can(0, .085, 0, r, r, .05, .012, two ? '#ffcf4a' : LG, SAT); b.can(0, .16, 0, .075, .10, .14, .012, DK, SAT); },
    knife = (b, x, y0, k) => { const y = y0 + .29, L = .50 * k;
      b.box(x, y, -.02, .15 * k, .15 * k, .52 * k, .03, HUE.tape, { ...GLOSS, top: '#ff9a4c' }); b.box(x, y + .072 * k, .0, .055, .02, .36 * k, .004, INK); b.box(x, y + .10 * k, -.03, .085, .055, .10, .014, '#ffcf4a', GLOSS); for (let i = 0; i < 4; i++) b.box(x, y, -.20 * k + i * .045, .156 * k, .10 * k, .014, .004, '#c9551a');
      b.box(x, y, .245 * k, .125 * k, .135 * k, .05, .01, LG, ST); b.add(side([[.24 * k, y - .055 * k, .002], [.24 * k + L - .10 * k, y - .055 * k, .002], [.24 * k + L, y + .07 * k, .002], [.24 * k, y + .07 * k, .002]], .022, .004), x, 0, 0, '#f3f7fd', ST);
      for (let i = 0; i < 4; i++) b.box(x, y + .008 * k, .34 * k + i * .085 * k, .028, .125 * k, .010, .002, '#8b97b0', { rot: [-.62, 0, 0] }); },
    bolt = (b, x, y, z, r, c = MG) => b.can(x, y, z, r, r, .014, .004, c, { rot: [PI / 2, 0, 0], ...ST, seg: 24 });
  const cup = (b, x, y, z, s = 1) => { b.can(x, y + .075 * s, z, .046 * s, .062 * s, .15 * s, .006, W, { ...GLOSS, seg: 22 }); b.can(x, y + .078 * s, z, .0535 * s, .0595 * s, .06 * s, .003, HUE.coffee, { seg: 22, ...MATTE }); b.can(x, y + .151 * s, z, .066 * s, .060 * s, .016 * s, .006, W, { seg: 22, ...GLOSS }); };
  const can = (b, x, y, z, s, ry = 0) => b.group(x, y, z, ry, q => {
    q.can(0, .012, 0, .150, .150, .024, .008, '#cfd5e0', { ...ST, seg: 36 }); q.can(0, .29, 0, .146, .146, .54, .006, W, { ...GLOSS, seg: 36 }); q.can(0, .25, 0, .1475, .1475, .30, .002, HUE.spray, { ...GLOSS, seg: 36, top: '#9ad645' });
    for (let i = 0; i < 3; i++) q.taper([[-.085, .20 + i * .055, .125], [-.02, .215 + i * .055, .150], [.03, .195 + i * .055, .150], [.085 - i * .015, .215 + i * .055, .125]], t => .009 * (1 - t * .5), W, { n: 12, rs: 6 });
    q.turn(0, .55, 0, [[.148, 0], [.147, .012], [.120, .045], [.070, .066], [.050, .070], [0, .070]], '#dfe4ec', { ...ST, seg: 36 }); q.can(0, .635, 0, .048, .048, .035, .006, '#cfd5e0', { ...ST, seg: 20 });
    q.add(side([[-.075, .645, .02], [.060, .645, .015], [.075, .700, .015], [.085, .765, .025], [-.045, .765, .04], [-.085, .70, .03]], .105, .014), 0, 0, 0, W, GLOSS); q.add(side([[.045, .70, .01], [.105, .69, .01], [.150, .56, .02], [.125, .54, .015], [.085, .63, .03]], .055, .010), 0, 0, 0, HUE.spray, GLOSS);
    q.tube([[0, .738, .07], [0, .800, .20], [0, .872, .35]], .0125, '#e8402c', GLOSS); q.can(0, .735, .078, .020, .020, .03, .005, INK, { rot: [PI / 2 - .4, 0, 0], seg: 12 });
  }, s);
  const shreds = (b, x, y, z, w, n, k = 1) => { for (let i = 0; i < n; i++) { const h = (.05 + (i * .377 % 1) * .10) * k; b.box(x - w / 2 + (i * .618 % 1) * w, y + h * .55, z + (i % 3) * .003, .011, h * 1.1, .004, .001, [PAPER, '#ffe9b0', '#e6ecf8', PAPER, '#d9cdf6'][i % 5], { rot: [0, 0, Math.sin(i * 7) * .5], k: 1 }); } };
  const ice = (b, n, at, s) => { let q = 11; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const p = at(i, r); b.box(p[0], p[1], p[2], s * 1.7, s * 1.7, s * 1.7, s * .3, i % 3 ? '#dff4ff' : '#b9e4fb', { rot: [r() * 3, r() * 3, r() * 3], rough: .08, glow: .10, k: 1 }); } };
  const cage = (b, y, z, R, d, c) => { const dome = t => d * Math.sqrt(1 - t * t * .96); for (const f of [1, -1]) { for (let i = 1; i < 6; i++) b.tor(0, y, z + f * dome(i / 5), R * i / 5, i === 5 ? .013 : .0045, c, GLOSS); if (f > 0) for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; b.tube([.14, .4, .7, 1].map(t => [Math.sin(a) * R * t, y + Math.cos(a) * R * t, z + dome(t)]), .0042, c, GLOSS); } } b.tor(0, y, z, R, .016, c, GLOSS); };
  const blades = (b, n, R, c, flip) => { b.can(0, 0, 0, .05, .055, .07, .015, W, { rot: [PI / 2, 0, 0], ...GLOSS, seg: 20 }); for (let i = 0; i < n; i++) { const g = ext([[-.030, .03, .01], [.040, .03, .01], [.130, R * .72, .07], [.070, R, .05], [-.055, R * .93, .07], [-.075, R * .45, .06]], .012, .004); g.rotateY(.42); if (flip) g.rotateY(-.84); g.rotateZ(i / n * PI * 2); b.add(g, 0, 0, 0, c, GLOSS); } };
  const roll = (b, x, y, z, R, w) => { b.add(ring(R, R * .50, w), x, y, z, '#f0dfa6', { rough: .18 }); b.add(ring(R * .97, R * .70, w + .004, .003), x, y, z, '#e6cf88', { rough: .18 }); b.add(ring(R * .52, R * .40, w + .012, .004), x, y, z, '#fffaf0', MATTE); b.add(ring(R * .41, .03, w - .03, .004), x, y, z, W, GLOSS); };
  const strip = (b, P, w, x = 0) => { const c = new T.CatmullRomCurve3(P.map(q => new T.Vector3(0, q[1], q[0]))), n = 9; for (let i = 0; i < n; i++) { const a = c.getPointAt(i / n), d = c.getPointAt((i + 1) / n); b.box(x, (a.y + d.y) / 2, (a.z + d.z) / 2, w, .007, a.distanceTo(d) * 1.12, .002, '#f7ebbf', { rot: [Math.atan2(a.y - d.y, d.z - a.z), 0, 0], rough: .12, k: 1 }); } };
  const teeth = (b, y, z, w, n, x = 0) => { b.box(x, y - .022, z + .006, w, .040, .012, .003, '#dfe4ec', ST); for (let i = 0; i < n; i++) b.add(new T.ConeGeometry(w / n * .5, .026, 3), x - w / 2 + (i + .5) * w / n, y + .008, z + .006, '#eef1f6', ST); };
  const hexa = (b, R0, R1, h, z, c, o) => b.add(crease(new T.CylinderGeometry(R1, R0, h, 6).rotateX(PI / 2), 20), 0, 0, z, c, o);
  const stick = (b, z0, z1, r) => { b.can(0, 0, z0 + r * .55, r * .88, r * .92, r * 1.1, r * .3, '#f29aa6', { rot: [PI / 2, 0, 0], ...MATTE }); b.can(0, 0, z0 + r * 1.65, r * .98, r * .98, r * 1.1, r * .08, '#dfe4ec', { rot: [PI / 2, 0, 0], ...ST }); for (const q of [1.35, 1.95]) b.tor(0, 0, z0 + r * q, r * .98, r * .07, '#b8c0cf', ST); hexa(b, r * 1.04, r * 1.04, z1 - z0 - r * 2.2, (z0 + r * 2.2 + z1) / 2, HUE.pencil, GLOSS); };
  const nib = (b, h, r) => { hexa(b, r * 1.04, r * 1.04, .05, -.025, HUE.pencil, GLOSS); b.can(0, 0, h * .36, r, r * .30, h * .72, .002, '#f1cf9d', { rot: [PI / 2, 0, 0], ...MATTE }); b.can(0, 0, h * .84, r * .31, r * .04, h * .32, .001, '#33363f', { rot: [PI / 2, 0, 0], rough: .4 }); };
  const curls = (b, x, y, z, w, d, n) => { for (let i = 0; i < n; i++) b.add(new T.TorusGeometry(.024, .008, 3, 5, 4.4), x - w / 2 + (i * .618 % 1) * w, y + (i * .29 % 1) * .035, z - d / 2 + (i * .377 % 1) * d, i % 3 ? '#efc88f' : HUE.pencil, { rot: [Math.sin(i * 1.7) * .45, Math.sin(i * 2.3) * .45, i * 2.1], ...MATTE }); };

  const LZ = big => ({ muz: [0, .5, .5], base(P) { P('b', b => { swivel(b, .24); b.can(0, .3, 0, .05, .06, .3, .01, LG, ST); }); }, head(P) { P('h', b => { const k = big ? 1.25 : 1, y = .52; b.can(0, y, .02, .13 * k, .13 * k, .86, .03, '#2f3650', { rot: [PI / 2, 0, 0], seg: 30, ...GLOSS }); b.can(0, y, -.2, .137 * k, .137 * k, .3, .02, HUE.laser, { rot: [PI / 2, 0, 0], seg: 30, ...GLOSS }); b.can(0, y, .47, .15 * k, .135 * k, .1, .015, '#dfe5f2', { rot: [PI / 2, 0, 0], seg: 30, ...ST }); b.can(0, y, .525, .085 * k, .085 * k, .03, .008, '#ff4a4a', { rot: [PI / 2, 0, 0], seg: 24, glow: 2.4 }); b.can(0, y + .135 * k, .1, .06, .07, .05, .012, '#ffcf4a', { seg: 20, ...GLOSS }); b.box(0, y + .13 * k, -.24, .07, .03, .22, .01, '#dfe5f2', ST); }); } });
  const MAKE = {
    laser: { 1: LZ(0), 4: LZ(1) },
    stapler: {
      1: { muz: [.17, .42], head(P) {
        P('s1b', b => {
          b.add(side([[-.38, 0, .02], [.39, 0, .03], [.40, .045, .02], [-.24, .06, .03], [-.27, .15, .03], [-.36, .15, .03], [-.385, .05, .02]], .20, .012), 0, 0, 0, DK, GLOSS);
          b.box(0, .054, .07, .13, .008, .54, .003, '#c9cfdb', ST); b.box(0, .060, .325, .11, .012, .09, .004, '#e9edf4', ST); for (const s of [-1, 1]) b.box(s * .022, .067, .325, .026, .004, .034, .001, INK);
          b.can(0, .115, -.31, .024, .024, .225, .006, '#e6eaf2', { rot: [0, 0, PI / 2], ...ST, seg: 16 });
        });
      }, arm: { at: [0, .115, -.31], rx: -.13, f(b) {
        b.add(side([[0, -.028, .008], [.665, -.028, .006], [.665, .030, .006], [0, .030, .008]], .115, .005), 0, .012, 0, '#dfe4ec', ST); b.box(0, .004, .682, .085, .062, .018, .004, '#b9c1cf', ST); b.box(0, -.018, .690, .05, .012, .010, .002, INK);
        b.add(side([[-.055, -.035, .03], [.10, .022, .03], [.60, .034, .02], [.705, .010, .02], [.715, .075, .05], [.62, .118, .06], [.34, .112, .10], [.10, .142, .09], [-.05, .105, .05]], .185, .026), 0, 0, 0, HUE.stapler, { ...GLOSS, top: '#f4664f' });
        b.box(0, .108, .55, .11, .014, .15, .006, '#b92e20', { rough: .5, rot: [.03, 0, 0] }); for (let i = 0; i < 4; i++) b.box(0, .117, .50 + i * .032, .10, .006, .010, .002, '#8f2015', { rough: .6 }); for (const s of [-1, 1]) b.box(s * .094, .062, .30, .004, .016, .30, .002, '#ffd9d2', GLOSS);
      } } },
      4: { muz: [.34, .46], head(P) {
        P('s4b', b => {
          b.add(side([[-.40, 0, .03], [.42, 0, .03], [.43, .05, .02], [-.16, .07, .03], [-.20, .30, .05], [-.38, .30, .05], [-.41, .06, .02]], .40, .016), 0, 0, 0, DK, GLOSS); b.box(0, .066, .14, .66, .022, .42, .010, W, GLOSS);
          for (let i = 0; i < 11; i++) b.box(-.30 + i * .06, .079, .33, .004, .004, i % 5 ? .03 : .055, .001, DK); b.box(0, .080, .27, .52, .010, .05, .003, '#e9edf4', ST); b.box(0, .105, -.05, .66, .06, .03, .010, HUE.stapler, GLOSS);
          for (const s of [-1, 1]) b.can(s * .215, .25, -.29, .055, .055, .03, .008, '#e6eaf2', { rot: [0, 0, PI / 2], ...ST, seg: 24 }); b.box(.255, .16, -.29, .05, .13, .12, .02, W, GLOSS); b.box(.282, .19, -.29, .004, .03, .05, .001, '#7dffb0', { glow: 1.4 });
        });
      }, arm: { at: [0, .25, -.29], rx: -.10, f(b) {
        for (let i = 0; i < 4; i++) { const q = i - 1.5; b.group(q * .138, .015, .22, q * .085, g => {
          g.box(0, .010, .24, .112, .100, .50, .008, '#dfe4ec', ST); g.box(0, .082, .19, .118, .055, .40, .010, HUE.stapler, { ...GLOSS, top: '#f4664f' });
          g.box(0, .010, .492, .092, .080, .008, .002, INK); g.box(0, .034, .498, .068, .013, .008, .001, '#f4f6fa', ST); for (const s of [-1, 1]) g.box(s * .029, .008, .498, .011, .050, .008, .001, '#f4f6fa', ST); }); }
        b.box(0, .118, .50, .66, .034, .075, .010, DK, GLOSS); for (const s of [-1, 1]) b.can(s * .27, .138, .50, .020, .020, .012, .003, '#dfe4ec', ST);
        b.add(side([[-.10, -.05, .03], [.10, -.03, .02], [.32, -.03, .02], [.33, .13, .03], [.26, .165, .03], [.02, .175, .04], [-.10, .13, .04]], .56, .024), 0, 0, 0, HUE.stapler, { ...GLOSS, top: '#f4664f' }); b.box(0, .172, .14, .40, .010, .10, .004, W, GLOSS);
        b.taper([[0, .13, -.02], [0, .27, .12], [0, .35, .34], [0, .35, .52]], () => .030, '#dfe4ec', { ...ST, n: 14, rs: 12 }); b.can(0, .35, .53, .046, .046, .34, .02, DK, { rot: [0, 0, PI / 2], rough: .5, seg: 20 });
      } } },
    },

    pencil: {
      1: { muz: [.27, .54], head(P, G) {
        P('n1', b => {
          b.box(0, .012, -.02, .36, .024, .40, .008, INK); b.box(0, .085, -.03, .37, .13, .38, .016, W, GLOSS); for (const s of [-1, 1]) b.group(0, 0, -.03, s * PI / 2, q => { q.box(0, .080, .185, .29, .095, .012, .010, '#4b5162', GLOSS); curls(q, 0, .055, .200, .22, .008, 13); q.box(0, .137, .196, .10, .014, .022, .006, MG, ST); });
          b.add(side([[-.225, .15, .02], [.165, .15, .02], [.185, .27, .05], [.13, .385, .09], [-.15, .385, .09], [-.235, .27, .05]], .40, .030), 0, 0, 0, W, GLOSS); b.box(0, .162, -.025, .404, .018, .395, .006, HUE.pencil, GLOSS);
          b.can(0, .27, .180, .088, .098, .030, .010, DK, { rot: [PI / 2, 0, 0], ...GLOSS, seg: 30 }); b.can(0, .27, .197, .066, .066, .006, .002, INK, { rot: [PI / 2, 0, 0], seg: 26 }); b.can(0, .27, -.225, .070, .070, .026, .008, DK, { rot: [PI / 2, 0, 0], seg: 26 });
          b.can(.115, .383, -.02, .030, .030, .012, .004, HUE.pencil, { ...GLOSS, seg: 20 }); b.can(-.115, .384, -.02, .013, .013, .010, .003, '#7dffb0', { glow: 1.5, seg: 12 });
        }); G('n1g', '#e6f0fa', .26, b => { for (const s of [-1, 1]) b.group(0, 0, -.03, s * PI / 2, q => q.box(0, .080, .214, .29, .095, .006, .003, '#fff')); });
      }, arm: { at: [0, .27, -.42], len: .78, f(b) { stick(b, 0, .78, .052); } }, tip: { at: [0, .27, .36], f(b) { nib(b, .20, .052); } }, dust: { at: [0, .20, .23], R: .10 } },
      4: { muz: [.46, .64], head(P, G) {
        P('n4', b => {
          b.box(0, .014, -.02, .62, .028, .56, .010, INK); b.box(0, .125, -.03, .64, .20, .54, .022, W, GLOSS); for (const s of [-1, 1]) b.group(0, 0, -.03, s * PI / 2, q => { q.box(0, .120, .320, .44, .145, .014, .012, '#4b5162', GLOSS); curls(q, 0, .070, .338, .36, .010, 18); curls(q, 0, .105, .338, .28, .010, 7); q.box(0, .206, .334, .18, .018, .028, .008, MG, ST); });
          b.add(side([[-.31, .225, .03], [.24, .225, .03], [.27, .42, .07], [.19, .68, .13], [-.21, .68, .13], [-.325, .44, .07]], .66, .040), 0, 0, 0, W, GLOSS); b.box(0, .240, -.032, .666, .026, .565, .008, HUE.pencil, GLOSS); for (const s of [-1, 1]) { b.add(side([[-.26, .30, .04], [.19, .30, .04], [.20, .43, .06], [.13, .61, .10], [-.16, .61, .10], [-.26, .44, .06]], .014, .004), s * .331, 0, 0, HUE.pencil, GLOSS); b.add(side([[-.225, .33, .03], [.155, .33, .03], [.165, .43, .05], [.10, .575, .08], [-.13, .575, .08], [-.225, .44, .05]], .012, .003), s * .335, 0, 0, '#3f4557', GLOSS); for (const q of [-1, 1]) b.can(s * .345, .475 + q * .038, -.03, .036, .036, .28, .006, '#dfe4ec', { rot: [PI / 2 + q * .10, 0, 0], ...ST }); b.box(s * .347, .475, -.03, .012, .030, .36, .003, HUE.pencil, GLOSS); b.group(s * .345, .350, -.03, s * PI / 2, q => curls(q, 0, 0, .004, .30, .008, 9)); }
          b.can(0, .455, .252, .160, .175, .045, .014, DK, { rot: [PI / 2, 0, 0], ...GLOSS, seg: 40 }); b.can(0, .455, .288, .140, .140, .008, .003, INK, { rot: [PI / 2, 0, 0], seg: 34 }); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + .5; b.box(Math.sin(a) * .125, .455 + Math.cos(a) * .125, .305, .050, .062, .040, .010, '#dfe4ec', { rot: [0, 0, -a], ...ST }); }
          b.can(0, .455, -.318, .135, .135, .030, .010, DK, { rot: [PI / 2, 0, 0], seg: 32 }); b.can(.18, .690, -.02, .070, .076, .035, .010, DK, { ...GLOSS, seg: 28 }); b.box(.18, .710, .015, .012, .006, .045, .002, HUE.pencil, { glow: .5 }); b.can(-.18, .688, -.02, .045, .048, .024, .008, '#5fd07c', { glow: .8, seg: 24 });
          b.tube([[-.24, .06, -.28], [-.30, .02, -.34], [-.36, .012, -.38]], .014, INK);
        }); G('n4g', '#e6f0fa', .22, b => { for (const s of [-1, 1]) b.box(s * .366, .455, -.03, .004, .26, .38, .001, '#fff'); for (const s of [-1, 1]) b.group(0, 0, -.03, s * PI / 2, q => q.box(0, .120, .356, .44, .145, .006, .003, '#fff')); });
      }, arm: { at: [0, .455, -.40], len: .88, f(b) { stick(b, 0, .88, .100); } }, tip: { at: [0, .455, .48], f(b) { nib(b, .19, .100); } }, dust: { at: [0, .32, .32], R: .18 } },
    },

    spray: {
      1: { muz: [.87, .35], head(P) { P('p1', b => can(b, 0, 0, 0, 1)); } },
      4: { muz: [.82, .45], base(P) { P('p4b', b => { b.can(0, .035, 0, .37, .35, .07, .015, DK, { ...GLOSS, seg: 40 }); b.can(0, .078, 0, .335, .335, .018, .006, '#dfe4ec', { ...ST, seg: 40 }); }); }, head(P) {
        P('p4', b => { for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; can(b, Math.sin(a) * .175, .085, Math.cos(a) * .175, .84, 0); b.tor(Math.sin(a) * .175, .33, Math.cos(a) * .175, .134, .013, '#dfe4ec', { rot: [PI / 2, 0, 0], ...ST }); } b.can(0, .46, 0, .022, .022, .76, .008, '#dfe4ec', { ...ST, seg: 14 }); b.tor(0, .875, 0, .05, .016, HUE.spray, GLOSS); });
      } },
    },

    shred: {
      1: { muz: [.52, .22], base(P, G) {
        P('h1', b => {
          b.add(side([[-.17, 0, .03], [.17, 0, .03], [.185, .33, .01], [-.185, .33, .01]], .56, .02), 0, 0, 0, W, GLOSS); b.box(0, .175, .174, .42, .20, .016, .012, '#5c6274', GLOSS); shreds(b, 0, .09, .184, .38, 26);
          b.add(side([[-.205, .33, .02], [.205, .33, .02], [.215, .43, .03], [.15, .505, .04], [-.17, .505, .04], [-.215, .44, .03]], .64, .02), 0, 0, 0, HUE.shred, { ...GLOSS, top: '#8a72d8' }); b.box(0, .507, -.02, .50, .010, .07, .004, INK); for (const s of [-1, 1]) b.can(0, .505, -.02 + s * .022, .016, .016, .48, .003, '#cfd5e2', { rot: [0, 0, PI / 2], ...ST, seg: 10 });
          b.box(.21, .455, .190, .10, .036, .014, .006, INK, { rot: [-.7, 0, 0] }); b.box(.235, .458, .198, .035, .022, .012, .004, '#7dffb0', { glow: 1.2, rot: [-.7, 0, 0] });
        }); G('h1g', '#dcefff', .28, b => b.box(0, .175, .196, .42, .20, .006, .003, '#fff'));
      }, arm: { at: [0, .50, -.02], rx: -.10, f(b) { b.box(0, .13, 0, .42, .26, .008, .003, PAPER, MATTE); b.box(-.10, .225, .006, .16, .014, .003, .001, '#56607c', { k: 1 }); for (let i = 0; i < 4; i++) b.box(-.03 + (i % 2) * .02, .185 - i * .032, .006, .30 - i * .03, .009, .003, .001, '#a9b2c8', { k: 1 }); } } },
      4: { muz: [.62, .30], base(P, G) {
        P('h4', b => {
          for (const s of [-1, 1]) for (const z of [-.2, .2]) b.can(s * .28, .032, z, .032, .032, .04, .008, INK, { rot: [0, 0, PI / 2], seg: 14 }); b.box(0, .33, 0, .68, .54, .54, .025, W, GLOSS); b.box(0, .32, .272, .60, .46, .018, .014, '#eceff5', GLOSS); b.box(-.03, .27, .282, .42, .28, .012, .012, '#5c6274', GLOSS); shreds(b, -.03, .15, .290, .38, 40, 1.35); b.box(.265, .40, .292, .026, .16, .022, .008, MG, ST);
          b.add(side([[-.30, .60, .02], [.29, .60, .02], [.30, .68, .03], [.20, .765, .04], [-.29, .765, .04]], .74, .022), 0, 0, 0, HUE.shred, { ...GLOSS, top: '#8a72d8' }); b.box(0, .768, .09, .60, .010, .085, .004, INK); for (const s of [-1, 1]) b.can(0, .767, .09 + s * .026, .020, .020, .58, .003, '#cfd5e2', { rot: [0, 0, PI / 2], ...ST, seg: 10 });
          b.box(-.10, .720, .270, .30, .050, .012, .006, INK, { rot: [-.85, 0, 0] }); for (let i = 0; i < 3; i++) b.box(-.19 + i * .09, .726, .277, .042, .026, .010, .004, ['#7dffb0', '#ffd257', '#ff7a66'][i], { glow: i ? .3 : 1.3, rot: [-.85, 0, 0] });
          b.box(0, .79, -.14, .52, .05, .28, .014, DK, GLOSS); b.box(0, .86, -.275, .52, .16, .02, .008, DK, GLOSS); paper(b, 0, .82, -.135, .42, .24, 9);
        }); G('h4g', '#dcefff', .28, b => b.box(-.03, .27, .302, .42, .28, .006, .003, '#fff'));
      } },
    },

    water: {
      1: { muz: [.27, .24], head(P, G) {
        P('w1', b => {
          b.add(side([[-.19, 0, .03], [.17, 0, .03], [.17, .055, .015], [.06, .065, .02], [.06, .30, .03], [.17, .33, .03], [.175, .46, .04], [-.19, .46, .04]], .42, .02), 0, 0, 0, W, GLOSS); for (const s of [-1, 1]) b.box(s * .195, .20, .10, .03, .30, .14, .010, W, GLOSS);
          b.box(0, .062, .115, .30, .010, .10, .004, '#8a94a8', ST); for (let i = 0; i < 6; i++) b.box(-.11 + i * .044, .069, .115, .010, .006, .085, .002, INK);
          [[-1, HUE.water], [1, '#e8503c']].forEach(([s, c]) => { b.can(s * .075, .285, .130, .020, .024, .055, .006, '#dfe4ec', { ...ST, seg: 14 }); b.box(s * .075, .325, .165, .060, .036, .10, .012, c, GLOSS); }); b.box(0, .405, .176, .24, .045, .010, .005, HUE.water, GLOSS); b.can(.07, .405, .184, .009, .009, .008, .002, '#ffffff', { rot: [PI / 2, 0, 0], glow: 1.5, seg: 10 });
          b.can(0, .47, 0, .12, .135, .035, .010, HUE.water, { ...GLOSS, seg: 28 }); b.turn(0, .485, 0, [[0, 0], [.05, 0], [.06, .03], [.13, .075], [.137, .12], [.137, .20], [0, .20]], '#8fd2ff', { rough: .08, glow: .12, seg: 32 });
        }); G('w1g', '#bfe6ff', .42, b => b.turn(0, .485, 0, [[.055, 0], [.065, .03], [.145, .08], [.152, .12], [.143, .155], [.152, .19], [.152, .28], [.143, .30], [.150, .325], [.142, .38], [.09, .405], [0, .41]], '#ffffff', { seg: 36 }));
      } },
      4: { muz: [.36, .34], head(P, G) {
        P('w4', b => {
          b.add(side([[-.32, 0, .03], [.30, 0, .03], [.30, .07, .02], [.10, .08, .02], [.10, .36, .03], [.28, .40, .03], [.29, .56, .04], [-.32, .56, .04]], .70, .022), 0, 0, 0, W, GLOSS); for (const s of [-1, 1]) b.box(s * .328, .24, .18, .044, .36, .22, .012, W, GLOSS); b.box(0, .235, .105, .60, .29, .01, .004, '#dcebf8', GLOSS);
          b.box(0, .47, .288, .52, .085, .012, .006, INK); b.box(-.10, .47, .296, .24, .05, .006, .003, '#8fdcff', { glow: 1.1 }); for (let i = 0; i < 2; i++) b.can(.12 + i * .08, .47, .297, .022, .022, .010, .004, i ? '#ff7a66' : HUE.water, { rot: [PI / 2, 0, 0], glow: .6, seg: 16 });
          b.add(side([[.08, .40, .01], [.27, .40, .01], [.24, .29, .02], [.13, .29, .02]], .22, .012), 0, 0, 0, HUE.water, GLOSS); b.box(0, .078, .20, .60, .012, .18, .004, '#8a94a8', ST); b.box(0, .575, 0, .66, .035, .58, .012, HUE.water, GLOSS);
          b.can(-.125, .60, -.02, .13, .145, .035, .010, HUE.water, GLOSS); b.turn(-.125, .615, -.02, [[0, 0], [.05, 0], [.07, .03], [.165, .07], [.178, .11], [.178, .24], [0, .24]], '#7cc8ff', { rough: .08, glow: .16 }); b.box(.215, .815, 0, .24, .022, .46, .008, W, GLOSS); b.box(.215, .829, .08, .10, .010, .04, .004, MG, ST); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(.215 + x * .108, .70, z * .215, .020, .22, .020, .005, W, GLOSS);
          [[-1, HUE.water], [1, '#e8503c']].forEach(([s, c]) => { b.can(s * .215, .355, .20, .022, .026, .06, .006, '#dfe4ec', ST); b.box(s * .215, .392, .235, .070, .040, .11, .012, c, GLOSS); });
          ice(b, 28, (i, r) => { const t = i / 28; return t < .3 ? [(r() - .5) * .20, .28 - t * .55, .19 + r() * .05] : [(r() - .5) * .52 * (1.1 - (t - .3) * .7), .105 + (t - .3) * .13, .20 + (r() - .5) * .16]; }, .034); ice(b, 24, (i, r) => [.215 + (r() - .5) * .15, .625 + (i / 24) * .12, (r() - .5) * .37], .038);
        }); G('w4g', '#cfeaff', .38, b => { b.box(.215, .70, 0, .225, .22, .44, .01, '#fff'); b.turn(-.125, .615, -.02, [[.055, 0], [.075, .03], [.175, .07], [.190, .11], [.180, .15], [.190, .19], [.190, .27], [.180, .30], [.188, .33], [.17, .375], [.10, .395], [0, .40]], '#fff', {}); });
      } },
    },

    fan: {
      1: { muz: [.54, .12], base(P) { P('f1b', b => { b.turn(0, 0, 0, [[0, 0], [.21, 0], [.225, .015], [.21, .04], [.10, .06], [.05, .09], [.036, .16], [.034, .28], [0, .28]], W, { ...GLOSS, seg: 36 }); [[LG, -.05], [HUE.fan, 0], [LG, .05]].forEach(([c, x]) => b.can(x, .054, .135, .018, .018, .014, .005, c, { rot: [.25, 0, 0], ...GLOSS, seg: 14 })); }); },
        head(P) { P('f1h', b => { b.can(0, .54, -.11, .075, .088, .15, .03, W, { rot: [PI / 2, 0, 0], ...GLOSS, seg: 26 }); b.box(0, .36, -.075, .05, .20, .05, .016, W, GLOSS); cage(b, .54, 0, .31, .085, W); b.can(0, .54, .090, .052, .052, .014, .004, HUE.fan, { rot: [PI / 2, 0, 0], ...GLOSS, seg: 24 }); }); }, spin: { at: [0, .54, -.005], f(b) { blades(b, 5, .27, HUE.fan); } } },
      4: { muz: [.52, .20], base(P) { P('f4b', b => {
        b.add(side([[-.24, 0, .06], [.26, 0, .06], [.24, .055, .04], [-.20, .075, .04]], .96, .018), 0, 0, 0, DK, GLOSS); b.can(0, .085, .10, .070, .064, .045, .012, W, { ...GLOSS }); b.box(0, .112, .128, .012, .008, .045, .002, HUE.fan, { glow: .5 }); for (const s of [-1, 1]) b.can(s * .15, .070, .14, .022, .022, .018, .005, s > 0 ? HUE.fan : LG, GLOSS);
        for (const s of [-1, 1]) { b.add(side([[-.10, .05, .03], [.08, .05, .03], [.045, .565, .045], [-.055, .565, .045]], .045, .012), s * .460, 0, 0, W, GLOSS); b.can(s * .492, .545, -.005, .050, .050, .030, .010, HUE.fan, { rot: [0, 0, PI / 2], ...GLOSS }); }
      }); }, head(P) { P('f4h', b => {
        b.add(ring(.425, .392, .22, .010).rotateY(PI / 2), 0, .545, -.01, W, GLOSS); b.add(ring(.434, .396, .045, .008).rotateY(PI / 2), 0, .545, .095, HUE.fan, GLOSS); b.add(ring(.434, .396, .045, .008).rotateY(PI / 2), 0, .545, -.115, HUE.fan, GLOSS);
        for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; b.tube([.08, .19, .30, .402].map((q, j) => [Math.sin(a + j * .24) * q,   .545 + Math.cos(a + j * .24) * q, .118 - j * .004]), .0062, W, GLOSS); } b.can(0, .545, .118, .080, .088, .030, .010, HUE.fan, { rot: [PI / 2, 0, 0], ...GLOSS }); b.can(0, .545, .136, .040, .040, .008, .003, W, { rot: [PI / 2, 0, 0] });
        b.can(0, .545, -.13, .13, .10, .08, .02, DK, { rot: [PI / 2, 0, 0], ...GLOSS }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.box(Math.sin(a) * .25,   .545 + Math.cos(a) * .25, -.115, .020, .29, .016, .004, W, { rot: [0, 0, -a] }); }
      }); }, spin: { at: [0, .545, -.045], f(b) { blades(b, 6, .380, HUE.fan); } }, spin2: { at: [0, .545, .045], f(b) { b.group(0, 0, 0, 0, q => blades(q, 4, .265, '#f7f8fb', 1)); } } },
    },

    tape: {
      1: { muz: [.30, .52], head(P) { P('t1', b => { swivel(b, .19); knife(b, 0, 0, 1.2); }); } },
      4: { muz: [.36, .62], head(P) { P('t4', b => { swivel(b, .24, 1); knife(b, 0, 0, 1.3); b.group(0, 0, 0, PI, q => knife(q, 0, 0, 1.3)); }); } },
    },

    copy: {
      1: { muz: [.20, .36], base(P) {
        P('c1', b => {
          b.add(side([[-.27, 0, .03], [.27, 0, .03], [.28, .10, .02], [.18, .115, .02], [.18, .20, .02], [.28, .215, .03], [.26, .33, .05], [.12, .42, .05], [-.25, .42, .05], [-.28, .36, .04]], 1.10, .024), 0, 0, 0, W, GLOSS); for (const s of [-1, 1]) b.box(s * .505, .17, .19, .09, .22, .17, .02, W, GLOSS); b.box(0, .16, .185, .90, .085, .012, .003, INK);
          b.box(.29, .388, .205, .36, .012, .13, .006, HUE.copy, { rot: [.58, 0, 0], ...GLOSS }); b.box(.22, .397, .211, .15, .008, .085, .003, '#9fe0ff', { glow: 1.0, rot: [.58, 0, 0] }); b.can(.40, .399, .211, .028, .028, .014, .005, '#5fd07c', { rot: [.58, 0, 0], glow: .7, seg: 18 }); b.box(-.20, .425, 0, .58, .012, .26, .006, LG, GLOSS);
          b.box(-.02, .53, -.245, .62, .30, .016, .008, HUE.copy, { rot: [-.22, 0, 0], ...GLOSS }); for (let i = 0; i < 4; i++) b.box(-.02 + i * .003, .585 + i * .004, -.236 + i * .008, .46, .32, .005, .002, i % 2 ? '#efece2' : PAPER, { rot: [-.22, 0, 0], k: 1 }); for (const s of [-1, 1]) b.box(-.02 + s * .25, .47, -.215, .03, .09, .035, .008, MG, { rot: [-.22, 0, 0] });
        });
      }, arm: { at: [0, .118, .16], rx: 0, f(b) { b.box(0, 0, .17, .62, .014, .34, .008, LG, GLOSS); for (let i = 0; i < 4; i++) paper(b, Math.sin(i * 4) * .008, .011 + i * .006, .16 + i * .012, .46, .33); b.box(0, .040, .10, .46, .006, .20, .002, PAPER, { rot: [.05, 0, 0], k: 1 }); for (let i = 0; i < 5; i++) b.box(-.05 + (i % 2) * .02, .036, .22 + i * .026, .30 - (i % 3) * .05, .004, .010, .001, '#8b95ad', { k: 1 }); } } },
      4: { muz: [.52, .40], base(P) {
        P('c4', b => {
          const X = -.10; b.box(X, .20, 0, 1.18, .38, .76, .022, W, GLOSS);
          for (let i = 0; i < 2; i++) { const y = .108 + i * .175; b.box(X, y, .384, 1.12, .160, .020, .010, '#eef1f6', GLOSS); b.box(X, y + .040, .395, .34, .030, .014, .008, HUE.copy, { rough: .5 }); b.box(X + .47, y - .02, .396, .09, .05, .006, .002, '#cfe0f5', GLOSS); b.box(X, y - .083, .384, 1.13, .006, .022, .002, INK); }
          b.box(X, .50, -.12, 1.18, .24, .50, .015, '#eef1f6', GLOSS); b.box(X - .54, .50, .02, .10, .24, .72, .018, W, GLOSS); b.box(X, .398, .12, 1.10, .020, .48, .008, HUE.copy, { rough: .5 }); b.box(X + .02, .50, .135, .98, .20, .012, .003, INK); b.box(X, .685, 0, 1.18, .15, .76, .022, W, GLOSS); b.box(X, .765, 0, 1.12, .018, .70, .006, INK, GLOSS);
          b.add(side([[-.34, .775, .02], [.33, .775, .02], [.33, .83, .03], [-.02, .86, .04], [-.10, .95, .04], [-.33, .95, .05]], 1.08, .020), X, 0, 0, HUE.copy, { ...GLOSS, top: '#5d6885' }); for (const s of [-1, 1]) b.can(X + s * .38, .79, -.355, .022, .022, .16, .005, MG, { rot: [0, 0, PI / 2], ...ST, seg: 14 });
          b.box(X + .06, .905, .13, .72, .016, .40, .007, LG, { rot: [.13, 0, 0], ...GLOSS }); for (let i = 0; i < 5; i++) b.box(X + .06, .920 + i * .006, .12 + i * .004, .54, .005, .36, .002, i % 2 ? '#efece2' : PAPER, { rot: [.13, 0, 0], k: 1 }); for (const s of [-1, 1]) b.box(X + .06 + s * .29, .94, .08, .020, .05, .18, .006, MG, { rot: [.13, 0, 0] });
          b.group(X + .36, .70, .400, 0, q => { const a = { rot: [-.62, 0, 0] }, C = Math.cos(.62), S = Math.sin(.62), at = (x, u, v, w, h, d, r, c, o) => q.box(x, u * C + v * S, -u * S + v * C, w, h, d, r, c, { ...a, ...o }); at(0, 0, 0, .44, .22, .040, .014, INK, GLOSS); at(-.06, .0, .022, .28, .17, .010, .003, '#a8e4ff', { glow: 1.0 }); for (let i = 0; i < 6; i++) at(-.145 + (i % 3) * .085, .035 - (i / 3 | 0) * .070, .029, .068, .052, .008, .003, ['#ffffff', '#ffcf5a', '#ffffff', '#8fd18a', '#ffffff', '#ff9a86'][i], { glow: .4 }); at(.155, -.02, .024, .055, .055, .014, .006, '#5fd07c', { glow: .9 }); });
          b.box(.55, .55, 0, .10, .05, .46, .012, W, GLOSS); b.box(.67, .575, 0, .36, .016, .44, .008, HUE.copy, { rot: [0, 0, .20], ...GLOSS }); for (let i = 0; i < 5; i++) b.box(.66 - i * .004, .592 + i * .006, 0, .32, .005, .38, .002, i % 2 ? '#efece2' : PAPER, { rot: [0, 0, .20], k: 1 });
        });
      }, arm: { at: [-.04, .412, .16], rx: 0, f(b) { paper(b, 0, .006, .02, .62, .42, 8); for (let i = 0; i < 5; i++) b.box(-.05 + (i % 2) * .03, .062, .07 + i * .030, .42 - (i % 3) * .06, .003, .011, .001, '#8b95ad', { k: 1 }); } } },
    },

    coffee: {
      1: { muz: [.26, .34], base(P, G) {
        P('k1', b => {
          const X = -.24; b.add(side([[-.30, 0, .04], [.28, 0, .05], [.29, .06, .03], [-.08, .07, .03], [-.08, .52, .03], [.24, .54, .04], [.24, .74, .05], [-.30, .74, .05]], .52, .022), X, 0, 0, DK, GLOSS); b.can(X, .072, .10, .185, .185, .016, .005, '#20222e', { seg: 36, rough: .4 }); b.tor(X, .080, .10, .165, .006, '#ff7a3a', { rot: [PI / 2, 0, 0], glow: 1.3 });
          b.can(X, .475, .09, .185, .120, .10, .02, HUE.coffee, { ...GLOSS, seg: 32, rot: [PI, 0, 0] }); b.can(X, .415, .09, .030, .042, .03, .008, INK, { seg: 16 }); b.box(X, .748, -.02, .46, .020, .46, .008, HUE.coffee, GLOSS); b.box(X, .764, .13, .12, .014, .035, .006, MG, ST); b.box(X, .757, -.12, .32, .006, .16, .003, '#5a3220', GLOSS); b.box(X, .60, .240, .40, .020, .008, .004, HUE.coffee, GLOSS); b.box(X + .13, .665, .242, .13, .060, .010, .005, '#ffcf8a', { glow: .9 }); b.box(X - .14, .665, .242, .060, .042, .012, .006, '#e8503c', { glow: .5 });
          b.box(X + .262, .40, -.19, .008, .46, .06, .004, '#9fd4f0', { glow: .25 }); for (let i = 0; i < 5; i++) b.box(X + .267, .24 + i * .08, -.17, .004, .006, .03, .001, W); b.turn(X, .085, .10, [[0, 0], [.135, 0], [.159, .03], [.164, .09], [.156, .15], [0, .15]], '#8a4420', { rough: .7, glow: .12, seg: 32 }); b.can(X, .362, .10, .098, .092, .03, .010, INK, { ...GLOSS, seg: 26 });
          b.taper([[X + .09, .345, .15], [X + .20, .345, .225], [X + .235, .25, .245], [X + .19, .15, .215], [X + .13, .13, .17]], () => .018, INK, { n: 18, rs: 8, ...GLOSS });
          cup(b, .22, 0, .17, 1.25); cup(b, .40, 0, .07, 1.25); for (let i = 0; i < 6; i++) b.can(.20, .085 + i * .030, -.15, .075, .058, .15, .005, i % 2 ? '#e3e7ef' : W, { seg: 22, ...GLOSS }); b.can(.43, .13, -.17, .085, .085, .26, .02, HUE.coffee, { ...GLOSS, seg: 26 }); b.can(.43, .27, -.17, .090, .090, .035, .010, '#dfe4ec', { ...ST, seg: 26 }); b.can(.43, .14, -.17, .087, .087, .11, .004, '#f2dfc2', { ...MATTE, seg: 26 });
        }); G('k1g', '#e2f2fa', .10, b => b.turn(-.24, .082, .10, [[0, 0], [.14, 0], [.165, .03], [.170, .10], [.155, .18], [.105, .235], [.095, .275]], '#fff', { seg: 36 }));
      } },
      4: { muz: [.34, .36], base(P) {
        P('k4', b => {
          for (const s of [-1, 1]) for (const z of [-.26, .28]) b.can(s * .66, .035, z, .035, .042, .07, .008, DK, { seg: 16 }); b.box(0, .125, .02, 1.56, .13, .74, .020, '#e4e8ef', SAT); b.box(0, .195, .16, 1.34, .014, .40, .004, INK); for (let i = 0; i < 18; i++) b.box(-.646 + i * .076, .203, .16, .024, .010, .39, .003, '#cfd6e2', ST);
          b.box(0, .42, -.17, 1.46, .46, .36, .02, '#e4e8ef', SAT); b.box(0, .38, .016, 1.34, .34, .012, .005, '#c9d0dc', ST); b.add(side([[-.35, .62, .03], [.25, .62, .03], [.30, .68, .03], [.24, .83, .05], [-.35, .83, .04]], 1.50, .024), 0, 0, 0, HUE.coffee, { ...GLOSS, top: '#94583a' });
          for (const s of [-1, 1]) b.add(side([[-.36, .06, .04], [.36, .06, .04], [.36, .16, .04], [.10, .30, .12], [.12, .56, .08], [.31, .66, .04], [.25, .86, .05], [-.36, .86, .05]], .050, .014), s * .765, 0, 0, W, GLOSS);
          for (const s of [-1, 1]) {
            const x = s * .32; b.can(x, .585, .15, .080, .092, .10, .012, '#e9edf4', { ...ST, seg: 28 }); b.can(x, .515, .15, .088, .088, .035, .008, '#f4f6fa', { ...ST, seg: 28 }); b.can(x, .480, .15, .064, .072, .050, .010, '#c4ccd9', { ...ST, seg: 24 }); b.taper([[x, .485, .22], [x, .475, .32], [x, .455, .44]], t => .019 + .009 * Math.sin(t * PI), INK, { n: 12, rs: 10, ...GLOSS });
            for (const q of [-1, 1]) { b.taper([[x, .455, .15], [x + q * .025, .435, .15], [x + q * .030, .415, .15]], () => .010, '#c4ccd9', { ...ST, n: 5, rs: 7 }); b.can(x + q * .030, .355, .15, .0065, .0065, .12, .002, '#5a2c14', { rough: .1, seg: 8 }); }
            b.can(x, .250, .15, .052, .066, .09, .010, W, { ...GLOSS, seg: 24 }); b.can(x, .294, .15, .056, .056, .006, .002, '#5a2c14', { seg: 24, rough: .1 }); b.tor(x + s * .072, .255, .15, .024, .008, W, GLOSS); for (let i = 0; i < 4; i++) b.can(x - .09 + i * .06, .755, .274, .018, .018, .014, .004, i === 3 ? '#ffb45a' : W, { rot: [PI / 2 - .37, 0, 0], glow: i === 3 ? 1.2 : 0, seg: 14 });
            b.taper([[s * .64, .62, .20], [s * .665, .54, .27], [s * .655, .38, .29], [s * .62, .25, .30]], () => .012, '#e9edf4', { ...ST, n: 14, rs: 8 }); b.can(s * .64, .755, .278, .036, .036, .05, .010, INK, { rot: [PI / 2 - .37, 0, 0], seg: 18 });
          }
          b.can(0, .755, .274, .062, .062, .016, .004, '#e9edf4', { rot: [PI / 2 - .37, 0, 0], ...ST, seg: 26 }); b.can(0, .758, .283, .050, .050, .006, .002, W, { rot: [PI / 2 - .37, 0, 0], seg: 24 }); b.box(.012, .768, .285, .007, .046, .005, .001, '#e8503c', { rot: [-.37, 0, -.7] });
          b.box(0, .845, -.05, 1.36, .012, .52, .005, '#cfd6e2', ST); for (const [x0, z0, x1, z1] of [[-.68, .20, .68, .20], [-.68, -.30, .68, -.30], [-.68, .20, -.68, -.30], [.68, .20, .68, -.30]]) b.tube([[x0, .905, z0], [(x0 + x1) / 2, .905, (z0 + z1) / 2], [x1, .905, z1]], .009, '#e9edf4', ST);
          for (let i = 0; i < 14; i++) { const x = -.57 + (i % 7) * .19, z = i < 7 ? .08 : -.14; b.can(x, .895, z, .066, .048, .085, .008, i % 3 === 1 ? '#f2dfc2' : W, { ...GLOSS, seg: 20 }); if (i % 2) b.can(x, .965, z, .064, .047, .065, .008, W, { ...GLOSS, seg: 20 }); }
        });
      } },
    },
  };

  const GEO = {}, MAT = {}, glass = (kit, c, o) => MAT[c + o] || (MAT[c + o] = new T.MeshStandardMaterial({ color: kit.lin(c), transparent: true, opacity: o, roughness: .05, metalness: .1, depthWrite: false, envMapIntensity: 1.6 }));
  window.OFFICE_HUE = HUE;
  window.ARM_KIT = { side, ext, ring, crease, paper, bolt, cup, can, shreds, ice, blades, roll, strip, teeth, stick, nib, curls, HUE, W, LG, MG, DK, INK, PAPER, ST, SAT, GLOSS, MATTE };
  window.OFFICE_ARM = (kind, lv = 1, fork = 0, kit) => {
    const L = lv > 2 ? 4 : 1, d = MAKE[kind][L], m = new T.Group(), body = new T.Group(), head = new T.Group(); m.own = true; m.kind = kind; m.head = head; m.muz = d.muz; m.add(body); m.add(head);
    const mesh = (k, f, p, mat) => { if (!GEO[k]) { const b = new LB(true); f(b); GEO[k] = b.geo(); } const q = new T.Mesh(GEO[k], mat || kit.pbr); q.castShadow = q.receiveShadow = !mat; p.add(q); if (mat) q.renderOrder = 4; else kit.lined(q); return q; };
    const P = p => (k, f) => mesh(k, f, p), G = p => (k, c, o, f) => mesh(k, f, p, glass(kit, c, o)), part = (n, p) => { const e = d[n]; if (!e) return null; const g = new T.Group(); g.position.set(...e.at); g.rotation.x = e.rx || 0; p.add(g); if (e.f) mesh(kind + L + n, e.f, g); return g; };
    const inner = new T.Group(); head.add(inner); if (d.base) d.base(P(body), G(body)); if (d.head) d.head(P(inner), G(inner));
    const AD = (window.ARM_ADD || {})[kind] || {}; for (const k of lv === 2 ? [2] : lv > 2 ? ['3_' + (fork || 0), ...(lv > 3 ? [4] : [])] : []) { const q = AD[k]; if (!q) continue; if (q.base) q.base(P(body), G(body)); if (q.head) q.head(P(inner), G(inner)); }
    const arm = part('arm', d.head ? inner : body), spin = part('spin', inner), spin2 = part('spin2', inner), tip = part('tip', inner), dust = part('dust', inner); if (dust) mesh('dust', b => curls(b, 0, 0, 0, .16, .06, 9), dust);
    let ch = 0; if (kind === 'pencil') m.charge = p => { ch = Math.max(0, Math.min(1, p)); };
    const back = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
    m.tick = (k, c) => {
      k = Math.max(0, Math.min(1, k)); const t = 1 - k; // t = 쏜 뒤 지난 몫
      if (kind === 'stapler') { // 딸깍: 바로 닫혀 잠깐 물고 있다가 튕겨 열린다. 몸이 눌렸다 뛴다
        const open = t < .22 ? 0 : back((t - .22) / .78); arm.rotation.x = d.arm.rx * (k ? open : 1); const q = Math.max(0, 1 - t / .35) * (k > 0); inner.scale.set(1 + .06 * q, 1 - .09 * q, 1 + .04 * q); inner.position.z = -.05 * q; inner.position.y = t > .22 && k > 0 ? .05 * Math.sin((t - .22) / .78 * PI) * k : 0;
      } else if (kind === 'tape') { // 한 바퀴 휙
        inner.rotation.y = k > 0 ? -PI * 2 * (1 - (1 - Math.min(1, t * 1.9)) ** 3) : 0; inner.rotation.y += .75; inner.position.y = k > 0 ? .06 * Math.sin(Math.min(1, t * 1.9) * PI) : 0;
      } else if (kind === 'copy') { // 덜컹: 몸통이 뒤로 눌리고 받침이 앞으로 튀어나왔다 들어간다
        const q = k > 0 ? Math.exp(-t * 5) : 0; arm.position.z = d.arm.at[2] + .24 * q; arm.rotation.x = -.08 * q; body.position.z = -.08 * q; body.rotation.x = -.055 * q; body.rotation.z = .022 * Math.sin(t * 34) * q; body.scale.set(1 + .035 * q, 1 - .07 * q, 1);
      } else if (kind === 'pencil') { // 깎는 동안 떨고, 연필이 짧아지며 뾰족해지고, 톱밥이 떨어진다. 쏘면 끝이 날아가고 새 심이 나온다
        const q = k > 0 ? Math.exp(-t * 5) : 0, z = L > 2 ? .18 : .15, gone = k > .55, grow = k > 0 && !gone ? back(1 - k / .55) : 1, w = ch * (k > 0 ? 0 : 1);
        inner.position.set(.0045 * w * Math.sin(c * 71), .0035 * w * Math.sin(c * 83), -.09 * q); inner.scale.set(1 + .05 * q, 1 + .04 * q, 1 - .08 * q); { const cut = Math.max(z * w, k > 0 ? z * (gone ? 1 : 1 - grow) : 0); arm.scale.z = 1 - cut / d.arm.len; tip.position.z = d.tip.at[2] - cut; } arm.rotation.z = c * 14 * (w > .02 ? 1 : 0); tip.rotation.z = arm.rotation.z; tip.visible = !gone; tip.scale.set(1, 1, Math.max(.05, (.55 + .60 * w) * grow));
        const u = c * 1.6 % 1; dust.visible = w > .04; dust.position.set(d.dust.at[0] + Math.sin(Math.floor(c * 1.6) * 5) * d.dust.R * .6, d.dust.at[1] * (1 - u * u * .92) + .012, d.dust.at[2] + .03 + u * .10); dust.rotation.set(u * 2, u * 5, 0); dust.scale.setScalar((.6 + .5 * w) * Math.min(1, (1 - u) * 4));
      } else if (arm) arm.position.y = d.arm.at[1] - .05 * k;
      if (spin) spin.rotation.z = -c * 9; if (spin2) spin2.rotation.z = c * 13;
    }; m.tick(0, 0, 0); kit.scene.add(m); return m;
  };
})();
