/* 1인칭 화면과 조작. 계산은 모두 core.js 가 한다.
 * 화면 좌표 (x, y, z위) = 계산 좌표 (x, -z). 바라보는 방향 yaw 는 +x 에서 왼쪽으로 돈다. */
(async function () {
  const B = window.BAL, C = window.Core, Snd = window.Snd, $ = id => document.getElementById(id), TAU = Math.PI * 2;
  const KEY = 'ramen.save.v4';
  const REPEAT = 0.2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  try { await Promise.all([document.fonts.load('40px BHS', '라면'), document.fonts.load('20px DH', '라면')]); } catch (e) { }
  performance.mark('글꼴');
  // 제목부터 보여 주고 나머지는 뒤에서 짓는다
  const oops = s => { $('ot').textContent = s; $('oops').style.display = 'flex'; $('menu').style.display = 'none'; $('ob').onclick = () => location.reload(); };
  $('go').disabled = true; $('go').textContent = '시작'; for (const id of ['rst', 'snd', 'shk', 'qua']) $(id).style.visibility = 'hidden'; $('menu').style.display = 'flex'; const breathe = () => new Promise(r => setTimeout(r, 20)); await breathe(); performance.mark('제목');
  let W; try { W = await window.makeWorld($('cv')); } catch (e) { oops('화면을 그릴 수 없어요. 브라우저 설정에서 그래픽 가속을 켜 주세요'); return; } const { R, cam, P, VP, ham, T } = W; await breathe();

  W.say = (n, k) => Snd.play(n, k); performance.mark('세상'); R.compile(W.S, cam); R.compile(W.VM, W.vcam); /* 셰이더는 그래픽 장치가 뒤에서 만들고, 그동안 뒤 단계 모형을 짓는다 */ const L = window.makeLate(W), K = () => L.KIT[S.stage], Z = window.makeSights(W, L); await breathe();
  /* 저장은 두 벌을 번갈아 쓴다. 하나가 깨져도 다른 하나로 이어진다. 앞에 순서 번호와 길이를 적어 둔다 */
  performance.mark('뒷단계'); let S = null, seq = 0;
  { const c = []; for (const q of ['.a', '.b']) { try { const s = localStorage.getItem(KEY + q) || '', m = /^(\d+)\|(\d+)\|/.exec(s); if (m && s.length - m[0].length === +m[2]) { const o = C.loadSave(s.slice(m[0].length)); if (o) { c.push([+m[1], o]); continue; } } if (s) localStorage.removeItem(KEY + q); /* 깨진 것은 치운다. 남겨 두면 번호만 커서 새 저장으로 잘못 안다 */ } catch (e) { } } c.sort((a, b) => b[0] - a[0]); if (c.length) { seq = c[0][0]; S = c[0][1]; } }
  if (!S) S = C.create((Math.random() * 1e9) | 0);
  /* 이 PC 안에만 남기는 기록: 오류, 스스로 고친 것, 단계와 구매 시각 */
  let LOG = []; try { LOG = JSON.parse(localStorage.getItem('ramen.log') || '[]'); } catch (e) { } if (!Array.isArray(LOG)) LOG = [];
  const note = (k, v) => { LOG.push([new Date().toISOString().slice(0, 19), Math.round(S.t), k, v]); if (LOG.length > 600) LOG.splice(0, LOG.length - 600); try { localStorage.setItem('ramen.log', JSON.stringify(LOG)); } catch (e) { } };
  let errs = 0; addEventListener('error', e => { if (errs++ < 20) note('오류', String(e.message).slice(0, 200) + ' ' + (e.lineno || '')); }); addEventListener('unhandledrejection', e => { if (errs++ < 20) note('오류', String(e.reason).slice(0, 200)); });
  const SET = { sens: 1, shake: 1, fov: 62, q: 0 }; try { Object.assign(SET, JSON.parse(localStorage.getItem('ramen.set') || '{}')); } catch (e) { }
  let wiped = false, badSave = 0; // 처음부터를 누른 뒤 새로고침되는 동안에는 다시 저장하지 않는다
  const newest = () => { let n = 0; for (const q of ['.a', '.b']) { const m = /^(\d+)\|/.exec(localStorage.getItem(KEY + q) || ''); if (m) n = Math.max(n, +m[1]); } return n; };
  const other = () => { if (wiped) return; wiped = true; if (!paused) stop(); if (document.pointerLockElement) document.exitPointerLock(); oops('다른 창에서 이어 하고 있어요'); }; // 옛 창이 새 진행을 덮어쓰지 않는다
  const save = () => { if (wiped || title) return; try { if (newest() > seq) return other(); const s = C.save(S); seq++; localStorage.setItem(KEY + (seq & 1 ? '.a' : '.b'), seq + '|' + s.length + '|' + s); badSave = 0; } catch (e) { badSave++; } $('nosave').style.display = badSave > 1 ? '' : 'none'; };
  addEventListener('storage', e => { if (e.key && e.key.startsWith(KEY) && e.newValue === null && !title) other(); }); // 다른 탭에서 처음부터를 눌렀다

  /* ---- 숫자 ---- */
  const EYE = 1.42; const comma = n => Math.floor(n).toString().replace(/\B(?=(\d{3})+$)/g, ',');
  function won(n) { n = Math.floor(n); if (n < 1e5) return comma(n); if (n < 1e8) { const m = n / 1e4; return (m < 100 ? (Math.floor(m * 10) / 10) : comma(m)) + '만'; } if (n >= 1e12) return Math.floor(n / 1e10) / 100 + '조'; const e = n / 1e8; return (e < 100 ? Math.floor(e * 100) / 100 : e < 1000 ? Math.floor(e * 10) / 10 : comma(e)) + '억'; }
  const fullWon = n => { n = Math.floor(n); const o = []; [[1e12, '조'], [1e8, '억'], [1e4, '만'], [1, '']].forEach(([k, t]) => { const v = Math.floor(n / k) % 1e4; if (v) o.push(v + t); }); return o.join(' ') || '0'; }; // 위쪽 돈: 56만 9223
  const big = n => n < 1e4 ? comma(n) : n < 1e6 ? Math.floor(n / 1e3) / 10 + '만' : won(n);
  const mm = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const SHOW = { raw: d => big(d.raw), carry: d => big(d.carry), speed: d => d.speed.toFixed(1), slots: d => d.slots, portion: d => big(d.portion), cookT: d => +d.cookT.toFixed(1), stir: d => +(1 + d.stir * 5).toFixed(1), price: d => d.price, grab: d => big(d.grab), pour: d => big(d.pour), truck: d => Math.round(d.truck * 3.6), mates: d => d.mates, rate: d => big(C.rate(d)), crank: d => '×' + (1 + d.crank).toFixed(1), wAll: d => d.wIn + d.wOut, wIn: d => d.wIn, wOut: d => d.wOut, autoIn: d => big(d.autoIn), autoOut: d => big(d.autoOut) };
  const UNIT = { rate: '그릇', cookT: '초', stir: '배', truck: 'km', mates: '대', wAll: '명', wIn: '명', wOut: '명', autoIn: '/초', autoOut: '/초', price: '원' };

  /* ---- 떠오르는 글자(돌려 쓴다) ---- */
  const labs = []; for (let i = 0; i < 40; i++) { const e = document.createElement('div'); e.className = 'out'; e.style.display = 'none'; $('lab').append(e); labs.push({ e, t: 9, l: 0, x: 0, y: 0, z: 0, txt: '', cls: '', on: false }); }
  const v = new T.Vector3(); let vw = 1, vh = 1, li = 0, fx = 0; const FIX = 18;
  function off(L) { if (L.on) { L.e.style.display = 'none'; L.on = false; } }
  function put(L, txt, cls) { if (L.txt !== txt) L.e.textContent = L.txt = txt; if (L.cls !== cls) L.e.className = 'out ' + (L.cls = cls); }
  function place(L, x, y, z, o, k) { v.set(x, y, z).project(cam); if (L.cls === 'new') { if (v.z > 1) { v.x = 0; v.y = 0.35; v.z = 0; } v.x = clamp(v.x, -0.35, 0.35); v.y = clamp(v.y, -0.2, 0.5); me.big = now0; } if (v.z > 1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.15) return off(L); if (!L.on) { L.e.style.display = ''; L.on = true; } L.e.style.transform = `translate(${((v.x + 1) * vw / 2).toFixed(1)}px,${((1 - v.y) * vh / 2).toFixed(1)}px) translate(-50%,-50%) scale(${(k * ui).toFixed(2)})`; if (L.o !== o) L.e.style.opacity = L.o = o; }
  function float(txt, x, y, z, cls, l) { const L = labs[FIX + (li = (li + 1) % (labs.length - FIX))]; L.t = 0; L.l = l || 0.9; L.x = x; L.y = y; L.z = z; put(L, txt, cls || ''); }
  const fixed = (txt, x, y, z, cls) => { if (fx < FIX) { const L = labs[fx++]; put(L, txt, cls || ''); place(L, x, y, z, 1, 1); } };

  /* ---- 날아가는 물건(돌려 쓴다) ---- */
  const fly = []; for (let i = 0; i < 260; i++) fly.push({ t: 1, l: 1, p: null, a: [0, 0, 0], b: null, h: 1 }); let fi = 0;
  function toss(p, ax, ay, az, b, l, h, dl, sc) { const f = fly[fi = (fi + 1) % fly.length]; f.t = -(dl || 0); f.l = l; f.p = p; f.a[0] = ax; f.a[1] = ay; f.a[2] = az; f.b = b; f.h = h; f.s = sc || 1; }

  /* ---- 손님: 판매대 앞 세 줄로 선다. 길 끝에서 걸어온다 ---- */
  /* ---- 명찰과 명판. window.직원이름 = { 팀: [..], 테크: [..], 돈: [..], 특별: { 이름: '왕관' 또는 '별' } } 이 이 파일보다 먼저 있을 때만 켜진다. 없으면 TAG 는 null 이고 아무것도 달라지지 않는다.
     팀: 서빙 알바부터 가슴 명찰. 테크: 기계의 담당자 명판. 돈: 판매대 앞 명판. 특별: 가끔 섞여 오는 손님. 이름은 적은 차례로 자리가 정해지고 저장에는 남지 않는다 ---- */
  const TAG = (() => {
    const src = window['직원이름']; if (!src || typeof src !== 'object') return null;
    const names = a => Array.isArray(a) ? a.map(s => typeof s === 'string' ? s.trim() : '').map(s => s.length < 9 ? s : '') : [], TEAM = names(src['팀']), TECH = names(src['테크']), CASH = names(src['돈']), sp = src['특별'], SPEC = sp && typeof sp === 'object' && !Array.isArray(sp) ? Object.entries(sp).map(e => [e[0].trim(), e[1]]).filter(e => e[0] && e[0].length < 9 && (e[1] === '왕관' || e[1] === '별')) : [];
    const FONT = '"Malgun Gothic","Apple SD Gothic Neo",sans-serif', GEO = new T.PlaneGeometry(1, 1), MT = new Map();
    // 이름 한 장: how 명찰, 별, 기계, 돈
    const card = (name, how, w, h) => { const key = how + name + w + h; if (MT.has(key)) return MT.get(key); const c = document.createElement('canvas'), H = 128, WW = c.width = Math.round(H * w / h); c.height = H; const x = c.getContext('2d'), metal = how === '기계', gold = how === '돈';
      x.fillStyle = metal ? '#e9eef0' : gold ? '#ffe9a8' : '#fffaf0'; x.fillRect(0, 0, WW, H); x.lineWidth = 7; x.strokeStyle = metal ? '#8d979b' : gold ? '#b8801c' : how === '별' ? '#e0a020' : '#c9bfae'; x.strokeRect(6, 6, WW - 12, H - 12);
      let l = 18; const ink = metal ? '#4d5558' : '#c98a10', cy = H / 2, star = (X, r, n, q) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, e = i & 1 ? r * q : r; x.lineTo(X + e * Math.cos(a), cy + e * Math.sin(a)); } x.closePath(); x.fill(); };
      if (metal) { x.fillStyle = ink; star(54, 32, 9, 0.76); x.fillStyle = '#e9eef0'; x.beginPath(); x.arc(54, cy, 11, 0, TAU); x.fill(); l = 96; } else if (gold) { x.fillStyle = '#e8a81c'; x.beginPath(); x.arc(56, cy, 32, 0, TAU); x.fill(); x.lineWidth = 6; x.strokeStyle = '#a86c10'; x.beginPath(); x.arc(56, cy, 23, 0, TAU); x.stroke(); l = 98; } else if (how === '별') { x.fillStyle = '#ffb81c'; star(50, 34, 5, 0.45); l = 86; }
      let f = 78; do x.font = '700 ' + f + 'px ' + FONT; while (x.measureText(name).width > WW - l - 20 && (f -= 2) > 20); x.fillStyle = '#2a211c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, (l + WW - 18) / 2, cy + 4);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.MeshPhongMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.12, specular: metal ? '#555555' : '#111111', shininess: 60 }); MT.set(key, m); return m; };
    const put = (m, face) => { m.receiveShadow = true; const r = { x: [Math.PI / 2, Math.PI / 2, 0], X: [Math.PI / 2, -Math.PI / 2, 0], y: [Math.PI / 2, Math.PI, 0], Y: [Math.PI / 2, 0, 0] }[face]; m.rotation.set(...r); return m; }; // x +쪽 X -쪽 y +쪽 Y -쪽을 보는 면
    const plate = (name, how, par, x, y, z, w, h, face) => { const m = new T.Mesh(GEO, card(name, how, w, h)); m.scale.set(w, h, 1); m.position.set(x, y, z); put(m, face); par.add(m); return m; };
    /* 기계 명판. 드론과 대포는 만들어진 뒤에 붙는다 */
    const later = [], up = id => Z.all.find(s => s.up === id), tech = [];
    const truck = i => n => { const b = L.trucks[i] && L.trucks[i].in; if (!b) return 0; plate(n, '기계', b, 1.062, 1.72, 1.36, 0.72, 0.22, 'x'); plate(n, '기계', b, -1.062, 1.72, 1.36, 0.72, 0.22, 'X'); return 1; };
    const drone = i => n => { const s = up('drone'), d = s && s.d && s.d[i]; if (!d) return 0; plate(n, '기계', d, -0.325, 0, 0, 0.5, 0.16, 'X'); plate(n, '기계', d, 0, 0.325, 0, 0.5, 0.16, 'y'); plate(n, '기계', d, 0, -0.325, 0, 0.5, 0.16, 'Y'); return 1; };
    const line = i => n => { const o = L.MACH[5].sp[i], x = 8.3 - 0.75 - B.kinds[5].x; if (!o) return 0; plate(n, '기계', o.g, x, 0.512, 1.66, 0.72, 0.2, 'y'); plate(n, '기계', o.g, x, -0.512, 1.66, 0.72, 0.2, 'Y'); return 1; };
    const dig = n => { const g = L.digger && L.digger(); if (!g) return 0; plate(n, '기계', g, -0.7, 1.262, 3.42, 1.0, 0.3, 'y'); plate(n, '기계', g, 0.3, 1.165, 2.1, 1.5, 0.44, 'y'); return 1; };
    const gun = n => { const s = up('cannon'); if (!s || !s.g) return 0; plate(n, '기계', s.g, 0, 1.32, 0.6, 2.4, 0.7, 'y'); return 1; };
    [truck(0), truck(1), drone(2), truck(2), drone(1), line(0), line(1), line(2), line(3), dig, gun].forEach((f, i) => { if (TECH[i]) later.push(() => f(TECH[i])); });
    [[W.counterA, -0.598], [L.stands[0], -0.628], [L.stands[1], -0.618]].forEach(([g, x], i) => { if (CASH[i]) plate(CASH[i], '돈', g, x, 0.98, i > 1 ? 0.36 : 0.62, 0.56, 0.17, 'X'); });
    /* 햄스터 몸에 붙이기: 햄스터를 움직이는 뼈 표를 그대로 읽는다 */
    const ham = W.ham, bone = ham.sets[0].o.material.uniforms.uB.value.image, NB3 = bone.width, add0 = ham.add; let last = null; ham.add = function () { last = arguments; return add0.apply(this, arguments); };
    const front = z0 => { const g = ham.sets[0].g, p = g.attributes.aP, q = g.attributes.aI, k = 2.0479375; let m = 0; for (let i = 0; i < p.count; i++) { if (Math.round(q.getW(i)) !== 3) continue; const x = p.getX(i) * k, y = p.getY(i) * k, z = p.getZ(i) * k; if (Math.abs(y) < 0.05 && Math.abs(z - z0) < 0.045 && x > m) m = x; } return m; };
    const A0 = new T.Matrix4(), B0 = new T.Matrix4(), hang = (o, a, b, loc) => { const [x, y, z, r, ph, an, sd] = a, u = (ph % 1 + 1) % 1 * 24, f = Math.floor(u) % 24, t = u - Math.floor(u), D = bone.data, i0 = ((an * 24 + f) * NB3 + b * 3) * 4, i1 = ((an * 24 + (f + 1) % 24) * NB3 + b * 3) * 4, e = B0.elements; for (let j = 0; j < 3; j++) for (let c = 0; c < 4; c++) e[c * 4 + j] = D[i0 + j * 4 + c] * (1 - t) + D[i1 + j * 4 + c] * t; e[3] = e[7] = e[11] = 0; e[15] = 1; const s = 1.03 + 0.13 * (sd * 3.7 % 1); o.matrix.makeRotationZ(r).multiply(A0.makeScale(s, s, s)).setPosition(x, y, z).multiply(B0).multiply(loc); o.matrixWorldNeedsUpdate = true; o.visible = true; };
    const LOC = (w, h, z) => { const b = front(z - 0.045), t = front(z + 0.045), l = Math.hypot(t - b, 0.09), ux = (t - b) / l, uz = 0.09 / l; return new T.Matrix4().set(0, h * ux, uz, Math.max((b + t) / 2, front(z)) + 0.01, w, 0, 0, 0, 0, h * uz, -ux, z, 0, 0, 0, 1); } /* 가슴이 기운 만큼 같이 기운다 */, loose = m => { m.matrixAutoUpdate = false; m.visible = false; W.S.add(m); return m; };
    const near = (a, d) => Math.hypot(a[0] - cam.position.x, a[1] - cam.position.y) < d;
    const SEATS = ['2out0', '2out1', '2out2', '3out0', '3out1', '3out2', '3out3', '3out4', '2in0', '2in1', '2in2', '3in0', '3in1', '3in2', '3in3', '3in4'], badge = new Map(); SEATS.forEach((k, i) => { if (TEAM[i]) badge.set(k, loose(new T.Mesh(GEO, card(TEAM[i], '명찰', 0.17, 0.08)))); });
    const L1 = LOC(0.17, 0.08, 0.458), L2 = LOC(0.2, 0.08, 0.6), L3 = LOC(0.17, 0.08, 0.6); /* 손님은 판매대에 가리지 않게 조금 위에 단다 */ W.tag = k => { const m = badge.get(k); if (m && last && near(last, 9)) hang(m, last, 0, L1); };
    /* 가끔 섞여 오는 손님: 새로 오는 손님 하나가 그 사람이 된다. 한 번에 한 명, 못 보고 지나갔으면 곧 다시 */
    const A = window.Art, crown = SPEC.some(e => e[1] === '왕관') ? loose(W.mesh(W.build([[A.tor(0.25, 0.035, 36, 10), '#ffc21f', [0, 0, 0.03]], [A.cyl(0.262, 0.25, 0.13, 36), '#ffd23c', [0, 0, 0.09]], [A.tor(0.262, 0.022, 36, 8), '#ffe27a', [0, 0, 0.155]], ...Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); return [[A.cyl(0.004, 0.105, 0.24, 14), '#ffd23c', [0.235 * c, 0.235 * s, 0.25]], [A.ball(0.042, 14), '#fff3b0', [0.235 * c, 0.235 * s, 0.385]], [A.ball(0.036, 12), i & 1 ? '#e0402a' : '#3f86e8', [0.262 * c, 0.262 * s, 0.09]]]; }).flat()]), true, true, W.S)) : null, LC = new T.Matrix4().makeScale(1.15, 1.15, 1.15).setPosition(0.03, 0, 1.345);
    const CLEAN = []; for (let f = 0; f < 8; f++) for (let n = 0; n < 23; n++) { const s = W.seedOf([0, 4, 2, 1, 5, 7, 3, 6][f], n), h = k => s * k % 1; if (h(61.7) > 0.22 && h(17.3) > 0.36 && h(29.7) > 0.26 && h(43.1) > 0.32 && h(5.77) > 0.42 && h(3.7) > 0.3) { CLEAN.push(s); break; } } // 모자, 안경, 줄무늬가 없는 말끔한 모습
    const spec = SPEC.map(([n, k]) => loose(new T.Mesh(GEO, card(n, k === '별' ? '별' : '명찰', k === '별' ? 0.2 : 0.17, 0.08)))); let who = 0, wait = 20 + Math.random() * 20, st0 = 0, cur = null, seen = 0;
    const T9 = { SPEC, badge, later, get cur() { return cur; }, get wait() { return wait; }, set wait(v) { wait = v; }, get seen() { return seen; }, CLEAN,
      begin(dt, on) { for (let i = later.length - 1; i >= 0; i--) if (later[i]()) later.splice(i, 1); for (const m of badge.values()) m.visible = false; for (const m of spec) m.visible = false; if (crown) crown.visible = false;
        if (S.stage !== st0) { if (st0) wait = Math.min(wait, 20 + Math.random() * 20); st0 = S.stage; } if (cur && (!cur.on || cur.sp === undefined)) { const ok = seen > 1.2; if (ok) who = (who + 1) % SPEC.length; cur = null; wait = ok ? 100 + Math.random() * 80 : 8; } if (on && !cur) wait -= dt; },
      dress(c, fresh) { if (cur === c) c.on = true, c.sp = undefined; else delete c.sp; if (!fresh || cur || wait > 0 || !SPEC.length || !CLEAN.length) return; c.sp = who; c.sd = CLEAN[who % CLEAN.length]; cur = c; seen = 0; },
      wear(c, dt) { if (!last) return; const i = c.sp, star = SPEC[i][1] === '별'; if (near(last, 14)) hang(spec[i], last, 0, star ? L2 : L3); if (!star) hang(crown, last, 1, LC); const dx = c.x - cam.position.x, dy = c.y - cam.position.y, d = Math.hypot(dx, dy); if (d < 9 && (dx * Math.cos(me.yaw) + dy * Math.sin(me.yaw)) / (d || 1) > 0.8) seen += dt; } };
    return T9;
  })();
  const SY = 0.4, crowd = []; for (let i = 0; i < 40; i++) crowd.push({ on: false, id: 0, x: 0, y: 0, a: 0, ph: 0, st: 0, t: 0, sd: 0, slot: 0, bowls: 0, away: 0 });
  const seat = i => [12.05 + Math.floor(i / 3) * 1.15 + (i % 3 === 1 ? 0 : 0.12), SY + (i % 3 - 1) * 1.25 + (Math.floor(i / 3) & 1 ? 0.25 : 0)];
  const slotFree = i => !crowd.some(c => c.on && c.st === 0 && c.slot === i);
  function guest(id, x, y) { const c = crowd.find(c => !c.on) || crowd.find(c => c.st === 2) || crowd[0]; c.on = true; c.id = id; c.st = 0; c.t = 0; c.ph = Math.random(); c.bowls = 0; c.away = 0; c.due = 0; c.a = Math.PI; c.slot = -1; let s = 0; while (s < 15 && !slotFree(s)) s++; c.slot = s; const p = seat(s); c.x = x === undefined ? p[0] : x; c.y = x === undefined ? p[1] : y; c.sd = W.seedOf(id * 5 % 8, 1 + id * 7 % 23); if (TAG) TAG.dress(c, x !== undefined); return c; }
  const reseat = () => { crowd.forEach(c => c.on = false); S.q.forEach(q => guest(q.id)); }; reseat();

  /* ---- 구매판: 한 줄에 기계 하나와 그 강화품. 아직 못 사는 것도 처음부터 모두 보인다(그림만 회색) ---- */
  const G = W.menuC.getContext('2d'), CH = 202, WHAT = u => u.price ? 'price' : u.id === 'helper' ? 'wAll' : u.st === 5 && u.stat !== 'crank' ? 'rate' : u.stat, ROW = ['', '#ff9a55', '#ffc23c', '#f0764a', '#7fb6d6', '#8fce5a'];
  let cards = [], menuKey = '', menuIn = 0, hover = null, menuHover = null, pics = 0, flash = null; const PIC = {};
  const stOf = u => u.price ? S.stage : u.on || (u.st === C.scopeOf(S.stage) ? S.stage : u.st); // 그 강화품이 듣는 기계
  function info(c) { if (c.n) return C.nextStage(S, c.n); const u = c.u, l = S.up[c.id] || 0, op = C.open(u, S); return l >= C.maxOf(u, S) || !op && u.st < C.scopeOf(S.stage) ? null : { cost: C.cost(u, l), lock: !op, wait: !op && u.party && C.scopeOf(S.stage) >= u.st ? Math.max(1, Math.ceil(B.mountain * (1 - B.partyAt) - S.sold)) : 0 }; } // 지나간 줄은 산 것으로 친다
  /* 칸: 드는 봉지, 드는 라면, 냄비 수, 한 번에 끓이는 양, 불, 젓기, 알바, 알바·걸음, 값 */
  const COL = {}; ['hands tray cup big1 kettle chop onion shoes egg', 'sack tray2 burner pot fire ladle helper skate cheese', 'cart rack kama deep wood oar crewIn crewOut cake', 'scoop hose drone drum spin gear mate engine kimchi', 'lineIn digger pool lake lava cog cannon'].forEach(r => r.split(' ').forEach((id, i) => { COL[id] = i; }));
  function layout() { cards = []; for (let n = 1; n < 6; n++) { const y = 12 + (n - 1) * CH; cards.push({ id: '#' + n, n, x: 12, y, w: 318, h: 190 }); B.upgrades.filter(u => u.st === n).forEach(u => cards.push({ u, id: u.id, x: 346 + COL[u.id] * 188, y, w: 180, h: 190 })); } }
  layout();
  const rr = (x, y, w, h, r) => { G.beginPath(); G.roundRect(x, y, w, h, r); };
  const text = (s, x, y, size, font, fill, line, max) => { G.font = size + 'px ' + font + ',sans-serif'; const w = G.measureText(s).width; if (max && w > max) G.font = size * max / w + 'px ' + font + ',sans-serif'; if (line) { G.lineWidth = line; G.strokeStyle = '#3a1a0a'; G.strokeText(s, x, y); } G.fillStyle = fill; G.fillText(s, x, y); };
  const check = (x, y, r) => { G.beginPath(); G.arc(x, y, r, 0, 7); G.fillStyle = '#59c21f'; G.fill(); G.lineWidth = 4; G.strokeStyle = '#3a1a0a'; G.stroke(); G.beginPath(); G.moveTo(x - r * 0.46, y); G.lineTo(x - r * 0.12, y + r * 0.38); G.lineTo(x + r * 0.5, y - r * 0.42); G.lineWidth = 6; G.lineCap = 'round'; G.strokeStyle = '#fff8e8'; G.stroke(); };
  function drawMenu(force) {
    const key = S.stage + JSON.stringify(S.up) + (hover ? hover.id : '') + pics + (flash ? flash.id : '') + cards.map(c => { const o = info(c); return o ? Math.floor(Math.min(1, S.money / o.cost) * 20) : 'x'; }).join();
    if (key === menuKey && !force) return; menuKey = key;
    G.textAlign = 'center'; G.textBaseline = 'middle'; G.lineJoin = 'round'; G.fillStyle = '#6b3a16'; G.fillRect(0, 0, 2048, 1024);
    for (let n = 1; n < 6; n++) { rr(6, 6 + (n - 1) * CH, 2036, 202, 20); G.fillStyle = n <= C.scopeOf(S.stage) ? ROW[n] : '#8a5227'; G.fill(); }
    for (const c of cards) {
      const o = info(c), rich = o && S.money >= o.cost, ok = rich && !o.lock, hv = hover === c && o, m = c.n, cx = c.x + c.w / 2, px = PIC[m === 1 ? 'cup' : c.id];
      rr(c.x, c.y, c.w, c.h, 18); G.fillStyle = !o ? '#fff8e8' : ok ? '#ffd84a' : '#e4d9c6'; G.fill();
      if (o && !ok && !o.lock) { G.save(); G.clip(); G.fillStyle = '#f6e3ab'; const f = Math.min(1, S.money / o.cost); G.fillRect(c.x, c.y + c.h * (1 - f), c.w, c.h * f); G.restore(); rr(c.x, c.y, c.w, c.h, 18); }
      G.lineWidth = hv || flash === c ? 11 : 5; G.strokeStyle = hv || flash === c ? '#ff4a12' : '#3a1a0a'; G.stroke();
      const own = !m && S.up[c.id] > 0, img = px && px[!o || ok || own ? 0 : 1]; // 산 적이 있거나 살 수 있으면 제 색
      if (m) { if (img) G.drawImage(img, c.x + 4, c.y + 34, 146, 146); const w = B.stages[m].name.split(' '); w.forEach((s, i) => text(s, c.x + 230, c.y + 58 + (i - (w.length - 1) / 2) * 44, 42, 'BHS', '#ff7a2b', 10, 160)); if (o) text(won(o.cost) + '원', c.x + 226, c.y + 146, 44, 'BHS', '#3a1a0a', 0, 168); else check(c.x + 230, c.y + 146, 22); continue; }
      text(c.u.name, cx, c.y + 24, 27, 'DH', '#3a1a0a', 0, c.w - 14);
      if (0) { const up = Object.assign({}, S.up), st = stOf(c.u), f = SHOW[WHAT(c.u)], un = UNIT[WHAT(c.u)] || ''; up[c.id] = (up[c.id] || 0) + 1; text(f(C.calc(st, S.up)) + ' →', cx, c.y + 60, 30, 'BHS', '#8a5227', 0, c.w - 20); text(f(C.calc(st, up)) + un, cx, c.y + 101, 48, 'BHS', '#ff7a2b', 11, c.w - 20); }
      else if (img) G.drawImage(img, cx - 49, c.y + 35, 98, 98);
      if (c.u.max > 1) for (let i = 0; i < C.maxOf(c.u, S); i++) { G.beginPath(); G.arc(c.x + c.w - 15, c.y + 126 - i * 16, BIG[c.id] === i + 1 ? 8 : 5.5, 0, 7); G.fillStyle = BIG[c.id] === i + 1 ? '#ffb01f' : i < (S.up[c.id] || 0) ? '#59c21f' : '#fff8e8'; G.fill(); G.lineWidth = 3; G.strokeStyle = '#3a1a0a'; G.stroke(); }
      if (o && o.wait) text('잔치 때 열려요', cx, c.y + 160, 27, 'DH', '#8a5227', 0, c.w - 16); else if (o) text(won(o.cost) + '원', cx, c.y + 160, 40, 'BHS', '#3a1a0a', 0, c.w - 16); else if ((S.up[c.id] || 0) >= C.maxOf(c.u, S)) check(cx, c.y + 160, 19); else text('지난 가게', cx, c.y + 160, 27, 'DH', '#a58d74', 0, c.w - 16);
    }
    W.menuT.needsUpdate = true;
  }
  W.roarGeo = W.build(Array.from({ length: 54 }, (_, i) => { const a = i / 54 * TAU, h = 0.5 + 0.45 * Math.abs(Math.sin(i * 4.7)), o = i % 3; return [window.Art.lathe([[0.001, 0], [0.05, 0.03 * h], [0.066, 0.1 * h], [0.055, 0.19 * h], [0.03, 0.31 * h], [0.012, 0.41 * h], [0.001, 0.48 * h]], 10), ['#ff4a1c', '#ff8a1f', '#ffd03a'][o], [(1.06 - 0.05 * o) * Math.cos(a), (1.06 - 0.05 * o) * Math.sin(a), 0], 1, [-0.16 * Math.sin(a), 0.16 * Math.cos(a), 0]]; }));

  const LBL = { rate: '공장이 1초에', crank: '기어를 다 돌리면', raw: '한 번에 드는 봉지', carry: '한 번에 드는 라면', speed: '걷는 속도', slots: '냄비', portion: '한 번에 끓이는 양', cookT: '끓는 시간', stir: '젓는 힘', price: '라면 한 그릇', grab: '한 번에 퍼 담는 양', pour: '한 번에 쏟는 양', truck: '달리는 속도', mates: '동료 트럭', wAll: '알바생', wIn: '직원', wOut: '직원', autoIn: '나르는 양', autoOut: '나르는 양' };
  let infoKey = ''; function detail() {
    const c = !paused && !cut && !fin.on && hover, o = c && info(c), key = o ? c.id + S.stage + JSON.stringify(S.up) + (S.money >= o.cost) + (o.wait ? big(o.wait) : '') + pics : ''; if (key === infoKey) return; infoKey = key; $('info').style.display = o ? 'flex' : 'none'; if (!o) return;
    const px = PIC[c.id === '#1' ? 'cup' : c.id], g = $('ii').getContext('2d'); g.clearRect(0, 0, 200, 200); if (px) g.drawImage(px[0], 0, 0, 200, 200); $('in').textContent = c.n ? B.stages[c.n].name : c.u.name; $('id').textContent = B.desc[c.id] || '';
    const row = (n, a, b) => '<div><span>' + n + '</span>' + (a === null ? '' : a + ' <i>→</i> ') + '<b>' + b + '</b></div>'; let h = '';
    if (c.n) { const d = C.calc(c.n, S.up), was = C.calc(S.stage, S.up); if (c.n === 5) h += row(LBL.rate, null, big(C.rate(d)) + '그릇'); else if (d.portion) h += row(LBL.portion, was.portion && !was.truck ? big(was.portion) : null, big(d.portion)); if (c.n < 5) h += row(c.n > 3 ? '통에 싣는 양' : LBL.carry, c.n === 5 ? null : big(was.carry), big(d.carry)); }
    else { const st = c.u.st === 4 && !c.u.on ? 4 : stOf(c.u), w = WHAT(c.u), up = Object.assign({}, S.up), f = SHOW[w], un = UNIT[w] || ''; up[c.id] = (up[c.id] || 0) + 1; const a = C.calc(st, S.up), b = C.calc(st, up); h = row(w === 'carry' && c.u.st > 3 ? '통에 싣는 양' : LBL[w], f(a) + un, f(b) + un); const q = w === 'wIn' || w === 'raw' ? 'lIn' : w === 'wOut' || w === 'wAll' || w === 'carry' ? 'lOut' : 0; if (q && b[q] && (b.wIn && q === 'lIn' || b.wOut && q === 'lOut')) h += row('알바 한 명이 드는 양', a[q] === b[q] ? null : big(a[q]), big(b[q])); }
    $('iv').innerHTML = h; const e = $('ip'); if (o.wait) e.innerHTML = big(o.wait) + '그릇 더 팔면<br>잔치 때 살 수 있어요'; else e.textContent = o.lock ? B.stages[c.u.st].name + '부터 사야 해요' : won(o.cost) + '원'; e.className = o.lock ? 'lock' : S.money >= o.cost ? 'ok' : ''; $('ic').style.display = !o.lock && S.money >= o.cost ? '' : 'none';
  }
  function bigCut(id) { // 불은 화구 앞에서, 차는 차 뒤쪽 옆에서 본다
    if (id === 'fire') return startCut('fire+', [[4.0, -3.4, 2.0], [6.4, -0.2, 1.0], 2.8]); if (!S.car) return;
    const p = [1, -1].map(q => carAt(-5.6, 4.2 * q, 2.7)).sort((a, b) => a[1] - b[1])[0]; p[0] = clamp(p[0], -12.4, 26); p[1] = clamp(p[1], -8.2, 1.3); startCut(id + '+', [p, carAt(-0.4, 0, 1.7), 2.9]);
  }
  function startCut(k, c = L.SHOT[k]) { if (!c || fin.on) return; cut = { t: 0, c, k }; mouse = false; hover = aim = null; document.body.classList.add('cine'); cam.fov = 52; cam.updateProjectionMatrix(); }
  const TALE = window.makeStory({ T, W, L, Snd, A: window.Art, B, SY, comma });
  function tale(id) { if (window.__noTale || fin.on || !TALE.start(id)) return false; cut = { t: 0, k: 'tale', tale: 1, c: [[0, 0, 0], [0, 0, 0], 99] }; mouse = false; hover = aim = null; document.body.classList.add('cine', 'tale'); W.hands.forEach(q => { q.g.visible = false; }); return true; }
  function endCut() { const c0 = cut; if (TALE.tale.on) TALE.stop(); document.body.classList.remove('tale'); cut = null; if (!fin.cine) document.body.classList.remove('cine'); cam.fov = +SET.fov || 62; cam.updateProjectionMatrix(); me.px = S.x; me.pz = S.z; if (down) mouse = true; } // 누르고 있던 손은 장면이 끝나면 이어진다
  function cutCam(dt) { const t0 = cut.t; cut.t += dt; if (cut.tale) { if (!TALE.step(dt)) endCut(); return; } if (cut.k.slice(-1) === '+' && t0 < 0.8 && cut.t >= 0.8) { Snd.play(cut.k === 'drum+' ? 'fresh' : 'boom'); if (cut.k === 'engine+') Snd.play('roar'); shake = Math.max(shake, 1.8); const p = cut.c[1]; for (let i = 0; i < 4; i++) W.burst(p[0] + rr2(2), p[1] + rr2(1), p[2] + 0.6, 12, [1, 0.8, 0.3]); } const [a, b, l] = cut.c, k = Math.min(1, cut.t / l), q = 1 - (1 - k) ** 2, j = SET.shake ? shake * 0.03 * Math.sin(shake * 21) : 0; shake = Math.max(0, shake - dt * 3); cam.position.set(a[0] + (b[0] - a[0]) * 0.1 * q, a[1] + (b[1] - a[1]) * 0.1 * q, a[2] + 0.35 * q + j); cam.lookAt(b[0], b[1], b[2]); cam.updateMatrixWorld(); if (cut.t >= l) { const n = /^#[2-6]$/.test(cut.k) ? +cut.k[1] : 0; endCut(); if (n) tale(n); } }
  let menuPop = 0, signPop = 0, signK = 0, shake = 0; const MS = 0.64;
  const menuPos = c => [-0.3 + (c.x + c.w / 2 - 1024) / 2048 * 6.4 * MS, 9.6, 2.12 + (512 - c.y - c.h / 2) / 1024 * 3.2 * MS];
  const mach = i => { const p = S.m[i]; return L.MACH[p.k].sp[p.i]; }, mpos = i => { const q = C.pos(S, S.m[i]); return [q.x, -q.z, L.MACH[S.m[i].k].z + q.up]; };
  const BIG = { fire: 2, engine: 2, drum: 3 }; // 겉모습이 크게 바뀌는 단계(가운데에 둔다)
  function used(w, x, y, z) { const q = me.nu && me.nu[w]; if (!q) return; delete me.nu[w]; const t = q.f(C.calc(q.st, S.up)) + q.un; float(q.n + ' ' + q.a + ' → ' + t, x, y, z, 'new', 2.2); W.burst(x, y, z - 0.4, 16, [1, 0.86, 0.35]); shake = Math.max(shake, 0.7); Snd.play('fresh'); }
  function tryBuy(c) {
    const o = info(c); if (!o) return; if (o.lock) { Snd.play('no'); if (o.wait) return; flash = cards.find(q => q.n === c.u.st); setTimeout(() => { flash = null; }, 700); return; } /* 그 기계부터 사야 한다: 기계 칸이 번쩍인다 */ if (performance.now() - (me.site || -999) < 400) return; // 굳은 사이 두 번 눌려도 한 번만
    if (S.money < o.cost) { Snd.play('no'); shake = 0.6; return; }
    const [cx, my, cz] = menuPos(c), cy = my - 0.25; W.burst(1.98, 8.8, 1.5, 14, [1, 0.85, 0.3]);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, q = 0.5 + Math.random() * 0.6; toss(P.coin, cx, cy, cz, [cx + Math.cos(a) * q, cy - 0.5 - Math.random() * 0.6, 0.9 + Math.sin(a) * 0.3], 0.45 + Math.random() * 0.25, 0.5 + Math.random() * 0.4, 0); } menuPop = 1;
    if (c.n) { me.site = performance.now(); C.openStage(S, c.n); return; }
    const u = c.u, was = C.calc(stOf(u), S.up), f = SHOW[WHAT(u)]; if (!C.buy(S, c.id)) return; if (S.up[c.id] === 1 && L.SHOT[c.id]) { Z.restart(c.id); startCut(c.id); } else if (S.up[c.id] === BIG[c.id]) bigCut(c.id);
    if (u.price || C.scopeOf(stOf(u)) === C.scopeOf(S.stage)) { const w = WHAT(u), nu = me.nu = me.nu || {}; if (!nu[w]) nu[w] = { a: f(was), f, un: UNIT[w] || '', st: stOf(u), n: w === 'carry' && u.st > 3 ? '통에 싣는 양' : LBL[w] }; }
    float(f(was) + ' → ' + f(C.calc(stOf(u), S.up)) + (UNIT[WHAT(u)] || ''), cx, cy - 0.1, cz, 'new', 1.9); me.pop = 1; signPop = 1;
    // 나가면 바뀐 것이 하늘에서 새로 내려앉는다
    const k = C.scopeOf(stOf(u)), M = L.MACH[k]; if (M && u.stat === 'slots') for (let i = S.k[k].slots - u.add; i < S.k[k].slots; i++) { const s = M.sp[i]; s.drop = 1; me.wait.push(s); } else if (M && /portion|cookT|stir/.test(u.stat)) for (let i = 0; i < S.k[k].slots; i++) { if (!me.wait.includes(M.sp[i])) me.wait.push(M.sp[i]); } else if (S.car && u.st > 3 && /carry|truck|grab|pour|stir|cookT/.test(u.stat)) me.carUp = 1;
  }

  /* ---- 멈춤, 시작, 끝 ---- */
  const fin = { on: false, step: 0, t: 0, cine: false, drop: 0, a: 0 };
  let paused = true, ended = false, free = false, title = true; $('menu').classList.add('title'); $('gear').onclick = () => $('menu').classList.toggle('more');
  const cv = $('cv'), held = {};
  /* 전체화면. Esc 를 게임이 받게 해 두어 멈춤과 이어하기에 그대로 쓴다(길게 누르면 크롬이 전체화면을 끈다) */
  const full = () => { try { if (document.fullscreenElement) { document.exitFullscreen(); return; } const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p) p.then(() => navigator.keyboard && navigator.keyboard.lock ? navigator.keyboard.lock(['Escape']) : 0).catch(() => { }); } catch (e) { } };
  $('full').onclick = full; document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; $('full').textContent = on ? '창으로' : '전체화면'; if (!on && navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); });
  const show = () => { $('menu').style.display = paused && !ended ? 'flex' : 'none'; $('dot').style.display = paused ? 'none' : ''; };
  // 마우스 잠금. 거절되면 몇 번 다시 해 보고, 끝내 안 되면 마우스를 화면 끝으로 밀어 도는 방식으로 바꾼다
  let stopAt = 0, quiet = 0, locked = false;
  function lock(n) { if (paused || document.pointerLockElement) return; try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } if (n < 0) return; setTimeout(() => { if (!paused && !document.pointerLockElement) { if (n < 4) lock(n + 1); else unlocked(); } }, 450); }
  const unlocked = () => { free = true; mx = my = 0; cv.style.cursor = 'none'; }; // 잠금 없이도 마우스를 움직인 만큼 돈다
  function go(esc) { if ($('oops').style.display === 'flex') return; if (title) { try { if (newest() > seq) return location.reload(); } catch (e) { } title = false; $('menu').classList.remove('title', 'more'); document.body.classList.remove('cine'); cam.fov = +SET.fov || 62; cam.updateProjectionMatrix(); me.camK = 1; if (S.t < 0.5 && !S.sold && !S.taken) tale('intro'); } Snd.start(); quiet = performance.now() + 150; paused = ended = false; $('end').style.display = 'none'; show(); if (esc === true) { unlocked(); lock(-1); } else { free = false; lock(0); } }
  function stop() { paused = true; stopAt = performance.now(); cv.style.cursor = ''; for (const k in held) delete held[k]; mouse = down = false; Snd.engine(null); save(); $('go').textContent = '이어서'; $('rst').style.display = ''; show(); }
  document.addEventListener('pointerlockchange', () => { mx = 0; quiet = performance.now() + 150; if (document.pointerLockElement) { free = false; locked = true; } else if (!paused) stop(); });
  function finish() { TALE.say(''); document.body.classList.remove('tale'); ended = paused = true; S.ended = 1; mouse = false; Snd.engine(null); for (const k in held) delete held[k]; save(); show(); if (document.pointerLockElement) document.exitPointerLock(); $('et').innerHTML = '라면을 너무 많이<br>발주했어!'; $('ea').textContent = mm(S.t); $('eb').textContent = comma(B.mountain) + '그릇'; $('ec').textContent = won(S.earned) + '원'; note('끝', S.buys); $('end').style.display = 'flex'; Snd.play('stage'); }
  let hear = 0; $('go').onclick = go; $('go').textContent = S.t > 1 ? '이어서' : '시작';
  const onhide = () => { if (S.t > 0) save(); };
  const restart = () => { wiped = true; try { localStorage.removeItem(KEY + '.a'); localStorage.removeItem(KEY + '.b'); } catch (e) { } location.reload(); };
  $('er').onclick = $('rst').onclick = e => { const b = e.currentTarget; if (b.dataset.y) return restart(); b.dataset.y = 1; b.textContent = '정말?'; setTimeout(() => { b.dataset.y = ''; b.textContent = '처음부터'; }, 2500); };
  $('rst').style.display = S.t > 1 ? '' : 'none';
  $('snd').onclick = () => { Snd.start(); $('snd').textContent = Snd.toggle() ? '소리 켬' : '소리 끔'; }; $('snd').textContent = Snd.on ? '소리 켬' : '소리 끔';
  $('vfx').value = Snd.vol(0); $('vmu').value = Snd.vol(1); $('vfx').oninput = e => { Snd.start(); Snd.vol(0, +e.target.value); }; $('vfx').onchange = () => { Snd.hold(false); Snd.play('done'); }; $('vmu').oninput = e => { Snd.start(); hear = 5; Snd.vol(1, +e.target.value); }; // 멈춘 채로도 음악을 5초 들려준다
  $('sen').value = SET.sens; $('sen').oninput = e => { SET.sens = +e.target.value; try { localStorage.setItem('ramen.set', JSON.stringify(SET)); } catch (e) { } };

  const shk = () => { $('shk').textContent = SET.shake ? '흔들림 켬' : '흔들림 끔'; }, keep = () => { try { localStorage.setItem('ramen.set', JSON.stringify(SET)); } catch (e) { } }; shk(); $('shk').onclick = () => { SET.shake = SET.shake ? 0 : 1; shk(); keep(); };
  cam.fov = +SET.fov || 62; $('fov').value = SET.fov; $('fov').oninput = e => { SET.fov = +e.target.value; cam.fov = SET.fov; cam.updateProjectionMatrix(); keep(); };

  /* ---- 입력 ---- */
  const me = { yaw: Math.PI, pitch: 0.02, jz: 0, vz: 0, bob: 0, sp: 0, pop: 0, sway: 0, sv: 0, swz: 0, reach: 0, split: 1, stir: 0, sk: 1, px: S.x, pz: S.z, lastYaw: Math.PI, cy: Math.PI, cp: 0, rev: 0, scp: 0, pour: 0, wx: 0, wz: 0, off: 0, heave: 0, cd: 8.6, miss: 0, rn: 1, wait: [], sg: 0 };
  const riding = () => !!(S.car && S.car.on && !fin.on);
  let mouse = false, down = false, btn = 1, loaded = false, actIn = 0, aim = null, mx = 0, my = 0;
  document.addEventListener('mouseleave', () => { mx = 0; });
  addEventListener('mousemove', e => { if (paused || cut || performance.now() < quiet || Math.abs(e.movementX) > 500 || Math.abs(e.movementY) > 500) return; if (document.pointerLockElement) { const s = 0.0021 * SET.sens; me.yaw -= clamp(e.movementX, -900, 900) * s; if (riding()) { me.cp = clamp(me.cp - clamp(e.movementY, -900, 900) * s, -0.7, 0.9); } else me.pitch = clamp(me.pitch - clamp(e.movementY, -900, 900) * s, -1.35, 1.25); } else if (free) { const s = 0.0021 * SET.sens; me.yaw -= clamp(e.movementX || 0, -300, 300) * s; if (riding()) me.cp = clamp(me.cp - clamp(e.movementY || 0, -300, 300) * s, -0.7, 0.9); else me.pitch = clamp(me.pitch - clamp(e.movementY || 0, -300, 300) * s, -1.35, 1.25); mx = locked ? 0 : e.clientX / vw * 2 - 1; } });
  addEventListener('mousedown', e => { if (paused || e.button !== 0 && e.button !== 2 || e.target.tagName === 'BUTTON') return; btn = e.button ? 2 : 1; if (!document.pointerLockElement) lock(free ? -1 : 0); down = true; press(); });
  document.addEventListener('mouseleave', () => { mx = 0; }); // 잠금 없이 놀 때 마우스가 창을 벗어나면 도는 것을 멈춘다
  let byKey = false; addEventListener('mouseup', e => { if ((e.button ? 2 : 1) === btn) mouse = down = false; }); addEventListener('contextmenu', e => e.preventDefault());
  const skip = () => { if (cut.tale) { if (TALE.tale.t > 0.35 && !TALE.next()) endCut(); } else if (cut.t > 0.4) { const n = /^#[2-6]$/.test(cut.k) ? +cut.k[1] : 0; endCut(); if (n) tale(n); } };
  function press() { if (cut) { skip(); return; } mouse = true; loaded = false; if (hover) { mouse = false; if (btn === 1) tryBuy(hover); return; } if (!doAct()) miss(); }
  function miss() { Snd.play(aim !== null && !can(aim) ? 'no' : 'tap');  me.reach = Math.max(me.reach, 0.55); me.miss = 0.3; const full = aim === 'm' && (S.bowl || S.raw >= C.hand(S).raw) ? (S.bowl ? 'lh' : 'rh') : typeof aim === 'number' && S.m[aim] && S.m[aim].done ? (btn === 1 ? 'dr' : 'lh') : riding() ? 'rh' : ''; for (const id of ['dot', full]) if (id) { const e = $(id); e.classList.remove('nope'); void e.offsetWidth; e.classList.add('nope'); } } // 돈 쓰는 일은 누르고 있던 것으로는 되지 않는다
  const SEA = { soup: 1, sauce: 1, top: 1 }, COOK = { soup: 1, sauce: 1, top: 1, stir: 1 };
  function doAct(rep) { const dk = doing(btn) || doing(3 - btn); if (rep && loaded && COOK[dk]) { actIn = 0.06; return false; } /* 넣고 나면 멈춘다. 젓기는 손을 뗐다 다시 눌러야 한다 */  if (rep && aim === 'c' && !(btn === 2 && C.canPour(S))) { actIn = 0.06; return false; }  const p0 = typeof aim === 'number' && !fin.on ? S.m[aim] : null; if (btn === 1 && p0 && p0.n && !p0.done && S.raw < 1 && (S.box < 1 || p0.n >= S.k[p0.k].portion)) { if (me.split < 1 || me.sg > 0) { actIn = 0.03; return true; } me.sg = REPEAT - 0.02; }
    if (aim !== null && (fin.on ? finAct(aim) : C.act(S, aim, btn))) { if (dk === 'load' || dk === 'store') loaded = true; did(dk); actIn = REPEAT; if (SEA[dk]) { actIn = 0.46; me.sg = 0.44; } actAt = performance.now(); me.reach = 1; return true; } actIn = 0.06; return false; }
  document.querySelectorAll('.ov button').forEach(b => b.addEventListener('click', () => b.blur()));
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return; if (e.code === 'KeyF' && !e.repeat) return full();
    if (paused) { if (e.code === 'Enter' && !ended && !title && !$('go').disabled && e.target.tagName !== 'BUTTON') go(); else if (e.code === 'Escape' && !e.repeat && !ended && !title && performance.now() - stopAt > 200) { e.preventDefault(); go(true); } return; } // 멈춘 채로 Esc 를 다시 누르면 이어서 한다
    if (e.code === 'Escape' && !e.repeat) { stop(); if (document.pointerLockElement) document.exitPointerLock(); return; }
    if (cut && cut.tale && !e.repeat && e.code === 'KeyX') { endCut(); e.preventDefault(); return; } // 이야기를 한 번에 건너뛴다
    if (cut && !e.repeat && /^(Space|Enter|KeyE|Escape)$/.test(e.code)) { skip(); e.preventDefault(); return; }
    if (e.code === 'KeyE') { if (!e.repeat) { if (riding()) { if (!C.leave(S)) me.off = 1.6; } else if (aim === 'c' && !cut) C.act(S, 'c'); else if (!mouse) { btn = 1; press(); byKey = 'KeyE'; } } } else if (e.code === 'Space') { if (riding() && doing(2) !== 'pour') { if (!e.repeat) Snd.play('horn'); } else if (!e.repeat && !mouse) { btn = 2; press(); byKey = 'Space'; } } else held[e.code] = 1;
    if (/Arrow|Space|Tab/.test(e.code)) e.preventDefault();
  });
  addEventListener('keyup', e => { delete held[e.code]; if (byKey && e.code === byKey) { mouse = false; byKey = false; } });
  addEventListener('blur', () => { for (const k in held) delete held[k]; mouse = down = byKey = false; mx = 0; if (!paused && !title && !ended) stop(); });
  addEventListener('focus', () => { for (const k in held) delete held[k]; mouse = down = false; mx = 0; quiet = performance.now() + 150; });

  const ray = new T.Raycaster(), ctr = new T.Vector2(0, 0), fw = new T.Vector3(), FP = [5.6, 2.4]; // FP: 끝 장면의 작은 냄비 자리
  /* 화면 가운데로 보는 것. 조금 빗나가도 잡아 준다 */
  function look() {
    hover = null; aim = null; if (cut || title) return; if (riding()) { const c = S.car; if (S.bowl > 0 && C.atBay(S)) aim = 'car'; else if (c.done ? C.atBay(S) && c.n > 0 : c.n > 0 || C.atHill(S)) aim = 'car'; return; }
    cam.getWorldDirection(fw); const x = S.x, y = -S.z;
    if (!fin.on && y > 3) { ray.setFromCamera(ctr, cam); const h = ray.intersectObject(W.menu, false)[0]; if (h && h.distance < 7) { const px = h.uv.x * 2048, py = (1 - h.uv.y) * 1024; for (const c of cards) if (px > c.x && px < c.x + c.w && py > c.y && py < c.y + c.h && info(c)) { hover = c; return; } } return; }
    const hl = Math.hypot(fw.x, fw.y) || 1e-6, hx = fw.x / hl, hy = fw.y / hl; let best = 9;
    const tryAt = (id, tx, ty, tz, far, wide, bias) => { const dx = tx - x, dy = ty - y, dz = tz - EYE, h = Math.hypot(dx, dy); if (h > far) return; const a = Math.acos(clamp((dx * fw.x + dy * fw.y + dz * fw.z) / Math.hypot(h, dz), -1, 1)); if (a < wide && a + bias < best) { best = a + bias; aim = id; } };
    if (fin.on) tryAt(0, FP[0], FP[1], 0.95, 3.1, 0.55, 0); else S.m.forEach((p, i) => { if (p.k === 5) return; const q = mpos(i); tryAt(i, q[0], q[1], q[2], [0, 2.9, 2.9, 3.6, 0, 4.6][p.k], p.k > 2 ? 0.7 : 0.55, 0); });
    if (!fin.on) { let id = -1; for (let t = 0.3; t < 2.9 && id < 0; t += 0.04) { const px = x + fw.x * t, py = y + fw.y * t, pz = EYE + fw.z * t; S.m.forEach((p, i) => { if (p.k > 2 || id >= 0) return; const q = C.pos(S, p), s = mach(i), r = 0.53 * (s.k || 1); if (pz < (s.bz || 0.6) + q.up + 0.36 * (s.kz || s.k || 1) && pz > q.up && Math.hypot(px - q.x, py + q.z) < r) id = i; }); } if (id >= 0) { aim = id; best = 0; } } // 화면 가운데가 냄비에 닿으면 보이는 그 냄비가 잡힌다
    if (S.car && !fin.on && typeof aim !== 'number') { const c = S.car, ca = Math.cos(c.a), sa = Math.sin(c.a), k = clamp((x - c.x) * ca + (y + c.z) * sa, -1.8, 1.8); tryAt('c', c.x + ca * k, -c.z + sa * k, 1.4, 4.2, 0.75, 0.15); } // 차 가운데가 아니라 가까운 몸통까지
    if (S.stage > 4 && !fin.on && y < -6) tryAt('g', B.crank.x, -B.crank.z, 1.1, 3.4, 0.6, -0.1);
    if (hx < -0.3 && x < -11.2) { const yy = y + hy * (-14.6 - x) / hx, a = Math.max(0, Math.abs(yy + 2) - 7) * 0.2; if (a < 0.6 && 0.32 + a < best) { best = 0.32 + a; aim = 'm'; } }
    if (hx > 0.2 && 9.9 - x < 3) { const yy = y + hy * (10 - x) / hx; if (Math.abs(yy - SY) < 2.4 && best > 0.3) aim = 's'; }
  }
  function can(id) { if (fin.on) return finCan(id); const h = C.hand(S); if (id === 'car' || id === 'c' || id === 'g') return true; if (id === 'm') return !S.bowl && S.raw < h.raw; if (id === 's') return S.bowl > 0 || C.canPour(S); const p = S.m[id]; return S.raw > 0 || (p.done ? S.bowl < h.carry : p.n > 0 || S.box > 0); }

  function input(dt) {
    if (free) { const q = (Math.abs(mx) > 0.9 ? Math.sign(mx) * 0.75 : 0) * dt * 3.2; me.yaw -= q; if (riding() && q) me.lookT = 1; } // 화면 끝까지 가면 계속 돈다
    const f = (held.KeyW || held.ArrowUp ? 1 : 0) - (held.KeyS || held.ArrowDown ? 1 : 0), r = (held.KeyD || held.ArrowRight ? 1 : 0) - (held.KeyA || held.ArrowLeft ? 1 : 0), c = Math.cos(me.yaw), s = Math.sin(me.yaw);
    if (riding()) { S.mv.go = f; S.mv.turn = -r; if (me.off > 0) { me.off -= dt; S.mv.go = S.car.sp > 0.5 ? -1 : S.car.sp < -0.5 ? 1 : 0; S.mv.turn = 0; if (C.leave(S)) me.off = 0; } } if (riding()) me.wx = me.wz = 0; else { const l = Math.hypot(f, r) || 1, k = 1 - Math.exp(-dt * (f || r ? 22 : 16)); me.wx += ((c * f + s * r) / l - me.wx) * k; me.wz += ((c * r - s * f) / l - me.wz) * k; if (!f && !r && Math.hypot(me.wx, me.wz) < 0.02) me.wx = me.wz = 0; S.mv.x = S.mv.z = 0; if (me.wx || me.wz) { const g = (S.over ? 7 : S.d.speed) * dt; if (!fin.cine) { C.walk(S, S.x + me.wx * g, S.z + me.wz * g); S.walked += g; } } }
    me.sg = Math.max(0, (me.sg || 0) - dt); actIn -= dt; if (mouse && actIn <= 0 && !hover) doAct(true);
    me.vz -= 13 * dt; { const j = me.jz; me.jz = Math.max(0, j + me.vz * dt); if (j > 0 && !me.jz) { Snd.play('step', S.z < -1.5 ? 1 : 0, 2.2); me.pop = Math.max(me.pop, 0.35); } } if (me.jz === 0) me.vz = Math.max(0, me.vz);
  }

  /* ---- 계산이 알려 준 일을 화면과 소리로 ---- */
  const BIGHILL = 1.3; // 2천만 개가 더 왔을 때 산 크기
  let coinN = 0, coinAt = 0, combo = 0, sellT = 0, cut = null, call = null, zfirst = true, ghostIn = 5; let payN = 0, payT = 0, now0 = 0, coins = 0, coinIn = 0, shown = S.money, mMount = -1, mGoal = 1, mNow = 0, moreQ = 0, moK = -1, stageSeen = 0, tab = 0;
  const bowP = () => P.bowl, hR = [0, 0, 0], hL = [0, 0, 0], rr2 = q => (Math.random() - 0.5) * q;
  const hand = (s, o) => { const c = Math.cos(me.yaw), n = Math.sin(me.yaw); o[0] = S.x + c * 0.8 + n * s * 0.45; o[1] = -S.z + n * 0.8 - c * s * 0.45; o[2] = EYE - 0.35; };
  const carAt = (f, s, z) => { const c = S.car, a = c.a, k = Math.cos(a), n = Math.sin(a); return [c.x + k * f - n * s, -c.z + n * f + k * s, z]; };
  // 놓는 순간 전부 돈이 된다
  function paid(e, mine) {
    coins += e.pay; coinN += e.pay; payN += e.pay; const m = mine ? Math.min(14, 2 + e.n) : Math.random() < 0.3 ? 1 : 0; for (let i = 0; i < m; i++) toss(P.coin, 10.5 + rr2(0.4), SY + rr2(2), 1.1, [10.3 + rr2(1.4), SY + rr2(2.4), 1.9 + Math.random() * 0.7], 0.4 + Math.random() * 0.2, 0.5, i * 0.02);
    if (mine || now0 - payT > 0.6) { payT = now0; float('+' + won(payN) + '원', 10.2, clamp(-S.z, SY - 1.2, SY + 1.2), 2.05, 'won', 1.1); payN = 0; }
  }
  const boxAt = (K = C.handK(S.stage)) => { const g = B.kinds[K], l = S.m.filter(p => p.k === K).map(p => C.pos(S, p).x), r = K > 1; return [r ? Math.max(...l) + (K > 3 ? 2.2 : K > 2 ? 1.9 : 1.3) : Math.min(...l) - 1.0, -g.z, [0, 0.85, 1.1, 1.5, 1.5, 1.5][K]]; }; const crewAt = (e, q) => ((S.w[e.w + q] || [])[e.j] || {}).vis; let boxPop = 0, actAt = 0;
  const crate = W.imesh(W.build([-1, 1].flatMap(s => [0, 1, 2].flatMap(i => [[window.Art.rbox(1, 0.05, 0.15, 0.015), i & 1 ? '#c98a4a' : '#d99a5b', [0, s * 0.475, 0.12 + i * 0.19]], [window.Art.rbox(0.05, 0.92, 0.15, 0.015), i & 1 ? '#c98a4a' : '#d99a5b', [s * 0.475, 0, 0.12 + i * 0.19]]])).concat([[window.Art.rbox(0.96, 0.96, 0.05, 0.01), '#a8672d', [0, 0, 0.04]]])), true, true);
  const crate2 = crate.clone(); crate2.visible = false; crate.parent.add(crate2);
  const gear = { basket: W.imesh(W.build([-1, 1].flatMap(s => [0, 1, 2].flatMap(i => [[window.Art.rbox(1, 0.05, 0.12, 0.02), i & 1 ? '#c98a4a' : '#e6b06a', [0, s * 0.48, 0.06 + i * 0.12]], [window.Art.rbox(0.05, 1, 0.12, 0.02), i & 1 ? '#c98a4a' : '#e6b06a', [s * 0.48, 0, 0.06 + i * 0.12]]])).concat([[window.Art.rbox(1, 1, 0.04, 0.01), '#a8672d', [0, 0, 0.02]]])), true, true, W.VM), tray: W.imesh(W.build([[window.Art.rbox(1, 1, 0.05, 0.02), '#c98d50', [0, 0, 0]], [window.Art.rbox(1.05, 1.05, 0.03, 0.01), '#8a5227', [0, 0, -0.02]]]), true, true, W.VM) };
  const tipAt = v => { const kf = Math.tan(31 * Math.PI / 180) / Math.tan(cam.fov * Math.PI / 360), p = new T.Vector3(v[0] / kf, v[2] / kf, -v[1]).applyMatrix4(cam.matrixWorld); return [p.x, p.y, p.z]; };
  function events() {
    hand(1, hR); hand(-1, hL);
    for (const e of S.ev) {
      const k = e.k; if (k === 'grab') {
        Snd.play('grab', S.raw / C.hand(S).raw * 8); const c = Math.cos(me.yaw), s = Math.sin(me.yaw), m = Math.min(10, e.n); used('raw', S.x + c * 2.4, -S.z + s * 2.4, 1.75);
        for (let i = 0; i < m; i++) toss(P.rawPack, S.x + c * 1.9 + rr2(1), -S.z + s * 1.9 + rr2(1), 0.9 + Math.random() * 0.8, hR, 0.15 + Math.random() * 0.06, 0.2, i * 0.015);
      } else if (k === 'load') {
        const p = S.m[e.i], s = mach(e.i), q = mpos(e.i), big = p.k > 2; s.bump = 1; if (!e.auto) used('portion', q[0], q[1], 1.75);
        const pour = big && !e.auto && S.stage > 2; if (pour) { me.heave = 1; Snd.play('load'); } else if (!e.auto) { me.split = 0; me.rn = p.k > 1 ? 3 : 1; me.tg = [q[0], q[1], 1.02]; Snd.play('rip'); if (big) Snd.play('load'); else if (!s.had) s.wait = 0.52; }
        { const a = amt(e.n), many = !e.auto && e.n > 3; s.wob = Math.min(1.2, (s.wob || 0) + (e.auto ? 0.1 : 0.3 + 0.5 * a)); if (many) { s.spl = 0.25 + 0.75 * a; s.spw = pour ? 0.3 : 0.4; shake = Math.max(shake, 0.9 * a); const N = Math.min(e.n, Math.round(6 + 46 * a * a)), T1 = 0.2 + 0.65 * a, b = boxAt(), wd = big ? 0.85 : 0.2; for (let i = 0; i < N; i++) { const o = e.box ? [b[0] + rr2(0.5), b[1] + rr2(0.4), 0.7 + 0.5 * a] : [S.x + Math.cos(me.yaw) * 0.8 + rr2(0.3 + 0.7 * a), -S.z + Math.sin(me.yaw) * 0.8 + rr2(0.3), 1.3]; toss(P.brick, o[0], o[1], o[2], [q[0] + rr2(wd), q[1] + rr2(wd), 1.0], 0.34 + 0.14 * a + Math.random() * 0.08, 0.35 + 0.75 * a + Math.random() * 0.35 * a, (pour ? 0.12 : 0.2) + i / N * T1, big ? 1 : 0.62); } } }
        if (e.auto && e.w) { s.wob = 0.9; s.spl = 0.35; s.spw = 0.3; const bx = e.box && boxAt(+e.w), o = bx ? { x: bx[0], y: bx[1] } : crewAt(e, 'in') || { x: q[0], y: q[1] - 1.2 }; for (let i = 0; i < Math.min(20, e.n); i++) toss(P.brick, o.x + rr2(0.4), o.y + rr2(0.4), 0.9, [q[0] + rr2(big ? 0.8 : 0.2), q[1] + rr2(big ? 0.8 : 0.2), 1.0], 0.4, 0.8, i * 0.02, big ? 1 : 0.6); } else if (e.auto && p.k !== 5) for (let i = 0; i < Math.min(big ? 16 : 6, e.n); i++) toss(P.brick, e.auto ? q[0] : e.box ? boxAt()[0] : pour ? S.x + Math.cos(me.yaw) * 1.1 + rr2(0.7) : hR[0] * 0.5 + hL[0] * 0.5, e.auto ? q[1] : e.box ? boxAt()[1] : pour ? -S.z + Math.sin(me.yaw) * 1.1 + rr2(0.2) : hR[1] * 0.5 + hL[1] * 0.5, e.auto ? 2.4 : pour ? 1.35 : hR[2] - 0.06, [q[0] + rr2(big ? 0.9 : 0.24), q[1] + rr2(big ? 0.9 : 0.1), big ? 1.05 : 1.0], big ? 0.35 : 0.22, pour ? 0.35 : big ? 0.9 : 0.16, (e.auto ? 0.1 : pour ? 0.16 : 0.32) + i * 0.025); if (big) W.burst(q[0], q[1], 1, 5);
      } else if (k === 'stir') { { const q = mpos(e.i); used('stir', q[0], q[1], 1.75); } me.stir = 0.3; me.sk = S.m[e.i].k; { const q = mpos(e.i); me.sq = [q[0], q[1], me.sk > 2 ? (me.sk > 3 ? 0.95 : 0.98) : me.sk > 1 ? 0.8 : 0.84]; } const s = mach(e.i), a = amt(S.m[e.i].n); s.st = 0.35; me.am = a; me.cmb = Math.min(1, (me.cmb || 0) + 0.14); { const w = a * (0.6 + 0.4 * me.cmb); s.wob = Math.min(1.2, (s.wob || 0) + 0.14 + 0.3 * w); if (!(s.hop > 0.25)) s.hop = 1; if (a > 0.2) splash(s, me.sk, Math.round(1 + 7 * w), w); if (a > 0.4) shake = Math.max(shake, 0.55 * w); for (let i = 0; i < Math.round(3 * w); i++) W.puff(s.x + rr2(me.sk > 2 ? 1.2 : 0.4), s.y + rr2(0.4), 1.15, rr2(0.6), rr2(0.6), 0.8 + 0.5 * w, 0.18 + 0.2 * w, 1.2, 0.5); } Snd.play('stir', me.sk); const q = mpos(e.i); if (Math.random() < 0.7) W.puff(q[0] + rr2(0.6), q[1] + rr2(0.5), 1.15, 0, 0, 0.8, 0.22, 1.2, 0.5); }
      else if (k === 'box' && e.auto) { const q = boxAt(+e.w), o = crewAt(e, 'in') || { x: q[0], y: q[1] - 1.5 }; if (+e.w === C.handK(S.stage)) boxPop = 1; if (Math.hypot(q[0] - S.x, q[1] + S.z) < 7) Snd.play('take', 2); for (let i = 0; i < Math.min(12, e.n); i++) toss(P.rawPack, o.x + rr2(0.4), o.y + rr2(0.3), 0.9, [q[0] + rr2(0.3), q[1] + rr2(0.3), 0.7], 0.28, 0.5, i * 0.02); }
      else if (k === 'season') { const s = mach(e.i), q = mpos(e.i), p = S.m[e.i], big = p.k > 2, a = amt(p.n), wd = big ? 0.6 : 0.2, z = big ? 1.0 : 0.95, near = Math.hypot(q[0] - S.x, q[1] + S.z), g = e.auto ? crewAt(e, 'out') : null, sc = big ? 1.7 : 1; s.st = 0.5; s.bump = 1;
        if (!e.auto) { me.sea = { k: e.q, t: 0.44, q: [q[0], q[1], z] }; Snd.play(e.q); } else if (near < 8) Snd.play(e.q, 0, 0.4);
        const o = g ? [g.x, g.y, 1.1] : e.auto ? [q[0], q[1] - 1, 1.3] : tipAt(e.q === 'top' ? [0.1, 1.1, -0.2] : [0.34, 1.2, -0.12]); if (TAG && g) { const l = Math.hypot(q[0] - g.x, q[1] - g.y) || 1, m = Math.min(0.62, l * 0.6) / l; o[0] += (q[0] - g.x) * m; o[1] += (q[1] - g.y) * m; o[2] = 1.02; } /* 명찰 단 얼굴 앞으로 스프가 지나가지 않게 */
        if (e.q === 'soup') { for (let i = 0; i < 85; i++) toss(P.grain, o[0] + rr2(0.12), o[1] + rr2(0.12), o[2] + rr2(0.06), [q[0] + rr2(wd * 2), q[1] + rr2(wd * 1.6), z], 0.22 + Math.random() * 0.1, 0.1, 0.08 + i * 0.0035, (big ? 1.7 : 0.9) * (0.6 + Math.random() * 0.8)); for (let i = 0; i < 7; i++) W.puff(q[0] + rr2(wd * 2), q[1] + rr2(wd), z + 0.15, rr2(0.5), rr2(0.5), 0.7 + Math.random() * 0.5, 0.2 * sc, 1, 0.55, [1, 0.5, 0.28]); s.wob = Math.max(s.wob || 0, 0.5); }
        else if (e.q === 'sauce') { for (let i = 0; i < 80; i++) { const u = i / 80, an = u * TAU * 2.2, r = wd * (0.25 + 0.75 * u); toss(P.sauce, o[0], o[1], o[2] - 0.05, [q[0] + Math.cos(an) * r, q[1] + Math.sin(an) * r * 0.8, z], 0.2, 0.04, 0.07 + u * 0.3, big ? 0.75 : 0.34); } s.wob = Math.max(s.wob || 0, 0.7); splash(s, p.k, Math.round(4 + 8 * a), 0.3 + a * 0.5); }
        else { const T = ['onion', 'egg', 'cheese', 'cake', 'kimchi'].filter(id => S.up[id]), N = Math.round((big ? 7 : 3) + 5 * a); T.forEach((id, j) => { for (let i = 0; i < N; i++) toss(P[id], o[0] + rr2(0.4), o[1] + rr2(0.3), o[2] - 0.1, [q[0] + rr2(wd * 1.8), q[1] + rr2(wd * 1.5), z], 0.34 + Math.random() * 0.14, 0.7 + Math.random() * 0.5, i * 0.018 + j * 0.04, big ? 1.2 : 0.62); }); s.hop = 1; s.wob = 1.2; if (!e.auto) shake = Math.max(shake, 0.35 + 0.6 * a); setTimeout(() => { splash(s, p.k, Math.round(8 + 18 * a), 0.5 + a * 0.5); W.burst(q[0], q[1], 1.15, 8, [1, 0.86, 0.4]); }, 330); } }
      else if (k === 'wstir') { const s = mach(e.i), q = mpos(e.i); s.st = 0.35; s.wob = Math.max(s.wob || 0, 0.35); if (Math.random() < 0.5) W.puff(q[0] + rr2(0.5), q[1] + rr2(0.4), 1.15, 0, 0, 0.8, 0.2, 1.2, 0.45); }
      else if (k === 'box') { Snd.play('load'); const q = boxAt(); boxPop = 1; for (let i = 0; i < Math.min(14, e.n); i++) toss(P.rawPack, hR[0], hR[1], hR[2], [q[0] + rr2(0.3), q[1] + rr2(0.3), 0.7], 0.24, 0.45, i * 0.02); }
      else if (k === 'done') { const s = mach(e.i), p = S.m[e.i], a = amt(p.n), q = mpos(e.i), mine = p.k === C.handK(S.stage) && Math.hypot(q[0] - S.x, q[1] + S.z) < 4.5 && aim === e.i; s.bump = 1; if (Math.hypot(q[0] - S.x, q[1] + S.z) < 14) Snd.play('done');
        if (mine) { used('cookT', q[0], q[1], 2.1); s.hop = 1; s.wob = 1.2; shake = Math.max(shake, 0.6 + 1.1 * a); splash(s, p.k, Math.round(10 + 26 * a), 0.35 + a); W.burst(q[0], q[1], 1.2, 10 + Math.round(10 * a), [1, 0.86, 0.4]); for (let i = 0; i < 8 + 14 * a; i++) W.puff(q[0] + rr2(0.7 + a), q[1] + rr2(0.6), 1.2, rr2(1.6), rr2(1.6), 1.4 + Math.random() * 1.6, 0.26 + 0.24 * a, 1.2, 0.7); float('완성!', q[0], q[1], 1.75, 'fin', 1.1); Snd.play('plop'); setTimeout(() => Snd.play('plop'), 70); setTimeout(() => Snd.play('plop'), 140); } }
      else if (k === 'take') { Snd.play('take', S.bowl / C.hand(S).carry * 8); const q = mpos(e.i), big = S.m[e.i].k > 2; used('carry', q[0], q[1], 1.75); for (let i = 0; i < Math.min(big ? 14 : 6, e.n); i++) toss(bowP(), q[0] + rr2(big ? 1 : 0.3), q[1] - (big ? -0.3 : 0.1), 1.0, hL, 0.18, big ? 0.12 : 0.3, i * 0.025, big ? 0.62 : 0.85); }
      else if (k === 'put') { Snd.play('put'); paid(e, 1); used('price', 10.2, clamp(-S.z, SY - 1.2, SY + 1.2), 1.55); for (let i = 0; i < Math.min(12, e.n); i++) toss(bowP(), hL[0], hL[1], hL[2], [10.45, clamp(-S.z + (i % 4 - 1.5) * 0.4, SY - 1.6, SY + 1.6), 1.0], 0.18, 0.3, i * 0.015); }
      /* 레미콘 */
      else if (k === 'ride') { Snd.play('ride'); me.cy = me.yaw = me.ca = S.car.a; me.tr = 0; me.cp = 0; me.camK = 0; me.p0 = cam.position.clone(); me.q0 = cam.quaternion.clone(); mouse = false; }
      else if (k === 'leave') { Snd.play('ride'); me.yaw = Math.atan2(S.car.z - S.z, S.x - S.car.x); /* 내리면 차를 등지고 선다 */ me.pitch = -0.02; me.camK = 0; me.p0 = cam.position.clone(); me.q0 = cam.quaternion.clone(); mouse = false; Snd.engine(null); me.lastYaw = me.yaw; }
      else if (k === 'scoop') { { const a = carAt(-0.6, 0, 3.7); used(me.nu && me.nu.grab ? 'grab' : 'carry', a[0], a[1], a[2]); } me.scp = 1; Snd.play('scoop'); shake = Math.max(shake, 0.5); for (let i = 0; i < 26; i++) { const a = carAt(3.4 + Math.random() * 1.2, rr2(2.6), 0.5 + Math.random() * 2.2); toss(P.rawPack, a[0], a[1], a[2], carAt(-1.6 + rr2(1), rr2(0.6), 3.1), 0.42 + Math.random() * 0.2, 1.1 + Math.random() * 0.8, i * 0.008); } for (let i = 0; i < 5; i++) { const a = carAt(3.6, rr2(3), 0.4); W.puff(a[0], a[1], a[2], rr2(1), rr2(1), 0.8, 0.4, 0.8, 0.5, [1, 0.85, 0.6]); } }
      else if (k === 'rev') { { const a = carAt(-0.6, 0, 3.7); used('stir', a[0], a[1], a[2]); } me.rev = 0.3; Snd.play('rev', me.vx || 0); shake = Math.max(shake, 0.22); }
      else if (k === 'more') moreQ = 1;
      else if (k === 'crank') { const q = S.cr, g = B.crank; Snd.play('crank', q); used('crank', g.x, -g.z, 1.7); shake = Math.max(shake, 0.12 + 0.3 * q); for (let i = 0; i < 2 + 5 * q; i++) W.puff(g.x + rr2(0.9), -g.z + rr2(0.5), 1.0, rr2(2.4), rr2(1.4), 1 + Math.random() * 1.4, 0.05, 0.45, 1, Math.random() < 0.5 ? [1, 0.6, 0.15] : [1, 0.88, 0.4]); if (q >= 1 && !me.cfull) { me.cfull = 1; Snd.play('fresh'); W.burst(g.x, -g.z, 1.5, 22, [1, 0.8, 0.3]); } if (q < 0.9) me.cfull = 0; }
      else if (k === 'cdone') { { const a = carAt(-0.6, 0, 3.7); used('cookT', a[0], a[1], a[2]); } Snd.play('done'); for (let i = 0; i < 16; i++) { const a = carAt(-1.5 + rr2(2), rr2(1.4), 2.8); W.puff(a[0], a[1], a[2], rr2(1), rr2(1), 1.6 + Math.random(), 0.5, 1.7, 0.7); } }
      else if (k === 'dump') { paid(e, 1); { const a = carAt(-0.6, 0, 3.7); used(me.nu && me.nu.pour ? 'pour' : 'price', a[0], a[1], a[2]); } me.pour = 0.45; Snd.play('pour'); shake = Math.max(shake, 0.3); S.tr = (S.tr || 0) + 1; for (let i = 0; i < 6; i++) W.puff(10.6 + rr2(0.8), SY + rr2(3), 1.3, 0, 0, 0.9, 0.4, 1.4, 0.55); }
      else if (k === 'bump') { Snd.play('bump', Math.min(1, 0.35 + e.v / 10)); shake = Math.max(shake, e.v * 0.12); for (let i = 0; i < 12; i++) { const a = carAt(S.car.sp > 0 ? -3.4 : 3.4, rr2(2.4), 0.3 + Math.random() * 0.6); W.puff(a[0], a[1], a[2], rr2(2.4), rr2(2.4), 0.7, 0.35, 0.8, 0.6, [1, 0.94, 0.84]); } }
      else if (k === 'wtake') { const s = mach(e.i), q = mpos(e.i), g = crewAt(e, 'out') || { x: q[0], y: q[1] - 1.5 }; s.bump = 1; s.wob = 0.7; if (Math.hypot(q[0] - S.x, q[1] + S.z) < 9) Snd.play('take', 3); for (let i = 0; i < Math.min(14, e.n); i++) toss(bowP(), q[0] + rr2(0.6), q[1] + rr2(0.3), 1.1, [g.x + rr2(0.4), g.y + rr2(0.4), 0.9], 0.3, 0.6, i * 0.02, 0.85); }
      else if (k === 'aput' && e.w) { paid(e, 1); if (Math.hypot(10 - S.x, S.z) < 12) Snd.play('put'); for (let i = 0; i < Math.min(12, e.n); i++) toss(bowP(), 9.5 + rr2(0.4), -1.7 + rr2(0.5), 0.95, [10.45, SY - 0.6 + (i % 4 - 1.5) * 0.4, 1.0], 0.25, 0.4, i * 0.02); }
      else if (k === 'aput') paid(e, 0);
      else if (k === 'mput') { paid(e, 1); Snd.play('put'); for (let i = 0; i < 10; i++) toss(P.clump, 6.5, -2.4, 2.2, [10.5 + rr2(0.6), SY + rr2(3), 1.05], 0.5, 1.2, i * 0.02); }
      else if (k === 'come') guest(e.id, 27, -4.6 + rr2(1.6));
      else if (k === 'serve') {
        let c = crowd.find(c => c.on && c.st === 0 && c.id === e.id);
        // 맨 앞줄에 와 있는 손님이 받는다(계산의 차례표만 맞바꾼다)
        if (c && (c.slot > 2 || c.x > 13.05)) { let n = null; for (const q of crowd) if (q.on && q.st === 0 && !q.due && q.slot < 3 && q.x < 12.6 && (!n || q.slot === 1)) n = q; if (n) { const k = n.id; n.id = c.id; c.id = k; c = n; } }
        const cx = c ? Math.min(c.x, 12.3) : 12.05, cy = c ? clamp(c.y, SY - 2, SY + 2) : SY;
        if (c) { c.bowls += e.n; toss(bowP(), 10.65, cy, 1.05, [cx - 0.45, cy, 1.15], 0.16, 0.25); c.due = 1; }
      } else if (k === 'buy') { Snd.play('buy'); W.setTops(S.up); note('구매', e.id); save(); }
      else if (k === 'stage') { me.nu = {}; startCut('#' + e.n); Snd.play('stage'); note('단계', e.n); for (let i = 0; i < 7; i++) W.burst(-1.8 + i * 0.6, 8.6, 1 + i % 3 * 0.6, 8); if (S.stage === 6) for (let i = 0; i < 5; i++) L.firework(-8 + i * 7, 16, 14 + i % 2 * 3); shake = 1.6; layout(); save(); }
    }
    if (coinN) sellT = now0; if (coinN && now0 > coinAt) { const v = clamp(1.3 - Math.hypot(S.x - 10, S.z) / 17, 0.22, 1), st = S.stage; combo = now0 - coinAt < 1.4 ? combo + 1 : 0; if (st < 3) { Snd.play('coin', combo, v); coinAt = now0 + 0.14; } else { Snd.play('coins', coinN / Math.max(1, S.d.price * 120 * Math.pow(6, S.stage - 3)), v); coinAt = now0 + 0.62; } coinN = 0; } // 많이 팔릴 때는 묶어서 촤르르
    S.ev.length = 0; if (S.over && !fin.on) finStart();
  }

  const ease = t => 1 - (1 - t) * (1 - t), turn = (a, b, k) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; };
  function stack(p, n, max, x, y, z, a, hgt) { n = Math.min(n, max); for (let i = 0; i < n; i++) p.add(x, y, z + i * hgt, 1, a); }

  /* 많이 끓일수록 크게 움직인다. amt 는 양을 0~1 로, wob 는 냄비가 출렁이는 힘, hop 은 면이 솟구치는 힘, spl 은 튀는 국물이 남은 시간 */
  const amt = n => n < 1 ? 0 : clamp(Math.log10(n) / 2.4, 0, 1);
  function splash(s, k, n, a) { const R0 = k > 2 ? 0.7 : 0.28 * (s.k || 0.6), z = k > 2 ? 1.0 : (s.bz || 0.5) + 0.3 * (s.k || 0.6); for (let i = 0; i < n; i++) { const w = Math.random() * TAU, o = R0 * (1.3 + Math.random() * (0.5 + a)); toss(P.bub, s.x + Math.cos(w) * R0 * 0.6, s.y + Math.sin(w) * R0 * 0.6, z, [s.x + Math.cos(w) * o, s.y + Math.sin(w) * o, z - 0.15 - Math.random() * 0.3], 0.35 + Math.random() * 0.2, 0.15 + (0.3 + Math.random() * 0.5) * a, 0, 0.4 + (k > 2 ? 0.9 : 0.35) * a); } }
  function lively(s, p, dt, now) {
    const a = amt(p.n); s.wob = Math.max(0, (s.wob || 0) - dt * (0.5 + 1.4 * (s.wob || 0))); s.hop = Math.max(0, (s.hop || 0) - dt * 2.6);
    if (s.spl > 0) { s.spl -= dt; s.spw = (s.spw || 0) - dt; if (s.spw <= 0) { s.spw = 0.075; splash(s, p.k, 1 + Math.round(4 * a), a); s.wob = Math.min(1.2, s.wob + 0.12); Snd.play('plop'); if (Math.random() < a) W.puff(s.x + rr2(p.k > 2 ? 1.2 : 0.4), s.y + rr2(0.4), 1.15, rr2(0.5), rr2(0.5), 0.9, 0.16 + 0.24 * a, 1.1, 0.55); } }
    s.sq = 1 + s.wob * a * 0.17 * Math.sin(now * (24 - 9 * a)); s.tx = s.wob * a * 0.075 * Math.sin(now * 13); s.ty = s.wob * a * 0.075 * Math.cos(now * 11.3); s.up = Math.sin(Math.min(1, s.hop) * Math.PI) * a; return a;
  }

  /* ---- 눈앞의 앞발과 든 것 ---- */
  const pose = { l: { p: [-0.4, 0.7, -0.9], t: [-1, 0, 0], f: [0, 1, 0] }, r: { p: [0.4, 0.7, -0.9], t: [1, 0, 0], f: [0, 1, 0] } }, X = new T.Vector3(), Y = new T.Vector3(), Zv = new T.Vector3(), Mh = new T.Matrix4(), HS = 2.5;
  function setHand(h, q, p, t, f, k, dt) {
    const s = Math.min(1, dt * 18); for (let i = 0; i < 3; i++) { q.p[i] += (p[i] - q.p[i]) * s; q.t[i] += (t[i] - q.t[i]) * s; q.f[i] += (f[i] - q.f[i]) * s; }
    X.fromArray(q.t).normalize(); Y.fromArray(q.f); Y.addScaledVector(X, -Y.dot(X)).normalize(); if (h.s < 0) Zv.crossVectors(X, Y); else Zv.crossVectors(Y, X);
    Mh.makeBasis(X.multiplyScalar(HS), Y.multiplyScalar(HS), Zv.multiplyScalar(HS)).setPosition(q.p[0], q.p[1], q.p[2]); h.g.matrix.copy(Mh); h.g.matrixWorldNeedsUpdate = true;
    h.k.x += ((k ? 1 : 0) - h.k.x) * s; h.h.morphTargetInfluences[0] = h.k.x;
  }
  function pile(p, n, sx, base, hgt, two, lean) {
    const jit = p === VP.rawPack ? 1 : 0, sc = two ? 0.46 : 0.62, gap = 0.225; n = Math.min(n, 60);
    for (let i = 0; i < n; i++) { const per = two ? 4 : 1, l = Math.floor(i / per), k = i % per, b = l * l * 0.0035, ox = two ? ((k & 1) - 0.5) * gap : 0, oy = two ? ((k >> 1) - 0.5) * gap : 0; p.add(sx + ox + lean * b + jit * 0.018 * Math.sin(i * 5.3), 1.12 + oy + me.swz * b, base + l * hgt * sc, sc, jit ? 0.5 * Math.sin(i * 2.7) : 0.25 * Math.sin(i * 1.9), jit ? 0.05 * Math.sin(i * 4.1) : 0); }
  }
  // 봉지 찢기: 팽팽하게 당김 → 위에서부터 찢어짐 → 면이 빠지고 부스러기와 스프가 떨어짐 → 빈 봉지가 양옆으로
  const lerp = (a, b, k) => a + (b - a) * k, RIP = 0.66, hs = i => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
  const PT = [0, 1.8, -0.3], ptv = new T.Vector3(); function potView() { if (!me.tg) return; ptv.set(me.tg[0], me.tg[1], me.tg[2]).applyMatrix4(cam.matrixWorldInverse); const k = Math.tan(31 * Math.PI / 180) / Math.tan(cam.fov * Math.PI / 360); PT[0] = ptv.x * k; PT[1] = -ptv.z; PT[2] = ptv.y * k; }
  function rip(sp, bz, dt) {
    const pull = clamp(sp / 0.2, 0, 1), op = clamp((sp - 0.2) / 0.22, 0, 1), aw = clamp((sp - 0.42) / 0.2, 0, 1), out = clamp((sp - 0.74) / 0.26, 0, 1), tw = sp < 0.2 ? Math.sin(sp * 190) * 0.006 * pull : 0, tilt = 0.98, sc = 1.02, hf = 0.2 * sc;
    const th = ease(op) * 0.42 + aw * 0.22 + ease(out) * 0.5, dx = 0.006 * pull + ease(aw) * 0.13 + out * out * 0.5, y0 = 0.86, z0 = -0.33 + bz - out * out * 0.55 + 0.03 * Math.sin(pull * Math.PI), c = Math.cos(tilt), s = Math.sin(tilt);
    for (const [p, q] of [[VP.tearL, 1], [VP.tearR, -1]]) { const ox = -Math.sin(th) * hf * q, oy = Math.cos(th) * hf; for (let j = 0; j < me.rn; j++) p.add(ox - dx * q + tw + j * 0.012 * q, y0 + oy * c + j * 0.075, z0 + oy * s - j * 0.035, sc, th * q * (1 - j * 0.07), tilt); }
    // 면: 벌어진 틈에서 보이다가 미끄러져 떨어진다
    const fall = clamp((sp - 0.44) / 0.34, 0, 1), fz = fall * fall * 0.95; potView(); { const u = clamp((sp - 0.46) / 0.34, 0, 1), y1 = y0 + 0.2 * c + 0.03, z1 = z0 + 0.2 * s - 0.02; if (sp > 0.2 && u < 1) for (let j = 0; j < me.rn; j++) { const w = clamp(u * 1.25 - j * 0.1, 0, 1); if (w < 1) VP.brick.add(lerp(0.012 * Math.sin(sp * 9), PT[0] + (j - (me.rn - 1) / 2) * 0.16, w), lerp(y1 + j * 0.05, PT[1], w), lerp(z1 - j * 0.03, PT[2], w * w) + Math.sin(w * Math.PI) * 0.16, 0.93, 0.1 + w * 0.8, tilt * (1 - w) + w * 0.3); } }
    const bit = (p, i, b, l, sx, k) => { const u = (sp - b) / l; if (u <= 0 || u >= 1) return; const jx = (hs(i) - 0.5) * sx, jy = (hs(i + 3) - 0.3) * 0.12; p.add(lerp(jx, PT[0] + jx * 1.5, u), lerp(y0 + 0.17 + jy, PT[1] + jy, u), lerp(z0 + 0.08, PT[2], u * u) + Math.sin(u * Math.PI) * (0.1 + 0.12 * hs(i + 5)), k * (0.7 + hs(i + 7) * 0.7), i * 2.1 + u * 9, i + u * 7); };
    for (let i = 0; i < 20; i++) bit(VP.crumb, i, 0.27 + hs(i + 1) * 0.36, 0.42, 0.24, 1); for (let i = 0; i < 100; i++) bit(VP.grain, i + 60, 0.44 + i / 100 * 0.28, 0.34, 0.2, 0.55); for (let i = 0; i < 12; i++) bit(VP.leaf, i + 140, 0.48 + i / 12 * 0.2, 0.34, 0.14, 1.15);
    const hx = 0.235 + 0.02 * pull + dx + Math.sin(th) * 0.1, hy = y0 + 0.09, hz = z0 + 0.13; setHand(W.hands[0], pose.l, [-hx, hy - 0.02, hz], [0.1, 0.35, 1], [0.85, 0.75, 0.1], 1, dt * 2.2); setHand(W.hands[1], pose.r, [hx, hy - 0.02, hz], [-0.1, 0.35, 1], [-0.85, 0.75, 0.1], 1, dt * 2.2);
  }
  /* 냄비 속: 맑은 물에 마른 면 덩어리 → 스프가 번지고 가닥이 풀림 → 거품이 거세지고 면이 부풂. f 는 익은 만큼(0~1) */
  const DRYC = new T.Color(1.12, 1.22, 1.75), WETC = new T.Color(1, 1, 1), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  function cookLook(s, n, f, done, fill, x, y, now, dt) {
    if (done) f = 1; if (n && !s.had) { s.rot = Math.random() * 6; } if (s.wait > 0 && (s.wait -= dt) <= 0) { s.dip = 1; Snd.play('plop'); for (let i = 0; i < 9; i++) { const a = i * 0.7, q = 0.3 + hs(i) * 0.25; toss(P.bub, x, y, s.bz + 0.28 * s.k, [x + Math.cos(a) * q, y + Math.sin(a) * q, s.bz + 0.25 * s.k], 0.3 + hs(i + 4) * 0.12, 0.28 + hs(i + 2) * 0.25, 0, 0.35); }  }
    s.dip = Math.max(0, (s.dip || 0) - dt * 2.2); const on = n > 0 && !(s.wait > 0), soft = sm((f - 0.1) / 0.62), one = n < 3; s.had = on; s.noods.forEach((m, i) => { m.visible = on && (one ? i === 0 : i === 1); });
    const boil = on ? sm((f - 0.12) / 0.6) : 0; if (on) {
      s.rot += dt * soft * (done ? 0.25 : 0.7); const m = s.noods[one ? 0 : 1], bob = Math.sin(now * 2.6) * 0.008 * (1 - soft) - 0.09 * Math.sin(s.dip * Math.PI * 1.5) * s.dip, z = 0.235 * (1 - soft) + (0.205 + 0.05 * fill) * soft + bob + boil * 0.012 * Math.sin(now * 11); m.morphTargetInfluences[0] = 1 - soft + boil * 0.035 * Math.sin(now * 8.3); const hp = s.heap || 0, up = s.up || 0; m.position.z = z + 0.03 * hp * soft + 0.05 * up; m.scale.set(1 - 0.12 * soft, 1 - 0.12 * soft, 1 - 0.3 * soft + 1.5 * hp * soft * fill + 1.3 * up); m.rotation.set((s.tx || 0) * 2.5, (s.ty || 0) * 2.5, s.rot); s.nm.color.copy(DRYC).lerp(WETC, sm((f - 0.05) / 0.45));
      const bs = 1 - soft * 1.7; if (bs > 0.3) for (let i = 0; i < (one ? 1 : 4); i++) { const a = one ? 0 : Math.PI / 4 + i * Math.PI / 2, q = one ? 0 : 0.212, w = a + s.rot; P.brick.add(x + Math.cos(w) * q * s.k, y + Math.sin(w) * q * s.k, s.bz + (z + 0.004 - soft * 0.09) * s.k, s.k * (one ? 1.0 : 0.88) * bs, s.rot); }
    }
    // 스프가 가운데서부터 손가락 모양으로 번진다
    const goal = !on ? 0 : s.sea === undefined || done ? clamp(f / 0.3, 0.12, 1) : s.sea < 1 ? clamp((f - 0.55) / 0.45, 0, 1) : s.sea < 2 ? 0.62 : 1; s.red += (goal - s.red) * Math.min(1, dt * (on ? 3.5 : 5)); if (Math.abs(goal - s.red) < 0.004) s.red = goal; s.soup.visible = s.red > 0.01;
    if (s.red !== s.redWas) { s.redWas = s.red; const c = s.soup.geometry.attributes.color; for (let j = 0, q = 0; j <= 12; j++) for (let i = 0; i <= 40; i++, q++) { const a = i / 40 * TAU; c.array[q * 4 + 3] = s.red >= 1 ? 1 : sm((s.red * 1.75 - j / 12 + (0.2 * Math.sin(a * 3 + 1) + 0.13 * Math.sin(a * 7 + s.red * 5)) * (1 - s.red)) / 0.5) * (0.55 + 0.45 * s.red); } c.needsUpdate = true; }
    s.soup.rotation.z = -s.rot * 0.4;
    // 거품: 처음엔 가장자리에 몇 방울, 나중엔 가득
    if (on) { const nb = 3 + Math.floor(boil * 31), v = 0.8 + boil * 1.1; for (let k = 0; k < nb; k++) { const w = now * v * (0.8 + (k % 4) * 0.13) + k * 0.371, u = w % 1, q0 = Math.floor(w), a = k * 2.4 + q0 * 1.9, q = k % 4 === 3 ? 0.3 * hs(k + q0) : 0.35 + 0.055 * hs(k + q0 * 3), g = u < 0.8 ? Math.sin(u / 0.8 * Math.PI / 2) : 1.25 - (u - 0.8) * 5; if (g > 0) P.bub.add(x + Math.cos(a) * q * s.k, y + Math.sin(a) * q * s.k, s.bz + (0.28 + (k % 4 === 3 ? 0.07 * soft : 0)) * s.k, g * (0.35 + 0.75 * hs(k * 7 + q0)) * (0.5 + 0.6 * boil) * s.k); }
      if (Math.random() < dt * (1.5 + boil * 10)) W.puff(x + (Math.random() - 0.5) * 0.5, y + (Math.random() - 0.5) * 0.3, s.bz + 0.4, (Math.random() - 0.5) * 0.12, 0.05, 0.5 + Math.random() * 0.3, 0.16 + boil * 0.14 + Math.random() * 0.1, 1.8, 0.22 + 0.3 * boil);
      if (!done && Math.random() < dt * boil * 7) Snd.play('bub', clamp(1.6 - Math.hypot(x - S.x, y + S.z) * 0.35, 0, 1)); }
  }
  function viewmodel(dt) {
    if (me.sea) me.sea.t -= dt; me.stir = Math.max(0, me.stir - dt); me.cmb = Math.max(0, (me.cmb || 0) - dt * 0.45); const ride = riding(); W.VM.visible = !ride && !cut && !title && !(S.z < -4.5 && !fin.on); if (ride || cut || title) return; W.hands[0].g.visible = W.hands[1].g.visible = true; for (const k in W.tools) W.tools[k].visible = false; if (fin.on) return finHands(dt);
    const cart = S.stage > 2, bx = Math.sin(me.bob) * 0.012, bz = Math.abs(Math.cos(me.bob)) * 0.016 - me.jz * 0.04, rc = Math.sin(clamp(me.reach, 0, 1) * Math.PI) * 0.16, hop = me.pop > 0 ? Math.abs(Math.sin(me.pop * TAU)) * 0.09 * me.pop : 0, sp = me.split, seaOn = me.sea && me.sea.t > 0 && sp >= 1, stirring = seaOn || me.stir > 0 && sp >= 1, both = stirring && (seaOn && me.sea.k === 'top' && !S.bowl || cart || me.sk > 1 && !S.bowl);
    if (seaOn) { const e = me.sea, u = 1 - e.t / 0.44, q = e.q, kf = Math.tan(31 * Math.PI / 180) / Math.tan(cam.fov * Math.PI / 360), inn = Math.min(1, u * 6); ptv.set(q[0], q[1], q[2]).applyMatrix4(cam.matrixWorldInverse); const tx = ptv.x * kf, ty = -ptv.z, tz = ptv.y * kf; me.stir = 0;
      if (e.k === 'top') { const g = sm(u * 1.5), v = Math.sin(Math.min(1, u * 1.25) * Math.PI); setHand(W.hands[1], pose.r, [0.42 - 0.12 * g, 0.8 + 0.3 * g, -0.54 + 0.26 * v], [-0.7, 0.2, 0.6], [-0.15, 0.6, 0.85], 0, dt * 2.4); if (both) setHand(W.hands[0], pose.l, [-0.42 + 0.12 * g, 0.8 + 0.3 * g, -0.54 + 0.26 * v], [0.7, 0.2, 0.6], [0.15, 0.6, 0.85], 0, dt * 2.4); }
      else { const so = e.k === 'soup', tl = W.tools[so ? 'packet' : 'bottle'], hx = lerp(0.6, tx * 0.45 + 0.34, inn) + (so ? 0.025 * Math.sin(u * 60) : 0.1 * Math.cos(u * 14)), hy = lerp(0.85, 1.12, inn), hz = lerp(-0.5, clamp(tz * 0.5 + 0.02, -0.34, -0.2), inn) + (so ? 0.045 * Math.sin(u * 48) : 0.04 * Math.sin(u * 14)); tl.visible = true; tl.scale.setScalar(so ? 1.15 : 1.05); tl.position.set(hx, hy, hz); X.set(tx, ty, tz + 0.25); tl.lookAt(X); me.tip = [hx + (tx - hx) * 0.12, hy + (ty - hy) * 0.12, hz + (tz + 0.25 - hz) * 0.12 + 0.05]; setHand(W.hands[1], pose.r, [hx + 0.04, hy - 0.06, hz - 0.05], [-0.75, 0, 0.6], [-0.3, 0.62, 0.72], 1, dt * 3); } }
    if (stirring && !seaOn) { const am = (me.am || 0) * (0.65 + 0.35 * me.cmb); { const p = typeof aim === 'number' && S.m[aim], u = p && p.n ? Math.min(1, p.t / S.k[p.k].cookT) : 0; me.sa = (me.sa || 0) + dt * (me.sk > 2 ? 6.5 + 2.5 * me.cmb : 10) * (0.85 + 0.9 * u * u); } const big = me.sk > 2, nm = big ? 'oar' : me.sk > 1 ? 'ladle' : 'chop', tl = W.tools[nm], len = big ? 1.62 : me.sk > 1 ? 0.68 : 0.73, r = big ? 0.36 + 0.16 * am : me.sk > 1 ? 0.15 + 0.13 * am : 0.11 + 0.05 * am, q = me.sq || [S.x + Math.cos(me.yaw), -S.z + Math.sin(me.yaw), 0.9], kf = Math.tan(31 * Math.PI / 180) / Math.tan(cam.fov * Math.PI / 360);
      ptv.set(q[0] + Math.cos(me.sa) * r, q[1] + Math.sin(me.sa) * r * 0.8, q[2] - (big ? 0.16 : 0.07)).applyMatrix4(cam.matrixWorldInverse); const tx = ptv.x * kf, ty = -ptv.z, tz = ptv.y * kf; const pc = Math.cos(me.pitch), ps = Math.sin(me.pitch), far = Math.max(0, Math.hypot(q[0] - cam.position.x, q[1] - cam.position.y) - (big ? 1.7 : 1.1)), top = q[2] - cam.position.z + (big ? 0.13 : 0.08) + Math.min(0.42, far * (big ? 0.24 : 0.23)); /* 멀리서 저을 때는 손을 들어 자루가 냄비 벽이 아니라 테두리 위로 넘어간다 */ let hx = (big ? 0.6 : 0.46) + tx * 0.2, hy = big ? 1.12 : 0.92, hz = Math.max(-0.36, (top - hy * ps) / pc) + (0.03 + 0.06 * am) * Math.sin(me.sa); hx += 0.06 * am * Math.cos(me.sa); const D = Math.hypot(tx - hx, ty - hy, tz - hz), go = clamp(D - len, 0, 0.12) / D; hx += (tx - hx) * go; hy += (ty - hy) * go; hz += (tz - hz) * go;
      const l2 = Math.hypot(tx - hx, ty - hy, tz - hz); tl.visible = true; tl.scale.set(1, 1, l2 / len); tl.position.set(hx, hy, hz); X.set(tx, ty, tz); tl.lookAt(X); { const u = ptv.set(0, 0, 1).transformDirection(cam.matrixWorldInverse), c = cam.position, d0 = q[2] - c.z; W.soupCut.normal.set(u.x / kf, -u.z, u.y / kf); const nl = W.soupCut.normal.length(); W.soupCut.normal.divideScalar(nl); W.soupCut.constant = -d0 / nl; }
      setHand(W.hands[1], pose.r, [hx + 0.03, hy - 0.05, hz - 0.05], [-0.7, -0.1, 0.7], [-0.5, 0.75, 0.5], 1, dt * 2); if (both) setHand(W.hands[0], pose.l, [-0.44 - 0.05 * am * Math.cos(me.sa), 0.8, -0.5 + 0.09 * am * Math.sin(me.sa + 2)], [0.9, 0, 0.45], [0.25, 1, 0.12], 0, dt * 2); }
    gear.basket.visible = gear.tray.visible = false;
    if (cart) { const c = L.cargo(!stirring && sp >= 1, S, bz + hop - 0.02 * rc + 0.34 * Math.sin(Math.min(1, me.heave) * Math.PI)), sw = clamp(me.sway * 0.07, -0.3, 0.3), g = c ? c.grip : null; if (c) { setHand(W.hands[0], pose.l, [g[0][0], g[0][1] + 0.2, g[0][2] - 0.13 + bz - sw * 0.2], [0.8, 0.2, -0.3], [0.3, 0.8, 0.5], 0.45, dt); setHand(W.hands[1], pose.r, [g[1][0], g[1][1] + 0.2, g[1][2] - 0.13 + bz + sw * 0.2], [-0.8, 0.2, -0.3], [-0.3, 0.8, 0.5], 0.45, dt); } else if (sp < 1) rip(sp, bz, dt); for (const k in VP) VP[k].flush(); return; }
    L.cargo(false, S, 0); const two = (S.raw ? S.d.raw : S.d.carry) > 14, base = (two ? -0.50 : -0.44) + bz + hop, hg = 0.128, hb = 0.132;
    { const u = S.up, r = S.stage > 1 ? 4 : u.hands || 0, t = S.stage > 1 ? 4 : u.tray || 0; if (S.raw && r) { const g = gear.basket, w = (two ? 0.56 : 0.36) + r * 0.012; g.visible = true; g.position.set((two ? 0.84 : 0.7) + bx, 1.12, base - 0.05 - (stirring ? 0.3 : 0)); g.scale.set(w, w, w * 0.8); } if (S.bowl && t) { const g = gear.tray, w = (two ? 0.54 : 0.34) + t * 0.012; g.visible = true; g.position.set((two ? -0.84 : -0.7) + bx, 1.12, base - 0.02); g.scale.set(w, w, 0.7); } }
    pile(VP.rawPack, S.raw, (two ? 0.84 : 0.7) + bx, base - (stirring ? 0.3 : 0), hg, two, me.sway); pile(VP.bowl, S.bowl, (two ? -0.84 : -0.7) + bx, base, hb, two, me.sway);
    if (sp < 1) rip(sp, bz, dt); else {
      const L = S.bowl > 0, Q = S.raw > 0;
      if (!both) setHand(W.hands[0], pose.l, L ? [(two ? -0.80 : -0.67) + bx, 1.02 + rc, base - (two ? 0.05 : 0.02)] : [-0.40 + bx, 0.78 + rc * 1.6, -0.50 + bz + rc * 0.9], L ? [-1, 0.1, 0] : [0.9, 0, 0.45], L ? [0.1, 1, 0.05] : [0.25, 1, 0.12], 0, dt);
      if (!stirring) setHand(W.hands[1], pose.r, Q ? [(two ? 0.80 : 0.67) + bx, 1.02 + rc, base - (two ? 0.05 : 0.02)] : [0.40 + bx, 0.78 + rc * 1.6, -0.50 + bz + rc * 0.9], Q ? [1, 0.1, 0] : [-0.9, 0, 0.45], Q ? [-0.1, 1, 0.05] : [-0.25, 1, 0.12], 0, dt);
    }
    for (const k in VP) VP[k].flush();
  }

  const cp = new T.Vector3(), qt = new T.Quaternion();
  function camera(x, z, dt) {
    const sh = SET.shake ? shake * 0.012 : 0, jl = sh * Math.sin(shake * 21); shake = Math.max(0, shake - dt * 3); me.camK = Math.min(1, (me.camK === undefined ? 1 : me.camK) + dt * 2.2);
    if (riding()) { // 운전석에서 본다. 마우스로 둔 방향을 그대로 지킨다
      const c = carI, b = S.stage > 4 ? 1.12 : 1, y = -c.z, un = d => { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }; if (me.ca !== undefined) me.tr = (me.tr || 0) + un(c.a - me.ca); me.ca = c.a; { const s = (me.tr || 0) * Math.min(1, dt * 5); me.yaw += s; me.tr -= s; } // 차가 꺾으면 그만큼 부드럽게 따라 돈다
      const ca = Math.cos(c.a), sa = Math.sin(c.a), ex = c.x, ey = y;
      
      const q = me.camK * me.camK * (3 - 2 * me.camK), pt = clamp(-0.34 + me.cp * 0.7, -1.1, 0.02) + jl, cc = Math.cos(pt), D = 9.2 * b, tx = c.x + ca * 1.6, ty = y + sa * 1.6, tz = 1.9 * b; let px = tx - Math.cos(me.yaw) * cc * D, py = ty - Math.sin(me.yaw) * cc * D, pz = tz - Math.sin(pt) * D; { const hx = clamp(px, -12.4, 26), hy = clamp(py, -8.2, 1.3), cutd = Math.hypot(px - hx, py - hy); px = hx; py = hy; pz += cutd * 0.55; } /* 산과 집 속으로 들어가지 않게 당기고, 당긴 만큼 위로 올린다 */ if (me.c3 && me.camK >= 1) { const m = Math.min(1, dt * 9); me.c3[0] += (px - me.c3[0]) * m; me.c3[1] += (py - me.c3[1]) * m; me.c3[2] += (pz - me.c3[2]) * m; } else me.c3 = [px, py, pz]; cp.set(me.c3[0], me.c3[1], me.c3[2]); if (q < 1 && me.p0) cp.lerpVectors(me.p0, cp, q); cam.position.copy(cp); { const f = (+SET.fov || 62) + clamp(Math.abs(S.car.sp) - 5, 0, 16) * 0.75; if (Math.abs(f - cam.fov) > 0.05) { cam.fov += (f - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); } } cam.lookAt(tx, ty, tz); if (q < 1 && me.q0) { qt.copy(cam.quaternion); cam.quaternion.slerpQuaternions(me.q0, qt, q); } cam.updateMatrixWorld(); return;
    }
    if (me.c3 && !fin.cine) { cam.fov = +SET.fov || 62; cam.updateProjectionMatrix(); } me.c3 = null; cam.position.set(x, -z, EYE + me.jz + Math.abs(Math.cos(me.bob)) * (SET.shake ? 0.03 : 0) * Math.min(1, me.sp / 3)); const c = Math.cos(me.pitch), yw = me.yaw, pt = me.pitch + jl;
    cam.lookAt(cam.position.x + Math.cos(yw) * c, cam.position.y + Math.sin(yw) * c, cam.position.z + Math.sin(pt)); if (me.camK < 1 && me.p0) { const k = me.camK, q = k * k * (3 - 2 * k); qt.copy(cam.quaternion); cam.quaternion.slerpQuaternions(me.q0, qt, q); cam.position.lerpVectors(me.p0, cp.copy(cam.position), q); } cam.updateMatrixWorld();
  }

  const HINT = { grab: ['봉지 집기', 5], load: ['냄비에 넣기', 5], store: ['옆에 쌓아 두기', 5], soup: ['스프 넣기', 5, '꾹 누르면 이어져요'], sauce: ['소스 짜기', 5, '꾹 누르면 이어져요'], top: ['고명 올리기', 5, '꾹 누르면 이어져요'], stir: ['꾹 눌러서 젓기', 60, '저으면 빨리 끓어요'], take: ['라면 들기', 5], put: ['판매대에 놓고 팔기', 5], ride: ['레미콘 타기', 6], scoop: ['꾹 눌러서 퍼 담기', 60], spin: ['꾹 눌러서 통 돌리기', 60, '돌리면 빨리 끓어요'], pour: ['꾹 눌러서 쏟아 팔기', 60], crank: ['꾹 눌러서 기어 돌리기', 60, '공장 전체가 빨라져요'], fgrab: ['마지막 봉지 집기', 9], ftake: ['마지막 라면 들기', 9], fput: ['같이 먹기', 9], f0: ['마지막 한 봉지가 남았어요!', 9, '산이 있던 자리로 가세요'], f1: ['작은 냄비에 끓이세요', 9], f2: ['보글보글… 조금만 기다려요', 9], f3: ['다 끓었어요!', 9, '냄비 앞으로 가세요'], f4: ['꼬마 손님에게 가져가세요', 9], left: ['산이 다 비었어요!', 9, '남은 라면이 팔리고 있어요'], hill: ['라면 산 앞으로 가세요', 5], bay: ['다 끓었어요! 판매대 앞으로 가세요', 5] };
  function doing(b) { // 누르면 무슨 일이 되나. b 1 왼쪽, 2 오른쪽
    if (fin.on && !cut && !title && !paused && !fin.cine && b === 1) return aim !== null && finCan(aim) ? ['fgrab', 'load', '', 'ftake', 'fput'][fin.step] : ['f0', 'f1', 'f2', 'f3', 'f4'][fin.step] || null; if (fin.on || cut || title || paused || hover) return null; if (S.taken >= C.LAST_ONE && b === 1 && !(riding() && S.car.n)) return 'left'; if (riding()) { const c = S.car, h = C.atHill(S), y = C.atBay(S), pour = y && (S.bowl || c.done && c.n > 0); if (b === 2) return pour ? 'pour' : null; if (pour) return null; if (c.done) return 'bay'; return h && c.n < S.d.carry && S.taken < C.LAST_ONE ? 'scoop' : c.n ? 'spin' : 'hill'; }
    if (aim === null) return null; if (aim === 'g') return b === 1 ? 'crank' : null; if (aim === 'm') return b === 1 && can('m') ? 'grab' : null; if (aim === 'c') return b === 1 ? 'ride' : C.canPour(S) ? 'pour' : null; if (aim === 's') return b === 1 ? null : S.bowl ? 'put' : C.canPour(S) ? 'pour' : null;
    const p = S.m[aim]; if (!p) return null; const room = !p.done && p.n < S.k[p.k].portion; if (b === 2) return p.done && S.bowl < C.hand(S).carry ? 'take' : null; return S.raw ? (room ? 'load' : 'store') : p.done ? null : S.box && room ? 'load' : p.n ? C.seas(S, p) || 'stir' : null;
  }
  const HOLD = { soup: 1, sauce: 1, top: 1, stir: 1, scoop: 1, spin: 1, pour: 1, crank: 1 }; let hintK = null, hintAt = 0;
  function row(id, k) { const e = $(id), h = k && ((k !== 'hill' && k !== 'bay') || ((S.hint || {})[k] || 0) < HINT[k][1]) ? HINT[k] : null, s = h ? k : ''; if (e._k !== s) { e._k = s; e.style.display = h ? '' : 'none'; if (h) { e.className = 'row' + (HOLD[k] ? ' hold' : '') + (k === 'hill' || k === 'bay' || k === 'left' || /^f\d$/.test(k) ? ' go' : ''); e.querySelector('b').textContent = h[0]; e.querySelector('i').textContent = h[2] || ''; } } return !!h; }
  function hint(now) { const k = doing(1), r = doing(2), T = S.hint || (S.hint = {}); if (k !== hintK) { if (hintK && now - hintAt > 0.8 && (hintK === 'hill' || hintK === 'bay')) T[hintK] = (T[hintK] || 0) + 1; hintK = k; hintAt = now; } const a = row('dl', k), b = row('dr', r), e = $('do'), s = (a || b ? '1' : '') + (riding() ? 'car' : ''); if (e._k === s) return; e._k = s; e.style.display = a || b ? '' : 'none'; e.className = riding() ? 'car' : ''; }
  const did = k => { if (k) { const T = S.hint || (S.hint = {}); T[k] = (T[k] || 0) + 1; } };
  const setT = (id, s) => { const e = $(id); if (e._t !== s) e.textContent = e._t = s; };
  let doorK = 0, doorGo = 0; const carI = { x: 0, z: 0, a: 0, px: 0, pz: 0, pa: 0 };
  // 카메라와 그 자리 사이를 차가 가리면 눈금도 숨긴다
  function covered(x, y, z) { const c = cam.position; for (const o of L.trucks) { if (!o.g.visible) continue; const g = o.g.position, a = o.g.rotation.z, ca = Math.cos(a), sa = Math.sin(a), f = (X0, Y0) => [(X0 - g.x) * ca + (Y0 - g.y) * sa, -(X0 - g.x) * sa + (Y0 - g.y) * ca], p = f(c.x, c.y), q = f(x, y), lo = [-1.15, -2.7, 0.3], hi = [1.15, 2.7, 3.1], A = [p[0], p[1], c.z], D = [q[0] - p[0], q[1] - p[1], z - c.z]; let t0 = 0, t1 = 1; for (let i = 0; i < 3 && t0 <= t1; i++) { if (Math.abs(D[i]) < 1e-6) { if (A[i] < lo[i] || A[i] > hi[i]) t1 = -1; continue; } const u = (lo[i] - A[i]) / D[i], v = (hi[i] - A[i]) / D[i]; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 <= t1) return true; } return false; }
  function ringAt(s, p, d, x, y, z, big2) { if (aim === 'g' && p.k === 5) { s.ring.visible = false; return z; } if (S.stage > 3 && !riding() && covered(x, y, z)) { s.ring.visible = false; return z; } for (let i = 0; i < 14; i++) { v.set(x, y, z).project(cam); if (v.z > 1 || v.y < 0.7) break; z -= 0.07; } s.ring.position.set(x, y, z); s.ring.quaternion.copy(cam.quaternion); s.ring.scale.setScalar(clamp(cam.position.distanceTo(s.ring.position) / (big2 ? 3.8 : 4.2), 0.3, 1.3)); s.arc.geometry.setDrawRange(0, Math.ceil((p.done ? 1 : Math.min(1, p.t / d.cookT)) * 40) * 6); s.arc.material = W.ringMat[p.done ? 1 : 0]; if (cam.position.distanceTo(s.ring.position) < 16) fixed(big(p.n), x, y, z, big(p.n).length > 3 ? 'sm' : ''); return z; }
  function draw(dt, now) {
    if (cut && cut.k.slice(-1) === '+') { if (me.carUp) { me.carUp = 0; L.trucks[0].fall = 1; } if (cut.k === 'fire+') me.wait.length = 0; } else if (S.z < -1.2 && !riding() && (me.wait.length || me.carUp)) { for (const s of me.wait) s.drop = 1.25; if (me.carUp) L.trucks[0].fall = 1.25; } else if (me.carUp) me.carUp = 0; else if (me.wait.length) me.wait.length = 0;
    if (S.stage > 4 && !fin.on) { const q = S.cr || 0; L.turnCrank(q, dt); }
    if (me.nu && me.nu.rate && !cut && !paused && !riding() && S.z > 0) { used('rate', 3.6, -10, 4.2); for (let i = 0; i < 5; i++) W.burst(-1 + i * 2.2, -9.4, 3 + (i & 1), 14, [1, 0.8, 0.3]); shake = Math.max(shake, 1.2); Snd.play('thud'); }
    if (me.nu && !cut && !paused) { if (me.nu.speed && !riding() && S.z > -1 && me.sp > 3) used('speed', S.x + Math.cos(me.yaw) * 2.6, -S.z + Math.sin(me.yaw) * 2.6, 1.7); if (me.nu.truck && riding() && S.car.sp > S.d.truck * 0.8) { const a = carAt(-0.6, 0, 3.7); used('truck', a[0], a[1], a[2]); } }
    const d = S.d, st = S.stage;
    if (stageSeen !== st) { L.show(st, !stageSeen); stageSeen = st; W.setTops(S.up); drawMenu(true); }
    const inside = S.z < -1.5 && !riding(); if (inside && ((menuIn -= dt) <= 0 || hover !== menuHover)) { menuIn = 0.2; menuHover = hover; drawMenu(); }
    if (inside) L.present(hover ? hover.id === '#1' ? 'cup' : hover.id : st < 5 ? '#' + (st + 1) : 'digger', now, dt); W.turn.visible = inside || doorK > 0.05;
    fx = 0; now0 = now; if (S.stage > 4 && !fin.on && !cut) { const q = S.cr || 0; if (q > 0.02 && !riding() && Math.hypot(S.x - B.crank.x, S.z - B.crank.z) < 16) fixed('공장 속도 ×' + (1 + S.d.crank * q).toFixed(1), B.crank.x, -B.crank.z, 1.66, q >= 0.99 ? 'full' : 'won'); } const x0 = title ? -6 : cut ? cut.c[1][0] : riding() ? carI.x : S.x, y0 = title ? -4 : cut ? cut.c[1][1] : riding() ? -carI.z : -S.z; W.sun.target.position.set(Math.round(x0), Math.round(y0), 0); W.sun.position.set(Math.round(x0) + 6, Math.round(y0) - 12, 17);
    // 차고 문은 다가가면 열린다
    { const go = !riding() && (S.z < -1.4 || !fin.on &&  (doorGo ? Math.abs(S.x) < 3.2 && S.z < 2.6 : Math.abs(S.x) < 2.7 && S.z < 2.1 && Math.sin(me.yaw) > 0.4)) ? 1 : 0; if (go !== doorGo) { doorGo = go; Snd.play('door'); } doorK += clamp(go - doorK, -dt * 1.6, dt * 1.6); W.door.position.z = 3.05 * doorK * doorK * (3 - 2 * doorK); W.door.visible = doorK < 0.98; }
    if (rich() && !fin.on) P.coin.add(0, 1.5, 5.15 + 0.12 * Math.sin(now * 4), 3.2, now * 2.2, Math.PI / 2); // 살 수 있는 것이 있으면 작업장 위에 동전이 돈다
    // 걸음과 흔들림
    const ds = riding() ? 0 : Math.hypot(S.x - me.px, S.z - me.pz), sp = Math.min(20, ds / Math.max(dt, 1e-3)); me.px = S.x; me.pz = S.z; me.sp += (sp - me.sp) * Math.min(1, dt * 12); me.bob += Math.min(ds, 1) * 1.75; me.pop = Math.max(0, me.pop - dt * 2); me.reach = Math.max(0, me.reach - dt * 5.5); me.split = Math.min(1, me.split + dt / RIP); me.scp = Math.max(0, me.scp - dt * 3.2); me.rev = Math.max(0, me.rev - dt); me.vx = me.rev > 0 ? Math.min(1, Math.max(0.35, me.vx || 0) + dt * 0.45) : Math.max(0, (me.vx || 0) - dt * 1.6); me.pour = Math.max(0, me.pour - dt); me.heave = Math.max(0, me.heave - dt * 2);
    if (me.sp > 2 && !paused && me.jz <= 0) { const h = Math.floor(me.bob / Math.PI); if (h !== me.foot) { me.foot = h; Snd.play('step', S.z < -1.5 ? 1 : 0); } }
    const yv = clamp((me.yaw - me.lastYaw) / Math.max(dt, 1e-3), -8, 8), h = Math.min(dt, 0.03); me.lastYaw = me.yaw; me.sv += ((yv * 1.3 - me.sway) * 60 - me.sv * 7) * h; me.sway = clamp(me.sway + me.sv * h, -5, 5); me.swz += (-Math.min(me.sp, 6) * 0.35 - me.swz) * Math.min(1, dt * 5);

    W.me = title || riding() || fin.on ? null : [S.x, -S.z];
    // 끓이는 자리: 산 것은 모두 그대로 있다
    for (const k in L.MACH) for (const s of L.MACH[k].sp) s.on = false;
    if (!fin.on) S.m.forEach((p, i) => {
      const s = mach(i), M = L.MACH[p.k], e = S.k[p.k], q = C.pos(S, p), x = q.x, y = -q.z, small = p.k < 3, up = q.up || 0; s.on = true; s.g.visible = true; s.drop = Math.max(0, s.drop - dt * 1.9); s.bump = Math.max(0, s.bump - dt * 4); s.st = Math.max(0, (s.st || 0) - dt);
      const dz = s.drop > 0 ? Math.min(1, s.drop) ** 2 * (small ? 9 : 14) : 0; if (s.fell && !dz) { for (let j = 0; j < (small ? 1 : 3); j++) W.burst(x + (j - 1) * 0.6, y, 0.2, 14, [1, 0.95, 0.82]); Snd.play(small ? 'put' : 'thud'); s.land = 0; } s.fell = dz > 0; s.land = Math.min(9, (s.land === undefined ? 9 : s.land) + dt); { const w = s.land < 1.2 ? Math.exp(-4.5 * s.land) * Math.cos(s.land * 20) * 0.28 : 0; s.g.scale.set(1 + w * 0.6, 1 + w * 0.6, 1 - w); }
      const gx = s.gx === undefined || dz ? x : s.gx + (x - s.gx) * Math.min(1, dt * 8); s.gx = gx; s.x = gx; s.y = y; s.gy = s.gy === undefined || dz ? y : s.gy + (y - s.gy) * Math.min(1, dt * 8); s.gu = s.gu === undefined || dz ? up : s.gu + (up - s.gu) * Math.min(1, dt * 8); s.g.position.set(gx, s.gy, dz + s.gu); if (s.riser) s.riser.visible = up > 0; if (p.k < 4) { const lv = Math.max(0, (S.up[p.k === 2 ? 'pot' : 'deep'] || 0) - 3); if (p.k > 1 && s.lv !== lv) { s.lv = lv; for (const m of s.rims || []) s.body.remove(m); s.rims = []; const g = s.body.children[0].geometry; g.computeBoundingBox(); const r = g.boundingBox.max.y, h = g.boundingBox.max.z; for (let j = 0; j < lv; j++) { const m = W.imesh(W.build([[new T.TorusGeometry(r * (p.k > 2 ? 0.99 - 0.05 * j : 1.005 - 0.03 * j), r * 0.035, 10, 48), '#ffd21f']]), true, true, s.body); m.position.z = h * (0.93 - j * 0.15); s.rims.push(m); } } }
      const hot = aim === i ? 1.04 : 1, am = lively(s, p, dt, now), sq = (1 + (0.14 + 0.1 * am) * Math.sin(s.bump * Math.PI)) * s.sq, done = p.done;
      if (small) {
        const one = p.k === 1, bz = one ? 0.655 : 0.505, k = (one ? 0.56 + 0.1 * (e.portion - 2) : 0.74 + 0.4 * (Math.min(e.portion, 32) - 10) / 12) * hot, u = sq * hot; s.k = k; s.bz = bz; s.body.position.z = bz; s.flame.position.z = bz - 0.02; s.kz = one ? k : k * 1.22; s.body.scale.set(k * (2 - u), k * (2 - u), s.kz * u); s.body.rotation.set(s.tx, s.ty, done ? Math.sin(now * 16) * 0.03 : 0); s.heap = p.k > 1 ? am : am * 0.6;
        s.sea = p.s | 0; if (s.st > 0) s.rot += dt * 5; cookLook(s, p.n, p.t / e.cookT, done, Math.min(1, p.n / e.portion), gx, y, now, dt); s.flame.visible = p.n > 0 && !done; s.flame.scale.setScalar((1 + 0.12 * Math.sin(now * 30 + i)) * (one ? 0.95 + 0.14 * (S.up.kettle || 0) : 1 + 0.17 * (S.up.fire || 0)));
        if (!one && S.up.fire >= BIG.fire) { if (!s.roar) { const g = s.body.children[0].geometry; g.computeBoundingBox(); s.rr = g.boundingBox.max.y; s.roar = new T.Mesh(W.roarGeo, s.flame.material); s.g.add(s.roar); } const lit = cut && cut.k === 'fire+', on = lit ? cut.t > 0.8 : p.n > 0 && !done, hh = (0.8 + 0.22 * (S.up.fire - BIG.fire)) * (lit ? 1.5 : 1); s.roar.visible = on; if (on) { const r = s.rr * s.k * 1.02; s.roar.position.z = s.bz - 0.03; s.roar.rotation.z = 0.16 * Math.sin(now * 9 + i) + Math.floor(now * 9 + i * 3) * TAU / 18; s.roar.scale.set(r, r, hh * (1 + 0.2 * Math.sin(now * 23 + i * 2) + 0.1 * Math.sin(now * 41))); if (Math.random() < dt * (lit ? 40 : 9)) { const a = Math.random() * TAU; W.puff(gx + Math.cos(a) * r, y + Math.sin(a) * r, s.bz + 0.3, rr2(0.7), rr2(0.7), 1.3 + Math.random(), 0.045, 0.6, 1, Math.random() < 0.5 ? [1, 0.5, 0.1] : [1, 0.85, 0.3]); } } } else if (s.roar) s.roar.visible = false;
        s.ring.visible = p.n > 0 && !dz && !riding() && cam.position.distanceTo(s.g.position) < 9; if (s.ring.visible) { const z = (one ? 1.32 : 1.4) + (done ? 0.08 * Math.abs(Math.sin(now * 5)) : 0); s.ring.position.set(0, 0, ringAt(s, p, e, gx, y, z + up + (one ? 0 : 0.12 + up)) - up); }
      } else {
        if (s.st > 0) s.nood.rotation.z += dt * 3; M.draw(s, i, p, e, S, now, dt, hot, sq); s.g.rotation.x = s.tx * 0.35; s.g.rotation.y = s.ty * 0.35; s.nood.position.z += 0.05 * s.up; s.nood.scale.z *= 1 + (p.k > 4 ? 0.5 : 1) * (0.3 * am * Math.min(1, p.t / e.cookT + (done ? 1 : 0)) + 0.9 * s.up);
        if (!s.ring) { s.ring = new T.Group(); const a = W.spots[0].ring.children, bk = new T.Mesh(a[0].geometry, a[0].material), ar = new T.Mesh(a[1].geometry.clone(), a[1].material); bk.renderOrder = 20; ar.renderOrder = 21; s.ring.add(bk, ar); s.arc = ar; W.S.add(s.ring); }
        s.ring.visible = p.n > 0 && !dz && !riding() && cam.position.distanceTo(s.g.position) < 12; if (s.ring.visible) ringAt(s, p, e, gx, y, s.top + (done ? 0.1 * Math.abs(Math.sin(now * 5)) : 0), 1);
      }
    });
    for (const k in L.MACH) for (const s of L.MACH[k].sp) if (!s.on && !(fin.on && s === W.spots[0])) { s.g.visible = false; if (s.ring) s.ring.visible = false; }
    // 내가 모는 레미콘
    { const o = L.trucks[0], c = S.car; if (c && !fin.cine) { const f = c.n / d.carry, dx = 10.6 - carI.x, dy = SY + carI.z, sd = -clamp(turn(0, Math.atan2(dy, dx) - carI.a - Math.PI, 1), -1.95, 1.95) * -1; L.drawTruck(o, { x: carI.x, y: -carI.z, a: carI.a, sp: c.sp, f, done: c.done, big: st > 4 ? 1.12 : 1, scoop: Math.sin(Math.min(1, me.scp) * Math.PI), rev: me.rev > 0 ? 1 : 0, vx: me.vx || 0, pour: me.pour > 0, side: sd, drum: S.up.drum || 0, eng: S.up.engine || 0, turbo: S.up.engine >= BIG.engine, gold: S.up.drum >= BIG.drum, flare: cut && cut.k === 'engine+' && cut.t > 0.8 ? 1 : 0, lv: { scoop: S.up.scoop || 0, spin: S.up.spin || 0, gear: S.up.gear || 0, hose: S.up.hose || 0 } }, now, dt, riding()); L.pourTo({ x: carI.x, y: -carI.z, a: carI.a }, st > 4 ? 1.12 : 1, sd, me.pour > 0, [10.35, clamp(-carI.z, SY - 1.3, SY + 1.3), 1.12], now, dt, S.up.hose);
        if (!o.ring) { o.ring = new T.Group(); const a = W.spots[0].ring.children, bk = new T.Mesh(a[0].geometry, a[0].material), ar = new T.Mesh(a[1].geometry.clone(), a[1].material); bk.renderOrder = 20; ar.renderOrder = 21; o.ring.add(bk, ar); o.arc = ar; W.S.add(o.ring); }
        o.ring.visible = c.n > 0 && (riding() || cam.position.distanceTo(o.g.position) < 9); L.wheelHands(false, S.mv.turn || 0, dt); if (o.ring.visible) ringAt(o, c, { cookT: d.tCook }, carI.x - Math.cos(carI.a) * 0.9, -carI.z - Math.sin(carI.a) * 0.9, 4.1 + (c.done ? 0.12 * Math.abs(Math.sin(now * 5)) : 0), 1); Snd.engine(riding() && !paused ? Math.abs(c.sp) / d.truck + (me.rev > 0 ? 0.6 : 0) : null);
      } else { o.g.visible = false; if (o.ring) o.ring.visible = false; } $('key').style.display = riding() && !paused ? '' : 'none'; }
    // 판매대 위
    { const full = Math.max(56, C.hand(S).carry, S.car ? d.carry * 0.7 : 0), n = S.counter ? Math.max(1, Math.ceil(Math.min(1, S.counter / full) * (st < 3 ? 56 : 44))) : 0, p = bowP(); for (let i = 0; i < n; i++) { const side = st > 2 && i > 27, c = side ? 6 + (i - 28) % 8 : i % 14, l = side ? 2 + (i - 28 >> 3) : Math.floor(i / 14); /* 가운데는 두 층까지만 쌓아 손님 얼굴이 보인다 */ p.add(10.35 + (c & 1) * 0.5, SY + ((c >> 1) % 2 ? 1 : -1) * Math.ceil((c >> 1) / 2) * 0.54, 0.95 + l * 0.15, 1, 0.3); } if (S.counter) { if (Math.random() < dt * Math.min(9, 1 + S.counter * 0.4)) W.puff(10.35 + Math.random() * 0.5, SY + rr2(3), 1.2 + Math.min(0.45, Math.floor(n / 14) * 0.15), 0, 0, 0.45, 0.16, 1.4, 0.35); } }

    // 냄비 옆 봉지 상자
    crate2.visible = !fin.on && st > 2 && ((S.w['2in'] || []).length > 0 || S.bx[2] > 0); if (crate2.visible) { const [x, y, k] = boxAt(2), v = S.bx[2] || 0, n = v < 40 ? v : Math.min(80, 40 + Math.floor(14 * Math.log2(v / 40))); crate2.position.set(x, y, 0); crate2.scale.setScalar(k); for (let i = 0; i < n; i++) P.rawPack.add(x + (i % 3 - 1) * 0.29 * k, y + ((i / 3 | 0) % 3 - 1) * 0.29 * k, (0.12 + Math.floor(i / 9) * 0.085) * k, 0.62 * k, 0.5 * Math.sin(i * 2.7)); }
    { const n = S.box < 40 ? S.box : Math.min(110, 40 + Math.floor(14 * Math.log2(S.box / 40))), [bx, by, bk] = boxAt(); boxPop = Math.max(0, boxPop - dt * 3); const on = !fin.on && (S.box > 0 || st < 4); crate.visible = on; if (on) { const k = bk * (1 + 0.12 * Math.sin(boxPop * Math.PI)); crate.position.set(bx, by, 0); crate.scale.setScalar(k); for (let i = 0; i < n; i++) P.rawPack.add(bx + (i % 3 - 1) * 0.29 * k + 0.02 * Math.sin(i * 5), by + ((i / 3 | 0) % 3 - 1) * 0.29 * k + 0.02 * Math.sin(i * 3), (0.12 + Math.floor(i / 9) * 0.085) * k, 0.62 * k, 0.5 * Math.sin(i * 2.7)); if (S.box > 0 && !riding() && !cut && !title && Math.hypot(cam.position.x - bx, cam.position.y - by) < 16) fixed(big(S.box), bx, by, Math.max(0.75, 0.3 + Math.ceil(n / 9) * 0.085) * k + 0.35, 'cnt'); } }

    // 손님. 가까운 이는 자세한 모양으로
    if (st === 6 && !fin.on && !paused && !title) { // 막판: 갈수록 산이 무너져 내리고 폭죽과 동전이 쏟아진다
      const f = C.fever(S), hit = r => Math.random() < dt * r; if (hit(Math.min(2.6, 0.25 * f))) { const a = me.yaw + rr2(0.65), r = 19 + Math.random() * 12; L.firework(cam.position.x + Math.cos(a) * r, cam.position.y + Math.sin(a) * r, 6 + Math.random() * 8, 70, 1.5); } // 보는 쪽 하늘에서 터진다
      if (hit(4 * f)) toss(P.coin, 10.5 + rr2(1), SY + rr2(3), 1.2, [10.5 + rr2(7), SY - 1 + rr2(5), 0.2], 0.7 + Math.random() * 0.4, 1.6 + Math.random() * 2.2, 0);
      if (S.taken < C.LAST_ONE && !(cam.position.x < -5 && !riding()) && hit(3 * f)) toss(P.rawPack, -15 + rr2(3), -3 + rr2(12), 5 + Math.random() * 9, [-11 + rr2(3), -5 + rr2(9), 0.3], 0.8 + Math.random() * 0.4, 1.5 + Math.random() * 2, 0, 1.4);
      if (hit(1.2 * f)) W.burst(-12 + rr2(2), -3 + rr2(11), 0.5, 7, [1, 0.8, 0.5]); if (hit(0.16 * f)) { shake = Math.max(shake, Math.min(1.4, 0.25 + 0.09 * f)); Snd.play('thud'); }
    }
    detail(); hint(now); ham.LD[0] = 2.6; ham.LD[1] = 7; ham.LD[2] = 16; ham.begin(); if (TAG) TAG.begin(dt, !paused && !title && !cut && !fin.on && !ended); L.tick(S, d, now, dt, !fin.on); if (!fin.on && !cut && !title) for (const q of L.loads) if (Math.hypot(q[1] - cam.position.x, q[2] - cam.position.y) < 13) fixed(big(q[0]), q[1], q[2], q[3] + 0.2, 'sm'); { const s = Z.tick(S, now, dt, zfirst, !fin.cine); zfirst = false; if (s) { Snd.play('sight'); call = { s, t: 4.5 }; note('구경', s.id); } if (call && (call.t -= dt) <= 0) call = null; } if (fin.on) finDraw(dt, now);
    if ((ghostIn -= dt) < 0) { ghostIn = 4; for (const c of crowd) if (c.on && c.st === 0 && !c.due && c.t > 4 && !S.q.some(q => q.id === c.id)) { c.st = 2; c.t = 0; } }
    for (const c of crowd) {
      if (!c.on) continue; let tx, ty, v0 = 5.2; c.t += dt;
      if (c.st === 0) { if (c.slot > 2) { const k = c.slot % 3, r = c.slot - k - 3; for (const s of [r + k, r + 1, r, r + 2]) if (slotFree(s)) { c.slot = s; break; } } const p = seat(c.slot); tx = p[0]; ty = p[1]; if (Math.hypot(tx - c.x, ty - c.y) > 5) v0 = 9; if (c.x > 17.5 && Math.abs(c.y - ty) > 1) tx = Math.max(tx, 17.3); }
      else if (c.st === 1) { tx = c.x; ty = c.y; if (c.t > 0.55) c.st = 2; }
      else { const u = c.y - SY, s = u >= 0.6 ? 1 : -1; if (Math.abs(u) < 2.6 && !c.away) { tx = c.x; ty = SY + s * 3; } else { c.away = c.away || s; tx = 30; ty = c.away > 0 ? 3.6 : -3.4; } if (c.x > 28) { c.on = false; continue; } }
      const dx = tx - c.x, dy = ty - c.y, l = Math.hypot(dx, dy), m = Math.min(l, v0 * dt); if (l > 0.02) { c.x += dx / l * m; c.y += dy / l * m; c.a = turn(c.a, Math.atan2(dy, dx), Math.min(1, dt * 12)); }
      if (c.st === 1 || (c.st === 0 && l <= 0.05)) c.a = turn(c.a, Math.atan2(y0 - c.y, x0 - c.x), Math.min(1, dt * 8)); // 줄 선 이는 나를 본다
      if (c.st === 0 && c.due && ((c.slot < 3 && l < 0.12) || c.t > 7)) { c.st = 1; c.t = 0; }
      const mv = l > 0.05; c.ph += mv ? m / 0.95 : dt * (c.st === 1 ? 1.1 : 0.3);
      const fz = 0.36 * clamp((2.95 - Math.abs(c.y - SY)) / 0.5, 0, 1) * clamp((17.05 - c.x) / 0.6, 0, 1);
      ham.add(c.x, c.y, fz, c.a, c.ph, c.st === 1 ? 2 : c.bowls && c.st === 2 ? 12 : mv ? 4 : 5, c.sd, 1); if (TAG && c.sp !== undefined) TAG.wear(c, dt);
      const tw = K().tower; if (c.st === 2) stack(bowP(), st < 3 || !c.bowls ? c.bowls : tw * (0.6 + 0.4 * Math.sin(c.id * 7) ** 2), tw, c.x + Math.cos(c.a) * 0.62, c.y + Math.sin(c.a) * 0.62, 0.5 + fz, c.a, 0.15);
    }
    if (title && !ended) titleSet(dt, now); if (moreQ && !cut && !paused && !fin.on) { moreQ = 0; tale('more'); } if (TALE.tale.on) TALE.draw(paused ? 0 : dt, now);
    ham.end();

    // 날아가는 것
    for (const f of fly) { if (!f.p || f.t >= 1) continue; f.t += f.t < 0 ? dt : dt / f.l; if (f.t < 0) continue; if (f.t >= 1) { f.p = null; continue; } const b = f.b, t = f.t; f.p.add(f.a[0] + (b[0] - f.a[0]) * t, f.a[1] + (b[1] - f.a[1]) * t, f.a[2] + (b[2] - f.a[2]) * t + Math.sin(t * Math.PI) * f.h, f.s || 1, t * 5, f.p === P.coin ? t * 9 : 0); }
    for (const k in P) P[k].flush();

    // 간판과 산
    menuPop = Math.max(0, menuPop - dt * 3); { const q = MS * (1 + 0.035 * Math.sin(menuPop * Math.PI * 2) * menuPop); W.menu.scale.set(q, q, 1); }
    signPop = Math.max(0, signPop - dt * 2.5); const sl = Math.min(14, S.buys * 0.2), sk = 0.62 + sl * 0.055; signK += (sk - signK) * Math.min(1, dt * 7); W.bIn.scale.setScalar(signK * (1 + 0.25 * Math.sin(signPop * Math.PI)));
    const mo = !S.more ? 0 : moreQ ? 0 : TALE.hill(); if (mo !== moK) { moK = mo; mMount = -1; }
    if (S.taken !== mMount && (now - tab > 0.1 || mMount < 0)) { mMount = S.taken; W.mSign.write(fin.drop > 1 ? comma(B.first) : comma(Math.max(0, B.first + (B.mountain - B.first) * mo - S.taken) - (fin.on && fin.step > 0 ? 1 : 0))); tab = now; { const a = Math.pow(Math.max(0, 1 - S.taken / B.first), 0.6), b = BIGHILL * Math.pow(Math.max(0, (C.LAST_ONE - S.taken) / (C.LAST_ONE - B.moreAt)), 0.6); mGoal = a + (Math.min(BIGHILL, b) - a) * mo; } if (S.taken < C.LAST_ONE) mGoal = Math.max(0.05, mGoal); } if (!fin.drop) { mNow += (mGoal - mNow) * (mNow ? Math.min(1, dt * (TALE.tale.on ? 9 : 2)) : 1); W.mount.scale.setScalar(Math.max(0.0005, mNow)); W.mount2.bag.value = Math.min(9, 1 / Math.max(0.05, mNow)); W.mount2.tex.repeat.setScalar(Math.max(0.1, mNow)); W.mount.visible = mNow > 0.03; }
    W.near.visible = false;
    // 화살표는 지금 할 일 하나만 가리킨다. 처음 몇 번 살 때까지, 새 차를 산 직후, 그리고 한참 아무 일도 안 했을 때만 나온다
    { let q = null, hit = false, tg = null; if (fin.on) { if (fin.step < 5 && fin.step !== 2) { const g = fin.step === 0 ? 'm' : fin.step === 4 ? 's' : 0; hit = aim === g; q = S.z < -1.5 ? [0, -0.4, 1.7] : g === 'm' ? [-14.2, -1.6, 1.2] : g === 's' ? [10.6, SY, 1.55] : [FP[0], FP[1], 1.6]; } } else if (S.taken >= C.LAST_ONE) { } else if (S.buys < 3 || gearTip() || (st > 3 && riding()) || st === 4 && !S.tr || performance.now() - actAt > 14000 && actAt) {
        const g = gearTip() ? 'g' : rich() && !riding() && !S.raw && !S.bowl ? 'b' : C.goal(S), y1 = -S.z;
        tg = g; if (g === 'b' || inside && rich()) q = inside ? null : [0, 1.3, 2.3]; else if (g !== null) { hit = aim === g; q = S.z < -3 ? [0, -0.4, 1.7] : g === 'm' ? [-13.9, clamp(y1, -5, 1), 1.9] : g === 's' ? [10.6, SY, 1.55] : g === 'hill' ? C.atHill(S) ? null : [-13.4, -2.6, 2.6] : g === 'bay' ? C.atBay(S) ? null : [B.map.bay[0], -B.map.bay[1], 1.4] : g === 'g' ? [B.crank.x, -B.crank.z, 1.75] : g === 'c' ? [carI.x, -carI.z, Math.hypot(S.x - carI.x, S.z - carI.z) < 5 ? 2.0 : 3.6] : [mpos(g)[0], mpos(g)[1], mpos(g)[2] + (S.m[g].n ? 1.0 : 0.55) + (S.m[g].k > 2 ? 0.5 : 0)]; }
      }
      { const see = !cut && !paused && !fin.on && aim !== null && aim !== 'car' && !riding(); glow(cut || paused ? null : see ? aim : tg, now, see, cut || paused ? null : tg); } const far = false; W.arrow.visible = false; if (cut || hit) q = null; const G2 = $('guide'); if (!q || paused || now - (me.big || -9) < 0.15) { if (G2.style.display !== 'none') G2.style.display = 'none'; } else { v.set(q[0], q[1], q[2]).project(cam); let gx = v.x, gy = v.y, back = v.z > 1; if (back) { gx = -gx; gy = -gy; } const out = back || Math.abs(gx) > 0.86 || Math.abs(gy) > 0.78; let rot = 0; if (out) { if (back && Math.abs(gx) < 0.3) gx = gx < 0 ? -1 : 1; const m = Math.max(Math.abs(gx) / 0.86, Math.abs(gy) / 0.6, back ? 1 : 0); gx /= m || 1; gy /= m || 1; if (back) { gx = Math.sign(gx) * 0.86; gy = 0; } rot = Math.atan2(-gy * vh, gx * vw) - Math.PI / 2; } const bo = 12 * Math.sin(now * 6), px = (gx + 1) * vw / 2 + (out ? -Math.sin(rot) * bo : 0), py = (1 - gy) * vh / 2 + (out ? Math.cos(rot) * bo : bo - 40 * ui); G2.style.display = ''; G2.style.transform = 'translate(' + (px / ui).toFixed(1) + 'px,' + (py / ui).toFixed(1) + 'px) translate(-50%,-50%) rotate(' + rot.toFixed(2) + 'rad)'; } }

    // 김
    let q = 0; for (const p of W.puffs) { if (p.t >= 1) continue; p.t += dt / p.l; if (p.t >= 1) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; W.pA.setXYZW(q, p.x, p.y, p.z, p.s * (0.6 + p.t)); W.pC.setXYZW(q++, p.r, p.g, p.b, p.a * (1 - p.t)); }
    W.pg.instanceCount = q; W.pm.visible = q > 0; if (q) for (const a of [W.pA, W.pC]) { a.clearUpdateRanges(); a.addUpdateRange(0, q * 4); a.needsUpdate = true; }

    // 글자
    coinIn -= dt; if (coins > 0 && coinIn <= 0) { coins = 0; coinIn = 0.28; const e = $('money'); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
    for (let i = fx; i < FIX; i++) off(labs[i]);
    for (let i = FIX; i < labs.length; i++) { const L = labs[i]; if (L.t >= L.l) { off(L); continue; } L.t += dt; const u = L.t / L.l; place(L, L.x, L.y, L.z + ease(Math.min(1, u)) * 0.45, u > 0.7 ? +clamp((1 - u) / 0.3, 0, 1).toFixed(2) : 1, u < 0.12 ? 0.6 + u * 4.2 : 1.1 - Math.min(0.1, u - 0.12)); }
    shown += (S.money - shown) * Math.min(1, dt * 12); if (Math.abs(S.money - shown) < 1) shown = S.money;
    const hc = C.hand(S), ride = riding(); setT('money', fullWon(shown) + '원'); { const q = me.rt = me.rt || { t: now, s: S.sold, v: 0 }; if (now - q.t > 0.5 || now < q.t) { const r = (S.sold - q.s) / Math.max(0.1, now - q.t); q.v = r < 0 ? 0 : q.v ? q.v + (r - q.v) * 0.25 : r; q.t = now; q.s = S.sold; } setT('rate', st > 4 && !paused && !fin.on && q.v >= 1 ? '1초에 ' + comma(q.v) + '그릇' : ''); } setT('time', paused ? mm(S.t) : ''); setT('lh', !ride && S.bowl ? big(S.bowl) + ' / ' + big(hc.carry) : ''); setT('rh', ride ? big(S.car.n) + ' / ' + big(d.carry) : S.raw ? big(S.raw) + ' / ' + big(hc.raw) : '');
    const k = hover ? (S.money >= info(hover).cost && !info(hover).lock ? 'on' : 'no') : fin.on ? (aim !== null && can(aim) ? 'on' : '') : doing(1) || doing(2) ? 'on' : ''; me.miss = Math.max(0, me.miss - dt); if ($('dot').dataset.k !== k) { $('dot').dataset.k = k; $('dot').className = k; } const dv = ride ? 'hidden' : ''; if ($('dot').style.visibility !== dv) $('dot').style.visibility = dv; const tip = fin.on && 0 && (S.buys < 2 && st === 1 || st === 4 && !S.tr && aim === 'c') && !ride && aim !== null && can(aim) && !mouse && !hover ? '' : 'none'; if ($('tip').style.display !== tip) $('tip').style.display = tip; const hd = tip === '' && typeof aim === 'number' && S.m[aim] && S.m[aim].n > 0 && !S.m[aim].done && !S.raw; $('tip').classList.toggle('hold', !!hd);
    viewmodel(dt);
  }
  /* 화살표가 가리키는 물건의 테두리를 빛낸다. 같은 모양을 조금 부풀려 뒷면만 그린다 */
  const hlM = new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: 0.01 }, a: { value: 1 }, k: { value: new T.Color('#19f0d8') } }, vertexShader: 'uniform float w; uniform float a; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); vec2 d = normalize(n.xy + 1e-5); p.xy += d * vec2(w / a, w) * p.w; gl_Position = p; }', fragmentShader: 'uniform vec3 k; void main(){ gl_FragColor = vec4(k, 1.); }' });
  const shells = new Map(); let lit = null;
  const zone = new T.Mesh(new T.RingGeometry(1.35, 1.95, 48), new T.MeshBasicMaterial({ color: '#19f0d8', transparent: true, opacity: 0.85, depthWrite: false })); zone.position.z = 0.06; zone.visible = false; W.S.add(zone);
  const doorHi = new T.Group(); { const m = new T.MeshBasicMaterial({ color: '#19f0d8' }); for (const [w, h, x, z] of [[0.14, 3.2, -2.36, 1.6], [0.14, 3.2, 2.36, 1.6], [4.86, 0.14, 0, 3.2]]) { const b = new T.Mesh(new T.BoxGeometry(w, 0.06, h), m); b.position.set(x, 1.84, z); doorHi.add(b); } } doorHi.visible = false; W.S.add(doorHi);
  function shell(g) { let l = shells.get(g); if (l) return l; l = []; g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.castShadow && !L.MACH[3].sp.some(s => s.nood === o) && !L.MACH[5].sp.some(s => s.nood === o) && o.geometry.attributes.normal && !o.morphTargetInfluences) l.push(o); }); l = l.map(o => { const m = new T.Mesh(o.geometry, hlM); m.frustumCulled = o.frustumCulled; m.visible = false; o.add(m); return m; }); shells.set(g, l); return l; }
  const CA = new T.Color('#ffe23a'), CG = new T.Color('#19f0d8'); function glow(g, now, see, tg) { hlM.uniforms.k.value = see ? CA : CG; zone.material.color.copy(see ? CA : CG);
    const st = S.stage, o = g === null ? null : typeof g === 'number' ? mach(g).g : g === 's' || g === 'bay' ? st < 3 ? W.counterA : L.stands[st === 3 ? 0 : 1] : g === 'c' ? L.trucks[0].g : g === 'g' ? L.crank : g === 'm' || g === 'hill' ? W.mount : null; doorHi.visible = tg === 'b' && S.z > -1.6;
    if (o !== lit) { if (lit) for (const m of shell(lit)) m.visible = false; lit = o; if (o) for (const m of shell(o)) m.visible = true; }
    hlM.uniforms.w.value = (see ? 0.019 : 0.013) + 0.004 * Math.sin(now * 6); hlM.uniforms.a.value = cam.aspect;
    zone.visible = g === 'bay' || g === 'hill' || g === 'm'; if (zone.visible) { const p = g === 'bay' ? [B.map.bay[0], -B.map.bay[1]] : g === 'hill' ? [-11.6, -2.6] : [-13.2, clamp(-S.z, -3.5, 0)]; zone.position.x = p[0]; zone.position.y = p[1]; zone.scale.setScalar((g === 'm' ? 0.55 : 1) * (1 + 0.08 * Math.sin(now * 6))); }
  }
  // 공장을 연 뒤 2분 동안, 기어를 몇 번 돌려 볼 때까지 화살표가 기어를 가리킨다. 그 뒤 한참 손을 놓았을 때도 레미콘보다 기어가 먼저다
  const gearTip = () => S.stage > 4 && !riding() && !S.raw && !S.bowl && ((S.gr || 0) < 4 && S.t - (S.stageT[5] || 0) < 120 || performance.now() - actAt > 14000 && actAt > 0 && !rich());
  const rich = () => { const n = C.nextStage(S); return !!n && S.money >= n.cost || C.shop(S).some(o => S.money >= o.cost); };
  const carAt2 = (f, s, z) => { const k = Math.cos(carI.a), n = Math.sin(carI.a); return [carI.x + k * f - n * s, -carI.z + n * f + k * s, z]; };

  /* ---- 끝 장면: 산이 다 비고 봉지 하나가 남는다. 처음의 작은 냄비로 끓여, 처음 온 손님과 나눠 먹는다 ---- */
  // step 0 봉지 줍기 → 1 냄비에 넣기 → 2 끓는 중 → 3 다 끓음 → 4 그릇 듦 → 5 나눠 먹는다(카메라가 올라간다) → 6 새 산이 떨어진다
  function finStart() { fin.on = true; fin.step = S.fin || 0; if (fin.step === 2) fin.step = 1; if (fin.step > 4) fin.step = 4; fin.t = 0; crowd.forEach(c => { if (c.on && c.st === 0) c.st = 2; }); S.raw = S.bowl = S.counter = 0; if (cut) endCut(); call = null; if (S.car) { const c = S.car, K = B.map.park; /* 차가 냄비를 막고 서 있으면 끝낼 수 없으므로 언제나 주차 자리로 보낸다 */ if (c.on || Math.hypot(S.x - K[0], S.z - K[1]) < 3.2) { const o = $('fade').style; o.transition = 'none'; o.opacity = 1; setTimeout(() => { o.transition = ''; o.opacity = 0; }, 120); S.x = 0.4; S.z = 1.2; me.yaw = Math.PI; me.pitch = 0.02; } c.x = K[0]; c.z = K[1]; c.a = Math.PI; c.on = false; c.n = 0; c.t = 0; c.sp = 0; c.done = false; } for (const h of S.mates) h.n = 0; Snd.engine(null); for (const p of S.m) { p.n = 0; p.done = false; p.t = 0; } S.q.length = 0; const s = W.spots[0]; s.cup.visible = true; s.pot.visible = false; s.drop = 1; s.g.visible = true; note('마지막 봉지', 1); save(); }
  const finCan = id => id === 'm' ? fin.step === 0 : id === 's' ? fin.step === 4 : fin.step === 1 || fin.step === 3;
  function finAct(id) {
    if (!finCan(id)) return false;
    if (id === 'm') { fin.step = 1; Snd.play('grab', 1); } else if (id === 's') { fin.step = 5; fin.t = 0; Snd.play('put'); mouse = false; }
    else if (fin.step === 1) { fin.step = 2; fin.t = 0; me.split = 0; W.spots[0].wait = 0.52; me.rn = 1; me.tg = [FP[0], FP[1], 1.02]; Snd.play('rip'); } else { fin.step = 4; Snd.play('take', 3); toss(P.bowl, FP[0], FP[1], 1.1, hL, 0.2, 0.3); }
    S.fin = fin.step; if (fin.step < 5) save(); return true;
  }
  function finWalk(dt) { const l = Math.hypot(S.mv.x, S.mv.z); if (l > 0 && !fin.cine) { const g = 7 * dt / l; C.walk(S, S.x + S.mv.x * g, S.z + S.mv.z * g); } }
  function finHands(dt) {
    L.cargo(false, S, 0); const bx = Math.sin(me.bob) * 0.012, bz = Math.abs(Math.cos(me.bob)) * 0.016; W.hands[0].g.visible = W.hands[1].g.visible = !fin.cine; if (fin.cine) { for (const k in VP) VP[k].flush(); return; }
    if (me.split < 1) rip(me.split, bz, dt);
    else { const h = fin.step === 1 || fin.step === 4; if (fin.step === 1) VP.rawPack.add(bx, 0.95, -0.36 + bz, 0.85, 0, 0.5); if (fin.step === 4) VP.bowl.add(bx, 0.95, -0.42 + bz, 0.95, 0.4); setHand(W.hands[0], pose.l, h ? [-0.2 + bx, 0.86, -0.4 + bz] : [-0.4 + bx, 0.78, -0.5 + bz], h ? [0, 0.3, 1] : [0.9, 0, 0.45], h ? [0.6, 0.8, 0] : [0.25, 1, 0.12], 0, dt); setHand(W.hands[1], pose.r, h ? [0.2 + bx, 0.86, -0.4 + bz] : [0.4 + bx, 0.78, -0.5 + bz], h ? [0, 0.3, 1] : [-0.9, 0, 0.45], h ? [-0.6, 0.8, 0] : [-0.25, 1, 0.12], 0, dt); }
    for (const k in VP) VP[k].flush();
  }
  function finDraw(dt, now) {
    if (!paused) fin.t += dt; const s = W.spots[0], st = fin.step;
    if (st < 5) { // 작은 냄비 하나
      s.g.visible = true; s.drop = Math.max(0, s.drop - dt * 1.4); const dz = s.drop ** 2 * 9; if (s.fell && !dz) { W.burst(FP[0], FP[1], 0.15, 16, [1, 0.95, 0.82]); Snd.play('put'); } s.fell = dz > 0; s.g.position.set(FP[0], FP[1], dz); s.g.scale.setScalar(1); s.body.position.z = 0.655; s.body.scale.setScalar(0.62 * (aim === 0 && finCan(0) ? 1.05 : 1)); s.k = 0.62; s.bz = 0.655; cookLook(s, st === 2 || st === 3 ? 1 : 0, fin.t / 6, st === 3, 1, FP[0], FP[1], now, dt); s.flame.visible = st === 2; s.flame.position.z = 0.635; s.flame.scale.setScalar(0.8 + 0.1 * Math.sin(now * 28));
      if (st === 2 && fin.t > 6) { fin.step = 3; Snd.play('done'); }
      s.ring.visible = st === 2 || st === 3; if (s.ring.visible) { s.ring.position.set(0, 0, 1.4); s.ring.quaternion.copy(cam.quaternion); s.ring.scale.setScalar(0.4); s.arc.geometry.setDrawRange(0, Math.ceil((st === 3 ? 1 : Math.min(1, fin.t / 6)) * 40) * 6); s.arc.material = W.ringMat[st === 3 ? 1 : 0]; fixed('1', FP[0], FP[1], 1.4, ''); }
      if (st === 0) { P.rawPack.add(-14.2, -1.6, 0.55 + 0.1 * Math.sin(now * 2), 1.5, now * 0.8, 0.7); if (Math.random() < dt * 5) W.puff(-14.2 + (Math.random() - 0.5), -1.6 + (Math.random() - 0.5), 0.3, 0, 0, 0.6, 0.16, 1.2, 0.8, [1, 0.88, 0.4]); }
      ham.add(11.95, SY, 0.36, Math.atan2(-S.z - SY, S.x - 11.95), now * 0.3, st === 4 ? 1 : 5, W.seedOf(0, 3), 1); // 처음 온 손님이 혼자 기다린다
    } else { // 판매대에 마주 앉아 한 그릇을 나눠 먹는다
      fin.cine = true; s.g.visible = false; s.ring.visible = false; const an = fin.t > 5 ? 2 : fin.t > 1.6 ? 11 : 5; P.bowl.add(10.6, SY, 0.95, 1.15, 0.3); if (Math.random() < dt * 8) W.puff(10.6, SY, 1.25, 0, 0, 0.5, 0.2, 1.8, 0.55); ham.add(11.6, SY, 0.36, Math.PI, now * 0.5, an, W.seedOf(0, 3), 1); if (!TALE.dozing(fin.t)) ham.add(9.6, SY, 0.2, 0, now * 0.5 + 0.4, an, W.seedOf(3, 9), 0);
      if (fin.t > 5 && Math.random() < dt * 3) W.puff(10.6 + (Math.random() - 0.5) * 2, SY + Math.random() - 0.5, 2, 0, 0, 0.9, 0.2, 1.4, 0.9, [1, 0.5, 0.6]);
      TALE.ending(fin.t, now); document.body.classList.toggle('tale', !ended); $('skip').style.display = 'none';
      if (fin.step === 5 && fin.t > TALE.END) { fin.step = 6; fin.drop = 1; W.mount.visible = true; W.mount2.bag.value = 1; W.mount2.tex.repeat.setScalar(1); W.mount.scale.setScalar(1); W.mount.position.z = 62; }
      if (fin.step === 6) { const u = fin.t - TALE.END; if (u < 0.9) W.mount.position.z = 62 * (1 - (u / 0.9) ** 2); else if (fin.drop === 1) { fin.drop = 2; W.mount.position.z = 0; W.mSign.write(comma(B.first)); Snd.play('quake'); shake = 9; for (let i = 0; i < 14; i++) W.burst(-14.4 - Math.random() * 2, -11 + i * 1.4, 0.4, 9, [1, 0.8, 0.5]); } if (u > 3.6 && !ended) finish(); }
    }
  }
  const TP = [-3.6, -4.3]; function titleCam(now) { if (!document.body.classList.contains('cine')) document.body.classList.add('cine'); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); } const a = 0.12 * Math.sin(now * 0.22); cam.position.set(TP[0] + 4.6 * Math.cos(a) , TP[1] - 0.2 + 4.6 * Math.sin(a), 1.15); cam.lookAt(TP[0] - 3, TP[1] + 0.35, 2.15); cam.updateMatrixWorld(); }
  function titleSet(dt, now) { for (const o of L.trucks) { o.g.visible = false; if (o.ring) o.ring.visible = false; } const x = TP[0], y = TP[1]; ham.add(x, y - 0.95, 0, 0.1, now * 0.6, 12, W.seedOf(3, 9), 0); P.bowl.add(x + 0.66, y - 0.93, 0.56, 1.35, 0.3); ham.add(x - 0.5, y + 1.35, 0, -0.12, now * 0.8 + 0.3, 2, W.seedOf(0, 3), 1); ham.add(x - 2.1, y + 2.3, 0, -0.2, now * 0.7, 2, W.seedOf(5, 4), 1); ham.add(x - 2.2, y - 2.4, 0, 0.2, now * 0.62 + 0.5, 2, W.seedOf(6, 12), 1); if (Math.random() < dt * 10) W.puff(x + 0.66 + (Math.random() - 0.5) * 0.3, y - 0.93 + (Math.random() - 0.5) * 0.3, 0.86, 0, 0, 0.5, 0.18, 1.7, 0.6); }
  function finCam(dt) { // 나눠 먹는 둘은 앞에, 새 산은 뒤에
    if (!W.cine) { W.cine = true; W.posts.visible = false; if (W.belts) W.belts.visible = false; for (const o of L.trucks) o.g.visible = false; document.body.classList.add('cine'); }
    if (!paused) fin.a = clamp((fin.t - 4.2) / 5, 0, 1); const k = fin.a * fin.a * (3 - 2 * fin.a), j = SET.shake ? shake * 0.02 * Math.sin(shake * 21) : 0; shake = Math.max(0, shake - dt * 3); const f = 46 - 8 * k; if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.set(lerp(10.6, 16.4, k), lerp(-4.1, -5.0, k), lerp(1.75, 2.5, k) + j); cam.lookAt(lerp(10.6, 5.0, k), lerp(SY, -0.4, k), lerp(1.2, 3.6, k)); cam.updateMatrixWorld(); TALE.finCam(fin.t); }

  /* ---- 화면 크기와 품질 ---- 저절로: 느리면 낮추고, 넉넉하면 천천히 되돌린다 */
  let level = 0; const dprs = [2, 1.25, 1, 0.75]; R.autoClear = false; R.info.autoReset = false;
  let ui = 1; function size() { vw = innerWidth; vh = innerHeight; ui = clamp(Math.min(vh / 900, vw / 1300), 0.55, 2.6); document.documentElement.style.setProperty('--u', ui.toFixed(3)); R.setPixelRatio(Math.min(devicePixelRatio || 1, dprs[level])); R.setSize(vw, vh, false); cam.aspect = W.vcam.aspect = vw / vh; cam.updateProjectionMatrix(); W.vcam.updateProjectionMatrix(); W.vcam.updateMatrixWorld(); }
  addEventListener('resize', size); size();
  let good = 0, wait = 20, raised = -99; function quality(l) { level = l; W.sun.castShadow = l < 2; size(); }
  const qn = () => { $('qua').textContent = '그림 ' + ['자동', '좋게', '가볍게'][SET.q]; }; if (SET.q) quality(SET.q === 1 ? 0 : 3); qn();

  /* ---- 돌리기: 계산은 일정한 칸으로, 그리기는 화면에 맞춰 ---- */
  $('qua').onclick = () => { SET.q = (SET.q + 1) % 3; quality(SET.q === 2 ? 3 : 0); slow = seen = good = 0; qn(); keep(); };
  let last = performance.now(), acc = 0, slow = 0, seen = 0, saveIn = 5, lastSold = -1, idle = 0;
  const perf = { ms: [], cpu: [] };
  function frame(t) {
    requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; if (raw <= 0) return;
    const c0 = performance.now(); let dt = raw;
    if (raw > 1) { if (!paused && !S.over) { S.mv.x = S.mv.z = S.mv.go = S.mv.turn = 0; const n = Math.floor(Math.min(raw, B.hiddenCap) / B.tick); for (let i = 0; i < n; i++) C.step(S, B.tick); S.ev.length = 0; reseat(); } dt = 0.016; } // 숨겼다가 돌아왔다
    dt = Math.min(dt, 0.1);
    if (!paused && !cut) { input(dt); acc += dt; while (acc >= B.tick) { if (S.over) finWalk(B.tick); else { const c = S.car; if (c) { carI.px = c.x; carI.pz = c.z; carI.pa = c.a; } C.step(S, B.tick); } acc -= B.tick; } }
    // 계산 칸 사이를 메워 부드럽게 걷는다
    
    { const c = S.car; if (c) { const k = paused ? 1 : acc / B.tick; let da = c.a - carI.pa; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; if (Math.hypot(c.x - carI.px, c.z - carI.pz) > 2) { carI.px = c.x; carI.pz = c.z; carI.pa = c.a; da = 0; } carI.x = carI.px + (c.x - carI.px) * k; carI.z = carI.pz + (c.z - carI.pz) * k; carI.a = carI.pa + da * k; } }
    Snd.hold(paused); events(); if (cut) cutCam(paused ? 0 : dt); else if (title && !ended) titleCam(t / 1000); else if (!fin.cine) camera(S.x, S.z, dt); else finCam(dt); look(); draw(dt, t / 1000);
    { let b = 0, g = 0; if (!paused && !fin.on) { for (let i = 0; i < S.m.length; i++) { const p = S.m[i]; if (!p.n || p.done) continue; const q = mpos(i), k = 1 - Math.hypot(q[0] - S.x, q[1] + S.z) / (p.k > 2 ? 11 : 6); if (k > b) { b = k; g = p.k > 2; } } if (riding() && S.car.n && !S.car.done) { b = Math.max(b, 0.55); g = 1; } } hear = paused ? Math.max(0, hear - raw) : 0; Snd.amb(dt, b, g, paused && !hear ? 0 : fin.on ? 7 : S.stage); }
    R.info.reset(); R.clear(); R.render(W.S, cam); if (W.VM.visible) { R.clearDepth(); R.render(W.VM, W.vcam); }
    if (perf.on) { perf.ms.push(raw * 1000); perf.cpu.push(performance.now() - c0); }
    if (raw < 0.5) { slow += raw; if (++seen === 120) { const a = slow / seen; if (!perf.lock && !SET.q) { if (a > 0.021) { good = 0; if (level < 3) { if (t / 1000 - raised < 20) wait = Math.min(300, wait * 2); quality(level + 1); } } else if (level && a < 0.0178 && (good += slow) > wait) { good = 0; raised = t / 1000; quality(level - 1); } } slow = seen = 0; } }
    if ((saveIn -= raw) <= 0) { saveIn = 5; if (!paused) { const w = C.heal(S); if (w.length) note('고침', w.join(' ')); if (S.sold !== lastSold) { lastSold = S.sold; idle = 0; } else if ((idle += 5) === 180) note('멈춤', { raw: S.raw, bowl: S.bowl, counter: S.counter, q: S.q.length }); save(); } }
  }
  $('cv').addEventListener('webglcontextlost', e => { e.preventDefault(); save(); if (!ended) stop(); if (document.pointerLockElement) document.exitPointerLock(); note('그림', '잃음'); oops('그림이 잠깐 끊겼어요. 하던 곳은 저장해 두었어요'); });
  { let i = 0; const ids = ['cup'].concat(B.upgrades.map(u => u.id).filter(k => k !== 'cup'), '#2', '#3', '#4', '#5'), go1 = () => { if (cut) return setTimeout(go1, 300); const c0 = performance.now(); if (i < ids.length) { const k = ids[i++]; try { PIC[k] = PIC[k] || L.pic(k); } catch (e) { note('오류', '그림 ' + k + ' ' + e.message); } pics++; } else if (!Z.idle()) return; const ms = performance.now() - c0; setTimeout(go1, i < ids.length ? Math.max(60, Math.min(900, ms > 25 ? ms * 7 : 60)) : 220); }; setTimeout(go1, 300); } // 처음 볼 때 멈칫하지 않게
  addEventListener('pagehide', onhide); document.addEventListener('visibilitychange', () => { Snd.sleep(document.hidden); if (document.hidden) save(); slow = seen = 0; });
  window.__g = { TAG, L0: L, menuAt: id => menuPos(cards.find(c => c.id === id)), tryBuy: id => tryBuy(cards.find(c => c.id === id)), get S() { return S; }, W, me, perf, crowd, held, get level() { return level; }, get aim() { return aim; }, get hover() { return hover && hover.id; }, get paused() { return paused; }, set(o) { Object.assign(S, o); C.refresh(S); }, cards: () => cards, info, menuPos, K, L, save, note, fin, Z, get cut() { return cut; }, endCut() { if (cut) endCut(); }, get log2() { return LOG; }, carI, C, get ended() { return ended; } };
  // 처음 보일 때 멈칫하지 않게, 시작 전에 모든 것을 한 번 그려 둔다
  { const all = []; for (const sc of [W.S, W.VM]) sc.traverse(o => { all.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); for (const k in P) P[k].m.count = 1; for (const k in VP) VP[k].m.count = 1; W.VM.visible = true; ham.begin(); for (let i = 0; i < 4; i++) { ham.LD[0] = i === 0 ? 99 : 0; ham.LD[1] = i <= 1 ? 99 : 0; ham.LD[2] = i <= 2 ? 99 : 0; ham.add(3 + i, 0, 0, 0, 0, 5, 1, 1); } ham.end(); for (const [o] of all) { o.visible = true; if (o.geometry && o.geometry.instanceCount === 0) o.geometry.instanceCount = 1; } R.compile(W.S, cam); R.compile(W.VM, W.vcam); const y0 = me.yaw, px = new Uint8Array(4), gl = R.getContext(); for (let i = 0; i < 4; i++) { me.yaw = y0 + i * TAU / 4; camera(2, 3.5, 0); R.clear(); R.render(W.S, cam); R.render(W.VM, W.vcam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } me.yaw = y0; for (const [o, v, f] of all) { o.visible = v; o.frustumCulled = f; } }
  for (const id of ['rst', 'snd', 'shk', 'qua']) $(id).style.visibility = ''; $('go').disabled = false;
  if (S.ended) { S.over = true; fin.on = true; fin.step = 6; fin.t = 30; fin.drop = 2; fin.a = 1; fin.cine = true; crowd.forEach(c => { c.on = false; }); ended = true; $('et').innerHTML = '라면을 너무 많이<br>발주했어!'; $('ea').textContent = mm(S.t); $('eb').textContent = comma(B.mountain) + '그릇'; $('ec').textContent = won(S.earned) + '원'; $('end').style.display = 'flex'; }
  performance.mark('미리그림'); show(); requestAnimationFrame(t => { last = t; frame(t + 1); }); perf.ready = performance.now();
})();