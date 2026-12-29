/* 손: 마우스가 무엇을 가리키나, 누르기와 끌기를 규칙의 한 손으로 바꾼다.
   누르기 = 그 칸 하나(든 것 놓기, 빵이면 뒤집기. 햄과 달걀은 안 뒤집힘). 끌기 = 얹기, 덮기, 내기, 버리기. 버터와 식빵은 누른 채 쓸면 지나간 칸마다 하나 */
window.makeHand = (C, X) => {
  const { cam, G, TOP, CX, CY, gx, gy } = C, L = G.L, T = THREE, Q = RULE, cv = document.getElementById('cv');
  const M = { x: -99, y: -99, dn: 0, d0: null, drag: null, stick: 0, sw: new Set(), held: null, idle: 0 }, ray = new T.Raycaster(), P = V3();
  M.onZ = z => { const o = ray.ray.origin, d = ray.ray.direction, t = (z - o.z) / d.z; return P.set(o.x + d.x * t, o.y + d.y * t, z); };
  M.aim = () => {
    const S = X.S(), U = X.U(); ray.setFromCamera({ x: M.x / innerWidth * 2 - 1, y: 1 - M.y / innerHeight * 2 }, cam); const ux = M.x / U, uy = M.y / U;
    for (const c of S.cu) { if (c.in > .25) continue; const [a, b] = X.scr(gx, gy[c.s], 1.17), b2 = X.scr(gx - .3, gy[c.s], .25)[1]; if (Math.abs(ux - a) < 170 && uy > b - 145 && uy < b2) return { k: 'cu', c }; }
    { const g = X.bag(ux, uy); if (g) return { k: 'bag', id: g }; }
    if (M.drag !== null && X.wait(ux, uy)) return { k: 'wait' }; // 아직 안 온 단체
    let p = M.onZ(TOP + .03); const i = X.cell.findIndex((q, j) => Q.can(S, j) && Math.abs(p.x - q.x) < CX / 2 && Math.abs(p.y - q.y) < (S.wide ? .40 : CY) / 2); if (i >= 0) return { k: 'cell', i };
    if (S.day > 1) { p = M.onZ(C.tz); for (const s of Q.trs(S)) { const q = X.cell[s]; if (Math.abs(p.x - q.x) < .20 && Math.abs(p.y - q.y) < .21) return { k: 'cell', i: S.c[s + 1].it ? s + 1 : s }; } }
    p = M.onZ(TOP + .07); for (const k in X.SRC) { const s = X.SRC[k]; if (!s.off && Math.hypot(p.x - s.x, p.y - s.y) < s.r) return { k: 'src', s: k }; }
    p = M.onZ(TOP + .12); return Math.hypot(p.x - L.bin[0], p.y - L.bin[1]) < .20 ? { k: 'bin' } : null;
  };
  const snd = (k, v) => Snd.play(k, v), on = () => X.on(), it = i => X.S().c[i].it;
  const hold = M.hold = k => { M.held = k; if (k) snd('whoosh', .35); };
  const act = i => { if (M.held === 'sugar') return Q.sprinkle(X.S(), i); if (M.held === 'ket') return Q.ketchup(X.S(), i); if (M.held === 'cheese') return Q.cheese(X.S(), i); if (it(i) || !M.held) return 0; return M.held === 'butter' ? Q.butter(X.S(), i) : Q.put(X.S(), i, M.held); };
  const take = (i, stick) => { M.drag = i; M.stick = stick; snd('whoosh', .4); };
  const drop = h => { const a = M.drag, S = X.S(); M.drag = null; M.stick = 0; const slot = i => Q.gr(i) ? i : i >> 1 << 1; if (!it(a) || h && h.k === 'cell' && slot(h.i) === slot(a)) return; const to = h && h.k === 'cell' ? Q.tgt(S, a, h.i) : -1, ok = !h ? 0 : h.k === 'cell' ? to >= 0 && Q.move(S, a, to) : h.k === 'cu' ? Q.serve(S, a, h.c.id) : h.k === 'bin' ? Q.trash(S, a) : h.k === 'bag' ? Q.bagIn(S, a, h.id) : h.k === 'wait' ? X.hurry() : 0; if (!ok) { snd('no', 2); X.deny(a, h && h.k === 'cell' ? h.i : -1); } };
  const down = () => { if (!on()) return; M.idle = 0; const h = M.aim(); if (M.drag !== null) { drop(h); M.d0 = null; M.dn = 0; return; } M.dn = 1; M.d0 = h && { ...h, x: M.x, y: M.y }; M.sw.clear(); if (!h) return; if (h.k === 'bag') Q.take(X.S(), h.id); else if (h.k === 'src') hold(h.s); else if (h.k === 'cell' && !it(h.i)) { act(h.i); M.sw.add(h.i); } };
  const move = () => { if (!on() || !M.dn || !M.d0) return; const h = M.aim(), d = M.d0; if (d.k !== 'cell') return;
    if (!M.sw.size) { if (M.drag === null && it(d.i) && Math.hypot(M.x - d.x, M.y - d.y) > 24 * X.U() && !(h && h.k === 'cell' && h.i === d.i)) take(d.i, 0); }
    else if (h && h.k === 'cell' && (M.held === 'butter' || M.held === 'bread') && !M.sw.has(h.i)) { M.sw.add(h.i); act(h.i); } };
  const up = () => { if (!on() || !M.dn) return; M.dn = 0; M.idle = 0; const h = M.aim(), d = M.d0; M.d0 = null; if (M.drag !== null) return drop(h); if (!d) return;
    if (d.k === 'src') { if (h && h.k === 'cell') act(h.i); return; }
    if (d.k === 'cell' && !M.sw.size && h && h.k === 'cell' && h.i === d.i && it(d.i)) { if ((M.held === 'sugar' || M.held === 'ket' || M.held === 'cheese') && act(d.i)) return; if (!Q.gr(d.i) ? !Q.pair(X.S(), d.i) : !Q.flip(X.S(), d.i)) X.hop(d.i); } };
  const at = e => { M.x = e.clientX; M.y = e.clientY; };
  addEventListener('pointermove', e => { at(e); move(); });
  cv.addEventListener('pointerdown', e => { at(e); if (e.button === 2) { M.held = null; if (M.stick) { M.drag = null; M.stick = 0; } } else if (e.button === 0) down(); });
  addEventListener('pointerup', e => { if (e.button === 0) { at(e); up(); } });
  addEventListener('contextmenu', e => e.preventDefault()); addEventListener('dragstart', e => e.preventDefault());
  return M;
};
