/* 이야기 장면. 게임이 멈춘 동안 카메라와 햄스터만 움직인다. 누르면 다음 장면으로 넘어간다 */
window.makeStory = function (X) {
  const { T, W, L, Snd, A, B, SY, comma } = X, { ham, P, cam } = W, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, lerp = (a, b, t) => a + (b - a) * t, rr = v => (Math.random() - 0.5) * v;
  const ME = W.seedOf(3, 9), KID = W.seedOf(0, 3), MAN = W.seedOf(5, 14), WH = [W.seedOf(5, 4), W.seedOf(6, 12), W.seedOf(1, 7), W.seedOf(4, 18), W.seedOf(2, 5), W.seedOf(7, 11), W.seedOf(3, 20)];
  /* 전화기 */
  const c = document.createElement('canvas'); c.width = 560; c.height = 960; const G = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const ph = new T.Group(); ph.visible = false; W.S.add(ph); { const r = A.rbox; const m = W.imesh(W.build([[r(0.64, 0.07, 1.1, 0.06), '#3a3634', 0], [r(0.66, 0.05, 1.12, 0.06), '#ff7a2b', [0, 0.022, 0]]]), false, false, ph); m.frustumCulled = false; const s = new T.Mesh(new T.PlaneGeometry(0.58, 0.58 * 960 / 560), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.rotation.x = Math.PI / 2; s.position.y = -0.037; ph.add(s); }
  let phKey = ''; const pic = W.packPic;
  function phone(num, done, press) {
    const key = num + '|' + done + '|' + press; if (key === phKey) return; phKey = key; const g = G, box = (x, y, w, h, r, f, l) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); if (l) { g.lineWidth = l; g.strokeStyle = '#3a1a0a'; g.stroke(); } }, t = (s, x, y, z, f, font, max) => { g.font = z + 'px ' + (font || 'BHS'); const w = g.measureText(s).width; if (max && w > max) g.font = z * max / w + 'px ' + (font || 'BHS'); g.fillStyle = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    g.fillStyle = '#fff3da'; g.fillRect(0, 0, 560, 960); g.fillStyle = '#ff7a2b'; g.fillRect(0, 0, 560, 118); t('라면 주문', 280, 62, 58, '#fff8e8');
    box(90, 150, 380, 270, 26, '#ffffff', 7); g.save(); g.translate(280, 286); g.rotate(-0.07); box(-86, -102, 172, 204, 14, '#ff7a2b', 7); box(-86, -102, 172, 34, 10, '#e0402a', 0); g.beginPath(); g.ellipse(0, 26, 62, 46, 0, 0, 7); g.fillStyle = '#fff8e8'; g.fill(); g.lineWidth = 9; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-24 + i * 16, 26, 14, 0.4, 5.6); g.strokeStyle = i & 1 ? '#ffc23c' : '#ffd977'; g.stroke(); } t('라면', 0, -40, 50, '#fff8e8'); g.restore();
    t('몇 개 살까요?', 280, 466, 42, '#8a5227', 'DH'); box(40, 500, 480, 130, 22, '#ffffff', 7); t(num === '' ? ' ' : comma(+num) + '개', 280, 568, 92, num.length > 5 ? '#e0402a' : '#3a1a0a', 'BHS', 440);
    for (let i = 0; i < 3; i++) box(56 + i * 154, 654, 138, 92, 20, press && i === 1 ? '#ffb01f' : '#f3dfb4', 5); t('1', 125, 702, 56, '#3a1a0a'); t('0', 279, 702, 56, '#3a1a0a'); t('3', 433, 702, 56, '#3a1a0a');
    box(56, 780, 448, 128, 30, done ? '#59c21f' : '#ff7a2b', 7); t(done ? '주문 완료!' : '주문하기', 280, 846, 62, '#fff8e8'); tex.needsUpdate = true;
  }
  const FW = new T.Vector3(), RT = new T.Vector3(), UP = new T.Vector3();
  function holdPhone(x, y, d, roll) { ph.visible = true; cam.matrixWorld.extractBasis(RT, UP, FW); ph.position.copy(cam.position).addScaledVector(FW, -d).addScaledVector(RT, x).addScaledVector(UP, y); ph.quaternion.copy(cam.quaternion); ph.rotateX(-Math.PI / 2); ph.rotateY(roll || 0); }
  /* 졸면서 누르기: 상자 위에 전화기를 놓고 그 뒤에 앉아 꾸벅거린다. 숫자가 하나 늘 때마다 발이 화면을 누른다 */
  const TC = new T.Camera(), ZZ = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '104px BHS'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#3a1a0a'; g.strokeText('Z', 64, 68); g.fillStyle = '#fff8e8'; g.fillText('Z', 64, 68); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthTest: false, toneMapped: false })); s.visible = false; s.renderOrder = 9; W.S.add(s); return s; });
  const quiet = () => { ph.visible = false; ph.scale.setScalar(1); ZZ.forEach(s => { s.visible = false; }); };
  function doze(x, y, z, yaw, t, now, asleep, guest) {
    const a = yaw + (asleep ? 0.07 * Math.sin(now * 1.7) : 0), fx = Math.cos(yaw), fy = Math.sin(yaw), q = clamp((t - (SHOTS.pt === undefined ? -9 : SHOTS.pt) + 0.09) / 0.32, 0, 0.999), at = (f, s, h) => [x + fx * f - fy * s, y + fy * f + fx * s, z + h];
    ham.add(x, y, z, a, SHOTS.n > 0 ? q : 0, asleep ? 15 : 16, ME, guest); { const b = at(0.86, -0.40, 0); P.box.add(b[0], b[1], b[2], 0.52, yaw); }
    const p = at(0.86, -0.36, 0.60); ph.visible = true; ph.scale.setScalar(0.6); ph.position.set(p[0], p[1], p[2]); TC.up.set(0, 0, 1); TC.position.set(p[0] + fx * 0.8, p[1] + fy * 0.8, p[2] + 1.0); TC.lookAt(p[0], p[1], p[2]); ph.quaternion.copy(TC.quaternion); ph.rotateX(-Math.PI / 2);
    ZZ.forEach((s, i) => { const u = (now * 0.45 + i / 3) % 1; s.visible = asleep; const w = at(0.05, 0.42 + 0.35 * u, 1.35 + 0.65 * u); s.position.set(w[0], w[1], w[2]); s.scale.setScalar(0.12 + 0.22 * u); s.material.opacity = Math.min(1, u * 5, (1 - u) * 3); });
  }
  const dozeCam = (x, y, z, yaw, t) => { const d = 3.5 - 0.05 * t, a = yaw + 0.12, c = Math.cos(yaw), s = Math.sin(yaw); look([x + Math.cos(a) * d, y + Math.sin(a) * d, z + 1.55], [x + c * 0.4 + s * 0.2, y + s * 0.4 - c * 0.2, z + 0.78], 38); };
  // 숫자가 저절로 늘어나는 차례: 때와 자릿수
  const typed = (t, first, zeros, at, gap) => { let n = 0; if (t > at[0]) n = 1; if (t > at[1]) n = 2; let q = at[2], g = gap; while (n >= 2 && n < zeros + 1 && t > q) { n++; q += g; g *= 0.86; } return { s: n ? first + '0'.repeat(n - 1) : '', end: q }; };
  let cap = null; const say = (s, who) => { const k = s ? (who || '') + '|' + s : ''; if (cap === k) return; cap = k; const e = document.getElementById('cap'); e.innerHTML = ''; if (s) { if (who) { const b = document.createElement('b'); b.textContent = who; e.append(b); } const q = document.createElement('span'); q.textContent = s; e.append(q); } e.style.display = s ? '' : 'none'; };
  const look = (p, q, f) => { cam.position.set(p[0], p[1], p[2]); cam.lookAt(q[0], q[1], q[2]); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); };
  const shakeBy = v => { cam.position.x += rr(v); cam.position.z += rr(v); cam.updateMatrixWorld(); };
  const mount = z => { W.mount.position.z = z; W.mount.visible = z < 200; };
  let last = '';
  const once = (id, f) => { if (!fired.has(id)) { fired.add(id); f(); } }; let fired = new Set();
  let hill = 1; const BOOM = [0.9, 1.8, 2.7]; // 2천만 개가 세 번에 나눠 쏟아진다
  const SHOTS = {
    /* 시작 */
    intro: [
      { l: 2.1, in: () => { L.mood(6, true); mount(400); }, cam: t => look([-1.5 + 0.12 * t, 5.0, 1.75], [0.9, 7.4, 1.0], 44), draw(t, now, dt) { ham.add(0.5, 6.75, 0, -2.2, now * 0.3, 5, ME, 0); once('g', () => Snd.play('bub')); say(t < 0.2 ? '' : '출출한데… 라면 열 개만 시켜 둘까?', '나'); } },
      { l: 3.8, cam: t => dozeCam(0.5, 6.75, 0, -2.2, t), out: quiet, draw(t, now, dt) {
        const q = typed(t, '1', 7, [0.3, 0.6, 1.2], 0.26), done = t > q.end + 0.3; const n = q.s.length; if (n !== SHOTS.n) { SHOTS.n = n; if (n) { Snd.play('tap'); SHOTS.pt = t; } } phone(q.s, done, t - (SHOTS.pt || 0) < 0.12 && n > 1);
        doze(0.5, 6.75, 0, -2.2, t, now, t > 1.0, 0); if (done) once('ok', () => Snd.play('sight')); say(t < 1.0 ? '1… 0…' : t < q.end + 0.3 ? '드르렁… 쿨… 쿨…' : '…쿨.', '나'); } },
      { l: 1.8, in: () => { L.mood(1, true); ph.visible = false; mount(400); W.mSign.write('10'); }, cam: t => look([2.6, -5.6, 1.5], [-6, -1.5, 1.7 + 0.25 * t], 50), draw(t, now, dt) { ham.add(-1.4, -3.5, 0, Math.PI - 0.25, now * 0.5, 6, ME, 0); say(t < 0.1 ? '' : '아침이다! 라면 왔으려나?', '나'); } },
      { l: 2.5, cam: t => { look([2.6, -5.6, 1.5], [-6, -1.5, 2.5 + 1.2 * sm(t)], 50); if (t > 0.9 && t < 2.6) shakeBy(0.16 * (2.6 - t)); }, draw(t, now, dt) { const u = t / 0.9; mount(u < 1 ? 70 * (1 - u * u) : 0); if (u >= 1) once('boom', () => { W.mSign.write(comma(B.first)); Snd.play('quake'); for (let i = 0; i < 14; i++) W.burst(-14.4 - Math.random() * 2, -11 + i * 1.4, 0.4, 9, [1, 0.8, 0.5]); }); const j = t > 0.9 ? Math.max(0, Math.sin((t - 0.9) * 5)) * Math.max(0, 1.6 - (t - 0.9)) * 0.5 : 0; ham.add(-1.4 + 0.5 * sm((t - 0.9) * 2), -3.5, j, Math.PI - 0.25, now * 0.6, t > 0.9 ? 1 : 6, ME, 0); if (t > 0.9 && t < 2.4) for (let i = 0; i < 26; i++) { const a = i * 2.4, k = (t - 0.9) * (1.2 + 0.3 * (i % 4)), r = 1.5 + 5 * k; P.rawPack.add(-11 + Math.cos(a) * r * 0.9, -2 + Math.sin(a) * r, Math.max(0.1, 4 + 5 * k - 9 * k * k + (i % 5) * 0.5), 1.2, a + k * 6, k * 7 + i); } say(t < 1.4 ? '' : '………어?', '나'); } },
      { l: 2.5, cam: t => look([-4.9 - 0.3 * t, -5.0, 1.3], [-9.6, -2.1, 2.2], 46), draw(t, now, dt) { ham.add(-7.0, -3.1, 0, Math.PI - 0.5, now * 0.7, 5, ME, 0); phone('10000000', true, false); holdPhone(0.62, -0.02, 1.9, 0.1); say(t < 1.3 ? '천만 개를… 발주했다고?' : '반품도 안 된대…', '나'); }, out: () => { ph.visible = false; } },
      { l: 3.2, cam: t => look([6.7, -4.3 + 0.1 * t, 1.7], [11.2, SY - 0.2, 1.05], 42), draw(t, now, dt) { const x = 13.8 - 1.9 * sm(t / 0.7); ham.add(x, SY, 0.36, Math.PI, now * (t < 0.7 ? 1.5 : 0.7), t < 0.7 ? 4 : t < 1.8 ? 5 : 2, KID, 1); say(t < 0.3 ? '' : t < 1.8 ? '킁킁… 저기요, 라면 한 그릇만 주세요!' : '한 그릇? …그래, 이거 다 팔아 버리자!', t < 1.8 ? '꼬마 손님' : '나'); } }
    ],
    2: [{ l: 3.6, cam: t => look([7.6, -3.9, 1.9], [12.0, SY - 0.1, 1.0], 44), draw(t, now) { ham.add(11.9, SY - 0.9, 0.36, Math.PI, now * 0.8, 2, KID, 1); for (let i = 0; i < 4; i++) ham.add(12.3 + (i & 1) * 0.8 + 3.2 * (1 - sm(t / (1 + 0.2 * i))), SY + 0.1 + i * 0.62, 0.36, Math.PI, now * (t < 1.2 ? 1.2 : 0.7) + i * 0.3, t < 1 + 0.2 * i ? 4 : 1, WH[i], 1); say(t < 0.4 ? '' : '아저씨! 친구들 데려왔어요!', '꼬마 손님'); } }],
    3: [{ l: 3.8, cam: t => look([3.4, -7.4, 3.2], [9.5 - 0.5 * t, -4.4, 0.8], 48), draw(t, now) { for (let i = 0; i < 16; i++) { const x = 19 + i * 1.15 - (i & 1) * 0.4 - 3.0 * t; ham.add(x, -4.0 - (i % 3) * 0.75, 0, Math.PI, now * 1.1 + i * 0.37, 4, WH[i % 7], 1); } ham.add(5.6, -5.2, 0, 0.3, now * 0.7, 1, KID, 1); say(t < 0.4 ? '' : '옆 동네까지 소문났대요! 저기 다 라면 손님이에요!', '꼬마 손님'); } }],
    4: [{ l: 3.6, cam: t => look([-1.6, -8.6, 2.2], [3.0, -4.2, 1.5], 46), draw(t, now) { ham.add(0.2, -6.4, 0, 0.85, now * 0.9, 1, KID, 1); ham.add(1.3, -7.0, 0, 1.1, now * 0.8 + 0.4, 2, WH[1], 1); say(t < 0.4 ? '' : t < 2.1 ? '우아아! 라면 끓이는 차다!' : '산까지 달리자. 꽉 채워서!', t < 2.1 ? '꼬마 손님' : '나'); } }],
    5: [{ l: 5.0, cam: t => look([9.7 + 0.08 * t, -6.0, 1.55], [12.3, -2.7, 1.0], 42), draw(t, now) { ham.add(12.2 + 2.4 * (1 - sm(t)), -3.1, 0, t < 1 ? Math.PI : -2.25, now * (t < 1 ? 1.1 : 0.6), t < 1 ? 4 : t > 3.4 ? 2 : 5, MAN, 1); for (let i = 0; i < 3; i++) P.box.add(13.5 + (i > 1 ? 0.3 : i * 0.75), -2.5, i > 1 ? 0.75 : 0.25, 1, 0.3 + i); say(t < 0.8 ? '' : t < 3.3 ? '저… 그 천만 개 배달한 사람인데요. 저도 한 그릇만…' : '하하, 두 그릇 드릴게요!', t < 3.3 ? '배달 아저씨' : '나'); } }],
    more: [
      { l: 3.2, in: () => { hill = 0; }, cam: t => look([0.6 + 0.15 * t, -7.3, 1.9 + 0.1 * t], [-12, -1.0, 3.2], 50), draw(t, now) { ham.add(-2.7, -5.6, 0, Math.PI - 0.4, now * 0.8, 2, ME, 0); ham.add(-3.3, -4.3, 0, Math.PI - 0.3, now * 0.9 + 0.3, 1, KID, 1); say(t < 0.4 ? '' : '역시 공장이야. 이러다 금방 끝나겠는데?', '나'); } },
      { l: 5.0, cam: t => look([9.7 + 0.08 * t, -6.0, 1.55], [12.3, -2.7, 1.0], 42), draw(t, now) { ham.add(12.2 + 4.2 * (1 - sm(t / 0.9)), -3.1, 0, t < 0.9 ? Math.PI : -2.25, now * (t < 0.9 ? 1.7 : 1.2), t < 0.9 ? 4 : 1, MAN, 1); once('h', () => Snd.play('horn')); say(t < 0.6 ? '' : t < 2.1 ? '사장님! 큰일 났어요!' : '아이쿠… 발주 실수로 2천만 개가 더 왔어요!', '배달 아저씨'); } },
      { l: 7.4, cam: t => { look([1.6 + 0.8 * sm(t / 3), -7.9, 2.3 + 0.3 * sm(t / 3)], [-12, -1.0, 3.0 + 0.7 * sm(t / 3)], 52 + 10 * sm(t / 3)); for (const a of BOOM) if (t > a && t < a + 0.7) shakeBy(0.2 * (a + 0.7 - t)); }, draw(t, now) {
        BOOM.forEach((a, i) => { if (t > a) once('b' + i, () => { hill = (i + 1) / 3; Snd.play('quake'); for (let j = 0; j < 14; j++) W.burst(-14.0 - Math.random() * 2, -11 + j * 1.4, 0.4 + i, 9, [1, 0.8, 0.5]); }); });
        if (t < 3.6) for (let i = 0; i < 90; i++) { const u = (t * 0.9 + i * 0.618) % 1, x = -7.5 - (i * 7.3 % 11), y = -9 + (i * 3.7 % 17); if (t < 0.9 && u > t * 0.9) continue; P.rawPack.add(x, y, 17 * (1 - u * u) + Math.max(0.2, (-x - 11) * 1.1), 1.9, i + u * 5, u * 7 + i); }
        const j = BOOM.reduce((s, a) => s + (t > a && t < a + 0.45 ? Math.sin((t - a) / 0.45 * Math.PI) * 0.5 : 0), 0); ham.add(-2.7, -5.6, j, Math.PI - 0.4, now * 0.8, t > 5.2 ? 2 : 1, ME, 0); ham.add(-3.3, -4.3, j * 0.8, Math.PI - 0.3, now * 0.9 + 0.3, 1, KID, 1);
        say(t < 0.5 ? '네에?!' : t < 3.5 ? '' : t < 5.2 ? '산이… 더 커졌어요.' : '…공장 사 두길 잘했다. 다 끓여 버리자!', t > 3.4 && t < 5.2 ? '꼬마 손님' : '나'); }, out: () => { hill = 1; } }],
    6: [{ l: 3.2, cam: t => look([0.6 + 0.2 * t, -7.3, 1.9 + 0.4 * t], [-12, -1.0, 3.6], 50), draw(t, now, dt) { ham.add(-2.7, -5.6, 0, Math.PI - 0.4, now * 0.8, 2, ME, 0); ham.add(-3.3, -4.3, 0, Math.PI - 0.3, now * 0.9 + 0.3, 1, KID, 1); for (let i = 0; i < 9; i++) ham.add(-6.2 - (i % 5) * 1.25, -4.9 + (i > 4 ? 2.2 : 0) + 0.3 * (i % 2), 0, now * 0.6 + i, now * 0.9 + i * 0.3, 2, WH[i % 7], 1); if (Math.random() < dt * 4) L.firework(-16 + Math.random() * 14, 6 + Math.random() * 10, 13 + Math.random() * 7); say(t < 0.4 ? '' : '오늘은 잔치다! 끝까지 다 끓여 버리자!', '나'); } }]
  };
  // 끝: 마지막 한 그릇. t 는 나눠 먹기 시작한 뒤의 초
  const END = 16.4, DZ = [9.0, SY - 1.6, 0, -1.9], dozing = t => t > 10.2 && t < END, finCam = t => { if (dozing(t)) dozeCam(DZ[0], DZ[1], DZ[2], DZ[3], t - 10.2); }; function ending(t, now, wide) {
    if (t < 1.4) say(''); else if (t < 3.6) say('이게 마지막 한 그릇이에요?', '꼬마 손님'); else if (t < 6.2) say('응. 그래서 제일 맛있을 거야.', '나'); else if (t < 8.6) say('내일부터는 뭐 할 거예요?', '꼬마 손님'); else if (t < 10.8) say('글쎄… 내 야식이나 딱 한 개 시켜 볼까?', '나');
    if (t > 10.2 && t < END) { const u = t - 10.2, q = typed(u, '1', 7, [0.5, 1.7, 2.1], 0.4), done = u > q.end + 0.35, n = q.s.length; if (n !== SHOTS.n) { SHOTS.n = n; if (n) { Snd.play('tap'); SHOTS.pt = u; } } phone(q.s, done, u - (SHOTS.pt || 0) < 0.12 && n > 1); doze(DZ[0], DZ[1], DZ[2], DZ[3], u, now, u > 1.7 && !done, 0); if (done) once('ok2', () => Snd.play('sight')); if (t >= 10.8) say(u < 1.7 ? '한 개…' : done ? '어? 어어…?!' : '드르렁… 쿨…', '나'); } else quiet();
    if (t >= END + 0.9) say('또 산이다!!', '꼬마 손님');
  }
  const tale = { on: false, id: '', i: 0, t: 0 };
  function start(id) { if (!SHOTS[id]) return false; fired = new Set(); SHOTS.n = -1; tale.on = true; tale.id = id; tale.i = 0; tale.t = 0; const s = SHOTS[id][0]; if (s.in) s.in(); return true; }
  function next() { const l = SHOTS[tale.id], s = l[tale.i]; if (s.out) s.out(); say(''); ph.visible = false; tale.i++; tale.t = 0; SHOTS.n = -1; if (tale.i >= l.length) { finish(); return false; } if (l[tale.i].in) l[tale.i].in(); return true; }
  function finish() { tale.on = false; hill = 1; quiet(); say(''); if (tale.id === 'intro') { L.mood(1, true); W.mSign.write(comma(B.first)); } mount(0); }
  function step(dt) { tale.t += dt; const s = SHOTS[tale.id][tale.i]; if (tale.t >= s.l && !next()) return false; SHOTS[tale.id][tale.i].cam(tale.t); return true; }
  function draw(dt, now) { if (tale.on) SHOTS[tale.id][tale.i].draw(tale.t, now, dt); }
  return { dozing, finCam, hill: () => hill, tale, start, next, step, draw, stop() { while (tale.on) next(); }, ending, END, say, ph };
};
