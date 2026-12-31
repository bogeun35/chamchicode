(function () {
  'use strict';
  const PI = Math.PI, L = window.ROOMLOOK = { look: {}, floor: {}, big: {}, wall: {} };
  const TONE = ['#84aba9', '#7da4a2'];

  L.matte = { hall: 1 }; // 양탄자라 바닥 비침을 끈다(화면이 유령처럼 비쳤다)
  const bin = (g, x, y, z, w, h, d, c, c2) => { g.box(x, y + h / 2, z, w, h, d, .05, c, { rough: .55, top: c2 }); g.box(x, y + h - .05, z, w + .05, .10, d + .05, .03, c2, { rough: .45 }); for (const s of [-1, 1]) g.box(x, y + h * .56, z + s * (d / 2 + .004), w * .34, .09, .012, .004, '#2f4666', { rough: .8 }); };
  L.big.office = () => [-2.9, 2.9];
  L.wall.office = ({ M, solid, board, tex, ZB, scene }) => {
    const O = window.ROOMS.O, S = 1.25; if (window.MAZE) ZB -= 1.25; /* 길이 벽에 붙어 있으니 책장은 벽 바깥에 */
    if (window.WED) { solid(b => { // 뒤쪽: 카페 주방. 긴 조리대, 커피 기계, 줄무늬 차양
      if (window.DN === 3) { // 강당 무대: 마루, 붉은 막, 연단
        b.box(.2, .3, ZB - .3, 17, .6, 2.6, .03, '#d9a060', { rough: .4, top: '#efc48a' }); b.box(.2, .3, ZB + 1.02, 17, .5, .03, .01, '#ffcf6a'); for (let i = 0; i < 34; i++) { const x = -8.05 + i * .5; if (Math.abs(x - .2) < 3.2) continue; b.can(x, 1.5, ZB - .9 + (i % 2) * .12, .26, .28, 1.9, .04, i % 2 ? '#d9483c' : '#c23a30', { seg: 14, rough: .9 }); } b.box(.2, 2.45, ZB - .8, 17, .34, .5, .04, '#ffcf6a', { rough: .5 });
        b.box(.2, 1.1, ZB + .1, 1.3, 1.0, .7, .05, '#a96f42', { rough: .4, top: '#c98f5c' }); b.can(.2, 1.8, ZB + .1, .025, .025, .5, .006, '#3b4258'); b.sph(.2, 2.08, ZB + .1, .09, '#3b4258', { seg: 14 }); for (const s of [-1, 1]) { b.box(.2 + s * 2.4, 1.05, ZB, .8, .9, .6, .05, '#4a5273', { rough: .5 }); b.can(.2 + s * 2.4, 1.05, ZB + .32, .26, .26, .04, .01, '#8f9ac0', { rot: [PI / 2, 0, 0], seg: 22 }); } return; }
      if (window.DN === 4) { // 옥상: 난간 화단과 물탱크 대신 긴 꽃 상자
        for (const [x, w] of [[-4.4, 8.6], [7.8, 8]]) { b.box(x, .36, ZB + .2, w, .72, 1.0, .05, '#e2b07a', { rough: .6 }); b.box(x, .74, ZB + .2, w - .2, .06, .8, .02, '#8a5f42'); for (let i = 0; i < w * 9; i++) { const u = Math.abs(Math.sin(i * 12.9 + x) * 4375.5) % 1, v = Math.abs(Math.sin(i * 78.2) * 4375.5) % 1; b.sph(x + (u - .5) * (w - .5), .92 + (i % 3) * .1, ZB + .2 + (v - .5) * .6, .2 + (i % 2) * .05, i % 3 ? ['#5fae58', '#7cc46a'][i % 2] : ['#ff8fa6', '#ffd257', '#ffffff', '#ff9f5a'][(i / 3 | 0) % 4], { seg: 10 }); } } return; }
      b.box(1.2, .5, ZB + .3, 15, 1.0, .8, .03, '#ffffff', { rough: .4, top: '#e2b98a' }); for (let i = 0; i < 15; i++) b.box(-5.8 + i, .5, ZB + .71, .5, .8, .02, .01, i % 2 ? '#7cc7a2' : '#eef5f0');
      for (const x of [-4.4, 3.4]) { b.box(x, 1.36, ZB + .3, 1.5, .66, .6, .07, '#ff7f66', { rough: .3 }); b.box(x, 1.72, ZB + .3, 1.6, .08, .66, .02, '#ffffff', { rough: .3 }); b.box(x, 1.22, ZB + .62, 1.2, .3, .04, .01, '#3b4258'); for (const s of [-.35, .35]) { b.can(x + s, 1.3, ZB + .68, .06, .06, .1, .01, '#dfe5f2', { metal: .7 }); b.can(x + s, 1.1, ZB + .68, .08, .06, .13, .01, '#ffffff', { seg: 16 }); } }
      for (let i = 0; i < 6; i++) b.can(-2.4 + i * .3, 1.1, ZB + .4, .1, .08, .2, .02, ['#ffffff', '#ffb45e', '#7cc7a2'][i % 3], { seg: 18 }); b.box(.8, 1.2, ZB + .3, 1.6, .4, .6, .04, '#dff2ff', { rough: .1 }); for (let i = 0; i < 4; i++) b.can(.25 + i * .37, 1.1, ZB + .4, .14, .14, .12, .03, ['#ffcf7a', '#ff9fae', '#c98f5c', '#fff0c4'][i], { seg: 18 }); for (let i = 0; i < 5; i++) b.box(5.6 + i * .5, 1.16, ZB + .3, .34, .34, .34, .03, ['#ffb45e', '#7cc7a2', '#ff8f7a'][i % 3], { rough: .5 });
    }); return; }
    if (window.TUE) { solid(b => { // 뒤쪽: 플라스틱 바구니 선반. 종이 상자는 적과 헷갈려 안 쓴다
      for (const x of [-9.2, -5.6, -2.0, 1.6, 5.2]) { for (const s of [-1, 1]) for (const z of [.02, .62]) b.box(x + s * 1.62, .72, ZB + z, .09, 1.44, .09, .015, '#2f6fc0', { rough: .4, metal: .2 }); for (const y of [.12, .74, 1.36]) b.box(x, y, ZB + .32, 3.3, .08, .72, .015, '#ff9a3c', { rough: .45 }); for (let i = 0; i < 3; i++) for (const y of [.16, .78]) { const k = (i * 2 + (y > .5 ? 1 : 0) + Math.round(x)) % 3, c = [['#4f9fc4', '#7cc4e0'], ['#f2c230', '#ffdc6a'], ['#5cb884', '#8fd8ae']][(k + 3) % 3]; bin(b, x - 1.04 + i * 1.04, y, ZB + .32, .92, .46, .6, c[0], c[1]); } }
    }); return; }
    solid(b => {
      for (const [x, w] of [[-5.4, 3.0], [-.2, 3.0], [5.2, 3.0]]) {
        b.box(x, .5, ZB + .3, w, .06, .56, .014, '#e2b98a', { rough: .5 }); b.box(x, 1.0, ZB + .3, w + .06, .07, .62, .02, '#f0c998', { rough: .4 }); b.box(x, .05, ZB + .3, w, .1, .56, .012, '#b98a5c'); for (const s of [-1, 0, 1]) b.box(x + s * (w / 2 - .03), .5, ZB + .3, .06, .96, .56, .012, '#d9ab78');
        for (const s of [-1, 1]) for (const y of [.1, .54]) b.group(x + s * w / 4, y, ZB + .3, 0, g => O.binders(g, (w / 2 - .2) / S, .3), S);
        b.group(x - w / 2 + .4, 1.035, ZB + .3, 0, O.plantS, 1.7); b.group(x + w / 2 - .5, 1.035, ZB + .3, .3, g => O.files(g, 5), 1.2);
      }
      M.blocks.forEach(([, , , z0, z1], r) => { const cz = (z0 + z1) / 2, X = [...new Set(M.slots.filter(q => Math.abs(q.z - cz) < 1).map(q => q.x))].sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i++) for (const s of [-1, 1]) { const x = (X[i] + X[i + 1]) / 2, k = (i * 2 + r * 3 + (s > 0 ? 1 : 0)) % 4; b.group(x, .905, cz + s * .45, s > 0 ? 0 : PI, g => { if (k === 0) { g.box(0, .012, 0, .42, .02, .30, .008, '#c9d1e2', { metal: .4, rough: .3 }); g.box(0, .15, -.17, .42, .27, .018, .008, '#5f7fcf', { rot: [-.22, 0, 0], glow: .2 }); } else if (k === 1) { O.mug(g, '#ff8a6a'); g.group(.2, 0, .05, .3, h => O.note(h, '#ffe36e', .2)); } else if (k === 2) { for (let j = 0; j < 4; j++) g.box(0, .012 + j * .02, 0, .26, .018, .34, .003, j % 2 ? '#ffffff' : '#e9effb', { rot: [0, Math.sin(j * 4) * .12, 0] }); O.pens; } else { g.group(-.12, 0, 0, 0, h => O.pens(h, '#6fb890')); g.group(.12, 0, 0, .2, O.cal); } }, 1.35); } });
      for (const [, x0, x1, z0, z1] of M.blocks) for (let x = Math.max(x0, M.X0) + 1.6; x < Math.min(x1, M.X1) - 1; x += 3.5) b.group(x, 0, (z0 + z1) / 2 + .35, 0, O.tower, 1.1);
      if (!window.MAZE) for (const [x, z] of [[M.X0 + .7, -3], [M.X1 - .7, 2.9]]) b.group(x, 0, z + (z < 0 ? 1.6 : -1.6), 0, g => O.bin(g, '#7f9fe0'), 1.6);
    });
    const rug = (x, z, w, d, c, e) => { if (window.MAZE) return; const t = tex(512, Math.round(512 * d / w), (q, W, H) => { q.fillStyle = e; q.beginPath(); q.roundRect(0, 0, W, H, 60); q.fill(); q.fillStyle = c; q.beginPath(); q.roundRect(22, 22, W - 44, H - 44, 44); q.fill(); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 7; q.beginPath(); q.roundRect(46, 46, W - 92, H - 92, 30); q.stroke(); }), T = window.THREE, m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .95 })); m.position.set(x, .012, z); m.receiveShadow = true; m.renderOrder = -1; scene.add(m); };
    if (0) rug(13.7, -2.2, 4.6, 5.4, '#5f78a8', '#4a6192'); if (0) rug(-13.9, 2.6, 4.4, 5.4, '#a8705c', '#8c5a4c');
    if (0) board(5, 1.75, 0, 2.15, ZB + .05, tex(1430, 500, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#4f6fc0'; x.fillRect(0, 0, w, 120); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 84px "Malgun Gothic"'; x.fillText('이번 주 목표: 6시 퇴근', w / 2, 90); '월화수목금'.split('').forEach((d, i) => { const X = 145 + i * 285; x.fillStyle = i === 4 ? '#ffe9a8' : '#eef2fb'; x.beginPath(); x.roundRect(X - 120, 155, 240, 305, 26); x.fill(); x.fillStyle = i === 4 ? '#e2512e' : '#3a466e'; x.font = '900 120px "Malgun Gothic"'; x.fillText(d, X, 290); x.fillStyle = '#7f8bb0'; x.font = '800 60px "Malgun Gothic"'; x.fillText('6:00', X, 405); }); }), '#8a96b8', 1.0);
  };
  L.make = ({ O, near }) => ({
    meet(b, x0, x1, z0, z1, w, d, cx, cz, B) {
      const along = d >= w, len = along ? d : w, wid = along ? w : d, n = Math.max(1, Math.round(len / 2.8)), q = len / n;
      for (let i = 0; i < n; i++) b.group(along ? cx : x0 + (i + .5) * q, 0, along ? z0 + (i + .5) * q : cz, along ? 0 : PI / 2, g => {
        top(g, wid, q - .05, '#dfb98a', '#f7e2bf', '#a9744a');
        for (const s of [-1, 1]) { g.box(0, .43, s * (q / 2 - .42), .16, .80, .10, .03, '#5a4a5e', { rough: .4, metal: .2 }); g.box(0, .035, s * (q / 2 - .42), wid * .74, .07, .16, .03, '#5a4a5e', { rough: .4, metal: .2 }); }
        g.box(0, .52, 0, .05, .34, q - .9, .012, '#d9c3b8', { rough: .7 });
      });
      for (const p of near(B)) seat(b, p);
    },
    chairs(b, x0, x1, z0, z1, w, d, cx, cz) {
      const nx = Math.max(1, Math.round(w / .95)), nz = Math.max(1, Math.round(d / .95)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.group(x0 + (i + .5) * w / nx, 0, z0 + (j + .5) * d / nz, ((i * 7 + j * 3) % 5 - 2) * .05, g => {
        const k = 4 + (i + j) % 2, c = '#8a79a4'; for (const s of [-1, 1]) for (const t of [-1, 1]) g.box(s * .32, .22, t * .30, .045, .44, .045, .012, '#5a4a5e', { metal: .3, rough: .35 });
        for (let a = 0; a < k; a++) { const y = .46 + a * .13; g.box(0, y, .02, .74, .085, .70, .04, c, { rough: .85, glow: -2 }); for (const s of [-1, 1]) g.box(s * .36, y + .02, -.02, .03, .03, .66, .01, '#5a4a5e', { metal: .3 }); g.box(0, y + .36, -.33 - a * .012, .72, .40, .075, .036, c, { rough: .85, glow: -2, top: '#a796c0', rot: [-.10, 0, 0] }); }
      });
    },
    wboard(b, x0, x1, z0, z1, w, d, cx, cz) {
      const v = d > w, len = v ? d : w; b.group(cx, 0, cz, v ? PI / 2 : 0, g => { g.box(0, 1.32, 0, len, 1.25, .07, .02, '#8d879c', { metal: .4, rough: .35 }); for (const s of [-1, 1]) { g.box(0, 1.32, s * .037, len - .12, 1.13, .012, .005, '#ffffff', { rough: .15 }); g.box(s * (len / 2 - .12), .42, 0, .07, .72, .07, .02, '#8d879c', { metal: .4, rough: .35 }); g.box(s * (len / 2 - .12), .11, 0, .08, .07, .80, .02, '#8d879c', { metal: .4, rough: .35 }); for (const t of [-1, 1]) g.can(s * (len / 2 - .12), .05, t * .36, .05, .05, .05, .012, '#3b3346', { rot: [0, 0, PI / 2], seg: 12 }); g.box(-len * .16, 1.52, s * .046, len * .46, .05, .006, .002, '#5b6fd8'); g.box(-len * .22, 1.32, s * .046, len * .34, .05, .006, .002, '#5b6fd8'); g.box(len * .24, 1.30, s * .046, .30, .30, .006, .002, '#e2604c'); } g.box(0, .71, .07, len * .5, .03, .10, .01, '#8d879c', { metal: .4 }); });
    },
    papers(b, x0, x1, z0, z1, w, d, cx, cz) {
      const bx = (x, y, z, a, h, e, r) => { b.box(x, y + h / 2, z, a, h, e, .02, '#d9a878', { rough: .9, rot: [0, r, 0] }); b.box(x, y + h / 2, z, .13, h + .008, e + .008, .006, '#f6e3c4', { rough: .6, rot: [0, r, 0] }); };
      if (d >= w) { bx(cx, 0, cz - d * .24, w * .92, .72, d * .46, .04); bx(cx, 0, cz + d * .25, w * .90, .62, d * .44, -.06); bx(cx + .03, .72, cz - d * .22, w * .74, .48, d * .38, -.12); } else { bx(cx - w * .24, 0, cz, w * .46, .72, d * .92, .04); bx(cx + w * .25, 0, cz, w * .44, .62, d * .90, -.06); bx(cx - w * .22, .72, cz, w * .38, .48, d * .74, -.12); }
    },
    deck(b, x0, x1, z0, z1, w, d, cx, cz, B) {
      const along = d >= w, len = along ? d : w, wid = along ? w : d, n = Math.max(1, Math.round(len / 3)), q = len / n;
      for (let i = 0; i < n; i++) b.group(along ? cx : x0 + (i + .5) * q, 0, along ? z0 + (i + .5) * q : cz, along ? 0 : PI / 2, g => {
        top(g, wid, q - .04, '#dfb98a', '#f7e2bf', '#6b5278'); for (const s of [-1, 1]) { g.box(0, .42, s * (q / 2 - .42), wid - .30, .76, .46, .04, '#efe3e0', { rough: .8 }); g.box(0, .06, s * (q / 2 - .42), wid - .18, .12, .58, .03, '#6b5278', { rough: .7 }); } g.box(0, .34, 0, .10, .30, q - 1.1, .02, '#6b5278', { rough: .7 });
      });
      for (const p of near(B)) seat(b, p);
    },
    cooler(b, x0, x1, z0, z1, w, d, cx, cz) {
      const n = Math.max(1, Math.round(w / 2.2)), q = w / n; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * q, r = Math.min(q, d) * .36; b.box(x, .07, cz, q - .16, .14, d - .16, .03, '#6b5278', { rough: .7 }); b.box(x, .66, cz, q - .08, 1.06, d - .08, .09, '#f1ecef', { rough: .5 }); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) b.box(x, .36 + j * .19, cz + s * (d / 2 - .035), q - .5, .06, .02, .008, '#b9aec4', { rough: .5 }); b.can(x, 1.20, cz, r, r, .04, .012, '#5b4d72', { seg: 32 }); for (let k = 0; k < 5; k++) b.box(x + Math.cos(k * PI * .4) * r * .48, 1.225, cz + Math.sin(k * PI * .4) * r * .48, r * .78, .02, r * .34, .008, '#a99cc0', { rot: [0, -k * PI * .4 + .35, 0], rough: .4 }); b.tor(x, 1.225, cz, r, .04, '#ffffff', { rot: [PI / 2, 0, 0], rough: .4 }); b.can(x, 1.24, cz, r * .22, r * .22, .04, .012, '#ffffff', { seg: 20 }); }
    },
    pot(b, x0, x1, z0, z1, w, d, cx, cz) {
      const r = Math.min(w, d) / 2 - .04; b.can(cx, .30, cz, r, r * .78, .60, .06, '#efe3e0', { seg: 30, rough: .7 }); b.can(cx, .60, cz, r * .88, r * .88, .03, .01, '#7a5a50', { seg: 26 }); for (const [x, y, z, k] of [[0, .92, 0, .74], [-.42, .78, .26, .50], [.44, .80, .20, .52], [.05, .76, -.42, .50]]) b.sph(cx + x * r, y, cz + z * r, k * r, y > .9 ? '#8cc48a' : '#6fae7c', { seg: 18, rough: .9, sc: [1, .86, 1] }); for (const [x, y, z] of [[.1, 1.28, .3], [-.4, 1.04, .5], [.5, 1.06, .46]]) b.sph(cx + x * r, y * r * .72 + .32, cz + z * r, .08, '#fff1c9', { seg: 10 });
    },
    lect(b, x0, x1, z0, z1, w, d, cx, cz, B) {
      const along = d >= w, len = along ? d : w, wid = along ? w : d, n = Math.max(1, Math.round(len / 3.2)), q = len / n;
      for (let i = 0; i < n; i++) b.group(along ? cx : x0 + (i + .5) * q, 0, along ? z0 + (i + .5) * q : cz, along ? 0 : PI / 2, g => {
        top(g, wid, q - .04, '#dfb98a', '#f7e2bf', '#5d4553'); g.box(0, .42, 0, wid - .34, .76, q - .10, .03, '#8d6a78', { rough: .7 }); g.box(0, .06, 0, wid - .22, .12, q - .06, .03, '#5d4553', { rough: .6 });
        for (const s of [-1, 1]) g.box(s * (wid / 2 - .16), .44, 0, .03, .44, q - .60, .012, '#a5808e', { rough: .7 });
      });
      for (const p of near(B)) seat(b, p);
    },
    speaker(b, x0, x1, z0, z1, w, d, cx, cz) {
      b.box(cx, .68, cz, w - .06, 1.30, d - .10, .10, '#4b4560', { rough: .6, top: '#6a6284' }); b.box(cx, .05, cz, w - .2, .10, d - .2, .02, '#2f2b40');
      const r = Math.min(w * .30, .50), n = w > 1.8 ? [-1, 1] : [0]; for (const s of n) { const x = cx + s * w * .23, z = z1 - .05; b.can(x, .56, z, r * .92, r * .92, .06, .02, '#2f2b40', { rot: [PI / 2, 0, 0], seg: 28 }); b.tor(x, .56, z + .03, r * .90, .045, '#ffcb62', { rough: .4 }); b.sph(x, .56, z + .02, r * .42, '#8f86ad', { sc: [1, 1, .45], seg: 20 }); b.can(x, 1.14, z, .13, .13, .05, .015, '#8f86ad', { rot: [PI / 2, 0, 0], seg: 18 }); }
    },
    dais(b, x0, x1, z0, z1, w, d, cx, cz) {
      b.box(cx, .30, cz, w, .60, d, .04, '#8d6a78', { rough: .7 }); b.box(cx, .61, cz, w + .10, .09, d + .08, .03, '#f7e2bf', { rough: .45 }); b.box(cx, .645, cz, w - .04, .04, d - .06, .012, '#dfb98a', { rough: .5, glow: -1 });
      for (const s of [-1, 1]) { b.box(cx + s * (w / 2 - 1.1), .16, z1 + .34, 1.3, .32, .60, .03, '#dfb98a', { rough: .5, glow: -1 }); }
      b.group(cx + w * .22, .66, z1 - .95, 0, g => { g.box(0, .52, 0, 1.0, 1.04, .62, .06, '#8d6a78', { rough: .5 }); g.box(0, 1.08, .04, 1.16, .08, .74, .03, '#f7e2bf', { rot: [.16, 0, 0], rough: .5 }); g.tube([[.1, 1.10, -.1], [.1, 1.36, -.06], [.1, 1.48, .06]], .018, '#3b3550'); g.sph(.1, 1.50, .09, .065, '#3b3550', { seg: 14 }); g.sph(0, .58, .32, .20, '#ffcb62', { sc: [1, 1, .2], seg: 24 }); });
    },
    pack(b, x0, x1, z0, z1, w, d, cx, cz, B) {
      const along = d >= w, len = along ? d : w, wid = along ? w : d, n = Math.max(1, Math.round(len / 2.8)), q = len / n;
      for (let i = 0; i < n; i++) b.group(along ? cx : x0 + (i + .5) * q, 0, along ? z0 + (i + .5) * q : cz, along ? 0 : PI / 2, g => {
        top(g, wid, q - .04, '#d3a673', '#f3d9ae', '#2f5c9c'); g.box(0, .20, 0, wid - .16, .05, q - .10, .014, '#8fa6c6', { metal: .3, rough: .45 });
        for (const s of [-1, 1]) for (const t of [-1, 1]) g.box(s * (wid / 2 - .10), .40, t * (q / 2 - .10), .11, .80, .11, .02, '#3a6cb4', { metal: .2, rough: .45 });
        if (i % 2 === 0) for (const s of [-1, 1]) bin(g, s * wid * .23, .23, (i % 4 ? -.3 : .3), wid * .40, .42, 1.15, i % 4 ? '#e9a93a' : '#4f9fc4', i % 4 ? '#ffcb62' : '#7cc4e0');
      });
      for (const p of near(B)) seat(b, p);
    },
    crates(b, x0, x1, z0, z1, w, d, cx, cz) {
      for (const s of [-1, 0, 1]) b.box(cx, .05, cz + s * (d / 2 - .12), w - .04, .10, .16, .012, '#b98a58', { rough: .9, glow: -1 }); const m = Math.max(2, Math.round(w / .4)); for (let i = 0; i < m; i++) b.box(x0 + (i + .5) * w / m, .125, cz, w / m - .07, .05, d - .04, .010, '#d3a673', { rough: .9, glow: -1 });
      const nx = Math.max(1, Math.round(w / 1.0)), nz = Math.max(1, Math.round(d / 1.0)), C = [['#4f9fc4', '#7cc4e0'], ['#e9a93a', '#ffcb62']];
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < 2 + ((i + j * 2) % 3 === 0 ? 1 : 0); k++) { const c = C[(k + (i + j) % 2) % 2]; bin(b, x0 + (i + .5) * w / nx, .15 + k * .43, z0 + (j + .5) * d / nz, w / nx - .12, .42, d / nz - .12, c[0], c[1]); }
    },
    jack(b, x0, x1, z0, z1, w, d, cx, cz) {
      const v = d > w, len = v ? d : w, wid = v ? w : d; b.group(cx, 0, cz, v ? 0 : PI / 2, g => { for (const s of [-1, 1]) { g.box(s * wid * .27, .17, .18, wid * .30, .10, len - .50, .03, '#3f78c4', { rough: .4, metal: .1 }); g.can(s * wid * .27, .07, len / 2 - .25, .07, .07, .14, .02, '#3b4258', { rot: [0, 0, PI / 2], seg: 14 }); } g.box(0, .30, -len / 2 + .28, wid * .84, .38, .34, .06, '#3f78c4', { rough: .4, metal: .1 }); g.can(0, .11, -len / 2 + .22, .11, .11, .30, .02, '#3b4258', { rot: [0, 0, PI / 2], seg: 16 }); g.tube([[0, .45, -len / 2 + .25], [0, .80, -len / 2 + .12], [0, 1.05, -len / 2 + .05]], .035, '#3b4258'); g.tor(0, 1.13, -len / 2 + .03, .13, .03, '#3b4258', {}); });
    }
  });

  L.matte.ware = 1;
})();
