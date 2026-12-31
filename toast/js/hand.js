/* 손: 마우스가 무엇을 가리키나, 누르기와 끌기를 규칙의 한 손으로 바꾼다.
   누르기 = 그 칸 하나(든 것 놓기, 빵이면 뒤집기. 햄과 달걀은 안 뒤집힘). 끌기 = 얹기, 덮기, 내기, 버리기. 버터와 식빵은 누른 채 쓸면 지나간 칸마다 하나 */
window.makeHand = (C, X) => {
  const { cam, G, TOP, CX, CY, gx, gy } = C, L = G.L, T = THREE, Q = RULE, cv = document.getElementById('cv');
  const M = { x: -99, y: -99, dn: 0, d0: null, drag: null, stick: 0, sw: new Set(), held: null, idle: 0, cup: null, ox: 0, oy: 0, lt: null }, ray = new T.Raycaster(), P = V3();
  M.onZ = z => { const o = ray.ray.origin, d = ray.ray.direction, t = (z - o.z) / d.z; return P.set(o.x + d.x * t, o.y + d.y * t, z); };
  M.cen = () => { const U = X.U(); return M.drag !== null || M.cup !== null ? [M.x / U + M.ox, M.y / U + M.oy] : [M.x / U, M.y / U]; };
  M.at3 = z => { const [x, y] = M.cen(), U = X.U(); ray.setFromCamera({ x: x * U / innerWidth * 2 - 1, y: 1 - y * U / innerHeight * 2 }, cam); return M.onZ(z); }; // 그 가운데가 높이 z 에서 어디인가
  const grab = (x, y, z) => { const [a, b] = X.scr(x, y, z), U = X.U(); M.ox = a - M.x / U; M.oy = b - M.y / U; M.lt = null; };
  const far = (x, y, [l, t, r, b]) => Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)); // 네모까지 거리(안이면 0)
  const seat = c => { const [a, b] = X.scr(gx, gy[c.s], 1.17); return [a - 198, b - 160, a + 198, X.line() + 4]; }; // 말풍선부터 몸, 앞 받침까지 한 자리 폭 모두
  const box = i => { const q = X.cell[i], tr = !Q.gr(i), z = tr ? X.trz + .03 : TOP + .02, dx = tr ? .25 : CX / 2, dy = tr ? .26 : (X.S().wide ? .40 : CY) / 2, A = X.scr(q.x - dx, q.y + dy, z), B = X.scr(q.x + dx, q.y - dy, z), m = X.scr(q.x, q.y, z)[0], w = Math.abs(B[0] - A[0]) / 2; return [m - w, B[1], m + w, A[1]]; };
  const inBin = () => { const p = M.at3(TOP + .012); return Math.abs(p.x - L.bin[0]) < L.bz[0] && Math.abs(p.y - L.bin[1]) < L.bz[1]; }; // 바닥에 그린 테두리와 똑같다
  const near = L => { let r = null; for (const q of L) if (q && (!r || q.d < r.d)) r = q; return r; };
  // 든 것을 놓을 곳: 놓을 수 있는 곳 가운데 가장 가까운 데에 붙는다. 쓰레기통만은 테두리 안에서 놓아야 한다
  M.land = (x, y) => { const h = land(x, y), o = M.lt, S = X.S(); // 칸 경계에서는 뚜렷이 넘어갔을 때만 바꾼다
    if (o && h && h.k === 'cell' && o.k === 'cell' && h.i !== o.i && !h.home && !o.bad && !o.home && M.drag !== null && Q.gr(h.i) === Q.gr(o.i) && far(x, y, box(o.i)) < 6 && !Q.why(S, S.c[M.drag].it, S.c[o.i].it, !Q.gr(o.i))) return o; return M.lt = h; };
  const land = (x, y) => { const S = X.S(), a = M.drag, cup = M.cup, o = cup !== null ? null : S.c[a].it, cus = S.cu.filter(c => c.in <= .25), ok = c => cup !== null ? c.co && !c.cup : o.k === 'toast' && Q.fit(o, c), cu = (c, lim) => { const d = far(x, y, seat(c)); return d <= lim ? { k: 'cu', c, d } : null; };
    if (inBin()) return { k: 'bin' };
    if (cup === null && o.k === 'toast') { const g = S.bgs.find(g => Q.fit(o, g) && X.bagR(g.id).some(r => !far(x, y, r))); if (g) return { k: 'bag', id: g.id, d: 0 }; } // 봉투는 손님 자리와 겹친다: 맞는 봉투 위면 봉투가 먼저
    const over = cus.find(c => !far(x, y, seat(c))); if (over && ok(over)) return { k: 'cu', c: over }; if (over) return near(cus.filter(ok).map(c => cu(c, 70))) || (cup !== null || o.k === 'toast' ? { k: 'cu', c: over } : null);
    if (cup !== null) return near(cus.filter(ok).map(c => cu(c, 90)));
    const bg = near(S.bgs.map(g => { const d = Math.min(...X.bagR(g.id).map(r => far(x, y, r)), 999), f = o.k === 'toast' && Q.fit(o, g); return d <= (f ? 50 : 0) ? { k: 'bag', id: g.id, d: f ? d : d + 40 } : null; })); if (bg && bg.d < 45) return bg; if (o.k === 'toast' && X.wait(x, y)) return { k: 'wait' };
    const own = Q.gr(a) ? a : a >> 1 << 1, bx = i => far(x, y, box(i)), TR = Q.trs(S), GR = S.c.map((_, i) => i).filter(i => Q.gr(i) && Q.can(S, i));
    // 보관대: 찬 칸에 합칠 수 있으면 합치고, 아니면 빈 칸 가운데 맨 앞. 보관대 안에서 옮길 때는 그 칸으로, 합칠 수 없으면 서로 바꾼다
    const tray = t => { const y = S.c[t].it, w = Q.why(S, o, y, 1); if (y && !w) return { k: 'cell', i: t }; if (!Q.gr(a)) return y ? { k: 'cell', i: t, sw: 1 } : { k: 'cell', i: t }; const n = Q.why(S, o, null, 1), e = Q.empty(S); return n || e < 0 ? { k: 'cell', i: t, bad: n || 'full' } : { k: 'cell', i: e }; };
    // 철판에서 위로 끌었으면 철판과 보관대 사이에서 놓아도 보관대다. 윗줄 것은 위로 끈 것만으로, 아랫줄 것은 철판 위 끝까지 왔을 때
    if (Q.gr(a)) { const h = box(a), dx = x - (h[0] + h[2]) / 2, dy = y - (h[1] + h[3]) / 2, tb = near(GR.map(i => { const r = box(i); return { t: r[1], h: r[3] - r[1], d: r[1] }; })), U = X.U(); if (dy < -25 && M.y / U < tb.t - 4 || dy < -45 && -dy > Math.abs(dx) * .45 && (h[1] <= tb.t + 9 || y < tb.t + tb.h * .2)) return tray(near(TR.map(i => ({ i, d: bx(i) }))).i); }
    if (!bx(own)) return { k: 'cell', i: a, home: 1 };
    const to = i => { if (Q.gr(i)) return !S.c[i].it ? i : -1; return Q.tgt(S, a, i); }, cand = (T, lim) => near(T.filter(i => i !== own).map(i => { const d = bx(i), t = d <= lim ? to(i) : -1; return t >= 0 ? { k: 'cell', i: t, d } : null; }));
    const tr = TR.find(i => !bx(i)); if (tr !== undefined) return tray(tr);
    const gr = GR.find(i => !bx(i)); if (gr !== undefined) { const w = Q.why(S, o, S.c[gr].it, 0); if (!w) return { k: 'cell', i: gr }; return w === 'raw' || w === 'half' ? { k: 'cell', i: gr, bad: w } : cand(GR, 150) || { k: 'cell', i: gr, bad: w }; }
    const nt = near(TR.map(i => ({ i, d: bx(i) }))), T1 = nt && nt.d < 110 ? tray(nt.i) : null; if (T1) T1.d = nt.d; return near([T1, cand(GR, 70), ...cus.filter(ok).map(c => cu(c, 90))]); };
  M.aim = () => {
    const S = X.S(), U = X.U(); ray.setFromCamera({ x: M.x / innerWidth * 2 - 1, y: 1 - M.y / innerHeight * 2 }, cam); const ux = M.x / U, uy = M.y / U;
    if (M.cup !== null || M.drag !== null && S.c[M.drag].it) return M.land(...M.cen());
    for (const c of S.cu) { if (c.in > .25) continue; const [a, b] = X.scr(gx, gy[c.s], 1.17), b2 = X.scr(gx - .3, gy[c.s], .25)[1]; if (Math.abs(ux - a) < 170 && uy > b - 145 && uy < b2) return { k: 'cu', c }; }
    { const g = X.bag(ux, uy); if (g) return { k: 'bag', id: g }; }
    { const q = X.cof(ux, uy) || X.alb(ux, uy); if (q) return q; } // 커피 기계와 컵
    // 음식 집기: 보이는 둘레까지. 겹치면 마우스에 가까운 것
    const food = lim => near(S.c.map((c, i) => { if (!c.it || !(Q.gr(i) || i % 2 === 0 || !S.c[i - 1].it || i % 2)) return null; const q = X.cell[i], [a, b] = X.scr(q.x, q.y, Q.gr(i) ? TOP + .08 : X.trz + .05), d = Math.hypot((ux - a) / 108, (uy - b) / 78); return d <= lim ? { k: 'cell', i, d } : null; }));
    let p = M.onZ(TOP + .03); const i = X.cell.findIndex((q, j) => Q.gr(j) && Q.can(S, j) && Math.abs(p.x - q.x) < CX / 2 && Math.abs(p.y - q.y) < (S.wide ? .40 : CY) / 2), f = food(1.12); if (i >= 0) { if (S.c[i].it) return f && f.i !== i && !Q.gr(f.i) ? f : { k: 'cell', i }; return f && (!M.held || !Q.gr(f.i) && f.d < .8) ? f : { k: 'cell', i }; }
    if (f) return f;
    p = M.onZ(X.trz); for (const s of Q.trs(S)) { const q = X.cell[s]; if (Math.abs(p.x - q.x) < .25 && Math.abs(p.y - q.y) < .26) return { k: 'cell', i: S.c[s + 1].it ? s + 1 : s }; }
    p = M.onZ(TOP + .07); const src = m => near(Object.keys(X.SRC).map(k => { const s = X.SRC[k], d = Math.hypot(p.x - s.x, p.y - s.y) - s.r; return !s.off && k !== 'coffee' && d < m ? { k: 'src', s: k, d } : null; })), s0 = src(0); if (s0) return s0;
    if (inBin()) return { k: 'bin' };
    if (M.held) { p = M.onZ(TOP + .03); const g = near(X.cell.map((q, j) => { if (!Q.gr(j) || !Q.can(S, j) || S.c[j].it) return null; const d = Math.max(Math.abs(p.x - q.x) - CX / 2, Math.abs(p.y - q.y) - (S.wide ? .40 : CY) / 2); return d < .07 ? { k: 'cell', i: j, d } : null; })); if (g) return g; } // 철판 가장자리를 살짝 벗어나도
    return src(.05); };
  const snd = (k, v) => Snd.play(k, v), on = () => X.on(), it = i => X.S().c[i].it;
  const hold = M.hold = k => { M.held = k; if (k) snd('whoosh', .35); };
  const act = i => { if (M.held === 'sugar') return Q.sprinkle(X.S(), i); if (M.held === 'ket') return Q.ketchup(X.S(), i); if (M.held === 'cheese') return Q.cheese(X.S(), i); if (it(i) || !M.held) return 0; return M.held === 'butter' ? Q.butter(X.S(), i) : Q.put(X.S(), i, M.held); };
  const take = (i, stick) => { const q = X.cell[i], z = (Q.gr(i) ? TOP + .06 : X.trz + .03), g = M.d0 && !stick ? M.d0 : M, [a, b] = X.scr(q.x, q.y, z), U = X.U(); M.ox = a - g.x / U; M.oy = b - g.y / U; M.lt = null; M.drag = i; M.stick = stick; snd('whoosh', .4); };
  const WHY = { raw: '덜 익음', half: '덜 구움', has: '속이 이미 있음', fil: '빵이 필요해요', full: '자리 없음' }, why = (a, h) => h && h.k === 'cell' && h.bad ? WHY[h.bad] : ''; // 못 놓는 까닭
  const drop = h => { const a = M.drag, S = X.S(), sk = M.stick; M.drag = null; M.stick = 0; if (!it(a) || h && h.home) return; if (!h) return snd('press', .5); // 아무 데도 아니면 제자리로
    const ok = h.bad ? 0 : h.sw ? Q.swap(S, a, h.i) : h.k === 'cell' ? Q.move(S, a, h.i) : h.k === 'cu' ? Q.serve(S, a, h.c.id) : h.k === 'bin' ? Q.trash(S, a) : h.k === 'bag' ? Q.bagIn(S, a, h.id) : h.k === 'wait' ? X.hurry() : 0; if (!ok) { snd('no', 2); X.deny(a, -1, why(a, h)); } };
  // 단축키: 마우스를 올린(또는 끌고 있는) 것 하나만. E 보관대로, X 쓰레기통으로
  M.dest = a => { const S = X.S(), s = Q.why(S, it(a), null, 1) ? -1 : Q.empty(S); return s < 0 ? null : { s }; }; // 키는 합치지 않는다: 빈 칸 가운데 맨 앞
  M.over = () => { if (M.drag !== null) return M.drag; const h = M.aim(); return h && h.k === 'cell' && it(h.i) ? h.i : -1; };
  let kt = 0; M.key = k => { const S = X.S(), n = performance.now(); if (n - kt < 220) return; if (k === 'X' && S.day > 6) { const h = M.cup === null ? M.aim() : null, i = M.cup !== null ? M.cup : h && h.k === 'cup' ? h.i : -1; if (i >= 0) { kt = n; M.cup = null; Q.dump(S, i); return; } } const a = M.over(); if (a < 0) return; kt = n; if (k === 'X') { M.drag = null; M.stick = 0; Q.trash(S, a); return; } if (!Q.gr(a)) { M.drag = null; M.stick = 0; return; } const d = M.dest(a); M.drag = null; M.stick = 0; if (d) Q.move(S, a, Q.tgt(S, a, d.s)); else { snd('no', 2); X.deny(a, -1, WHY[Q.why(S, S.c[a].it, null, 1) || 'full']); } };
  const down = () => { if (!on()) return; M.idle = 0; const h = M.aim(); if (M.drag !== null) { drop(h); M.d0 = null; M.dn = 0; return; } if (h && h.k === 'cup') { const p = X.cupP(h.i); grab(p[0], p[1], p[2] + .07); M.cup = h.i; snd('whoosh', .4); return; } if (h && h.k === 'alba') { Q.alSet(X.S()); return; } if (h && h.k === 'src' && h.s === 'coffee') { Q.brew(X.S()); return; } M.dn = 1; M.d0 = h && { ...h, x: M.x, y: M.y }; M.sw.clear(); if (!h) return; if (h.k === 'bag') Q.take(X.S(), h.id); else if (h.k === 'src') hold(h.s); else if (h.k === 'cell' && !it(h.i)) { act(h.i); M.sw.add(h.i); } };
  const move = () => { if (!on() || !M.dn || !M.d0) return; const h = M.aim(), d = M.d0; if (d.k !== 'cell') return;
    if (!M.sw.size) { if (M.drag === null && it(d.i) && Math.hypot(M.x - d.x, M.y - d.y) > 26 * X.U() && (Math.hypot(M.x - d.x, M.y - d.y) > 70 * X.U() || !(h && h.k === 'cell' && h.i === d.i))) take(d.i, 0); }
    else if (h && h.k === 'cell' && (M.held === 'butter' || M.held === 'bread') && !M.sw.has(h.i)) { M.sw.add(h.i); act(h.i); } };
  const cdrop = () => { const i = M.cup, S = X.S(), h = M.aim(); M.cup = null; if (!h) return; if (h.k === 'cu' ? !Q.cupTo(S, i, h.c.id) : h.k === 'bin' ? !Q.dump(S, i) : 1) snd('no', 2); };
  const up = () => { if (M.cup !== null) { if (on()) cdrop(); else M.cup = null; return; } if (!on() || !M.dn) return; M.dn = 0; M.idle = 0; const h = M.aim(), d = M.d0; M.d0 = null; if (M.drag !== null) return drop(h); if (!d) return;
    if (d.k === 'src') { if (h && h.k === 'cell') act(h.i); return; }
    if (d.k === 'cell' && !M.sw.size && h && h.k === 'cell' && h.i === d.i && it(d.i)) { if ((M.held === 'sugar' || M.held === 'ket' || M.held === 'cheese') && act(d.i)) return; if (!Q.gr(d.i) || it(d.i).k === 'toast') return take(d.i, 1); /* 눌러서 들고, 손님을 눌러서 건넨다 */ if (!Q.flip(X.S(), d.i)) X.hop(d.i); } };
  const at = e => { M.x = e.clientX; M.y = e.clientY; };
  addEventListener('pointermove', e => { at(e); move(); });
  cv.addEventListener('pointerdown', e => { at(e); if (e.button === 2) { M.held = null; M.cup = null; if (M.stick) { M.drag = null; M.stick = 0; } } else if (e.button === 0) { try { cv.setPointerCapture(e.pointerId); } catch (q) { } down(); } }); // 창 밖에서 놓아도 받는다
  addEventListener('pointerup', e => { if (e.button === 0) { at(e); move(); up(); } }); const cancel = () => { M.drag = M.cup = null; M.stick = M.dn = 0; M.d0 = null; }; addEventListener('pointercancel', cancel); addEventListener('blur', cancel);
  addEventListener('contextmenu', e => e.preventDefault()); addEventListener('dragstart', e => e.preventDefault());
  return M;
};
