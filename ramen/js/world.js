/* 화면에 놓이는 것들. z 가 위. 계산 좌표(x, z) 는 화면의 (x, -z) 다.
 * 같은 물건은 모두 InstancedMesh 하나로 묶고, 매 프레임 자리만 다시 채운다(새로 만들지 않는다). */
(function () {
  const T = window.THREE, B = window.BAL, C = window.Core, TAU = Math.PI * 2;
  const col = h => new T.Color(h);

  const A = window.Art, { build, up, cyl, ball, lathe, tor, rbox, tube, sheet } = A;
  const blobTree = () => build([[lathe([[0.26, 0], [0.17, 0.12], [0.13, 0.5], [0.16, 1.0]], 12), '#b0743a'], [ball(0.85, 26), '#8fd276', [0, 0, 1.65], [1, 1, 0.95]], [ball(0.58, 22), '#a9e08c', [0.48, -0.25, 1.3]], [ball(0.52, 22), '#84c96c', [-0.5, 0.1, 1.35]], [ball(0.4, 20), '#b6e898', [-0.1, -0.5, 2.0]]]);

  /* 글자 간판 */
  function signTex(txt, w, h, bg, fg, size) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    t.write = s => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.font = size + 'px BHS, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#3a1a0a'; x.strokeText(s, w / 2, h * 0.53); x.fillStyle = fg; x.fillText(s, w / 2, h * 0.53); t.needsUpdate = true; };
    t.write(txt); return t;
  }

  window.makeWorld = async function (canvas) {
    const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setClearColor('#c4e9f4');
    const S = new T.Scene(); S.fog = new T.Fog('#c4e9f4', 45, 125);
    const cam = new T.PerspectiveCamera(62, 1, 0.08, 260); cam.up.set(0, 0, 1);
    const hemi = new T.HemisphereLight('#fff4e6', '#ffd2a0', 1.8); S.add(hemi);
    const sun = new T.DirectionalLight('#ffe3b4', 2.45); sun.position.set(5, -10, 13); sun.shadow.radius = 2.6; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0009; sun.shadow.normalBias = 0.055;
    Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 60 }); S.add(sun, sun.target);
    // 가장자리가 살짝 밝아지는 인형 느낌
    const rim = (m, k) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.93,.82) * pow(1. - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.), 2.6) * ' + k.toFixed(2) + ';'); }; m.customProgramCacheKey = () => 'rim' + k; return m; };
    const atlas = A.draw(), mat = rim(new T.MeshLambertMaterial({ vertexColors: true }), 0.22), imat = rim(new T.MeshPhongMaterial({ vertexColors: true, map: atlas, specular: '#4a4036', shininess: 46 }), 0.3);
    const imatOf = o => rim(new T.MeshPhongMaterial(Object.assign({ vertexColors: true, map: atlas, specular: '#4a4036', shininess: 46 }, o)), 0.3);
    const imesh = (g, cast, recv, par) => { const m = mesh(g, cast, recv, par); m.material = imat; return m; };
    const mesh = (g, cast, recv, par) => { const m = new T.Mesh(g, mat); m.castShadow = cast !== false; m.receiveShadow = recv !== false; (par || S).add(m); return m; };

    const VM = new T.Scene(), vcam = new T.PerspectiveCamera(62, 1, 0.02, 20); vcam.up.set(0, 0, 1); vcam.lookAt(0, 1, 0); VM.add(new T.HemisphereLight('#fff6ea', '#f2c088', 1.75)); { const l = new T.DirectionalLight('#ffe6bc', 2.5); l.position.set(-1.6, -1.2, 4); l.target.position.set(0, 0.95, -0.2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 2.5; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.006; Object.assign(l.shadow.camera, { left: -1.5, right: 1.5, top: 1.1, bottom: -1.1, near: 1, far: 8 }); VM.add(l, l.target); }
    // 묶음 물건
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), Z = new T.Vector3();
    function pool(geo, max, cast, sc) {
      const m = new T.InstancedMesh(geo, imat, max); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = cast !== false; m.receiveShadow = true; m.count = 0; (sc || S).add(m);
      return { m, n: 0, max, add(x, y, z, s, rz, rx) { if (this.n >= max) return; E.set(rx || 0, 0, rz || 0); Q.setFromEuler(E); s = s === undefined ? 1 : s; m.setMatrixAt(this.n++, M.compose(V.set(x, y, z), Q, Z.set(s, s, s))); },
        flush() { m.count = this.n; m.visible = this.n > 0; if (this.n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, this.n * 16); m.instanceMatrix.needsUpdate = true; } this.n = 0; } };
    }
    const G = { rawPack: A.pack(), bowl: A.bowl({}), brick: A.brick(), tearL: A.halfPack(-1), tearR: A.halfPack(1), box: build([[rbox(0.98, 0.98, 0.86, 0.05), '#ffffff', [0, 0, 0.44], 1, 0, (x, y, z) => Math.abs(z) > 0.4 ? A.at(A.R.box, 0.5 + x * 0.3, 0.45 + y * 0.12) : A.at(A.R.box, Math.abs(x) > Math.abs(y) ? 0.5 + y * 0.96 : 0.5 + x * 0.96, 0.5 - z * 1.1)]]) };
    const P = { rawPack: pool(G.rawPack, 620), bowl: pool(G.bowl, 900), brick: pool(G.brick, 420), box: pool(G.box, 40), coin: pool(A.coin(), 200, false), bub: pool(A.bubble(), 420, false), crumb: pool(A.crumb(), 60, false), grain: pool(A.grain('#e8431c'), 90, false), clump: pool(build([...A.mound(0.17, 0.1, 14, 16, 0.014), ...A.mound(0.17, 0.08, 14, 10, 0.014).map(p => { const q = p.slice(); q[4] = [Math.PI, 0, 0]; return q; })]), 90, false) };
    // 그릇은 거리에 따라 세 가지 모형으로 나눠 그린다. 공장에서는 수백 개가 한꺼번에 나온다
    { const B0 = P.bowl, add0 = B0.add; P.bowl1 = pool(A.bowlFar({}, 1), 900); P.bowl2 = pool(A.bowlFar({}, 2), 900); P.bowl2.m.castShadow = false;
      B0.add = function (x, y, z, s, rz, rx) { const c = cam.position, d = ((x - c.x) ** 2 + (y - c.y) ** 2 + (z - c.z) ** 2) / Math.max(1, (s || 1) ** 2); if (d < 12) add0.call(B0, x, y, z, s, rz, rx); else (d < 90 ? P.bowl1 : P.bowl2).add(x, y, z, s, rz, rx); }; }
    const VP = { rawPack: pool(G.rawPack, 100, true, VM), bowl: pool(G.bowl, 100, true, VM), brick: pool(G.brick, 4, true, VM), box: pool(G.box, 40, true, VM), tearL: pool(G.tearL, 2, true, VM), tearR: pool(G.tearR, 2, true, VM), crumb: pool(A.crumb(), 24, true, VM), grain: pool(A.grain('#e8431c'), 110, true, VM), leaf: pool(A.grain('#4fae3a'), 14, true, VM) };
    let topKey = '';
    function setTops(u) { const k = ['onion', 'egg', 'cheese', 'cake', 'kimchi'].map(q => u[q] || 0).join(''); if (k !== topKey) { topKey = k; P.bowl.m.geometry.dispose(); P.bowl.m.geometry = VP.bowl.m.geometry = A.bowl(u); [1, 2].forEach(i => { const m = P['bowl' + i].m; m.geometry.dispose(); m.geometry = A.bowlFar(u, i); }); } }

    // 김과 먼지: 밝은 동그라미
    const puffMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 iP; attribute vec4 iC; varying vec2 u; varying vec4 c; void main(){ u=uv*2.-1.; c=iC; vec4 p=viewMatrix*vec4(iP.xyz,1.); p.xy+=position.xy*iP.w; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec2 u; varying vec4 c; void main(){ float a=1.-smoothstep(.05,1.,length(u)); a*=a*(3.-2.*a); gl_FragColor=vec4(c.rgb,c.a*a); }' });
    const PM = 1400, pg = new T.InstancedBufferGeometry(), pq = new T.PlaneGeometry(2, 2); pg.index = pq.index; pg.attributes.position = pq.attributes.position; pg.attributes.uv = pq.attributes.uv;
    const pA = new T.InstancedBufferAttribute(new Float32Array(PM * 4), 4), pC = new T.InstancedBufferAttribute(new Float32Array(PM * 4), 4); pA.setUsage(T.DynamicDrawUsage); pC.setUsage(T.DynamicDrawUsage); pg.setAttribute('iP', pA); pg.setAttribute('iC', pC); pg.instanceCount = 0;
    const pm = new T.Mesh(pg, puffMat); pm.frustumCulled = false; pm.renderOrder = 8; S.add(pm);
    const puffs = []; for (let i = 0; i < PM; i++) puffs.push({ t: 1, l: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, r: 1, g: 1, b: 1, a: 1 }); let pi = 0;
    function puff(x, y, z, vx, vy, vz, s, l, a, c) { const p = puffs[pi = (pi + 1) % PM]; p.t = 0; p.l = l; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = s; p.a = a; p.r = c ? c[0] : 1; p.g = c ? c[1] : 1; p.b = c ? c[2] : 1; }
    function burst(x, y, z, n, c) { for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random() * 0.4, v = 1.6 + Math.random(); puff(x, y, z, Math.cos(a) * v, Math.sin(a) * v, 0.8 + Math.random(), 0.26, 0.55, 0.75, c); } }

    performance.mark('물건');
    /* ---- 배경 ---- */
    /* 한 동네. 화면 y 위쪽이 집. 길 끝에 라면 산, 길 오른쪽 끝에서 손님이 온다 */
    let clouds; const park = new T.Group(); S.add(park);
    const ground = new T.Mesh(new T.CircleGeometry(110, 72), new T.MeshLambertMaterial({ color: '#b5dd82' })); ground.receiveShadow = true; S.add(ground);
    const yard = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ color: '#f1e3c8' })); yard.visible = false;
    { const w = [], flatC = (g, c, x, y, z) => w.push([g, c, [x, y, z]]), disc = (r, h) => up(new T.CylinderGeometry(r, r, h, 72));
      // 길: 산 앞에서 둥글게 돌고 오른쪽으로 뻗는다
      w.push([disc(1, 0.02), '#e6cfa2', [-9.2, -3.6, 0.006], [8.4, 7.6, 1]]); flatC(disc(5.5, 0.02), '#e9e2d3', -8.2, -3.8, 0.014); flatC(new T.BoxGeometry(75, 9.2, 0.02), '#e9e2d3', 32.35, -3.8, 0.012); flatC(disc(4.7, 0.02), '#6b7079', -8.2, -3.8, 0.03); flatC(new T.BoxGeometry(75, 7.0, 0.02), '#6b7079', 32.4, -3.8, 0.03);
      for (let i = 0; i < 24; i++) w.push([rbox(1.5, 0.16, 0.012, 0.004), '#fff1c0', [-1 + i * 3, -3.9, 0.046]]);
      for (let i = 0; i < 36; i++) w.push([rbox(0.03, 1.0, 0.012, 0.003), '#cfc6b2', [-2 + i * 2, 0.15, 0.028]], [rbox(0.03, 1.0, 0.012, 0.003), '#cfc6b2', [-2 + i * 2, -7.95, 0.028]]);
      // 앞마당과 산 앞 흙길, 가마솥 터, 공장 터
      flatC(new T.BoxGeometry(12.6, 3.6, 0.02), '#f3e8d2', 3.6, 1.6, 0.026); for (let i = 0; i < 5; i++) w.push([rbox(0.04, 3.5, 0.01, 0.003), '#d9ccb0', [-2.4 + i * 2.8, 1.6, 0.04]]); w.push([rbox(12.4, 0.04, 0.01, 0.003), '#d9ccb0', [3.6, 1.2, 0.04]]);
      const pad = (X, Y, nx, ny, c) => { const q = 0.9; w.push([rbox(nx * q + 0.42, ny * q + 0.42, 0.05, 0.02), c[0], [X, Y, 0.028]], [rbox(nx * q + 0.1, ny * q + 0.1, 0.05, 0.01), c[1], [X, Y, 0.034]]); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) w.push([rbox(q - 0.05, q - 0.05, 0.04, 0.015), c[2 + (i * 7 + j * 5 + (i * j) % 3) % 3], [X + (i - (nx - 1) / 2) * q, Y + (j - (ny - 1) / 2) * q, 0.05]]); };
      pad(-7.4, -10.6, 12, 5, ['#8f6f52', '#85674c', '#d2b48c', '#c9a97f', '#dabf99']);
      const gm = new T.Mesh(build(w), mat); gm.receiveShadow = true; S.add(gm); }
    /* 집. own 이면 차고가 열려 있고 속이 비었다 */
    function house(x, y, dir, c, roof, own) {
      const w = [], f = 4.1, add = (g, k, p, s, r) => w.push([g, k, p, s, r]), win = (a, b, z, W, h) => { add(rbox(W + 0.26, 0.14, h + 0.26, 0.05), '#fffaf0', [a, b, z]); add(rbox(W, 0.18, h, 0.03), '#8fc7e0', [a, b - 0.01, z]); add(rbox(W * 0.34, 0.19, h * 0.9, 0.02), '#b9e2f0', [a - W * 0.22, b - 0.012, z]); add(rbox(0.06, 0.22, h, 0.02), '#fffaf0', [a, b - 0.01, z]); add(rbox(W, 0.22, 0.06, 0.02), '#fffaf0', [a, b - 0.01, z]); for (const s of [-1, 1]) add(rbox(W * 0.32, 0.12, h + 0.2, 0.04), roof, [a + s * (W * 0.66 + 0.12), b, z]); add(rbox(W + 0.4, 0.34, 0.12, 0.04), '#fffaf0', [a, b - 0.08, z - h / 2 - 0.2]); };
      const tri = (W, D, H, k, p) => { const s = new T.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(0, H); s.closePath(); add(new T.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, D / 2, 0), k, p); };
      const gable = (W, D, H, p, k) => { const L = Math.hypot(W / 2 + 0.5, H * (W / 2 + 0.5) / (W / 2)), a = Math.atan2(H, W / 2); for (const s of [-1, 1]) { add(rbox(L, D + 1.0, 0.22, 0.06), k, [p[0] + s * (W / 4 + 0.22), p[1], p[2] + H / 2 - 0.06], 1, [0, s * a, 0]); for (let i = 0; i < 5; i++) add(rbox(L, 0.05, 0.05, 0.015), k === '#7d5a4a' ? '#6c4c3e' : '#00000022', [p[0] + s * (W / 4 + 0.24), p[1] - D / 2 + i * D / 4, p[2] + H / 2 + 0.06], 1, [0, s * a, 0]); add(rbox(L, 0.14, 0.3, 0.04), '#fffaf0', [p[0] + s * (W / 4 + 0.22), p[1] - D / 2 - 0.52, p[2] + H / 2 - 0.12], 1, [0, s * a, 0]); } };
      // 몸채: 2층
      add(rbox(8.4, 7, 6.0, 0.08), c, [7.0, f + 3.5, 3.0]); for (let i = 0; i < 19; i++) add(rbox(8.44, 7.04, 0.03, 0.01), '#00000018', [7.0, f + 3.5, 0.4 + i * 0.3]); add(rbox(8.6, 7.2, 0.4, 0.06), '#c9b59a', [7.0, f + 3.5, 0.2]); tri(8.4, 7, 2.5, c, [7.0, f + 3.5, 6.0]); gable(8.4, 7, 2.5, [7.0, f + 3.5, 6.0], roof); win(7.0, f - 0.05, 7.0, 0.9, 0.9); win(5.2, f - 0.05, 4.6, 1.3, 1.4); win(8.8, f - 0.05, 4.6, 1.3, 1.4); win(9.4, f - 0.05, 1.9, 1.5, 1.3);
      add(rbox(1.3, 0.2, 2.3, 0.05), '#fffaf0', [6.9, f - 0.02, 1.2]); add(rbox(1.06, 0.24, 2.1, 0.04), '#d9502e', [6.9, f - 0.03, 1.12]); add(ball(0.06, 10), '#ffd84a', [7.26, f - 0.2, 1.1]); add(rbox(0.7, 0.26, 0.6, 0.03), '#9fdcf0', [6.9, f - 0.035, 1.7]); add(rbox(4.6, 1.5, 0.18, 0.05), roof, [7.9, f - 0.6, 2.75], 1, [0.16, 0, 0]); for (const q of own ? [9.9] : [6.0, 9.9]) add(rbox(0.16, 0.16, 2.7, 0.03), '#fffaf0', [q, f - 1.15, 1.35]); if (own) add(rbox(0.12, 1.35, 0.12, 0.03), '#fffaf0', [6.0, f - 0.55, 2.3], 1, [-0.6, 0, 0]); /* 우리 집은 주방이 들어설 자리라 앞기둥 대신 벽에서 받친다 */
      // 차고 = 작업장
      const H = 3.5; if (own) { for (const s of [-1, 1]) { add(rbox(0.3, 8.0, H, 0.04), c, [s * 2.72, 6.0, H / 2]); add(rbox(0.5, 0.3, H, 0.04), '#fffaf0', [s * 2.6, 2.05, H / 2]); add(rbox(0.1, 7.5, 1.2, 0.02), '#5d6f80', [s * 2.54, 6.0, 0.6]); add(rbox(0.12, 7.5, 0.1, 0.02), '#e0402a', [s * 2.54, 6.0, 1.24]); add(rbox(0.1, 7.5, 2.2, 0.02), '#f7efe0', [s * 2.54, 6.0, 2.4]); }
        add(rbox(5.7, 0.3, H, 0.04), c, [0, 9.9, H / 2]); add(rbox(5.2, 0.1, H, 0.02), '#f7efe0', [0, 9.72, H / 2]); add(rbox(5.74, 0.3, 0.55, 0.05), '#fffaf0', [0, 2.05, H - 0.15]); add(rbox(5.3, 7.8, 0.12, 0.03), '#e9dcc4', [0, 6.0, H]); add(new T.BoxGeometry(5.2, 7.9, 0.02), '#c9c4bb', [0, 5.9, 0.035]); for (const s of [-1, 1]) add(new T.BoxGeometry(0.09, 5.6, 0.01), '#ffd84a', [s * 1.75, 5.2, 0.05]); }
      else { add(rbox(5.7, 8, H, 0.06), c, [0, 6.0, H / 2]); add(rbox(4.7, 0.2, 2.7, 0.05), '#fffaf0', [0, 2.0, 1.4]); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) add(rbox(1.0, 0.24, 0.52, 0.04), i === 3 ? '#8fc7e0' : '#f0e6d6', [-1.65 + j * 1.1, 1.98, 0.45 + i * 0.64]); }
      tri(5.7, 8, 1.7, c, [0, 6.0, H]); gable(5.7, 8, 1.7, [0, 6.0, H], roof); for (const s of [-1, 1]) add(rbox(0.26, 0.24, 0.42, 0.05), '#3b3a40', [s * 2.6, 1.84, 2.1]), add(rbox(0.18, 0.2, 0.26, 0.03), '#ffe9a8', [s * 2.6, 1.78, 2.1]);
      // 덤불
      for (const [bx, by, s] of [[4.0, 3.5, 0.6], [5.0, 3.6, 0.5], [8.4, 3.4, 0.62], [9.6, 3.5, 0.55], [10.8, 3.6, 0.7]]) if (!own || bx > 8) add(ball(s, 16), '#7dbb52', [bx, by, s * 0.5]), add(ball(s * 0.7, 14), '#93cc66', [bx + s * 0.6, by - 0.15, s * 0.4]), [0, 1, 2, 3].forEach(k => add(ball(0.07, 6), ['#ff9db0', '#ffffff', '#ffd84a'][k % 3], [bx + 0.5 * s * Math.cos(k * 1.9), by - s * 0.8, s * (0.5 + 0.2 * Math.sin(k * 4))]));
      const cos = dir > 0 ? 1 : -1; for (const p of w) { if (p[1].length > 7) p[1] = '#' + new T.Color(c).multiplyScalar(0.86).getHexString(); } const g = build(w); if (cos < 0) g.rotateZ(Math.PI); g.translate(x, y, 0); return g; }
    { const own = new T.Mesh(house(0, 0, 1, '#ffcf9a', '#7d5a4a', true), mat); own.castShadow = own.receiveShadow = true; S.add(own);
      for (const [x, y, d, c, r] of [[22, 1.2, 1, '#cfe3c0', '#5f7f8a'], [42, 1.2, 1, '#f6d7c4', '#a8583e'], [30, -9.4, -1, '#c9d8ee', '#5a648a'], [50, -9.4, -1, '#fff0cf', '#7d5a4a']]) { const m = new T.Mesh(house(x, y, d, c, r, false), mat); m.castShadow = m.receiveShadow = true; park.add(m); }
      // 나무, 언덕, 구름, 꽃
      const tree = build([[lathe([[0.3, 0], [0.18, 0.2], [0.13, 0.9], [0.17, 1.7]], 12), '#9a6236'], [cyl(0.05, 0.08, 0.8, 8), '#9a6236', [0.25, 0, 1.4], 1, [0, 0.7, 0]], ...Array.from({ length: 34 }, (_, i) => { const k = (i + 0.5) / 34, z = 1 - 2 * k, r = Math.sqrt(1 - z * z), a = i * 2.39996, q = 0.86 + 0.16 * Math.sin(i * 5.1), s = 0.36 + 0.1 * Math.sin(i * 3.7); return [ball(s, 9), ['#5f9f3f', '#6fb04a', '#80bf55', '#97d067'][Math.max(0, Math.min(3, Math.floor((z + 1) * 1.6 + 0.6 * Math.sin(i * 7.3) + 0.4)))], [Math.cos(a) * r * q, Math.sin(a) * r * q, 2.35 + z * 0.8], [1, 1, 0.8]]; }), [ball(0.8, 12), '#5a9a3c', [0, 0, 2.3]]]);
      const T0 = [[-9.6, 6.2, 1.5], [-5.2, 6.6, 1.3], [-12.4, 5.2, 1.2], [13.6, 5.4, 1.25], [16.4, 8, 1.6], [-13.2, -11.6, 1.4], [13.4, -11.2, 1.3], [17.6, -10.6, 1.5], [-3.9, 12, 1.7], [36, 5, 1.5], [22, -11, 1.4], [42, -12, 1.6], [57, 3, 1.6]]; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + 0.07 * Math.sin(i * 5), r = 30 + 9 * Math.abs(Math.sin(i * 2.7)), x = 8 + Math.cos(a) * r * 1.35, y = Math.sin(a) * r * 0.95; if (x < -12 && Math.abs(y) < 32 || (Math.abs(y + 4) < 7)) continue; T0.push([x, y, 1.6 + 1.1 * Math.abs(Math.sin(i * 1.9))]); }
      const I = new T.InstancedMesh(tree, mat, T0.length); I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; T0.forEach((p, i) => I.setMatrixAt(i, M.compose(V.set(p[0], p[1], 0), Q.setFromEuler(E.set(0, 0, i * 1.7)), Z.setScalar(p[2])))); S.add(I);
      { const bush = build([[ball(0.6, 14), '#7dbb52', [0, 0, 0.3], [1, 1, 0.8]], [ball(0.45, 12), '#93cc66', [0.45, -0.15, 0.24]], [ball(0.4, 12), '#6fae48', [-0.45, 0.1, 0.22]], ...Array.from({ length: 5 }, (_, i) => [ball(0.06, 6), ['#ffffff', '#ffd84a', '#ff9db0'][i % 3], [0.45 * Math.cos(i * 1.9), 0.45 * Math.sin(i * 1.9), 0.52 + 0.1 * Math.sin(i * 4)]])]), L0 = []; for (let i = 0; i < 260 && L0.length < 110; i++) { const a = i * 2.39996, r = 9 + 40 * Math.sqrt(i / 260), x = 8 + Math.cos(a) * r * 1.3, y = -3 + Math.sin(a) * r * 0.8; if (Math.abs(y + 3.9) < 6.2 || x < -12.5 || (x > -12.5 && x < 20 && y > -26 && y < -8) || (x > -4 && x < 58 && y > 0 && y < 13) || (x > 24 && x < 58 && y < -8 && y > -20)) continue; L0.push([x, y, 0.8 + 1.1 * Math.abs(Math.sin(i * 3.3))]); } const B2 = new T.InstancedMesh(bush, mat, L0.length); B2.receiveShadow = B2.castShadow = true; B2.frustumCulled = false; L0.forEach((p, i) => B2.setMatrixAt(i, M.compose(V.set(p[0], p[1], 0), Q.setFromEuler(E.set(0, 0, i * 2.1)), Z.setScalar(p[2])))); park.add(B2); }
      const h = []; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + 0.3; h.push([ball(1, 40), ['#a3cf7c', '#97c66f', '#aed88a'][i % 3], [8 + Math.cos(a) * 92, Math.sin(a) * 86, -7], [24 + i % 3 * 6, 24 + i % 3 * 6, 17 + i % 4 * 4]]); } for (let i = 0; i < 7; i++) { const x = 30 + i * 13, y = 88 - i * 5; h.push([lathe([[14, 0], [9, 8], [4, 19], [0.01, 26]], 9), '#9fc0cf', [x, y, -2], [1.2, 1.2, 1 + 0.25 * Math.sin(i * 2)]], [lathe([[5.4, 15.3], [4.2, 18.8], [0.01, 26.4]], 9), '#ffffff', [x, y, -2], [1.22, 1.22, 1.01 + 0.25 * Math.sin(i * 2)]]); } const hm = new T.Mesh(build(h), mat); S.add(hm);
      const c = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = 5 + Math.cos(a) * 88, y = Math.sin(a) * 88, z = 38 + i % 3 * 7; c.push([ball(6, 24), '#ffffff', [x, y, z], [1.4, 1.4, 0.55]], [ball(4.4, 22), '#ffffff', [x + 7 * Math.sin(a), y - 7 * Math.cos(a), z - 0.8], [1.3, 1.3, 0.55]], [ball(4, 22), '#ffffff', [x - 7 * Math.sin(a), y + 7 * Math.cos(a), z - 1], [1.3, 1.3, 0.55]]); } clouds = new T.Mesh(build(c), new T.MeshBasicMaterial({ color: '#ffffff', fog: false })); S.add(clouds);
      // 울타리, 우체통, 가로등, 풀포기와 꽃
      const w = []; for (let i = 0; i < 15; i++) { const x = -11.6 + i * 0.6; if (x < -3.1) w.push([rbox(0.14, 0.06, 0.95, 0.03), '#fffaf0', [x, 5.0, 0.47]], [rbox(0.62, 0.05, 0.1, 0.02), '#fffaf0', [x + 0.3, 5.03, 0.32]], [rbox(0.62, 0.05, 0.1, 0.02), '#fffaf0', [x + 0.3, 5.03, 0.7]]); }
      for (const x of [15.2, 28, 41]) w.push([cyl(0.07, 0.1, 4.6, 10), '#4d5558', [x, 0.4, 2.3]], [cyl(0.05, 0.05, 1.3, 8), '#4d5558', [x, -0.2, 4.5], 1, [1.3, 0, 0]], [ball(0.22, 14), '#fff2c0', [x, -0.8, 4.55], [1, 1.3, 0.6]]);
      w.push([cyl(0.05, 0.05, 1.0, 8), '#fffaf0', [-3.5, 1.5, 0.5]], [rbox(0.34, 0.5, 0.34, 0.12), '#e0402a', [-3.5, 1.5, 1.1]], [rbox(0.03, 0.05, 0.3, 0.01), '#ffd84a', [-3.3, 1.5, 1.3]]);
      const CF = ['#ffffff', '#ffd84a', '#ff9db0', '#ff8a4a']; for (let i = 0; i < 420; i++) { const a = i * 2.39996, r = 27 * Math.sqrt(i / 420), x = 3 + Math.cos(a) * r * 1.15, y = -3 + Math.sin(a) * r * 0.8; if ((y > -8.8 && y < 1.0) || Math.hypot(x + 7.4, y + 3.5) < 8.2 || (x > -3.2 && x < 11.6 && y > 0 && y < 12) || (x > -12 && x < 9 && y < -8 && y > -15) || (x < -13)) continue; if (i % 3) for (let k = 0; k < 3; k++) w.push([new T.ConeGeometry(0.035, 0.26, 4).rotateX(Math.PI / 2), i & 1 ? '#8fc75c' : '#a0d66c', [x + 0.08 * k, y + 0.05 * Math.sin(k * 3), 0.12], 1, [0.3 * Math.sin(k * 2), 0.3 * Math.cos(k * 3), 0]]); else { for (let k = 0; k < 5; k++) w.push([ball(0.06, 5), CF[i % 4], [x + 0.075 * Math.cos(k * 1.257), y + 0.075 * Math.sin(k * 1.257), 0.2]]); w.push([ball(0.045, 5), '#ffb01e', [x, y, 0.22]], [cyl(0.012, 0.012, 0.2, 4), '#7dbb52', [x, y, 0.1]]); } }
      mesh(build(w), true, true, park); }

    // 라면 산: 천만 봉지. 꼭대기는 한참 올려다봐야 보인다. 가까운 곳은 진짜 봉지, 먼 곳은 봉지 무늬를 덮은 땅
    // mount 의 원점은 산자락 (-14.9, -2.4). 줄어들 때도 자락은 제자리다
    const mount2 = { bag: { value: 1 }, tex: null }, mount = new T.Group(); mount.position.set(-14.9, -2.4, 0); S.add(mount);
    { const h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }, HILL = [[-27, 0, 27, 31], [-34, 31, 25, 23], [-44, -27, 27, 21]];
      // 산의 겉: 울퉁불퉁하되 자락은 고르게
      const rad = (q, th, z) => { const [, , Rr, H] = HILL[q], k = Math.min(1, z / 5); return Rr * Math.pow(Math.max(0, 1 - z / H), 0.92) + k * (0.55 * Math.sin(th * 13 + z * 0.55) + 0.42 * Math.sin(th * 29 - z * 0.9) + 0.35 * Math.sin(z * 1.7 + th * 7)); };
      const tex = A.carpet(atlas.image), far = rim(new T.MeshLambertMaterial({ map: tex }), 0.12);
      HILL.forEach(([cx, cy, Rr, H], q) => { const g = sheet(150, 64, (u, v) => { const th = (u - 0.5) * 3.9, z = H * (0.35 * v + 0.65 * v * v), r = rad(q, th, z); return [cx + Math.cos(th) * r - 0.12, cy + Math.sin(th) * r, z - 0.05]; }), p = g.attributes.position; for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getY(i) / 11, p.getZ(i) * 1.32 / 11); const m = new T.Mesh(g, far); m.receiveShadow = true; mount.add(m); });
      const bmat = imatOf({}); { const o0 = bmat.onBeforeCompile; bmat.onBeforeCompile = s => { o0(s); s.uniforms.uBag = mount2.bag; s.vertexShader = 'uniform float uBag;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position * uBag;'); }; bmat.customProgramCacheKey = () => 'bag'; } mount2.tex = tex;
      const mk = (g, n, cast) => { const I = new T.InstancedMesh(g, bmat, n); I.castShadow = cast; I.receiveShadow = true; I.count = 0; I.frustumCulled = false; mount.add(I); return I; };
      const hi = mk(A.pack(7), 2600, true), lo = mk(A.packTop(4), 14000, false), nor = new T.Vector3(), Q2 = new T.Quaternion(), ax = new T.Vector3(0, 0, 1), tint = new T.Color(), side = new T.Vector3(), upv = new T.Vector3(), sd = new T.Vector3();
      const lay = (J, q, th, z, i, lift, tilt, sc, dark) => { if (J.count >= J.instanceMatrix.count) return; const [cx, cy] = HILL[q], r = rad(q, th, z), e = 0.25, ra = rad(q, th, z + e), sl = (r - ra) / e; nor.set(Math.cos(th), Math.sin(th), sl).normalize(); const nx = nor.x, ny = nor.y, nz = nor.z; nor.x += (h(i, 3) - 0.5) * tilt; nor.y += (h(i, 4) - 0.5) * tilt; nor.z += (h(i, 5) - 0.4) * tilt; nor.normalize();
        side.set(-Math.sin(th), Math.cos(th), 0); upv.crossVectors(nor, side).normalize(); sd.crossVectors(upv, nor); M.makeBasis(sd, upv, nor); Q.setFromRotationMatrix(M); Q2.setFromAxisAngle(ax, (h(i, 6) - 0.5) * (h(i, 8) < 0.3 ? 5.5 : 1.7)); Q.multiply(Q2); J.setMatrixAt(J.count, M.compose(V.set(cx + Math.cos(th) * r + nx * lift, cy + Math.sin(th) * r + ny * lift, z + nz * lift), Q, Z.setScalar(sc))); J.setColorAt(J.count++, tint.setRGB(dark, dark * (0.9 + 0.1 * dark), dark * (0.8 + 0.2 * dark))); };
      let i = 0; const [cx0, cy0, R0] = HILL[0], reach = (x, y, z) => { const px = Math.max(0.3, x), py = Math.max(-5.8, Math.min(3.7, y)); return Math.hypot(x - px, y - py, z - 1.3); };
      for (let z = 0.02; z < 17; z += 0.225) for (let y = -19; y < 19; y += 0.33) { i++; const yy = y + (h(i, 11) - 0.5) * 0.26, zz = Math.max(0.03, z + (h(i, 12) - 0.5) * 0.2), r = rad(0, 0, zz); if (Math.abs(yy) > r * 0.96) continue; const th = Math.asin(yy / r), x = cx0 + Math.cos(th) * r, d = reach(x, yy, zz);
        if (d < 5.2) { lay(hi, 0, th, zz, i, 0.0, 0.35, 0.8, 0.5); if (h(i, 9) < 0.62) lay(hi, 0, th, zz + 0.05, i + 5e4, 0.09 + 0.09 * h(i, 2), 1.15, 0.8, 0.88 + 0.12 * h(i, 7)); } else if (d < 9 && h(i, 9) < 0.62) lay(lo, 0, th, zz, i, 0.04 + 0.1 * h(i, 2), 0.8, 0.86, 0.82 + 0.18 * h(i, 7)); }
      // 멀리는 멀수록 크게. 같은 크기로 두면 한 점으로 뭉개져 바위처럼 보인다
      HILL.forEach(([, , Rr, H], q) => { let s = 1; for (let z = 0.1; z < H - 0.6; z += 0.27 * s) { const r = rad(q, 0, z); s = Math.min(3, Math.max(1, (q ? 24 : 8 + z * 0.8) / 9)); for (let a = -1.45; a < 1.45; a += 0.4 * s / Math.max(1.2, r)) { i++; const th = a + (h(i, 11) - 0.5) * 0.3 * s / Math.max(1.2, r), zz = Math.max(0.05, z + (h(i, 12) - 0.5) * 0.24 * s), rr = rad(q, th, zz), y = Math.sin(th) * rr, d = q ? 99 : reach(HILL[0][0] + Math.cos(th) * rr, y, zz); if (d < 8.8 || h(i, 9) > 0.8) continue; const sz = q ? s : Math.min(3, Math.max(1, d / 9)); lay(lo, q, th, zz, i, (0.05 + 0.1 * h(i, 2)) * sz, 0.75, 0.9 * sz, 0.84 + 0.16 * h(i, 7)); } } });
      // 자락에 굴러떨어진 봉지
      for (let k = 0; k < 46; k++) { const y = -8 + 16 * h(k, 21), x = Math.sqrt(R0 * R0 - y * y) - R0 + 0.12 + 0.75 * h(k, 22) * h(k, 23); if (hi.count < 2600) { Q.setFromEuler(E.set((h(k, 24) - 0.5) * 0.5, (h(k, 25) - 0.5) * 0.5, h(k, 26) * TAU)); hi.setMatrixAt(hi.count, M.compose(V.set(x, y, 0.02), Q, Z.setScalar(0.8))); hi.setColorAt(hi.count++, tint.setScalar(1)); } }
      window.__hill = [hi.count, lo.count]; }
    const mSign = signTex('', 512, 128, '#fff8e8', '#ff7a2b', 78), mBoard = new T.Group(); mBoard.position.set(-12.3, 3.0, 0.75); mBoard.rotation.z = 1.05; mBoard.scale.setScalar(1.25); S.add(mBoard);
    mesh(build([[rbox(3.3, 0.14, 0.95, 0.06), '#a8672d', [0, 0, 0.95]], [cyl(0.08, 0.08, 1.4, 8), '#8a4a1c', [-1.1, 0.12, 0.2]], [cyl(0.08, 0.08, 1.4, 8), '#8a4a1c', [1.1, 0.12, 0.2]]]), true, true, mBoard);
    { const p = new T.Mesh(new T.PlaneGeometry(3.05, 0.76), new T.MeshLambertMaterial({ map: mSign })); p.rotation.x = Math.PI / 2; p.position.set(0, -0.08, 0.95); mBoard.add(p); }

    // 판매대
    const counter = new T.Group(), counterA = counter; counter.position.set(10.6, 0.4, 0); S.add(counter);
    mesh(build([[rbox(1.15, 3.9, 0.82, 0.1), '#ff9a55', [0, 0, 0.41]], [rbox(1.35, 4.1, 0.13, 0.05), '#fff3dc', [0, 0, 0.88]], ...[-1.4, -0.7, 0, 0.7, 1.4].map(y => [rbox(1.18, 0.3, 0.7, 0.05), '#fff3dc', [0, y, 0.42]])]), true, true, counter);
    mesh(build([[rbox(5.2, 5.0, 0.34, 0.06), '#d99a5b', [13.95, 0.4, 0.17]], ...[-2, -1.2, -0.4, 0.4, 1.2, 2].map(y => [rbox(5.1, 0.7, 0.05, 0.02), '#eab777', [13.95, y + 0.4, 0.34]])]), true, true); // 손님이 서는 마루
    // 간판(살수록 커진다)
    const board = new T.Group(); board.position.set(11.4, 3.6, 0); board.rotation.z = -0.75; S.add(board);
    const bSign = signTex('라면', 512, 256, '#ff7a2b', '#fff8e8', 170), bIn = new T.Group(); board.add(bIn);
    mesh(build([[cyl(0.09, 0.1, 2.3, 8), '#8a4a1c', [0, 0.2, 1.15]]]), true, true, board); mesh(build([[rbox(2.5, 0.2, 1.35, 0.1), '#ff7a2b', [0, 0, 0.6]], [rbox(2.7, 0.14, 1.55, 0.1), '#fff3dc', [0, 0.05, 0.6]]]), true, true, bIn); bIn.position.z = 2.0;
    { const p = new T.Mesh(new T.PlaneGeometry(2.2, 1.1), new T.MeshLambertMaterial({ map: bSign })); p.rotation.x = Math.PI / 2; p.position.set(0, -0.115, 0.6); bIn.add(p); }

    /* 작업장 안: 작업대, 공구, 물건을 올려 보여 주는 돌림판 */
    const turn = new T.Group(); turn.position.set(1.95, 9.15, 1.12); S.add(turn);
    { const w = [[rbox(4.7, 1.0, 0.1, 0.03), '#d99a5b', [0, 9.15, 0.78]], [rbox(4.5, 0.85, 0.7, 0.04), '#c93a26', [0, 9.2, 0.38]]]; for (const x of [-1.7, -0.6, 0.6, 1.7]) for (const z of [0.2, 0.42, 0.62]) w.push([rbox(0.98, 0.05, 0.18, 0.02), '#e0533c', [x, 8.76, z]], [rbox(0.4, 0.05, 0.03, 0.01), '#f4f1e8', [x, 8.72, z + 0.02]]);
      w.push([rbox(5.0, 0.06, 2.3, 0.02), '#d8b483', [0, 9.66, 2.3]], [cyl(0.42, 0.46, 0.27, 40), '#4d5558', [1.95, 9.15, 0.97]], [cyl(0.445, 0.445, 0.05, 40), '#ffd84a', [1.95, 9.15, 1.07]]);
      for (const s of [-1, 1]) { for (const z of [0.12, 0.85, 1.6, 2.3]) w.push([rbox(0.55, 2.5, 0.06, 0.02), '#d99a5b', [s * 2.2, 6.6, z]]); for (const y of [5.4, 7.8]) for (const q of [-0.25, 0.25]) w.push([rbox(0.06, 0.06, 2.5, 0.01), '#4d5558', [s * 2.2 + q, y, 1.25]]);
        for (let i = 0; i < 9; i++) { const z = [0.15, 0.88, 1.63][i % 3], y = 5.75 + Math.floor(i / 3) * 0.8, k = (i * 7 + (s > 0 ? 3 : 0)) % 4; if (k === 0) w.push([rbox(0.45, 0.6, 0.42, 0.04), '#e6b06a', [s * 2.2, y, z + 0.21]], [rbox(0.46, 0.1, 0.43, 0.02), '#f7d9a0', [s * 2.2, y, z + 0.21]]); else if (k === 1) w.push([cyl(0.17, 0.17, 0.42, 16), '#7fb6d6', [s * 2.2, y - 0.15, z + 0.21]], [cyl(0.17, 0.17, 0.42, 16), '#ffb347', [s * 2.2, y + 0.22, z + 0.21]]); else if (k === 2) w.push([rbox(0.42, 0.65, 0.3, 0.06), '#e0402a', [s * 2.2, y, z + 0.15]], [rbox(0.06, 0.3, 0.06, 0.02), '#3b3a40', [s * 2.2, y, z + 0.34]]); else w.push([lathe([[0.001, 0], [0.16, 0], [0.2, 0.3], [0.16, 0.34], [0.001, 0.34]], 16), '#8fc79a', [s * 2.2, y, z]]); } }
      for (const s of [-1, 1]) w.push([rbox(1.6, 0.2, 0.08, 0.03), '#4d5558', [s * 1.2, 6, 3.4]]);
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = s * (0.5 + i * 0.42); if (0) w.push([rbox(0.05, 0.04, 0.24, 0.015), ['#c9d4d6', '#a8672d'][i & 1], [x, 9.6, 3.16]], [i & 1 ? rbox(0.18, 0.08, 0.09, 0.02) : tor(0.05, 0.02, 14), i & 1 ? '#5b6a70' : '#c9d4d6', [x, 9.58, 3.3], 1, i & 1 ? 0 : [Math.PI / 2, 0, 0]]); }
      imesh(build(w), true, true); const l = new T.Mesh(build([-1, 1].map(s => [rbox(1.5, 0.14, 0.05, 0.02), '#fffbe8', [s * 1.2, 6, 3.35]])), new T.MeshBasicMaterial({ vertexColors: true })); S.add(l); }
    const door = new T.Group(); S.add(door); { const w = []; for (let i = 0; i < 4; i++) { w.push([rbox(4.7, 0.1, 0.78, 0.03), '#f6eee0', [0, 0, 0.39 + i * 0.78]]); for (let j = 0; j < 4; j++) w.push([rbox(0.98, 0.14, 0.5, 0.04), i === 3 ? '#8fc7e0' : '#eadfcb', [-1.65 + j * 1.1, 0, 0.39 + i * 0.78]]); } mesh(build(w), true, true, door); door.position.set(0, 2.2, 0); }
    { const s = signTex('작업장', 512, 128, '#fffaf0', '#ff7a2b', 96), p = new T.Mesh(new T.PlaneGeometry(1.9, 0.475), new T.MeshLambertMaterial({ map: s })); p.rotation.x = Math.PI / 2; p.position.set(0, 1.87, 3.66); S.add(p); }
    // 판매대 천막
    let posts; const tent = new T.Group(); tent.position.set(10.9, 0.4, 0); S.add(tent); { const w = [], n = 9; for (let i = 0; i < n; i++) { const y = -2.5 + (i + 0.5) * 5 / n, c = i & 1 ? '#fff8e8' : '#ff5a2a'; w.push([rbox(1.75, 5 / n, 0.06, 0.02), c, [-0.8, y, 3.15], 1, [0, -0.33, 0]], [rbox(1.75, 5 / n, 0.06, 0.02), c, [0.8, y, 3.15], 1, [0, 0.33, 0]]); for (const s of [-1, 1]) w.push([rbox(0.05, 5 / n, 0.34, 0.02), c, [s * 1.62, y, 2.72]], [cyl(5 / n / 2, 5 / n / 2, 0.05, 16), c, [s * 1.62, y, 2.55], 1, [0, Math.PI / 2, 0]]); } mesh(build(w), true, true, tent); const pp = y => [-0.75, 0.42].map(x => [cyl(0.055, 0.055, 3.25, 10), '#fffaf0', [x, y, 1.62]]); mesh(build(pp(2.45)), true, true, tent); posts = mesh(build(pp(-2.45)), true, true, tent); }
    performance.mark('배경'); // 메뉴판: 업그레이드를 여기서 보고 누른다
    const menuC = document.createElement('canvas'); menuC.width = 2048; menuC.height = 1024; const menuT = new T.CanvasTexture(menuC); menuT.colorSpace = T.SRGBColorSpace; menuT.anisotropy = 8; menuT.generateMipmaps = false; menuT.minFilter = T.LinearFilter;
    const menu = new T.Mesh(new T.PlaneGeometry(6.4, 3.2), new T.MeshBasicMaterial({ map: menuT, toneMapped: false })); menu.rotation.x = Math.PI / 2; menu.position.set(-0.3, 9.6, 2.12); menu.scale.set(0.64, 0.64, 1); S.add(menu);

    /* 끓이는 자리. 최대 여섯 벌을 미리 만들어 두고 켜고 끈다 */
    const ringMat = [new T.MeshBasicMaterial({ color: '#ff7a2b', depthTest: false, transparent: true }), new T.MeshBasicMaterial({ color: '#59c21f', depthTest: false, transparent: true }), new T.MeshBasicMaterial({ color: '#3a1a0a', depthTest: false, transparent: true, opacity: 0.55 })];
    const sg = [A.stool(), A.stove(), A.burner(), A.pot(), A.nood(), A.flame()], flameMat = new T.MeshBasicMaterial({ vertexColors: true }), backGeo = new T.RingGeometry(0.13, 0.27, 40);
    const spots = [], spots2 = []; let steel, riser; const g0 = o => o.g, steelOf = src => { const g = src.clone(), c = g.attributes.color, h = {}; for (let i = 0; i < c.count; i++) { T.Color.prototype.getHSL.call({ r: c.getX(i), g: c.getY(i), b: c.getZ(i) }, h, T.LinearSRGBColorSpace); if (h.h > 0.08 && h.h < 0.17 && h.s > 0.5 && h.l < 0.85) { const v = h.l > 0.5 ? 0.9 : 0.68; c.setXYZ(i, v * 0.93, v * 0.98, v); } } return g; };
    for (let i = 0; i < 9; i++) {
      const g = new T.Group(); S.add(g); g.visible = false;
      const o = { g, drop: 0, pour: 0, bump: 0, cup: new T.Group(), pot: new T.Group() }; g.add(o.cup, o.pot);
      imesh(sg[0], true, true, o.cup).scale.z = 0.74; imesh(sg[2], true, true, o.cup).position.set(0, 0, 0.445);
      imesh(sg[1], true, true, o.pot).scale.z = 0.72; o.body = new T.Group(); o.body.position.z = 0.68; g.add(o.body); imesh(sg[3], true, true, o.body); o.nm = imatOf({}); o.noods = sg[4].map(q => { const m = new T.Mesh(q, o.nm); m.receiveShadow = true; m.visible = false; m.morphTargetInfluences = [1]; o.body.add(m); return m; }); o.soup = new T.Mesh(A.soup(), imatOf({ transparent: true, depthWrite: false, specular: '#a08060', shininess: 90 })); o.soup.position.z = 0.2855; o.soup.receiveShadow = true; o.body.add(o.soup); o.red = o.rot = o.wait = 0; o.redWas = -1;
      o.flame = new T.Mesh(sg[5], flameMat); o.flame.position.z = 0.66; g.add(o.flame);
      o.ring = new T.Group(); const bk = new T.Mesh(backGeo, ringMat[2]); bk.renderOrder = 20; o.arc = new T.Mesh(new T.RingGeometry(0.15, 0.25, 40, 1, Math.PI / 2, -TAU), ringMat[0]); o.arc.material.side = T.DoubleSide; o.arc.renderOrder = 21; o.ring.add(bk, o.arc); o.ring.renderOrder = 20; g.add(o.ring);
      const two = i >= 3; if (two) { o.pot.scale.x = 1.25; const g = steel || (steel = steelOf(sg[3])); o.body.children[0].geometry = g; o.body.children[0].rotation.z = Math.PI / 2; o.riser = imesh(riser || (riser = build([[rbox(1.7, 1.1, 0.4, 0.05), '#fff1d6', [0, 0, 0.16]], [rbox(1.62, 0.05, 0.2, 0.02), '#ff5a2a', [0, -0.55, 0.2]]])), true, true, g0(o)); o.riser.position.z = -0.36; } o.cup.visible = !two; o.pot.visible = two; (two ? spots2 : spots).push(o);
    }
    ringMat[1].side = T.DoubleSide;

    // 가까운 자리 표시와 길 안내 화살표
    const near = new T.Mesh(new T.RingGeometry(0.62, 0.78, 36), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false })); near.renderOrder = 3; S.add(near);
    const arrow = mesh(build([[up(new T.ConeGeometry(0.42, 0.6, 32)), '#ff7a2b', [0, 0, 0.3], 1, [Math.PI, 0, 0]], [cyl(0.17, 0.17, 0.5, 24), '#ff7a2b', [0, 0, 0.8]]]), true, false);

    performance.mark('자리'); // 햄스터
    const bin = Uint8Array.from(atob(window.HAM_DATA.bin), c => c.charCodeAt(0)).buffer; window.HAM_DATA.bin = '';
    const ham = await window.HAM.makeCrew({ S, cam, FU: { uShy: { value: 0 } } }, { json: async () => window.HAM_DATA.json, buf: async () => bin }, window.HAM.FIELD);
    // 햄스터 모형의 뒤통수와 등에 면이 몇 개 빠져 있어 속이 비친다. 원본은 두고 불러온 뒤 작은 구멍만 메운다
    function fillHoles(g) {
      const p = g.attributes.aP, ix = g.index.array, M = new Map(), id = [], E = new Map(), nx = new Map(), add = []; for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); if (!M.has(k)) M.set(k, i); id[i] = M.get(k); }
      for (let i = 0; i < ix.length; i += 3) { const t = [id[ix[i]], id[ix[i + 1]], id[ix[i + 2]]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], r = b + '_' + a; if (E.has(r)) E.delete(r); else E.set(a + '_' + b, [a, b]); } }
      for (const [a, b] of E.values()) nx.set(a, b); const seen = new Set(); for (const a of nx.keys()) { if (seen.has(a)) continue; const l = []; let q = a; while (q !== undefined && !seen.has(q)) { seen.add(q); l.push(q); q = nx.get(q); } if (q !== a || l.length > 14 || p.getZ(a) < 0.1) continue; for (let i = 1; i < l.length - 1; i++) add.push(l[0], l[i + 1], l[i]); }
      if (add.length) { const n = new ix.constructor(ix.length + add.length); n.set(ix); n.set(add, ix.length); g.setIndex(new T.BufferAttribute(n, 1)); }
    }
    // 발밑 접촉 그림자: 해 그림자와 따로, 발이 땅에 붙어 보이게 옅게 깐다
    { const bm = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ float a=1.-smoothstep(.15,1.,length(u)); gl_FragColor=vec4(.13,.07,.06,.58*a); }' }), 160), mt = new T.Matrix4(), add = ham.add, beg = ham.begin, end = ham.end; bm.frustumCulled = false; bm.renderOrder = 1; bm.count = 0; S.add(bm); ham.shadow = () => { }; for (const q of ham.sets) fillHoles(q.g); let n = 0, k2 = 0;
      // 햄스터 그림은 해 그림자를 드리우지 않으므로, 보이지 않는 몸통이 대신 드리운다
      const cm = new T.InstancedMesh(build([[ball(0.4, 12), '#fff', [0, 0, 0.45], [1, 1, 1.05]], [ball(0.5, 14), '#fff', [0, 0, 1.0], [1, 1, 0.86]]]), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 160); cm.castShadow = true; cm.frustumCulled = false; cm.count = 0; S.add(cm);
      ham.begin = function () { n = k2 = 0; return beg.apply(ham, arguments); };
      ham.add = function (x, y, z, a, ph, an) { if (k2 < 160) { const k = an >= 100 ? Math.floor(an / 100) : 1; mt.makeScale(k, k, k); mt.setPosition(x, y, z); cm.setMatrixAt(k2++, mt); } if (n < 160 && (Math.abs(z) < 0.02 || Math.abs(z - 0.36) < 0.02)) { const k = an >= 100 ? Math.floor(an / 100) : 1; mt.makeScale(1.05 * k, 1.05 * k, 1); mt.setPosition(x, y, z + 0.052); bm.setMatrixAt(n++, mt); } return add.apply(ham, arguments); };
      ham.end = function () { bm.count = n; bm.visible = n > 0; bm.instanceMatrix.needsUpdate = true; cm.count = k2; cm.visible = k2 > 0; cm.instanceMatrix.needsUpdate = true; return end.apply(ham, arguments); }; }
    const seedOf = (fur, n) => ((fur + 0.5) / 8 - 0.335 + 1 + n) / 5.37;

    performance.mark('햄스터'); // 앞발
    const pawG = A.paw(), sleeveG = A.sleeve();
    const hands = [-1, 1].map(s => { const g = new T.Group(), h = new T.Mesh(pawG, imat), sl = new T.Mesh(sleeveG, mat); h.frustumCulled = sl.frustumCulled = false; h.castShadow = h.receiveShadow = sl.receiveShadow = true; sl.rotation.x = Math.PI / 2; sl.position.set(-0.003, -0.108, 0.037); g.add(h, sl); g.matrixAutoUpdate = false; VM.add(g); return { g, s, h, k: { x: 0 } }; });

    const tools = {}, soupCut = new T.Plane(new T.Vector3(0, 0, 1), 9), tMat = imatOf({ clippingPlanes: [soupCut], clipShadows: false }); R.localClippingEnabled = true; const mk = (n, p) => { const m = imesh(build(p), true, true, VM); m.material = tMat; m.frustumCulled = false; m.visible = false; tools[n] = m; };
    mk('chop', [-1, 1].map(s => [cyl(0.013, 0.007, 0.86, 8), '#b8703a', [s * 0.022, 0, 0.3], 1, [0, Math.PI + s * 0.035, 0]])); mk('ladle', [[cyl(0.014, 0.014, 0.75, 10), '#c9d4d6', [0, 0, 0.2]], [cyl(0.022, 0.022, 0.2, 10), '#7a4520', [0, 0, -0.1]], [ball(0.09, 18), '#dfe7ea', [0, 0.05, 0.62], [1, 1, 0.7]], [ball(0.075, 16), '#f0813a', [0, 0.085, 0.61], [1, 0.7, 0.6]]]); mk('oar', [[cyl(0.03, 0.03, 1.5, 12), '#b8703a', [0, 0, 0.45]], [rbox(0.24, 0.05, 0.55, 0.024), '#c98d50', [0, 0, 1.4]], [cyl(0.036, 0.036, 0.16, 12), '#7a4520', [0, 0, -0.26]]]);
    mk('packet', [[rbox(0.2, 0.035, 0.27, 0.014), '#e5321c', [0, 0, 0.02]], [rbox(0.205, 0.04, 0.09, 0.012), '#ffd84a', [0, 0, 0.02]], [rbox(0.2, 0.05, 0.03, 0.01), '#fff3da', [0, 0, 0.165]], [rbox(0.2, 0.03, 0.02, 0.006), '#c9241a', [0, 0, -0.13]]]); mk('bottle', [[lathe([[0.001, -0.18], [0.082, -0.17], [0.09, -0.05], [0.09, 0.1], [0.05, 0.17], [0.042, 0.2], [0.001, 0.2]], 28), '#d8261a'], [cyl(0.093, 0.093, 0.11, 28), '#fff3da', [0, 0, 0]], [lathe([[0.05, 0.19], [0.046, 0.23], [0.012, 0.33], [0.001, 0.33]], 20), '#ffc23c']]); tools.packet.material = tools.bottle.material = imat;
    P.sauce = pool(build([[ball(0.05, 10), '#b8140c', 0, [1, 1, 1.5]]]), 90, false); P.onion = pool(build([[tor(0.045, 0.02, 14, 8), '#4fae3a'], [tor(0.03, 0.012, 12, 6), '#c9efa0', [0.09, 0.03, 0]]]), 60, false); P.egg = pool(build([[ball(0.12, 18), '#fffaf0', 0, [1, 0.85, 0.42]], [ball(0.062, 14), '#ffab1c', [0, 0, 0.03]]]), 40, false); P.cheese = pool(build([[rbox(0.24, 0.24, 0.028, 0.01), '#ffc928']]), 40, false); P.cake = pool(build([[cyl(0.045, 0.045, 0.2, 14), '#fff6e8', [0, 0, 0], 1, [0, Math.PI / 2, 0]]]), 60, false); P.kimchi = pool(build([[rbox(0.19, 0.1, 0.03, 0.012), '#e5321c'], [rbox(0.08, 0.09, 0.034, 0.012), '#ffe3b8', [0.07, 0, 0]]]), 60, false);
    return { soupCut, posts, imatOf, mount2, tools, hemi, ground, yard, clouds, park, counterA, T, R, S, cam, sun, P, VM, vcam, VP, menu, menuC, menuT, hands, mount, board, bIn, bSign, mSign, turn, door, tent, spots, spots2, ringMat, near, arrow, ham, seedOf, setTops, puff, burst, puffs, pA, pC, pg, pm, mesh, imesh, imat, mat, build, signTex };
  };
})();
