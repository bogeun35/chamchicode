(function () {
  'use strict';
  const T = window.THREE, PI = Math.PI, f0 = ROOMS.day;
  ROOMS.day = ctx => {
    const r = f0(ctx), M = ROOMSIM.ROOM; if (M.key !== 'office') return r;
    const { scene, solid, tex, lin, sun, glow } = ctx, O = ROOMS.O, XL = M.X0, XR = M.X1, ZB = M.Z0 + 1, ZF = M.Z1;
    const TUE = !!window.TUE; scene.background = lin(TUE ? '#f3e4c4' : '#dfeaf5');
    const t = tex(1024, 1024, (x, N) => { const q = N / 6; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const v = Math.abs(Math.sin(i * 12.98 + j * 78.2) * 43758.5) % 1; if (TUE) { x.fillStyle = `hsl(${39 + v * 4},${62 + v * 8}%,${75 + v * 5}%)`; x.fillRect(i * q, j * q, q, q); x.fillStyle = 'rgba(190,140,70,.35)'; x.fillRect(i * q, j * q, q, 2); if ((i + j) % 2) x.fillRect(i * q, j * q, 2, q); continue; } x.fillStyle = `hsl(${214 + v * 8},${14 + v * 5}%,${84 + v * 4}%)`; x.fillRect(i * q, j * q, q, q); x.fillStyle = 'rgba(140,152,184,.5)'; x.fillRect(i * q, j * q, q, 2); x.fillRect(i * q, j * q, 2, q); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(90 / 6, 70 / 6); const f = new T.Mesh(new T.PlaneGeometry(90, 70), new T.MeshStandardMaterial({ map: t, roughness: .8, color: lin('#f2f5fa') })); f.rotation.x = -PI / 2; f.position.set(0, -.03, -6); f.receiveShadow = true; scene.add(f);
    const S = 1.25, bank = (b, x, z, n, c) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) b.group(x + i * 1.8, 0, z + s * .5, s > 0 ? 0 : PI, g => { O.desk(g); const on = (i * 5 + s * 3 + (z | 0)) % 11 === 0; g.box(0, .90, -.12, .52, .33, .03, .01, '#20253f', { rough: .4 }); g.box(0, .90, -.102, .48, .28, .006, .003, on ? '#a9d2ff' : '#2d3558', on ? { glow: .9 } : { rough: .2 }); g.box(0, .75, -.12, .08, .08, .06, .01, '#20253f'); if ((i + s) % 3 === 0) g.box(.42, .75, .1, .2, .06, .28, .004, '#cfd4e6'); g.box(.05, .46, .62, .44, .07, .42, .03, '#46517e', { rough: .9 }); g.box(.05, .74, .84, .42, .46, .06, .03, '#46517e', { rough: .9 }); g.can(.05, .22, .62, .03, .03, .4, .006, '#2b3050'); }, S); b.box(x + (n - 1) * .9, .72, z, n * 1.8, .55, .06, .02, c, { rough: .9 }); };
    if (TUE) solid(b => { // 바깥: 선반 줄, 손수레, 서 있는 트럭
      const C = [['#4f9fc4', '#7cc4e0'], ['#f2c230', '#ffdc6a'], ['#5cb884', '#8fd8ae'], ['#ffffff', '#e8eef6']], bn = (x, y, z, w, h, d, k) => { const c = C[k % 4]; b.box(x, y + h / 2, z, w, h, d, .04, c[0], { rough: .55, top: c[1] }); b.box(x, y + h - .05, z, w + .05, .09, d + .05, .025, c[1], { rough: .45 }); };
      const rack = (x, z, n, r) => b.group(x, 0, z, r || 0, () => {}) || (() => { for (let i = 0; i <= n; i++) for (const q of [-.42, .42]) b.box(r ? x + q : x + i * 2.4, .95, r ? z + i * 2.4 : z + q, .1, 1.9, .1, .015, '#2f6fc0', { rough: .4 }); for (let i = 0; i < n; i++) for (const y of [.14, 1.0, 1.84]) { const cx = r ? x : x + i * 2.4 + 1.2, cz = r ? z + i * 2.4 + 1.2 : z; b.box(cx, y, cz, r ? .95 : 2.4, .08, r ? 2.4 : .95, .012, '#ff9a3c', { rough: .45 }); if (y < 1.8) for (const s of [-1, 1]) bn(cx + (r ? 0 : s * .56), y + .05, cz + (r ? s * .56 : 0), r ? .8 : .98, .58, r ? .98 : .8, i * 3 + (s > 0 ? 1 : 0) + (y > .5 ? 2 : 0) + Math.abs(x | 0)); } })();
      for (const [x, z, n, r] of [[-26, -12.4, 5], [-12, -12.4, 5], [16.5, -12.4, 4], [-26, -16.6, 6], [-10, -16.6, 6], [16.5, -16.6, 5], [-15.6, -5.5, 4, 1], [-18.8, -5.5, 4, 1], [-22, -5.5, 4, 1], [17.6, -5.5, 3, 1], [20.8, -5.5, 4, 1], [-14, 11.4, 5], [1.5, 11.4, 6], [-14, 15, 6], [2, 15, 7]]) rack(x, z, n, r);
      const cart = (x, z, r, k) => b.group(x, 0, z, r, g => { g.box(0, .24, 0, 1.1, .08, 1.7, .02, '#2f6fc0', { rough: .4 }); for (const s of [-1, 1]) for (const t of [-1, 1]) g.can(s * .42, .1, t * .66, .1, .1, .08, .02, '#2b3148', { rot: [0, 0, PI / 2], seg: 12 }); g.box(0, .72, -.82, 1.0, .06, .06, .02, '#2f6fc0'); for (const s of [-1, 1]) g.box(s * .48, .5, -.82, .06, .5, .06, .02, '#2f6fc0'); const c = C[k]; g.box(0, .52, .1, .9, .46, 1.2, .04, c[0], { top: c[1], rough: .55 }); });
      cart(-13.2, 6.6, .3, 1); cart(14.9, 1.0, -.2, 0); cart(-13.1, -4.2, -.15, 2);
    });
    const out = solid(b => { if (TUE) return;
      for (const [x, z, n, c] of [[-24, -12.5, 5, '#5f74ac'], [-11, -12.5, 5, '#8a6f9c'], [2, -12.5, 5, '#5f74ac'], [18, -12.5, 5, '#8a6f9c'], [-24, -17.5, 6, '#8a6f9c'], [-10, -17.5, 6, '#5f74ac'], [5, -17.5, 6, '#8a6f9c'], [19, -17.5, 5, '#5f74ac'], [-23.5, -4.5, 5, '#5f74ac'], [-23.5, 1.5, 5, '#8a6f9c'], [-23.5, 7, 5, '#5f74ac'], [15, -4.5, 5, '#8a6f9c'], [15.6, 1.2, 4, '#5f74ac'], [-14, 12.2, 5, '#5f74ac'], [0, 12.2, 6, '#8a6f9c'], [15, 12.2, 5, '#5f74ac']]) bank(b, x, z, n, c);
    });
    out.traverse(o => { const c = o.geometry && o.geometry.attributes.color; if (c) { for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * .8 + .12, c.getY(i) * .8 + .13, c.getZ(i) * .8 + .15); c.needsUpdate = true; } });
    scene.traverse(q => { if (q.isHemisphereLight) { q.color.copy(lin('#f2f6ff')); q.groundColor.copy(lin('#e6ddd0')); q.intensity = 1.55; } if (q.isDirectionalLight && q !== sun) { q.color.copy(lin('#ffffff')); q.intensity = .7; } });
    scene.environmentIntensity = .5; sun.color.copy(lin('#fff3da')); sun.intensity = 2.5; sun.position.set(-15, 24, -13);
    const Q = window.MAZE; if (!Q) return r; const plane = (w, d, m, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, d), m); o.rotation.x = -PI / 2; o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
    { // 길: 색 카펫 한 줄. 한 칸이 타워 자리 한 칸
      const c = new T.MeshStandardMaterial({ color: lin(TUE ? '#7f97b3' : '#5f93c4'), roughness: .95 }), g = new T.MeshStandardMaterial({ color: lin(TUE ? '#a3b8cf' : '#86b0d8'), roughness: .95 }), e = new T.MeshStandardMaterial({ color: lin(TUE ? '#ffc21f' : '#f7fbff'), roughness: .9 });
      for (const [a, b, u, v] of Q.open) { plane(b - a, v - u, c, (a + b) / 2, .010, (u + v) / 2); plane(b - a - .05, v - u - .05, g, (a + b) / 2, .013, (u + v) / 2); }
      const s = Q.S, L = []; for (const [x, z] of Q.cells) for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!Q.isO(x + i * s, z + k * s)) L.push([x + i * (s / 2 - .035), z + k * (s / 2 - .035), i ? .07 : s, i ? s : .07]);
      const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), e, L.length), M4 = new T.Matrix4(); L.forEach(([x, z, w, d], i) => m.setMatrixAt(i, M4.makeScale(w, 1, d).setPosition(x, .017, z))); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    }
    const TY = .60, has = (x, z) => Q.desk.some(q => x > q[0] && x < q[1] && z > q[2] && z < q[3]);
    solid(b => {
      for (const [a, c, u, v] of Q.desk) { const x = (a + c) / 2, z = (u + v) / 2, w = c - a, d = v - u, E = [has(a - .3, z), has(c + .3, z), has(x, u - .3), has(x, v + .3)], x0 = a + (E[0] ? 0 : .06), x1 = c - (E[1] ? 0 : .06), z0 = u + (E[2] ? 0 : .06), z1 = v - (E[3] ? 0 : .06);
        b.box((x0 + x1) / 2, TY - .03, (z0 + z1) / 2, x1 - x0, .06, z1 - z0, .004, '#f0dcb8', { glow: -1, rough: .5 }); b.box((x0 + x1) / 2, TY - .085, (z0 + z1) / 2, x1 - x0 - .08, .05, z1 - z0 - .08, .004, '#ffffff', { rough: .5 });
        for (const i of [0, 1]) for (const k of [0, 1]) if (!(E[i] && E[2 + k])) b.box(i ? x1 - .07 : x0 + .07, .26, k ? z1 - .07 : z0 + .07, .06, .52, .06, .006, '#ffffff', { rough: .35 });
        b.box(x, .33, z, E[0] || E[1] ? x1 - x0 : .04, .34, E[2] || E[3] ? z1 - z0 : .04, .004, '#e6ebf3', { rough: .8 }); }
      for (const q of M.slots) { b.box(q.x, TY + .006, q.z, 1.2, .012, 1.02, .005, TUE ? '#4fa596' : '#8e9db8', { rough: .95 }); b.box(q.x, TY + .009, q.z, 1.12, .012, .94, .004, TUE ? '#7cc7b8' : '#a3b1c9', { rough: .95 }); }
      Q.idle.forEach(([x, z], i) => { b.group(x, TY, z, 0, g => { const k = z < Q.Z + 1.5 ? 2 : i % 3; if (k < 2) g.group(k ? .22 : -.18, 0, -.28, 0, O.mon, 1.35); if (k !== 1) g.group(k ? .3 : .42, 0, -.2, .1, w => O.files(w, 5), 1.15); g.group(k ? .2 : -.15, 0, .22, 0, O.keys, 1.25); g.group(k ? -.38 : .45, 0, .3, 0, w => O.mug(w, ['#ff8a6a', '#5b7be0', '#6cc48a'][k]), 1.5); for (let j = 0; j < 3; j++) O.paper(g, .2 + j * .3 + i, .002 + j * .006); g.group(.52, 0, .05, 0, w => O.note(w, '#ffe27a'), 1.6); }); });
    });
    return r;
  };
})();
