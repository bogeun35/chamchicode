/* 물건 그림과 모양. 무늬는 시작할 때 한 장(2048)에 직접 그리고, 모든 물건이 그 한 장을 나눠 쓴다. 받는 그림 파일은 없다. */
(function () {
  const T = window.THREE, TAU = Math.PI * 2, SZ = 2048;
  const C = { o: '#ff7a2b', c: '#fff8e8', k: '#3a1a0a', y: '#ffd84a', r: '#e0402a' };
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };

  /* ---- 무늬. 칸: [x, y, w, h] 픽셀 ---- */
  const R = { packO: [0, 0, 512, 512], water: [512, 0, 512, 512], broth: [1536, 0, 512, 512], raw: [0, 768, 512, 256], cook: [512, 768, 512, 256], nood: [1024, 512, 512, 512], dry: [1536, 512, 512, 512], hay: [0, 1024, 512, 512], fur: [512, 1024, 256, 256], box: [1024, 1024, 512, 512], belt: [1536, 1024, 512, 256], white: [2016, 2016, 32, 32] };
  function strand(x, pts, w, a, b, c) {
    for (const [ww, cc, dx, dy] of [[w * 1.5, a, 0, w * 0.18], [w, b, 0, 0], [w * 0.34, c, -w * 0.12, -w * 0.2]]) {
      x.lineWidth = ww; x.strokeStyle = cc; x.beginPath(); x.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1]; x.quadraticCurveTo(p[0] + dx, p[1] + dy, (p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy); } x.stroke();
    }
  }
  // 소용돌이로 감긴 면
  function swirl(x, cx, cy, r, n, w, pal, bg) {
    x.fillStyle = bg; x.fillRect(cx - r * 1.5, cy - r * 1.5, r * 3, r * 3);
    for (let i = 0; i < n; i++) {
      const f = 1 - i / n, q = r * (0.12 + 1.05 * Math.sqrt(f) * (0.75 + rnd() * 0.35)), a = rnd() * TAU, l = 1.1 + rnd() * 1.9, ox = (rnd() - 0.5) * r * 0.45, oy = (rnd() - 0.5) * r * 0.45, ph = rnd() * 9, p = [];
      for (let j = 0; j <= 14; j++) { const t = a + l * j / 14, k = q + Math.sin(t * 5 + ph) * r * 0.035; p.push([cx + ox + Math.cos(t) * k, cy + oy + Math.sin(t) * k]); }
      strand(x, p, w * (0.85 + rnd() * 0.3), pal[0], pal[1 + (i & 1)], pal[3]);
    }
  }
  // 옆에서 본 꼬불꼬불한 면
  function waves(x, X, Y, W, H, n, w, pal, bg, amp) {
    x.fillStyle = bg; x.fillRect(X, Y, W, H);
    for (let i = 0; i < n; i++) {
      const y = Y + H * rnd(), p = [], ph = rnd() * 9, f = 0.05 + rnd() * 0.02, sl = (rnd() - 0.5) * 0.35, x0 = X - 20 + rnd() * W * 0.7, L = W * (0.3 + rnd() * 0.5);
      for (let j = 0; j <= 26; j++) { const q = x0 + L * j / 26; p.push([q, y + Math.sin(q * f + ph) * amp + (q - x0) * sl]); }
      strand(x, p, w, pal[0], pal[1 + (i & 1)], pal[3]);
    }
  }
  const COOK = ['#c9761c', '#ffcf5c', '#ffdc7c', '#fff3bd'], DRY = ['#d9a24e', '#fbdf9c', '#ffebb8', '#fffbe6'];
  const clip = (x, r, f) => { x.save(); x.beginPath(); x.rect(...r); x.clip(); f(r[0], r[1], r[2], r[3]); x.restore(); };
  const out = (x, s, px, py, size, fill, lw) => { x.font = size + 'px BHS, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = C.k; x.strokeText(s, px, py); x.fillStyle = fill; x.fillText(s, px, py); };
  const oval = (x, a, b, rx, ry, c, r) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, r || 0, 0, TAU); x.fill(); };
  function bowlPic(x, cx, cy, s) { // 봉지에 그려진 라면 한 그릇
    x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round';
    oval(x, 0, 0, 108, 46, C.k); x.beginPath(); x.moveTo(-108, 0); x.quadraticCurveTo(-92, 92, -46, 98); x.lineTo(46, 98); x.quadraticCurveTo(92, 92, 108, 0); x.fill();
    x.fillStyle = C.c; x.beginPath(); x.moveTo(-100, 4); x.quadraticCurveTo(-84, 86, -42, 90); x.lineTo(42, 90); x.quadraticCurveTo(84, 86, 100, 4); x.fill();
    x.fillStyle = C.r; x.beginPath(); x.moveTo(-97, 26); x.quadraticCurveTo(0, 78, 97, 26); x.lineTo(91, 44); x.quadraticCurveTo(0, 96, -91, 44); x.fill();
    oval(x, 0, 0, 100, 38, C.c); oval(x, 0, 0, 90, 31, '#e8581e');
    x.save(); x.beginPath(); x.ellipse(0, -12, 74, 34, 0, 0, TAU); x.clip(); x.translate(0, -12); x.scale(1, 0.5); swirl(x, 0, 0, 78, 34, 11, COOK, '#c9761c'); x.restore();
    oval(x, 30, -22, 32, 18, '#fff', -0.1); oval(x, 30, -25, 17, 11, '#ff9a1c', -0.1); oval(x, 25, -28, 5, 3, '#ffd98a');
    for (const [a, b] of [[-38, -20], [-20, -34], [-52, -6], [-8, -12]]) oval(x, a, b, 9, 6, '#4caf3a', 0.4);
    x.restore();
  }
  function packArt(x, r, base, dark, burst) {
    clip(x, r, (X, Y, W, H) => {
      const g = x.createRadialGradient(X + W / 2, Y + H * 0.45, 20, X + W / 2, Y + H / 2, W * 0.7); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); x.fillStyle = g; x.fillRect(X, Y, W, H);
      x.fillStyle = burst; x.globalAlpha = 0.35;
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, cx = X + W / 2, cy = Y + H * 0.6; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 480 * Math.cos(a), cy + 480 * Math.sin(a)); x.lineTo(cx + 480 * Math.cos(a + 0.2), cy + 480 * Math.sin(a + 0.2)); x.fill(); }
      x.globalAlpha = 1; bowlPic(x, X + W / 2, Y + H * 0.60, 1.5); out(x, '라면', X + W / 2, Y + H * 0.255, 128, '#fff', 30);
      for (const q of [0, W - 50]) { x.fillStyle = dark; x.fillRect(X + q, Y, 50, H); x.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 5; i++) x.fillRect(X + q + 5 + i * 9.5, Y, 3.5, H); } // 눌러 붙인 끝단
    });
  }
  function draw() {
    const c = document.createElement('canvas'); c.width = c.height = SZ; const x = c.getContext('2d'); x.lineCap = 'round'; x.fillStyle = '#fff'; x.fillRect(0, 0, SZ, SZ);
    packArt(x, R.packO, ['#ff9340', '#ff6a1c'], '#f2661c', '#ffd84a');
    clip(x, R.broth, (X, Y, W, H) => {
      const g = x.createRadialGradient(X + 256, Y + 256, 40, X + 256, Y + 256, 270); g.addColorStop(0, '#ff9a34'); g.addColorStop(0.75, '#ee6418'); g.addColorStop(1, '#c43f0c'); x.fillStyle = g; x.fillRect(X, Y, W, H);
      for (let i = 0; i < 70; i++) { const a = rnd() * TAU, q = 70 + rnd() * 180, s = 6 + rnd() * 17; x.strokeStyle = 'rgba(255,232,150,.8)'; x.lineWidth = 3; oval(x, X + 256 + q * Math.cos(a), Y + 256 + q * Math.sin(a), s, s, 'rgba(255,190,70,.55)'); x.stroke(); }
      for (let i = 0; i < 60; i++) { const a = rnd() * TAU, q = 90 + rnd() * 160; oval(x, X + 256 + q * Math.cos(a), Y + 256 + q * Math.sin(a), i % 3 ? 4 : 10, i % 3 ? 3 : 7, i % 3 ? '#b3200c' : '#3f9e34', a); }
    });
    clip(x, R.water, (X, Y, W, H) => { // 맑은 물 아래로 노란 냄비 바닥이 비친다
      const g = x.createRadialGradient(X + 230, Y + 220, 30, X + 256, Y + 256, 265); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.6, '#f6d488'); g.addColorStop(1, '#c98f3a'); x.fillStyle = g; x.fillRect(X, Y, W, H);
      for (let i = 0; i < 26; i++) { const a = rnd() * TAU, q = rnd() * 220, p = []; for (let j = 0; j < 7; j++) p.push([X + 256 + q * Math.cos(a) + (j - 3) * 17, Y + 256 + q * Math.sin(a) + Math.sin(j * 1.3 + i) * 13]); x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.5)'; x.beginPath(); p.forEach((e, j) => j ? x.lineTo(...e) : x.moveTo(...e)); x.stroke(); }
    });
    for (const [r, pal, bg] of [[R.raw, DRY, '#e2b566'], [R.cook, COOK, '#d9661a']]) clip(x, r, (X, Y, W, H) => { // 반으로 쪼갠 면
      waves(x, X, Y, W, H, 64, 17, pal, bg, 11); if (pal === COOK) { const g = x.createLinearGradient(0, Y + H * 0.45, 0, Y + H); g.addColorStop(0, 'rgba(226,84,16,0)'); g.addColorStop(1, 'rgba(214,70,12,.75)'); x.fillStyle = g; x.fillRect(X, Y, W, H); }
    });
    clip(x, R.nood, (X, Y) => swirl(x, X + 256, Y + 256, 250, 300, 13, COOK, '#c9701a')); clip(x, R.dry, (X, Y) => swirl(x, X + 256, Y + 256, 250, 130, 21, DRY, '#dba650'));
    clip(x, R.hay, (X, Y, W, H) => waves(x, X, Y, W, H, 150, 17, COOK, '#c9701a', 14));
    clip(x, R.fur, (X, Y, W, H) => { for (let i = 0; i < 1100; i++) { x.strokeStyle = i & 1 ? 'rgba(255,255,255,.5)' : 'rgba(205,170,120,.32)'; x.lineWidth = 2; const a = X + rnd() * W, b = Y + 40 + Math.sqrt(rnd()) * (H - 40); x.beginPath(); x.moveTo(a, b); x.lineTo(a + rnd() * 6 - 3, b + 12); x.stroke(); } });
    clip(x, R.box, (X, Y, W, H) => { x.fillStyle = '#e6b06a'; x.fillRect(X, Y, W, H); x.fillStyle = '#f7d9a0'; x.fillRect(X, Y + 226, W, 60); x.strokeStyle = '#c58a44'; x.lineWidth = 10; x.strokeRect(X + 5, Y + 5, W - 10, H - 10); bowlPic(x, X + 256, Y + 360, 1.1); out(x, '라면', X + 256, Y + 130, 130, C.o, 28); });
    clip(x, R.belt, (X, Y, W, H) => { x.fillStyle = '#5b5148'; x.fillRect(X, Y, W, H); x.fillStyle = '#756a5e'; for (let i = 0; i < 8; i++) x.fillRect(X + i * 64, Y, 30, H); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return t;
  }
  function carpet(src) {
    const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#7a2c0c'; x.fillRect(0, 0, n, n); const w = 112, h = 98;
    for (let i = 0; i < 430; i++) { const a = rnd() * n, b = rnd() * n, q = (rnd() - 0.5) * (i % 5 ? 1.6 : 6), s = 0.85 + rnd() * 0.25, dk = i < 200 ? 0.45 : 0.12 * rnd(); for (const ox of [0, a < 90 ? n : a > n - 90 ? -n : 0]) for (const oy of [0, b < 90 ? n : b > n - 90 ? -n : 0]) { if ((ox && oy === 0 && 0) || (ox === 0 && oy === 0) || ox || oy) { x.save(); x.translate(a + ox, b + oy); x.rotate(q); x.scale(s, s); x.fillStyle = 'rgba(70,20,0,.35)'; x.fillRect(-w / 2 - 3, -h / 2 + 5, w + 6, h + 5); x.drawImage(src, 0, 0, 512, 512, -w / 2, -h / 2, w, h); x.fillStyle = 'rgba(80,20,0,' + dk + ')'; x.fillRect(-w / 2, -h / 2, w, h); const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(255,230,180,.28)'); g.addColorStop(0.5, 'rgba(255,230,180,0)'); g.addColorStop(1, 'rgba(90,20,0,.35)'); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h); x.restore(); } } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  // 칸 안의 (u, v) → 그림 좌표. v 는 아래로
  const at = (r, u, v) => [(r[0] + 3 + u * (r[2] - 6)) / SZ, (r[1] + 3 + v * (r[3] - 6)) / SZ], W0 = at(R.white, 0.5, 0.5);
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const flat = (r, s) => (x, y) => at(r, cl(0.5 + x / s), cl(0.5 - y / s)); // 위에서 내려다본 무늬

  /* ---- 도형을 합친다. 부품: [도형, 색, 자리, 크기, 회전, 무늬(x,y,z,uv)=>[u,v]] ---- */
  function build(parts) {
    let n = 0; const L = parts.map(p => { const g = p[0].index ? p[0].toNonIndexed() : p[0]; n += g.attributes.position.count; return g; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3), U = new Float32Array(n * 2), m = new T.Matrix4(), q = new T.Quaternion(), nm = new T.Matrix3(), v = new T.Vector3(), k = new T.Color(); let o = 0;
    parts.forEach(([, c, pos, sc, ro, uv], pi) => {
      const g = L[pi], p = g.attributes.position, no = g.attributes.normal, tx = g.attributes.uv, s = sc === undefined ? 1 : sc; k.set(c || '#ffffff'); q.setFromEuler(new T.Euler(...(ro || [0, 0, 0])));
      m.compose(new T.Vector3(...(pos || [0, 0, 0])), q, Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)); nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++, o++) {
        const t = uv ? uv(p.getX(i), p.getY(i), p.getZ(i), tx ? [tx.getX(i), tx.getY(i)] : null) : W0; U[o * 2] = t[0]; U[o * 2 + 1] = t[1];
        v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, o * 3); v.fromBufferAttribute(no, i).applyMatrix3(nm).normalize().toArray(N, o * 3); K[o * 3] = k.r; K[o * 3 + 1] = k.g; K[o * 3 + 2] = k.b;
      }
    });
    const g = new T.BufferGeometry(); for (const [a, b, c] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['uv', U, 2]]) g.setAttribute(a, new T.BufferAttribute(b, c)); return g;
  }
  // 완만하게 이어진 면끼리만 부드럽게
  function smooth(g, ang) {
    g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = p.count, F = [], H = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), lim = Math.cos(ang || 0.9);
    const A = p.array, K = new Float64Array(n); for (let i = 0; i < n; i++) K[i] = (Math.imul(Math.round(A[i * 3] * 5e3), 73856093) ^ Math.imul(Math.round(A[i * 3 + 1] * 5e3), 19349663) ^ Math.imul(Math.round(A[i * 3 + 2] * 5e3), 83492791)); const key = i => K[i];
    for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c), l = f.length(); f.divideScalar(l || 1); f.area = l; F.push(f); for (let j = 0; j < 3; j++) { const k = key(i + j); if (!H.has(k)) H.set(k, []); H.get(k).push(f); } }
    const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = F[i / 3 | 0]; a.set(0, 0, 0); for (const q of H.get(key(i))) if (q.dot(f) > lim) a.addScaledVector(q, q.area); a.normalize().toArray(N, i * 3); }
    g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
  }
  const up = g => g.rotateX(Math.PI / 2);
  const cyl = (r1, r2, h, n, a0, a1, open) => up(new T.CylinderGeometry(r1, r2, h, n || 24, 1, !!open, a0 || 0, a1 || TAU));
  const ball = (r, n) => up(new T.SphereGeometry(r, n || 20, Math.ceil((n || 20) * 0.65)));
  const lathe = (pts, n, a0, a1) => smooth(up(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n || 24, a0 || 0, a1 || TAU)), 0.75);
  const tor = (r, t, n, m) => new T.TorusGeometry(r, t, m || 8, n || 24);
  const tube = (pts, r, n, m, closed) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), !!closed), n || 24, r, m || 5, !!closed);
  function rbox(w, d, h, r) { // 모서리가 둥근 상자
    r = Math.min(r === undefined ? 0.08 : r, w / 2.01, d / 2.01, h / 2.01); const s = new T.Shape(), x = w / 2 - r, y = d / 2 - r; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
    return smooth(new T.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3 }).translate(0, 0, r - h / 2), 0.8);
  }
  function sheet(nu, nv, f) { // (u, v) → 자리로 만드는 면
    const P = [], I = [], U = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...f(i / nu, j / nv)); U.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }

  /* ---- 물건 ---- */
  function packParts(r, q, u0, u1) { // 봉지라면: 가운데가 통통하고 양 끝이 납작하게 눌려 있다
    u0 = u0 || 0; u1 = u1 || 1; const n = q || 12, W = 0.46, D = 0.4, body = s => (u, v) => {
      u = u0 + (u1 - u0) * u; const x = (u - 0.5) * 2, y = (v - 0.5) * 2, k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 0.8, 3.2)), 0.45) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y), 5)), 0.45), wr = 0.010 * Math.sin(v * 21 + (x > 0 ? 1 : 0)) * Math.exp(-Math.pow((Math.abs(x) - 0.72) / 0.13, 2));
      return [x * W / 2, y * D / 2, 0.08 + s * (0.004 + 0.078 * k) + wr];
    };
    return [[sheet(n, Math.round(n * 0.8), body(1)), '#ffffff', 0, 1, 0, (x, y, z, t) => at(r, u0 + (u1 - u0) * t[0], 1 - t[1])],
      [sheet(Math.ceil(n * 0.6), Math.ceil(n * 0.5), (u, v) => body(-1)(1 - u, v)), '#f3dfd0', 0, 1, 0, (x, y, z, t) => at(r, t[0] < 0.12 || t[0] > 0.88 ? t[0] : 0.12 + (t[0] - 0.12) * 0.05, 0.03)]];
  }
  // 찢은 봉지 반쪽과 그 안의 마른 면
  const halfPack = s => {
    const W = 0.46, D = 0.4, zig = v => 0.5 + 0.018 * (Math.abs((v * 9 + 0.3) % 1 - 0.5) * 4 - 1) + 0.012 * Math.sin(v * 31) + 0.01 * Math.sin(v * 7), uu = (u, v) => s < 0 ? u * zig(v) : zig(v) + (1 - zig(v)) * u;
    const pos = (u, v, q, th) => { const x = (u - 0.5) * 2, y = (v - 0.5) * 2, k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 0.8, 3.2)), 0.45) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y), 5)), 0.45), wr = 0.012 * Math.sin(v * 21 + (x > 0 ? 1 : 0)) * Math.exp(-Math.pow((Math.abs(x) - 0.72) / 0.13, 2)) + 0.007 * Math.sin(v * 26) * Math.exp(-Math.pow(x / 0.22, 2)); return [x * W / 2, y * D / 2, 0.08 + q * (0.004 + 0.078 * k) * th + wr]; };
    const f = (q, th, back) => sheet(10, 36, (u, v) => { if (back) u = 1 - u; return pos(uu(u, v), v, q, th); }), map = back => (x, y, z, t) => at(R.packO, uu(back ? 1 - t[0] : t[0], t[1]), 1 - t[1]), foil = '#cfd6da', e0 = s < 0 ? 1 : 0;
    const lip = q => sheet(1, 36, (u, v) => { const e = zig(v) + (s < 0 ? -1 : 1) * 0.014 * (s * q > 0 ? 1 - u : u); return pos(e, v, q, 1.02); });
    return build([[f(1, 1), '#ffffff', 0, 1, 0, map()], [f(-1, 1, 1), '#f3dfd0', 0, 1, 0, map(1)], [f(1, 0.95, 1), foil], [f(-1, 0.95), foil], [lip(1), '#fff6ea'], [lip(-1), '#fff6ea']]);
  };
  const brick = () => build([[rbox(0.29, 0.29, 0.085, 0.03), '#ffffff', [0, 0, 0.05], 1, 0, (x, y, z) => Math.abs(z) > 0.03 ? at(R.dry, cl(0.5 + x / 0.31), cl(0.5 - y / 0.31)) : at(R.raw, cl(0.5 + (x + y) / 0.6), cl(0.5 - z / 0.2))]]);
  // 면 더미: 속은 무늬를 입힌 언덕, 겉은 꼬불꼬불한 가닥을 하나하나 얹는다
  function mound(r, h, n, strands, w, tex, dry) {
    const zf = v => h * Math.pow(Math.max(0, 1 - v * v), 0.62), P = [[sheet(n, Math.ceil(n * 0.4), (u, v) => { const a = u * TAU, q = r * v * (1 + 0.05 * Math.sin(a * 5 + 1) * v); if (dry) return [Math.cos(a) * r * v * 0.3, -Math.sin(a) * r * v * 0.3, 0.012]; return [Math.cos(a) * q, -Math.sin(a) * q, zf(v) + 0.05 * h * Math.sin(a * 7 + v * 9)]; }), '#ffffff', 0, 1, 0, flat(tex || R.nood, r * 2.15)]], C2 = ['#ffd15e', '#ffdd84', '#ffc84c', '#ffe59c'];
    for (let i = 0; i < strands; i++) {
      const a0 = i * 2.4 + 0.4, q0 = 0.12 + 0.86 * Math.sqrt((i + 0.5) / strands), L = 1.5 + (i % 4) * 0.45, m = 22, p = [], ph = i * 1.7, ox = 0.16 * Math.sin(i * 3.1), oy = 0.16 * Math.cos(i * 4.7);
      for (let j = 0; j <= m; j++) { const t = j / m, a = a0 + L * t, q = q0 + 0.07 * Math.sin(t * 5 + i), z = Math.sin(j * 1.9 + ph), k = q + z * w / r * 0.75; let x = Math.cos(a) * k + ox * (1 - q0), y = Math.sin(a) * k + oy * (1 - q0); const e = Math.min(1.05, Math.hypot(x, y)); const end = Math.min(1, j / 2, (m - j) / 2); p.push([x * r, y * r, zf(Math.min(1, e)) + w * (0.5 + 0.5 * Math.cos(j * 1.9 + ph)) * end - w * 1.4 * (1 - end)]); }
      if (dry) { const b = i % dry, q = Math.floor(i / dry), ly = dry > 1 ? 2 : 4, l = q % ly, n1 = Math.ceil(strands / dry / ly), H = dry > 1 ? 0.13 : 0.15, sp = 2 * H / n1, c = Math.floor(q / ly), cx = dry > 1 ? (b & 1 ? 0.15 : -0.15) : 0, cy = dry > 1 ? (b >> 1 ? 0.15 : -0.15) : 0; for (let j = 0; j <= m; j++) { const e = (j / m * 2 - 1) * H, o = (c + 0.5) * sp - H + 0.45 * sp * Math.sin(j * 1.9), z = 0.022 + (l + 0.5) * 0.074 / ly + 0.004 * Math.cos(j * 1.9); p[j] = l & 1 ? [cx + e, cy + o, z] : [cx + o, cy + e, z]; } }
      P.push([tube(p, w, 40, 4), C2[i & 3]]);
    }
    return P;
  }
  const shift = (ps, x, y, z, s) => { s = s || 1; return ps.map(p => { const q = p.slice(), o = q[2] || [0, 0, 0], k = q[3] === undefined ? 1 : q[3]; q[2] = [o[0] * s + x, o[1] * s + y, o[2] * s + z]; q[3] = Array.isArray(k) ? k.map(e => e * s) : k * s; return q; }); };
  const egg = r => [[lathe([[0.0001, -0.3 * r], [0.75 * r, -0.2 * r], [r, 0.05 * r], [0.93 * r, 0.24 * r], [0.7 * r, 0.3 * r], [0.0001, 0.31 * r]], 14), '#ffffff'], [ball(0.56 * r, 12), '#ff9a16', [0, 0, 0.24 * r], [1, 1, 0.55]], [ball(0.13 * r, 6), '#ffe0a0', [-0.2 * r, -0.16 * r, 0.52 * r], [1, 1, 0.4]]];
  function bowl(t, lo) {
    const n = lo ? 14 : 22, UPZ = 0.08, p = [[lathe([[0.15, 0.012], [0.158, 0], [0.17, 0.004], [0.238, 0.182], [0.25, 0.184], [0.253, 0.193], [0.246, 0.2], [0.232, 0.194], [0.222, 0.15]].map(([r, z]) => [r, z < 0.1 ? z - 0.08 : z]), n), '#fff6e2'], [lathe([[0.1845, -0.03], [0.2275, 0.125]], n), '#ff6a1c'], [lathe([[0.2305, 0.137], [0.2335, 0.148]], n), '#ff6a1c'],
      [cyl(0.226, 0.226, 0.004, n), '#ffffff', [0, 0, 0.158], 1, 0, flat(R.broth, 0.47)], ...shift(mound(0.158, 0.066, 14, lo ? 4 : 10, 0.0078), -0.008, 0.012, 0.156)];
    if (t.onion) for (const [a, b, z] of [[-0.06, -0.1, 0.206], [0.02, -0.115, 0.21], [-0.115, -0.03, 0.2], [0.0, 0.1, 0.212], [-0.17, 0.1, 0.166], [0.17, 0.1, 0.166], [0.1, -0.17, 0.166]]) p.push([tor(0.019, 0.0085, 10, 6), a * b > 0 ? '#4fae3a' : '#7ccf5c', [a, b, z], 1, [0.3 * Math.sin(a * 90), 0.3, 0]]);
    if (!lo && t.kimchi) p.push([sheet(3, 4, (u, v) => [(u - 0.5) * 0.1, 0.012 * Math.sin(u * 5), v * 0.12]), '#24402c', [-0.1, 0.14, 0.17], 1, [0.35, 0, 0.7]], [sheet(3, 4, (u, v) => [(0.5 - u) * 0.1, 0.012 * Math.sin((1 - u) * 5) + 0.003, v * 0.12]), '#2f5238', [-0.1, 0.14, 0.17], 1, [0.35, 0, 0.7]]);
    if (t.egg) p.push(...shift(egg(0.076), 0.082, -0.06, 0.212));
    if (t.cheese) p.push([sheet(6, 6, (u, v) => { const x = (u - 0.5) * 0.19, y = (v - 0.5) * 0.19; return [x, y, 0.024 - (x * x + y * y) * 3.4]; }), '#ffd21f', [-0.062, 0.055, 0.215], 1, [0.1, -0.12, 0.5]]);
    if (t.cheese > 1) p.push([sheet(6, 6, (u, v) => { const x = (u - 0.5) * 0.19, y = (v - 0.5) * 0.19; return [x, y, 0.024 - (x * x + y * y) * 3.4]; }), '#ffb81c', [0.055, 0.075, 0.226], 1, [0.14, 0.1, 1.2]]);
    if (t.cake) for (const [x, y, a] of [[-0.09, -0.075, 0.4], [-0.02, -0.02, 1.4], [0.02, 0.1, 2.3], ...(t.cake > 1 ? [[0.11, 0.03, 0.9], [-0.12, 0.02, 2], [0.03, -0.13, 0.1]] : [])]) p.push([new T.CapsuleGeometry(0.021, 0.07, 3, 9), '#fffdf6', [x, y, 0.23], 1, [0, 0, a]]);
    if (t.kimchi) for (const [x, y, a] of [[0, 0.03, 0.3], [0.035, 0.05, 1.5], [-0.02, 0.06, 2.4], ...(t.kimchi > 1 ? [[-0.09, 0.02, 0.9], [-0.05, -0.07, 1.9], [0.05, -0.01, 2.8], [0.02, 0.1, 0.1]] : [])]) p.push([rbox(0.085, 0.045, 0.014, 0.006), '#e5321c', [x, y, 0.236], 1, [0.3, 0.2, a]], [rbox(0.035, 0.04, 0.016, 0.006), '#ffe3b8', [x + 0.03, y + 0.02, 0.236], 1, [0.2, 0.3, a]]);
    return build(shift(p, 0, 0, UPZ));
  }
  // 멀리서 보는 그릇: 같은 색과 크기, 훨씬 적은 면. far 1 = 몇 걸음 밖, 2 = 아주 멀리
  function bowlFar(t, far) {
    const n = far > 1 ? 9 : 14, box = (w, d, h) => new T.BoxGeometry(w, d, h), p = [[lathe([[0.15, -0.075], [0.238, 0.182], [0.253, 0.193], [0.226, 0.17]], n), '#fff6e2'], [cyl(0.2295, 0.1865, 0.155, n, 0, 0, true), '#ff6a1c', [0, 0, 0.0475]], ...(far > 1 ? [] : [[cyl(0.2365, 0.2335, 0.011, n, 0, 0, true), '#ff6a1c', [0, 0, 0.1425]]]),
      [new T.CircleGeometry(0.228, n), '#ffffff', [0, 0, 0.16], 1, 0, flat(R.broth, 0.47)], ...shift(mound(0.158, 0.074, far > 1 ? 7 : 12, 0, 0.0078), -0.008, 0.012, 0.156)];
    if (t.onion) for (const [a, b, z] of [[-0.06, -0.1, 0.212], [0.02, -0.115, 0.214], [-0.115, -0.03, 0.206], [0.0, 0.1, 0.216], [-0.17, 0.1, 0.168], [0.17, 0.1, 0.168], [0.1, -0.17, 0.168]].slice(0, far > 1 ? 4 : 7)) p.push([cyl(0.026, 0.026, 0.012, far > 1 ? 4 : 6), a * b > 0 ? '#4fae3a' : '#7ccf5c', [a, b, z], 1, [0.3 * Math.sin(a * 90), 0.3, 0]]);
    if (t.egg) p.push([ball(0.076, far > 1 ? 6 : 10), '#ffffff', [0.082, -0.06, 0.212], [1, 1, 0.3]], [ball(0.043, far > 1 ? 5 : 8), '#ff9a16', [0.082, -0.06, 0.23], [1, 1, 0.55]]);
    if (t.cheese) p.push([sheet(2, 2, (u, v) => { const x = (u - 0.5) * 0.19, y = (v - 0.5) * 0.19; return [x, y, 0.024 - (x * x + y * y) * 3.4]; }), '#ffd21f', [-0.062, 0.055, 0.217], 1, [0.1, -0.12, 0.5]]);
    if (t.cheese > 1) p.push([sheet(2, 2, (u, v) => { const x = (u - 0.5) * 0.19, y = (v - 0.5) * 0.19; return [x, y, 0.024 - (x * x + y * y) * 3.4]; }), '#ffb81c', [0.055, 0.075, 0.228], 1, [0.14, 0.1, 1.2]]);
    if (t.cake) for (const [x, y, a] of [[-0.09, -0.075, 0.4], [-0.02, -0.02, 1.4], [0.02, 0.1, 2.3], ...(t.cake > 1 ? [[0.11, 0.03, 0.9], [-0.12, 0.02, 2], [0.03, -0.13, 0.1]] : [])]) p.push([box(0.038, 0.11, 0.036), '#fffdf6', [x, y, 0.23], 1, [0, 0, a]]);
    if (t.kimchi) for (const [x, y, a] of [[0, 0.03, 0.3], [0.035, 0.05, 1.5], [-0.02, 0.06, 2.4], ...(t.kimchi > 1 ? [[-0.09, 0.02, 0.9], [-0.05, -0.07, 1.9], [0.05, -0.01, 2.8], [0.02, 0.1, 0.1]] : [])]) p.push([box(0.085, 0.045, 0.014), '#e5321c', [x, y, 0.238], 1, [0.3, 0.2, a]]);
    if (t.kimchi) p.push([box(0.1, 0.016, 0.12), '#2a4632', [-0.1, 0.14, 0.23], 1, [0.35, 0, 0.7]]);
    return build(shift(p, 0, 0, 0.08));
  }
  const coin = () => build([[cyl(0.13, 0.13, 0.035, 20), '#ffc82e'], [tor(0.115, 0.018, 20, 6), '#ffdc5e', [0, 0, 0.017]], [tor(0.115, 0.018, 20, 6), '#ffdc5e', [0, 0, -0.017]], [cyl(0.06, 0.06, 0.05, 14), '#ffe88a']]);
  const pot = () => build([[lathe([[0.001, 0], [0.38, 0], [0.435, 0.02], [0.46, 0.07], [0.47, 0.30], [0.505, 0.31], [0.51, 0.33], [0.49, 0.342], [0.447, 0.33], [0.438, 0.3], [0.43, 0.2]], 36), '#ffbf3a'], [lathe([[0.4635, 0.09], [0.4655, 0.13]], 36), '#ffd873'], [cyl(0.436, 0.436, 0.006, 32), '#ffffff', [0, 0, 0.28], 1, 0, flat(R.water, 0.9)],
    ...[1, -1].map(s => [tube([[0.46 * s, -0.1, 0.24], [0.57 * s, -0.09, 0.25], [0.6 * s, 0, 0.255], [0.57 * s, 0.09, 0.25], [0.46 * s, 0.1, 0.24]], 0.027, 14, 8), '#6e3512'])]);
  // 끓는 면: 덩어리(1 또는 4개)에서 풀린 모양까지 이어지는 한 벌
  const nood = () => { const g = build(mound(0.33, 0.115, 24, 64, 0.0094)); return [1, 4].map(k => { const d = build(mound(0.33, 0.115, 24, 64, 0.0094, null, k)), o = new T.BufferGeometry(); for (const a in g.attributes) o.setAttribute(a, g.attributes[a]); o.morphAttributes.position = [d.attributes.position]; o.morphAttributes.normal = [d.attributes.normal]; return o; }); };
  // 국물 겉면: 점마다 투명도를 바꿔 스프가 번지는 모습을 만든다
  const soup = () => { const g = sheet(40, 12, (u, v) => [0.434 * v * Math.cos(u * TAU), -0.434 * v * Math.sin(u * TAU), 0]), p = g.attributes.position, n = p.count, c = new Float32Array(n * 4), q = flat(R.broth, 0.9); for (let i = 0; i < n; i++) { c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = 1; g.attributes.uv.setXY(i, ...q(p.getX(i), p.getY(i))); g.attributes.normal.setXYZ(i, 0, 0, 1); } g.setAttribute('color', new T.BufferAttribute(c, 4).setUsage(T.DynamicDrawUsage)); return g; };
  const crumb = () => build([[tube([[-0.03, 0, 0], [-0.018, 0.012, 0.004], [-0.004, -0.01, 0], [0.01, 0.011, 0.005], [0.022, -0.006, 0], [0.032, 0.006, 0.003]], 0.0062, 14, 5), '#ffe3a0']]);
  const grain = c => build([[ball(0.0105, 6), c]]);
  const stove = () => build([[rbox(1.36, 1.1, 0.6, 0.11), '#fff1d6', [0, 0, 0.32]], [rbox(1.26, 0.06, 0.3, 0.03), '#ffb36b', [0, -0.54, 0.34]], [rbox(1.3, 1.04, 0.06, 0.025), '#5a5450', [0, 0, 0.63]], [tor(0.3, 0.03, 28), '#2f2b29', [0, 0, 0.675]],
    ...[0, 1, 2, 3].map(i => [rbox(0.34, 0.045, 0.045, 0.015), '#2f2b29', [0.3 * Math.cos(i * 1.571 + 0.785), 0.3 * Math.sin(i * 1.571 + 0.785), 0.685], 1, [0, 0, i * 1.571 + 0.785]]),
    ...[0.3, 0, -0.3].flatMap(x => [[cyl(0.075, 0.085, 0.07, 18), '#ff7a2b', [x, -0.6, 0.35], 1, [Math.PI / 2, 0, 0]], [rbox(0.022, 0.02, 0.1, 0.008), '#fff8e8', [x, -0.642, 0.36]]]), ...[[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.4], [0.55, 0.4]].map(p => [cyl(0.06, 0.07, 0.07, 10), '#4a3b30', [p[0], p[1], 0.03]])]);
  const flame = () => build([...Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, h = 1 + 0.35 * Math.sin(i * 5.3); return [lathe([[0.001, 0], [0.026, 0.02], [0.018, 0.06 * h], [0.001, 0.11 * h]], 7), i % 3 ? '#4db4ff' : '#8fdcff', [0.25 * Math.cos(a), 0.25 * Math.sin(a), 0], 1, [-0.35 * Math.sin(a), 0.35 * Math.cos(a), 0]]; }), ...Array.from({ length: 11 }, (_, i) => { const a = (i + 0.5) / 11 * TAU; return [lathe([[0.001, 0], [0.013, 0.02], [0.001, 0.07]], 6), '#ffb84a', [0.285 * Math.cos(a), 0.285 * Math.sin(a), 0.045], 1, [-0.5 * Math.sin(a), 0.5 * Math.cos(a), 0]]; })]);
  const stool = () => build([[lathe([[0.001, 0.5], [0.52, 0.5], [0.6, 0.52], [0.63, 0.555], [0.6, 0.595], [0.54, 0.605], [0.001, 0.605]], 36), '#eab06a'], [tor(0.42, 0.008, 36, 5), '#c98a45', [0, 0, 0.604]], [tor(0.2, 0.008, 28, 5), '#c98a45', [0, 0, 0.604]], ...[0, 1, 2].map(i => [cyl(0.05, 0.07, 0.54, 10), '#b06f33', [0.4 * Math.cos(i * 2.1), 0.4 * Math.sin(i * 2.1), 0.26]]), [tor(0.36, 0.025, 24, 6), '#b06f33', [0, 0, 0.22]]]);
  // 휴대용 버너와 작은 양은 냄비
  const burner = () => build([[rbox(0.86, 0.66, 0.15, 0.05), '#5fb7c9', [0, 0, 0.09]], [rbox(0.8, 0.6, 0.03, 0.014), '#e9eef0', [0, 0, 0.172]], [tor(0.2, 0.022, 24), '#4a4643', [0, 0, 0.19]], ...[0, 1, 2, 3].map(i => [rbox(0.24, 0.03, 0.05, 0.012), '#4a4643', [0.2 * Math.cos(i * 1.571), 0.2 * Math.sin(i * 1.571), 0.205], 1, [0, 0, i * 1.571]]), [cyl(0.06, 0.066, 0.05, 16), '#ff7a2b', [0.28, -0.35, 0.09], 1, [Math.PI / 2, 0, 0]], [rbox(0.018, 0.02, 0.08, 0.006), '#fff8e8', [0.28, -0.38, 0.09]], [rbox(0.34, 0.03, 0.05, 0.012), '#e9eef0', [-0.12, -0.33, 0.09]]]);
  const bubble = () => build([[ball(0.05, 12), '#ffb765', 0, [1, 1, 0.8]], [ball(0.013, 6), '#fff6dc', [-0.018, -0.014, 0.034]]]);

  /* ---- 앞발: 작고 둥근 덩이들을 매끈하게 이어 붙인 모양. x 엄지, y 발끝, z 등 ---- */
  function paw() {
    const ell = (x, y, z, a, b, c) => p => (Math.hypot((p[0] - x) / a, (p[1] - y) / b, (p[2] - z) / c) - 1) * Math.min(a, b, c), cap = (a, b, r) => p => { const d = [0, 1, 2].map(i => b[i] - a[i]), q = [0, 1, 2].map(i => p[i] - a[i]), t = cl((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])); return Math.hypot(...q.map((e, i) => e - d[i] * t)) - r; };
    const sm = (a, b, k) => { const h = Math.max(0, 1 - Math.abs(a - b) / k); return Math.min(a, b) - h * h * k / 4; }, O = [0, -0.035, 0.03], nu = 60, nv = 44;
    const shape = c => {
      const b0 = ell(0, -0.022, 0.03, 0.06, 0.056, 0.045), b1 = cap([0, -0.06, 0.034], [-0.006, -0.17, 0.04], 0.043);
      const toes = [-1.5, -0.5, 0.5, 1.5].map((k, i) => { const l = [0.010, 0.019, 0.019, 0.010][i], x = k * 0.0285; return c ? cap([x * 0.95, 0.012, 0.026], [x * 0.94, 0.02 + l * 0.75, 0.002], 0.0192) : cap([x * 0.95, 0.008, 0.028], [x * 1.08, 0.016 + l, 0.024], 0.0195); });
      toes.push(c ? cap([0.044, -0.03, 0.02], [0.046, -0.004, -0.008], 0.0165) : cap([0.044, -0.03, 0.022], [0.062, -0.014, 0.016], 0.0185));
      return p => { let t = 9; for (const f of toes) t = Math.min(t, f(p)); return sm(sm(b0(p), b1(p), 0.03), t, 0.006); };
    };
    const make = c => { const f = shape(c); return sheet(nu, nv, (u, v) => { const a = u * TAU, b = Math.PI * v, w = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; let r = 0.2; for (let i = 0; i < 70; i++) { const d = f([0, 1, 2].map(k => O[k] + w[k] * r)); if (d < 0.0002) break; r -= d * 0.75; if (r < 0.01) break; } return [0, 1, 2].map(k => O[k] + w[k] * r); }); };
    const fix = g => { const n = g.attributes.normal, v = new T.Vector3(), w = new T.Vector3(); for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; v.fromBufferAttribute(n, a).add(w.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g; };
    const g = fix(make(0)), h = fix(make(1)), P = g.attributes.position, K = [], a = new T.Color('#f7b7a0'), b = new T.Color('#f3b95c'), q = new T.Color(), pad = new T.Color('#f08f86'), crease = new T.Color('#b9604e');
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i), k = cl((-0.045 - y) / 0.03); q.copy(a).lerp(b, k * k * (3 - 2 * k)).lerp(pad, 0.55 * cl((0.012 - z) / 0.02) * (1 - k)); { const g0 = P.getX(i) / 0.0285, e = Math.abs(g0 - Math.round(g0)), gap = Math.abs(g0) < 1.4 ? cl(1 - e / 0.3) * cl((y + 0.022) / 0.02) : 0; q.lerp(crease, 0.75 * gap); } K.push(q.r, q.g, q.b); const t = at(R.fur, cl(0.5 + P.getX(i) * 6), cl((-0.035 - y) * 7)); g.attributes.uv.setXY(i, t[0], t[1]); }
    g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.morphAttributes.position = [h.attributes.position]; g.morphAttributes.normal = [h.attributes.normal]; return g;
  }
  const sleeve = () => build([[lathe([[0.05, 0.016], [0.062, 0.002], [0.074, 0.008], [0.078, 0.03], [0.074, 0.052], [0.066, 0.058]], 32), '#ff7a2b'], [lathe([[0.064, 0.055], [0.076, 0.075], [0.083, 0.12], [0.088, 0.22], [0.095, 0.6]], 32), '#fff1d6']]);

  window.Art = { C, R, draw, carpet, at, flat, build, smooth, up, cyl, ball, lathe, tor, tube, rbox, sheet, mound, shift, egg, packParts, packTop: q => build(packParts(R.packO, q).slice(0, 1)), pack: q => build(packParts(R.packO, q)), halfPack, brick, bowl, bowlFar, coin, pot, nood, stove, flame, stool, burner, soup, crumb, grain, bubble, paw, sleeve };
})();
