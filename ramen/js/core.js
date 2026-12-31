/* 게임 계산. 화면을 전혀 모른다. 브라우저와 모의실험기가 같이 쓴다.
 * 산에서 잡고(raw) → 냄비 옆 상자(box) → 끓이고 → 판매대에 놓는 순간 전부 팔린다. 산 기계는 동네에 그대로 남아 계속 일한다.
 * 4단계부터는 레미콘을 직접 몰아 산 앞에서 퍼 담고 그 자리에서 끓여 손님 앞에 쏟는다. */
(function (root) {
  const B = root.BAL, M = B.map, UP = {}; B.upgrades.forEach(u => { UP[u.id] = u; });
  const LAST_ONE = B.mountain - 1; // 마지막 한 봉지는 끝 장면에서 손으로 끓인다
  const STATS = ['raw', 'carry', 'speed', 'slots', 'portion', 'cookT', 'stir', 'autoIn', 'autoOut', 'truck', 'grab', 'pour', 'mates', 'wIn', 'wOut', 'crank'], MATE = 0.3;
  const LEG = {}; for (const k in B.ways) { LEG[k] = {}; for (const w in B.ways[k]) { const q = B.ways[k][w]; let l = 0; for (let i = 1; i < q.path.length; i++) l += Math.hypot(q.path[i][0] - q.path[i - 1][0], q.path[i][1] - q.path[i - 1][1]); LEG[k][w] = l / q.sp; } } // 한 번 가는 데 걸리는 시간
  const scopeOf = s => B.stages[s].like || s, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function rnd(S) {
    let a = (S.seed = (S.seed + 0x6D2B79F5) | 0);
    a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  }
  const hide = (S, k, v) => Object.defineProperty(S, k, { value: v, enumerable: false, configurable: true, writable: true });
  const newCar = () => ({ x: M.park[0], z: M.park[1], a: Math.PI, sp: 0, on: false, n: 0, t: 0, done: false });

  function create(seed) {
    return refresh({ v: B.version, seed: seed | 0, t: 0, money: 0, earned: 0, sold: 0, taken: 0, stage: 1, up: {}, x: 1.2, z: 1.6, raw: 0, bowl: 0, m: [], car: null, mates: [], box: 0, counter: 0, q: [], qid: 1, serveIn: 0, au: {}, w: {}, bx: {}, buys: 0, walked: 0, stageT: [0, 0], over: false });
  }
  /* 파생 값은 저장하지 않는다. S.d 는 지금 단계의 값, S.k[종류] 는 동네에 남은 기계마다의 값 */
  function refresh(S) {
    hide(S, 'd', calc(S.stage, S.up)); if (!S.ev) hide(S, 'ev', []); if (S.stage > 1 && S.m.some(p => p.k === 1)) { for (const p of S.m) if (p.k === 1 && p.n > 0) S.box += p.n; S.m = S.m.filter(p => p.k !== 1); S.ev.length = 0; } // 분식집은 노점을 고쳐 지은 것이다. 노점 냄비에 있던 것은 옆 상자로 옮긴다
    if (!S.mv) hide(S, 'mv', { x: 0, z: 0, tx: null, tz: 0, go: 0, turn: 0 });
    const k = []; for (let s = S.stage > 1 ? 2 : 1; s <= scopeOf(S.stage); s++) { if (!B.kinds[s]) continue; const d = s === scopeOf(S.stage) ? S.d : calc(s, S.up); k[s] = d; for (let i = S.m.filter(p => p.k === s).length; i < d.slots; i++) S.m.push({ k: s, i, n: 0, t: 0, done: false }); }
    for (const s in B.ways) if (k[s]) for (const q in B.ways[s]) { const n = q === 'in' ? k[s].wIn : k[s].wOut, a = S.w[s + q] || (S.w[s + q] = []); while (a.length < n) a.push({ s: 2, t: LEG[s][q] * (a.length % 2 ? 0.9 : 0.4), n: 0 }); } // 새 직원은 판매대 쪽(산 쪽)에서 걸어온다
    hide(S, 'k', k); if (S.stage >= 4) { if (!S.car) S.car = newCar(); while (S.mates.length < S.d.mates) S.mates.push({ p: S.mates.length * 0.45, n: 0 }); }
    return S;
  }
  const maxOf = (u, S) => u.max + (u.late && S.stage > 3 ? u.late.n : 0);
  function calc(stage, up, raw) {
    const sc = scopeOf(stage), b = B.stages[sc], d = {}; for (const k of STATS) d[k] = b[k] || 0; d.price = B.price;
    for (const u of B.upgrades) { const l = Math.min(u.max, up[u.id] || 0); if (!l) continue; if (u.price) d.price += u.price * l; else if ((u.on || u.st) === sc) for (const k of u.also ? [u.stat].concat(u.also) : [u.stat]) d[k] = u.add ? d[k] + u.add * l - (u.less || 0) : d[k] * Math.pow(u.mul, l); }
    for (const u of B.upgrades) if (u.late && u.st === sc && up[u.id] > u.max) for (const k of ['portion', 'raw', 'carry']) d[k] *= Math.pow(u.late.mul, up[u.id] - u.max);
    if (sc === 5) { const t = calc(4, up, 1); for (const k of ['carry', 'truck', 'grab', 'pour', 'mates']) d[k] = t[k]; d.tCook = t.cookT; d.tStir = t.stir; } else { d.tCook = d.cookT; d.tStir = d.stir; } if (raw) return d; // 공장을 사도 레미콘은 레미콘 강화품으로만 좋아진다
    const x = B.stages[stage].boost; if (x) for (const k of ['carry', 'portion', 'autoIn', 'autoOut']) d[k] *= x;
    for (const k of ['raw', 'carry', 'portion']) d[k] = Math.round(d[k]);
    if (!d.truck) d.grab = Math.max(2, 2 * Math.ceil(d.raw / 8)); // 한 번 누르면 두 봉지, 커지면 네 번이면 가득
    else { d.grab = Math.ceil(d.carry / Math.max(3, d.grab)); d.pour = Math.ceil(d.carry / Math.max(2, d.pour)); } // 표의 grab, pour 는 가득 채우고 다 쏟는 데 걸리는 번 수
    d.queueCap = 10; d.mIn = d.autoIn; d.mOut = d.autoOut; d.lIn = d.lOut = 0; const w = B.ways[sc]; let cw = 1; for (const u of B.upgrades) if (u.crew && u.st === sc) cw *= Math.pow(u.crew, Math.min(u.max, up[u.id] || 0)); if (w) for (const [q, W, L, A, h] of [['in', 'wIn', 'lIn', 'autoIn', 'raw'], ['out', 'wOut', 'lOut', 'autoOut', 'carry']]) if (w[q]) { d[L] = Math.max(1, Math.round(d[h] * w[q].load * cw)); d[A] += d[W] * d[L] / (2 * (LEG[sc][q] + B.rest)); } /* mIn, mOut 은 드론과 벨트, lIn, lOut 은 직원 한 명이 드는 양 */ return d;
  }

  /* 1초에 몇 그릇이나 파나(어림). 봇이 무엇을 살지 정할 때만 쓴다 */
  const mateTime = d => 40 / (d.truck * 0.7) + 5 + d.tCook * 0.5, handK = st => Math.min(3, scopeOf(st)); // 공장은 혼자 돌아간다. 손으로 하는 것은 가마솥까지
  function flow(d, stage) {
    const pool = d.slots * d.portion / (d.cookT + 1);
    if (d.truck) {
      const drive = 2 * (M.stand[0] - M.mountain[0]) / d.truck + 4, scoop = 0.23 * (Math.ceil(d.carry / d.grab) + Math.ceil(d.carry / d.pour)), wait = Math.max(0, d.tCook - 1.7 * drive / 2) / (1 + d.tStir * 4);
      return d.carry / (drive + scoop + 1 + wait) + d.mates * d.carry * MATE / mateTime(d) + Math.min(d.autoIn, d.autoOut, pool);
    }
    const x = B.kinds[stage].x, go = m => 2 * Math.abs(m - x) / d.speed, tr = (go(M.mountain[0]) + 0.23 * Math.ceil(d.raw / d.grab) + 0.9) / d.raw, td = (go(M.stand[0]) + 0.9) / d.carry, tc = d.cookT / (d.portion * (d.slots * 0.8 + d.stir / 0.23)) + 0.5 / d.portion;
    let v = 1 / (tr + td + tc); for (let i = 0; i < 4; i++) v = (v + 1 / (tr * Math.max(0, 1 - d.autoIn / v) + td * Math.max(0, 1 - d.autoOut / v) + tc)) / 2; return v;
  }

  function cost(u, l) { const n = u.late && l >= u.max ? B.stages[4].unit * u.late.c * Math.pow(u.late.grow, l - u.max) : B.stages[u.st].unit * u.c * Math.pow(u.grow, l), p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; }
  function open(u, S) { return u.st <= scopeOf(S.stage) && (!u.party || S.stage === 6) && (u.st === scopeOf(S.stage) || u.st === 4 && S.stage > 4 && !u.on || !!u.price || (u.on || u.st) === handK(S.stage) || u.st === 2 && u.stat !== 'speed'); } // 지금 듣는 것만 판다
  function shop(S) { const out = []; for (const u of B.upgrades) { const l = S.up[u.id] || 0; if (open(u, S) && l < maxOf(u, S)) out.push({ u, l, cost: cost(u, l) }); } return out; }
  function nextStage(S, n) { n = n || S.stage + 1; return n > 5 || n <= S.stage ? null : { stage: n, name: B.stages[n].name, cost: B.stages[n].open }; } // 돈만 되면 건너뛰어도 된다
  function buy(S, id) {
    if (id[0] === '#') return openStage(S, +id.slice(1)); const u = UP[id], l = S.up[id] || 0; if (!u || l >= maxOf(u, S) || !open(u, S)) return false;
    const c = cost(u, l); if (S.money < c) return false;
    S.money -= c; S.up[id] = l + 1; S.buys++; refresh(S); S.ev.push({ k: 'buy', id }); return true;
  }
  function enter(S, n) { S.stage = n; S.stageT[n] = S.t; refresh(S); S.ev.push({ k: 'stage', n }); }
  function openStage(S, to) { const n = nextStage(S, to); if (!n || S.money < n.cost) return false; S.money -= n.cost; S.buys++; enter(S, n.stage); return true; }

  /* ---- 자리 ---- 'm' 산, 's' 판매대, 'c' 차, 숫자는 S.m 의 차례 */
  function pos(S, p) { const k = B.kinds[p.k]; if (k.deep) { const i = p.i, c = i < 4 ? i % 2 : 2, back = i < 4 ? i > 1 : i > 4; return { x: k.x + (c - (S.k[p.k].slots > 4 ? 1 : 0.5)) * k.gap, z: k.z - (back ? k.deep : 0), up: back ? k.lift : 0 }; } // 앞줄 둘, 뒷줄 둘, 그다음 앞뒤 하나씩
    return { x: k.x + (p.i - (S.k[p.k].slots - 1) / 2) * k.gap, z: k.row ? k.z + p.i * k.row : k.z, up: 0 }; }
  function spot(S, id) { // 그 일을 하러 서는 곳
    if (id === 'm') return { x: M.mountain[0], z: clamp(S.z, 0, 3.5) }; if (id === 's') return { x: M.stand[0], z: M.stand[1] }; if (id === 'g') return { x: B.crank.x, z: M.yard[3] }; if (id === 'c') return { x: clamp(S.car.x, M.yard[0], M.yard[1]), z: S.car.z + (S.car.z > 3 ? -2.3 : 2.3) };
    const p = S.m[id], q = pos(S, p); return { x: q.x, z: Math.max(M.yard[2] + 0.1, q.z + B.kinds[p.k].at) };
  }
  const now = S => scopeOf(S.stage), inRoom = S => S.z < M.yard[2] - 0.2;

  /* ---- 누르기 ---- 누르고 있으면 되풀이된다 */
  const seas = (S, p) => { const s = p.s | 0, u = S.up; return s < 1 ? 'soup' : s < 2 ? 'sauce' : s < 3 && (u.onion || u.egg || u.cheese || u.cake || u.kimchi) ? 'top' : null; }; // 다음에 넣을 것. 다 넣었으면 젓는다
  function fill(p, n) { if (n >= p.n) p.s = 0; p.t = p.t * p.n / (p.n + n); p.n += n; }
  function stow(S) { const n = Math.min(S.raw, S.d.carry - S.car.n); if (n > 0) { fill(S.car, n); S.raw -= n; } }
  /* 판다: 놓는 순간 전부 돈이 된다. S.counter 는 이미 돈을 받은 그릇의 겉모습이다 */
  function sell(S, n, k) { const pay = n * S.d.price; S.counter += n; S.sold += n; S.money += pay; S.earned += pay; S.ev.push({ k, n, pay }); if (S.sold >= LAST_ONE && !S.over) { S.over = true; S.ev.push({ k: 'over' }); } }
  function act(S, id, b) { // b 1 왼쪽 단추: 쌓고 끓이기, 2 오른쪽 단추: 서빙, 없으면 둘 다(봇)
    if (id === null || id === undefined) return false; const d = S.d, car = S.car;
    if (car && car.on) return b === 2 && !canPour(S) && !(S.bowl && atBay(S)) ? false : carAct(S);
    if (b === 2 && (id === 'm' || id === 'c' && !canPour(S) || typeof id === 'number' && !(S.m[id] && S.m[id].done))) return false;
    if ((id === 'c' && b !== 1 || id === 's' && !S.bowl) && canPour(S)) return pourOut(S); // 내려서도 쏟아 판다
    if (id === 'c') { if (!car) return false; car.on = true; S.mv.tx = null; if (!car.done) { stow(S); const n = Math.min(S.box, d.carry - car.n); if (n > 0) { fill(car, n); S.box -= n; } } /* 들고 있던 봉지와 상자에 남은 봉지는 자리가 있는 만큼 싣는다 */ S.ev.push({ k: 'ride' }); return true; }
    if (id === 'g') { if (b === 2 || S.stage < 5) return false; S.cr = Math.min(1, (S.cr || 0) + B.crank.one); if (!(S.gr > 9)) S.gr = (S.gr || 0) + 1; S.ev.push({ k: 'crank' }); return true; }
    if (id === 'm') { if (S.bowl) return false; /* 손에는 한 번에 한 가지만 든다 */ const h = hand(S), n = Math.min(d.truck ? Math.ceil(h.raw / 4) : d.grab, h.raw - S.raw, LAST_ONE - S.taken); if (n < 1) return false; S.raw += n; S.taken += n; S.ev.push({ k: 'grab', n }); return true; }
    if (id === 's') { const n = S.bowl; if (n < 1) return false; S.bowl = 0; sell(S, n, 'put'); return true; }
    const p = S.m[id]; if (!p) return false; const e = S.k[p.k]; let did = false;
    if (S.raw) { // 봉지를 들고 왔으면 냄비에 넣고 남은 것은 옆 상자에 붓는다
      const n = p.done ? 0 : Math.min(S.raw, e.portion - p.n); if (n > 0) { fill(p, n); S.raw -= n; S.ev.push({ k: 'load', i: id, n }); }
      if (S.raw) { S.ev.push({ k: 'box', i: id, n: S.raw }); S.box += S.raw; S.raw = 0; } if (!p.done || b === 1) return true; did = true;
    }
    if (p.done && b === 1) return false; // 왼쪽 단추로는 완성된 라면을 들지 않는다
    if (p.done) { const n = Math.min(p.n, hand(S).carry - S.bowl); if (n < 1) return did; p.n -= n; S.bowl += n; if (!p.n) { p.done = false; p.t = 0; } S.ev.push({ k: 'take', i: id, n }); return true; }
    const n = Math.min(S.box, e.portion - p.n); if (n > 0) { fill(p, n); S.box -= n; S.ev.push({ k: 'load', i: id, n, box: true }); return true; }
    const q = p.n && seas(S, p); if (q) { p.s = (p.s | 0) + 1; p.t += e.stir * 2; S.ev.push({ k: 'season', i: id, q }); return true; }
    if (p.n) { p.t += e.stir; S.ev.push({ k: 'stir', i: id }); return true; } // 저으면 빨리 끓는다
    return false;
  }
  const hand = S => S.k[S.d.truck ? 3 : scopeOf(S.stage)]; // 차를 산 뒤에도 수레로 나를 수 있다
  const atHill = S => S.car.x < -9.2 && Math.cos(S.car.a) < -0.1, atBay = S => { const b = M.standBox, c = S.car; return Math.hypot(c.x - clamp(c.x, b[0], b[1]), c.z - clamp(c.z, b[2], b[3])) < 6.5; }; // 판매대 어느 쪽에 대도 된다
  const canPour = S => !!S.car && S.car.done && S.car.n > 0 && atBay(S);
  function pourOut(S) { const c = S.car, n = Math.min(c.n, S.d.pour); if (n < 1) return false; c.n -= n; if (!c.n) { c.done = false; c.t = 0; } sell(S, n, 'dump'); return true; }
  function carAct(S) {
    const c = S.car, d = S.d;
    if (S.bowl && atBay(S)) { const n = S.bowl; S.bowl = 0; sell(S, n, 'put'); return true; }
    if (canPour(S)) return pourOut(S);
    if (atHill(S)) { const n = Math.min(d.grab, d.carry - c.n, LAST_ONE - S.taken); if (n > 0) { if (c.done) { c.done = false; c.t = d.tCook * 0.98; } fill(c, n); S.taken += n; S.ev.push({ k: 'scoop', n }); return true; } }
    if (c.n && !c.done) { c.t += d.tStir; S.ev.push({ k: 'rev' }); return true; } // 통을 힘껏 돌린다: 산 앞에서 바로 끓인다
    return false;
  }
  function leave(S) {
    const c = S.car; if (!c || !c.on || Math.abs(c.sp) > 3) return false; c.on = false; c.sp = 0; const s = Math.cos(c.a) > 0 ? -1 : 1; let x = c.x + Math.sin(c.a) * 2.2 * s, z = c.z + Math.cos(c.a) * 2.2 * s; if (z < M.yard[2] && Math.abs(c.x) >= 5.6) { x = c.x - Math.sin(c.a) * 2.2 * s; z = c.z - Math.cos(c.a) * 2.2 * s; } // 집 쪽으로 내린다
    S.x = clamp(x, M.yard[0], M.yard[1]); S.z = clamp(z, M.yard[2], M.yard[3]); S.ev.push({ k: 'leave' }); return true;
  }

  /* 지금 할 일. 화살표와 모의실험 봇이 같이 쓴다. 'm' 산, 's' 판매대, 숫자 냄비, 'c' 차, 'hill' 산 앞까지 몰기, 'bay' 판매대까지 몰기 */
  function goal(S) {
    if (S.car && S.d.truck && S.taken < LAST_ONE || S.car && S.car.on) return S.car.on ? (S.car.n && (S.car.done || S.car.n >= S.d.carry || S.taken >= LAST_ONE) ? 'bay' : 'hill') : 'c';
    if (S.car && S.car.n) return 'c';
    const h = hand(S), K = handK(S.stage), px = i => Math.abs(pos(S, S.m[i]).x - S.x); let take = -1, put = -1, w = -1, any = -1;
    S.m.forEach((p, i) => { if (p.k !== K) return; if (any < 0 || px(i) < px(any)) any = i; if (p.done && S.bowl < h.carry && (take < 0 || px(i) < px(take))) take = i; if (!p.done && !p.n && (put < 0 || px(i) < px(put))) put = i; if (p.n && !p.done && (w < 0 || p.t > S.m[w].t)) w = i; });
    if (S.raw && (S.raw >= h.raw || S.taken >= LAST_ONE)) return put >= 0 ? put : any; if (S.raw) return 'm';
    if (S.bowl >= h.carry) return 's'; if (put >= 0 && S.box) return put; if (take >= 0) return take;
    if (S.bowl && w < 0) return 's'; if (w >= 0) return w; // 끓는 동안은 저어 준다
    return S.taken < LAST_ONE ? 'm' : null;
  }

  /* ---- 걷기와 몰기 ---- */
  function walk(S, x, z) { // 마당과 작업장, 두 네모 안에서만
    const y = M.yard, r = M.room; if (z < y[2]) { if (S.z >= y[2] && (x < r[0] || x > r[1])) z = y[2]; else { x = clamp(x, r[0], r[1]); z = Math.max(z, r[2]); } }
    if (z >= y[2]) {
      x = clamp(x, y[0], y[1]); const P = B.plant; if (z > y[3]) { if (S.stage < 5 || S.z <= y[3] && (x < P[0] || x > P[1])) z = y[3]; else { x = clamp(x, P[0], P[1]); z = Math.min(z, P[2]); } }
      if (S.stage > 4) { const g = B.crank, u = x - g.x, v = z - g.z, q = Math.hypot(u, v); if (q < g.r) { x = g.x + (q > 0.01 ? u / q : 0) * g.r; z = g.z + (q > 0.01 ? v / q : -1) * g.r; } }
      if (z > y[3] && S.stage > 4) for (const p of S.m) if (p.k === 5) { const w = pos(S, p).z; if (Math.abs(z - w) >= 0.95 || x <= -2) continue; if (S.x <= -2 && Math.abs(S.z - w) < 0.95) x = -2; else z = w + (S.z < w ? -0.95 : 0.95); } // 라인은 지나갈 수 없다. 라인 사이로 다닌다
    }
    const c = S.car; if (c && !c.on && !c.away) { const s = Math.sin(c.a), k = Math.cos(c.a); let u = (x - c.x) * k - (z - c.z) * s, v = (x - c.x) * s + (z - c.z) * k; if (Math.abs(u) < 3.5 && Math.abs(v) < 2.1) { if (3.5 - Math.abs(u) < 2.1 - Math.abs(v)) u = u < 0 ? -3.5 : 3.5; else v = v < 0 ? -2.1 : 2.1; x = clamp(c.x + u * k + v * s, y[0], y[1]); z = clamp(c.z - u * s + v * k, y[2], y[3]); } }
    S.x = x; S.z = z;
  }
  function drive(S, dt) {
    const c = S.car, d = S.d, mv = S.mv, fill1 = c.n > 0 && (c.done || c.n >= d.carry || S.taken >= LAST_ONE), to = fill1 ? M.bay : [M.road[0], clamp(c.z, 0.8, 4.6)], far = Math.hypot(to[0] - c.x, to[1] - c.z); c.man = mv.turn ? 0.7 : Math.max(0, (c.man || 0) - dt); let help = 0; if (mv.go > 0 && !c.man && far > 1.2 && !(fill1 ? atBay(S) && far < 3 : c.x < -12)) { let e = Math.atan2(-(to[1] - c.z), to[0] - c.x) - c.a; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; help = clamp(e * 2.2, -1, 1); }
    c.st = (c.st || 0) + clamp((mv.turn || help) - (c.st || 0), -dt * 5, dt * 5); const soft = fill1 ? clamp((far - 0.6) / 4.5, 0.12, 1) : clamp((c.x - M.road[0]) / 3.2, 0.12, 1), near = mv.go > 0 && (fill1 ? far < 5 : Math.cos(c.a) < -0.3) ? soft : 1, pw = Math.pow(d.truck / B.stages[4].truck, 1.2), want = mv.go > 0 && !c.man && (fill1 ? far < 2.2 : c.x < M.road[0] + 0.5 && Math.cos(c.a) < -0.3) ? 0 : mv.go > 0 ? d.truck * mv.go * near * (1 - 0.5 * Math.abs(c.st)) : mv.go * d.truck * 0.5; c.sp += clamp(want - c.sp, -(mv.go ? 13 : 9) * dt * pw, (mv.go < 0 ? 16 : 11) * dt * pw);
    c.a += c.st * dt * 1.9 * (c.sp < -0.4 ? clamp(c.sp / 3.2, -1, 0) : clamp(c.sp / 3.2, 0.55, 1)); if (c.a > Math.PI) c.a -= 2 * Math.PI; if (c.a < -Math.PI) c.a += 2 * Math.PI;
    let x = c.x + Math.cos(c.a) * c.sp * dt, z = c.z - Math.sin(c.a) * c.sp * dt; const r = M.road, b = M.standBox, q = 1.3, x0 = x, z0 = z; x = clamp(x, r[0], r[1]); z = clamp(z, r[2], r[3]);
    if (x > b[0] - q && x < b[1] + q && z > b[2] - q && z < b[3] + q) { if (c.z >= b[3] + q - 0.01) z = b[3] + q; else x = c.x <= b[0] ? b[0] - q : b[1] + q; }
    c.hit = Math.max(0, (c.hit || 0) - dt); if (x !== x0 || z !== z0) { const v = Math.hypot(x - x0, z - z0) / dt; c.sp *= Math.pow(v > 0.55 * Math.abs(c.sp) ? 0.02 : 0.5, dt); }
    S.walked += Math.hypot(x - c.x, z - c.z); c.x = x; c.z = z; S.x = clamp(x, M.yard[0], M.yard[1]); S.z = clamp(z, M.yard[2], M.yard[3]);
  }

  /* 직원은 하는 일이 둘로 나뉜다.
     가져오는 알바(in): 산과 냄비 사이만 오간다. 냄비에 빈자리가 있으면 넣고, 남는 봉지는 옆 상자에 쌓고 바로 또 간다.
     서빙 알바(out): 냄비 옆에서 일한다. 다 끓으면 나르고, 없으면 상자의 봉지를 빈 냄비에 넣고 끓는 냄비를 젓는다.
     s 0 산 앞(냄비 옆), 1 들고 가는 중, 2 빈손으로 돌아오는 중, 3 더 가져올 것이 없어 냄비 일을 돕는 중. n 은 들고 있는 양 */
  const own = (S, k) => +k === handK(S.stage), boxN = (S, k) => own(S, k) ? S.box : S.bx[k] || 0, boxAdd = (S, k, n) => { if (own(S, k)) S.box += n; else S.bx[k] = (S.bx[k] || 0) + n; }; // 예전 냄비에는 제 상자가 따로 있다
  const heap = (S, k) => S.k[k].portion * S.k[k].slots * (S.stage < 4 ? 12 : 4); // 상자에 이만큼 쌓이면 그만 가져온다
  function putIn(S, k, n, ev) { const e = S.k[k]; for (let i = 0; i < S.m.length && n > 0; i++) { const p = S.m[i], q = Math.min(n, e.portion - p.n); if (p.k != k || p.done || q < 1) continue; fill(p, q); n -= q; S.ev.push(Object.assign({ k: 'load', i, n: q, auto: true, w: k }, ev)); } return n; }
  function tend(S, k, w, j, dt) { // 냄비 옆에서: 상자의 봉지를 넣고, 젓는다
    const b = boxN(S, k); if (b > 0) { const r = putIn(S, k, b, { box: true, j }); if (r !== b) boxAdd(S, k, r - b); }
    let c = 0; for (const p of S.m) if (p.k == k && p.n && !p.done) c++; w.at = -1; if (!c) return; c = j % c;
    for (let i = 0; i < S.m.length; i++) { const p = S.m[i]; if (p.k != k || !p.n || p.done || c--) continue; w.at = i; p.t += dt * S.k[k].stir; w.b = (w.b || 0) + dt; if (w.b > 0.5) { w.b = 0; const q = seas(S, p); if (q) { p.s = (p.s | 0) + 1; S.ev.push({ k: 'season', i, q, auto: true, w: k, j }); } else S.ev.push({ k: 'wstir', i, w: k }); } return; }
  }
  function crew(S, k, q, dt) {
    const e = S.k[k], a = S.w[k + q], leg = LEG[k][q]; if (!a) return; a.gap = Math.max(0, (a.gap || 0) - dt);
    for (let j = 0; j < a.length; j++) {
      const w = a[j]; if (w.s === 1 || w.s === 2) { w.t -= dt; if (w.t > 0) continue; if (w.s === 2) { w.s = 0; w.t = 0; } else if (q === 'out') { const n = w.n; w.n = 0; w.s = 2; w.t = leg + B.rest; if (n) { sell(S, n, 'aput'); S.ev[S.ev.length - 1].w = k; } continue; } else w.s = 3; }
      if (q === 'out') {
        if (!(a.gap > 0)) for (let i = 0; i < S.m.length && w.n < e.lOut; i++) { const p = S.m[i]; if (p.k != k || !p.done) continue; const n = Math.min(e.lOut - w.n, p.n); p.n -= n; w.n += n; if (!p.n) { p.done = false; p.t = 0; } S.ev.push({ k: 'wtake', i, n, w: k, j }); }
        if (!w.n) { tend(S, k, w, j, dt); continue; }
      } else if (w.s === 0) { if (a.gap > 0) continue; if (!w.n) { const n = Math.min(e.lIn, LAST_ONE - S.taken); S.taken += n; w.n = n; } if (!w.n) { w.s = 1; w.t = leg; continue; } }
      else {
        if (w.n) { const n = putIn(S, k, w.n, { j }); w.n = 0; if (n) { boxAdd(S, k, n); S.ev.push({ k: 'box', n, auto: true, w: k, j }); } }
        if (S.taken < LAST_ONE && boxN(S, k) < heap(S, k)) { w.s = 2; w.t = leg + B.rest; } else tend(S, k, w, j, dt); continue;
      }
      w.s = 1; w.t = leg + B.rest; a.gap = 0.5;
    }
  }
  const fever = S => { const f = B.stages[S.stage].fever; return f ? 1 + Math.min(14, (S.t - (S.stageT[6] || S.t)) / f) : 1; };
  const rate = d => Math.min(d.autoIn, d.autoOut, d.slots * d.portion / (d.cookT + 1)), rush = S => fever(S) * (1 + (S.stage > 4 ? S.d.crank : 0) * (S.cr || 0)); // 공장이 도는 빠르기
  function step(S, dt) {
    if (S.over) return; S.t += dt; const d = S.d, mv = S.mv, car = S.car, ft = dt * fever(S), fg = dt * rush(S); if (S.cr) S.cr = Math.max(0, S.cr - dt / B.crank.down);
    if (car && car.on) { drive(S, dt); if (S.raw && !car.done) stow(S); } // 손에 남은 봉지는 통이 비는 대로 싣는다
    else {
      let vx = mv.x, vz = mv.z, lim = 1e9; if (!vx && !vz && mv.tx !== null) { let tx = mv.tx, tz = mv.tz; if ((tz < M.yard[2]) !== (S.z < M.yard[2]) && Math.abs(S.x) > 1.6) { tx = 0; tz = M.yard[2] + 0.4; } vx = tx - S.x; vz = tz - S.z; lim = Math.hypot(vx, vz); if (tx === mv.tx && lim < 0.02) { mv.tx = null; vx = vz = 0; } }
      const len = Math.hypot(vx, vz); if (len > 0) { const g = Math.min(d.speed * dt, lim) / len, a = S.x, b = S.z; walk(S, a + vx * g, b + vz * g); S.walked += g * len; if (mv.tx !== null && Math.hypot(S.x - a, S.z - b) < 0.2 * g * len) { mv.stuck = (mv.stuck || 0) + 1; if (mv.stuck > 6) { mv.tx = null; mv.stuck = 0; } } else mv.stuck = 0; }
    }
    if (car && !car.on && Math.abs(car.x) < 5.6) { const z = Math.min(5, 1.9 + 3.5 * Math.abs(Math.sin(car.a))); if (car.z < z) car.z = Math.min(z, car.z + dt * 3); } // 작업장 문 앞은 비켜 세운다
    for (let i = 0; i < S.m.length; i++) { const p = S.m[i]; if (p.n && !p.done && (p.t += p.k === 5 ? fg : ft) >= S.k[p.k].cookT) { p.done = true; S.ev.push({ k: 'done', i }); } }
    if (car && car.n && !car.done && !(car.on && car.n < d.carry && atHill(S) && S.taken < LAST_ONE) && (car.t += dt * (1 + Math.min(1, Math.abs(car.sp) / 9))) >= d.tCook) { car.done = true; S.ev.push({ k: 'cdone' }); } // 달리면 통이 더 돈다
    // 동료 트럭: 스스로 산과 판매대를 오간다. p 0~0.5 산으로, 0.5~1 판매대로
    if (d.mates) { const v = Math.min(0.02, ft / mateTime(d)), cap = Math.round(d.carry * MATE); for (const h of S.mates) { const was = h.p; if (h.p + v >= 1 && h.n) { const n = h.n; h.n = 0; sell(S, n, 'mput'); } h.p = (h.p + v) % 1; if (was < 0.5 && h.p >= 0.5) { const n = Math.min(cap - h.n, LAST_ONE - S.taken); if (n > 0) { h.n += n; S.taken += n; } } } }
    // 직원과 벨트. 예전 기계의 직원도 계속 일한다
    for (let k = 1; k < S.k.length; k++) {
      const e = S.k[k]; if (!e) continue; for (const q in B.ways[k] || {}) crew(S, k, q, ft); if (!(e.mIn || e.mOut)) continue; const a = S.au[k] || (S.au[k] = [0, 0]), rest = S.box + LAST_ONE - S.taken;
      if (e.mIn) {
        a[0] = Math.min(a[0] + (k === 5 ? fg : ft) * e.mIn, e.portion * e.slots, rest);
        for (let i = 0; i < S.m.length && a[0] >= 1; i++) { const p = S.m[i]; if (p.k !== k || p.done || p.n >= e.portion || p.t > e.cookT * 0.6) continue; const left = S.box + LAST_ONE - S.taken, room = e.portion - p.n; if (a[0] < Math.min(room, e.portion * (p.n ? 0.15 : 0.4)) && a[0] < left) continue; const n = Math.min(Math.floor(a[0]), room, left); if (n < 1) break; const b = Math.min(n, S.box); /* 상자에 있는 것부터 넣는다 */ fill(p, n); a[0] -= n; S.box -= b; S.taken += n - b; S.ev.push({ k: 'load', i, n, auto: true }); }
      }
      if (e.mOut) {
        const lot = Math.ceil(e.portion * 0.25); a[1] = Math.min(a[1] + (k === 5 ? fg : ft) * e.mOut, Math.max(2, e.mOut, lot)); // 드론과 벨트도 네 번에 나눠 뭉텅이로 나른다
        for (let i = 0; i < S.m.length && a[1] >= 1; i++) { const p = S.m[i]; if (!p.done || p.k !== k) continue; if (a[1] < Math.min(lot, p.n)) break; const n = Math.min(Math.floor(a[1]), p.n); p.n -= n; a[1] -= n; if (!p.n) { p.done = false; p.t = 0; } sell(S, n, 'aput'); }
      }
    }
    // 새 기계로 옮긴 뒤 예전 냄비에 남은 것은 손님이 직접 떠 간다
    for (const p of S.m) if (p.done && p.k !== handK(S.stage) && !S.k[p.k].autoOut) { const n = Math.min(p.n, Math.max(1, Math.ceil(S.k[p.k].portion * dt * 0.2))); p.n -= n; if (!p.n) { p.done = false; p.t = 0; } sell(S, n, 'aput'); }
    // 손님은 늘 줄 서 있다. 놓인 그릇을 차례로 들고 간다
    while (S.q.length < d.queueCap) { S.q.push({ id: S.qid++ }); S.ev.push({ k: 'come', id: S.qid - 1 }); }
    S.serveIn -= dt;
    if (S.serveIn <= 0 && S.counter > 0) { S.serveIn = B.serveGap; const c = S.q.shift(), n = Math.max(1, Math.ceil(S.counter * 0.12)); S.counter = Math.max(0, S.counter - n); S.ev.push({ k: 'serve', id: c.id, n }); }
    if (!S.over && S.taken >= LAST_ONE) { S.endT = (S.endT || 0) + dt; if (S.endT > 4) sweep(S, dt * Math.min(4, 0.6 + (S.endT - 4) * 0.8)); } else S.endT = 0;
    if (!S.more && (S.stage > 4 && S.sold >= B.moreAt || S.sold >= B.first * 0.8)) { S.more = 1; S.ev.push({ k: 'more' }); }
    if (S.stage === 5 && B.mountain - S.sold <= B.mountain * B.partyAt) enter(S, 6);
  }

  /* 산이 빈 뒤: 손, 상자, 냄비, 차, 직원에게 남은 것을 조금씩 덜어 판다. 하나도 남지 않아야 끝 장면이 나온다 */
  function sweep(S, k) {
    let n = 0; const cut = (o, q) => { const v = o[q]; if (!(v > 0)) return; const m = Math.min(v, Math.max(1, Math.ceil(v * k))); o[q] = v - m; n += m; }, pot = p => { cut(p, 'n'); if (!p.n) { p.done = false; p.t = 0; } };
    cut(S, 'raw'); cut(S, 'box'); cut(S, 'bowl'); for (const q in S.bx) cut(S.bx, q); S.m.forEach(pot); if (S.car) pot(S.car); S.mates.forEach(h => cut(h, 'n')); for (const q in S.w) S.w[q].forEach(w => cut(w, 'n')); if (n) sell(S, n, 'aput');
  }

  const held = S => S.raw + S.box + Object.keys(S.bx).reduce((a, k) => a + S.bx[k], 0) + S.bowl + S.sold + S.m.reduce((a, p) => a + p.n, 0) + Object.keys(S.w).reduce((a, k) => a + S.w[k].reduce((b, w) => b + w.n, 0), 0) + (S.car ? S.car.n : 0) + S.mates.reduce((a, p) => a + p.n, 0);
  /* 5초마다: 있을 수 없는 값이나 막힌 곳을 찾아 푼다. 고친 것을 돌려준다 */
  function heal(S) {
    const w = [], num = (o, k, lo, hi, def) => { if (!(o[k] >= lo && o[k] <= hi)) { w.push(k + ':' + o[k]); o[k] = Number.isFinite(o[k]) ? clamp(o[k], lo, hi) : def; } }, y = M.yard, r = M.room;
    num(S, 'x', y[0], y[1], 0); num(S, 'z', r[2], S.stage > 4 ? B.plant[2] : y[3], 1.4); if (S.cr !== undefined) num(S, 'cr', 0, 1, 0); if (S.z > y[3]) num(S, 'x', B.plant[0], B.plant[1], 0); if (S.z < y[2]) num(S, 'x', r[0], r[1], 0); num(S, 'money', 0, 1e15, 0); for (const k of ['raw', 'box', 'bowl', 'counter']) num(S, k, 0, 1e7, 0); num(S, 'sold', 0, B.mountain, 0); num(S, 'taken', 0, B.mountain, 0); num(S, 'serveIn', -1e9, 5, 0); num(S, 't', 0, 1e9, 0);
    const pot = (p, q) => { if (!(p.n >= 0) || !(p.t >= 0) || p.n > 1e7) { w.push('솥' + q); p.n = p.n > 0 && p.n < 1e7 ? p.n : 0; p.t = 0; p.done = false; } if (!p.n && (p.done || p.t)) { p.done = false; p.t = 0; } };
    S.m.forEach(pot); if (S.car) { const c = S.car; pot(c, '차'); num(c, 'x', M.road[0], M.road[1], M.park[0]); num(c, 'z', M.road[2], M.road[3], M.park[1]); num(c, 'a', -7, 7, Math.PI); num(c, 'sp', -40, 40, 0); } for (const h of S.mates) { num(h, 'p', 0, 1, 0); num(h, 'n', 0, 1e7, 0); }
    if (S.q.some(c => !c || !(c.id >= 0))) { w.push('손님'); S.q = S.q.filter(c => c && c.id >= 0); } if (!S.au || typeof S.au !== 'object') S.au = {}; for (const k in S.au) if (!Array.isArray(S.au[k]) || !(S.au[k][0] >= 0) || !(S.au[k][1] >= 0)) { w.push('직원'); delete S.au[k]; }
    if (!S.bx || typeof S.bx !== 'object' || Array.isArray(S.bx)) S.bx = {}; for (const k in S.bx) if (!(S.bx[k] >= 0 && S.bx[k] < 1e7) || !LEG[k]) { w.push('상자'); delete S.bx[k]; }
    if (!S.w || typeof S.w !== 'object') { S.w = {}; refresh(S); } for (const k in S.w) if (!Array.isArray(S.w[k]) || !LEG[k[0]] || !LEG[k[0]][k.slice(1)] || S.w[k].some(w => !w || !(w.n >= 0 && w.n < 1e7) || !(w.t <= 60) || !(w.s >= 0 && w.s <= 3))) { w.push('직원 짐'); delete S.w[k]; refresh(S); }
    if (S.sold >= LAST_ONE && !S.over) { S.over = true; S.ev.push({ k: 'over' }); }
    const have = held(S); if (Math.abs(have - S.taken) > 0.5 && !S.over) { w.push('보존 ' + (have - S.taken)); S.taken = Math.min(LAST_ONE, have); } // 어디선가 사라지거나 생겼으면 산에서 맞춘다
    return w;
  }
  const save = S => JSON.stringify(S); // more: 2천만 개가 더 왔는지
  function loadSave(txt) {
    try {
      const o = JSON.parse(txt); if (!o || !(o.v >= 2) || !B.stages[o.stage] || !Array.isArray(o.q) || !o.up || typeof o.up !== 'object' || (o.v >= 3 && !Array.isArray(o.m))) return null;
      if (o.v < 4) { // 한 그릇 1000원이던 판: 돈을 지금 값으로 바꾸고, 짓다 만 가게와 없어진 물건은 돈으로 돌려준다. 판매대에 놓였던 그릇은 팔린 것으로 친다
        const u = o.up, q = [0.1, 0.12, 0.13, 0.14, 0.16, 0.17, 0.18], op = [0, 0, 77000, 1450000, 18500000, 320000000][o.stage + 1] || 0; let back = 0; for (let i = 0; i < (o.part | 0); i++) back += op * (q[i] || 0);
        o.money = Math.round(((+o.money || 0) + back + (+o.counter || 0) * 1000) / 500); o.earned = Math.round((+o.earned || 0) / 500); o.sold = (+o.sold || 0) + (+o.counter || 0); o.counter = 0; for (const k in B.gone) for (let i = 0; i < (u[k] | 0); i++) o.money += Math.round(B.gone[k] * Math.pow(1.8, i));
        if (u.tray) { u.tray2 = u.tray; } u.tray = u.hands | 0; if (!u.tray) delete u.tray; o.q = []; o.box = 0; for (const k of ['part', 'aIn', 'aOut', 'qAcc']) delete o[k];
      }
      if (o.v < 5) { const u = o.up; if (o.stage >= 5) { u.drum = 4 + (u.dump | 0); u.engine = 2 + (u.jet | 0); u.mate = 2; if (Array.isArray(o.m)) { u.pool = Math.min(3, (u.pool | 0) + 1); } } } // 공장 줄에 있던 레미콘 강화품을 레미콘 줄로 옮긴다
      if (o.v < 6 && o.stage === 1) o.up.hands = (o.up.hands | 0) + 1; else if (o.v < 6 && o.up.hands) o.up.hands++; // 장바구니 앞에 한 단계가 더 생겼다. 들던 양은 그대로
      if (o.v < 7) for (const k of ['burner', 'kama']) if (o.up[k] > 0) o.up[k] = Math.ceil((o.up[k] | 0) / 2); // 한 단계에 냄비가 두 개씩 생기게 바뀌었다. 냄비 수는 줄지 않는다
      if (!o.more && (o.stage > 5 || +o.sold >= B.first * 0.8)) o.more = 1; // 이미 잔치까지 간 저장에는 2천만 개 장면이 뒤늦게 나오지 않는다
      for (const [k, c, g] of [['heli', 7600000, 2.9], ['giant', 26600000, 1]]) for (let i = 0; i < (o.up[k] | 0); i++) o.money = (+o.money || 0) + Math.round(c * Math.pow(g, i)); // 없앤 물건은 돈으로 돌려준다
      for (const k in o.up) if (!UP[k]) delete o.up[k]; else o.up[k] = Math.min(maxOf(UP[k], o), o.up[k] | 0);
      if (o.v < 3) { delete o.pots; o.m = []; o.mates = []; o.car = null; o.raw = o.bowl = o.counter = 0; o.x = 1.2; o.z = 1.6; o.taken = o.sold; } // 옛 판: 돈, 단계, 산 물건, 판 그릇은 그대로
      if (!Array.isArray(o.mates)) o.mates = []; if (!o.w || typeof o.w !== 'object' || Array.isArray(o.w)) o.w = {}; for (const k in o.w) if (!Array.isArray(o.w[k])) delete o.w[k]; o.v = B.version; const S = refresh(Object.assign(create(1), o, { m: o.m })); heal(S); return S;
    } catch (e) { return null; }
  }
  root.Core = { maxOf, seas, goal, hand, handK, open, heal, walk, LAST_ONE, create, refresh, calc, step, act, leave, atHill, atBay, canPour, pos, spot, now, inRoom, held, buy, shop, nextStage, openStage, flow, cost, save, loadSave, UP, scopeOf, mateTime, fever, rush, rate, LEG };
})(typeof globalThis !== 'undefined' ? globalThis : this);
