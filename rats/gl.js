// 로켓 밥돌이 — 3D 그림판. 규칙과 판정은 combat.js·actors.js 그대로이고 여기서는 W 를 읽어 그리기만 한다.
// 자리 맞추기: 비스듬한 직교 카메라. 바닥의 앞뒤를 1/sin(기울기), 높이를 1/cos(기울기) 만큼 늘려 원래 화면 좌표(px)와 새 그림이 딱 겹친다.
(function () {
  'use strict';
  const T = window.THREE, { dcos, dsin, lerp, clamp } = GM, C = RatsCombat, W = C.W, UI = RatsUI, TAU = Math.PI * 2;
  const S = 30, K = 25 / 30, PIT = 38 * Math.PI / 180, SP = Math.sin(PIT), CP = Math.cos(PIT), rnd = (a, b) => a + Math.random() * (b - a);
  // 설정(게임 저장과 다른 칸): shake 0 끔 / .4 약하게 / 1 원래대로, flash 켜고 끄기
  const FX_KEY = 'rats_fx_v1', FX = { shake: .4, flash: 1 };
  try { Object.assign(FX, JSON.parse(localStorage.getItem(FX_KEY) || '{}')); } catch (e) { }
  const cv = document.getElementById('gl');
  const GLX = window.RatsGL = { ok: false, FX, saveFX() { try { localStorage.setItem(FX_KEY, JSON.stringify(FX)); } catch (e) { } }, show(v) { if (cv) cv.style.display = v ? 'block' : 'none'; } };
  let fail = !T || !cv; GLX.ready = () => GLX.ok || fail || performance.now() > 15000; // 그림판이 준비되기 전에는 시작하지 않는다. 3D 가 안 되는 기기는 예전 그림으로
  if (!T || !cv) return;
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, stencil: true, powerPreference: 'high-performance' }); } catch (e) { fail = true; return; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); GLX.ok = false; }); cv.addEventListener('webglcontextrestored', () => { GLX.ok = true; });
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 140); cam.up.set(0, 0, 1);
  const X = x => x / S, Y = y => -y / (S * SP), Z = h => h / (S * CP);

  // ---- 재질: 햄스터 셰이더(ham.global.js)와 같은 해, 같은 색 바꾸기를 쓴다 ----------------------------------
  const LIT = `precision highp float; precision highp int; const vec3 SUN = vec3(-.4498, -.4998, .7397), SUNC = vec3(1.50, 1.36, 1.12); uniform vec3 uV; uniform vec4 uL[8]; uniform vec3 uLC[8];
vec3 tone(vec3 x) { x *= .68; vec3 a = x * (2.51 * x + .03), b = x * (2.43 * x + .59) + .14; x = pow(clamp(a / b, 0., 1.), vec3(1. / 2.2)); float l = dot(x, vec3(.3, .59, .11)); return mix(vec3(l), x, 1.12); }
vec3 lit(vec3 a, vec3 N, float gl) { vec3 amb = vec3(.47, .47, .56); float nl = max((dot(N, SUN) + .22) / 1.22, 0.), nv = max(dot(N, uV), 0.); vec3 c = a * (amb * (.62 + .38 * N.z) + SUNC * nl); c += a * vec3(1., .55, .4) * .10 * (1. - nl); c += mix(a, vec3(.8, .82, .95), .4) * (amb + .3) * pow(1. - nv, 2.6) * .36; vec3 h = normalize(uV + SUN); c += SUNC * pow(max(dot(N, h), 0.), mix(18., 70., gl)) * gl * .55; return c; }
vec3 glow(vec3 a, vec3 N, vec3 w) { vec3 c = vec3(0.); for (int i = 0; i < 8; i++) if (uL[i].w > 0.) { vec3 d = (uL[i].xyz - w) * vec3(1., %SP%, %CP%); float l = length(d), k = max(0., 1. - l / uL[i].w); c += (a + .06) * uLC[i] * k * k * (.35 + .65 * max(dot(N, d / max(l, .01)), 0.)); } return c; }
`.replace('%SP%', SP.toFixed(4)).replace('%CP%', CP.toFixed(4));
  const uL = { value: Array.from({ length: 8 }, () => new T.Vector4()) }, uLC = { value: Array.from({ length: 8 }, () => new T.Vector3()) }; let lights = [];
  const light = (x, ys, h, c, a, r) => { if (a > .02) lights.push([X(x), Y(ys + h), Z(h), r / S, c, a]); };
  function setLights() { lights.sort((a, b) => b[5] * b[3] - a[5] * a[3]); for (let i = 0; i < 8; i++) { const l = lights[i]; if (l) { uL.value[i].set(l[0], l[1], l[2], l[3]); uLC.value[i].set(l[4][0], l[4][1], l[4][2]).multiplyScalar(l[5]); } else uL.value[i].w = 0; } lights = []; }
  const uV = { value: new T.Vector3(0, -CP, SP) };
  const toy = (face, holes, gloss) => new T.RawShaderMaterial({
    glslVersion: T.GLSL3, uniforms: { uV, uL, uLC, uF: { value: new T.Vector4(...(face || [0, 0, 0]), 0) }, uH: { value: Array.from({ length: 8 }, (_, i) => new T.Vector3(...((holes || [])[i] || [0, 0, 0]))) }, uG: { value: gloss == null ? .35 : gloss } },
    vertexShader: `precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position, normal, color; in float aB; in mat4 instanceMatrix; in vec4 iT, iF; out vec3 vN, vC, vR, vW; out float vB; flat out vec3 m0, m1, m2; flat out vec4 vT, vF;
void main() { mat3 m = mat3(instanceMatrix); vec3 q = max(vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2])), 1e-6); m0 = m[0] / q.x; m1 = m[1] / q.y; m2 = m[2] / q.z; vN = m * (normal / q); vW = (instanceMatrix * vec4(position, 1.)).xyz; vC = color; vR = position; vB = aB; vT = iT; vF = iF; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: LIT + `in vec3 vN, vC, vR, vW; in float vB; flat in vec3 m0, m1, m2; flat in vec4 vT, vF; uniform vec4 uF; uniform vec3 uH[8]; uniform float uG; out vec4 o;
void main() { if (vF.y < .99 && fract(52.98 * fract(.0671 * gl_FragCoord.x + .00584 * gl_FragCoord.y)) > vF.y) discard;
  vec3 a = mix(vC, vC * .25 + vT.rgb * .8, vT.a), N = normalize(vN); vec2 p = vR.xz;
  if (vB > .5) { // 치즈 구멍: 위쪽은 그늘, 아래쪽은 빛
    float sd = vR.y < 0. ? 1. : -1.; for (int i = 0; i < 8; i++) if (uH[i].z > 0.) { vec2 d = (p - uH[i].xy) / uH[i].z; float r = length(d), k = 1. - smoothstep(.90, 1.04, r), e = smoothstep(.98, 1.08, r) * (1. - smoothstep(1.08, 1.35, r)); vec3 t = m0 * d.x + m2 * d.y; t /= max(length(t), 1e-4); N = normalize(N - t * (k * r * 1.5 - e * .55)); a *= mix(vec3(1.), vec3(.80, .60, .36) * (.62 + .38 * r), k); }
    if (uF.z > 0. && vR.y < 0.) { // 얼굴: 콩눈, 볼, 작은 입
      vec2 f = (p - uF.xy) / uF.z; float x = abs(f.x), w = fwidth(f.y) * .8 + .004, bl = smoothstep(.03, .012, abs(fract(vF.z) - .5)); vec2 b = (vec2(x, f.y) - vec2(.29, -.095)) / vec2(.085, .055);
      a = mix(a, vec3(.96, .30, .22), .62 * exp(-pow(dot(b, b), 1.3)));
      float m = abs(length(f - vec2(0., -.055)) - .055); if (f.y < -.06) a = mix(a, vec3(.16, .05, .03), smoothstep(.014 + w, .014, m));
      vec2 e = (vec2(x, f.y) - vec2(.165, .035)) / vec2(.050, .074 * mix(1., .14, bl)); float l = length(e); a = mix(a, vec3(.014, .008, .008), smoothstep(1. + w * 14., 1., l));
      if (bl < .3) a = mix(a, vec3(1.7), smoothstep(.018 + w, .018 - w * .3, length(vec2(f.x - sign(f.x) * .165 + .013, f.y - .062)))); } }
  vec3 c = tone(lit(a, N, uG) + glow(a, N, vW)); o = vec4(mix(c, vec3(1., .98, .92), vF.x), 1.); }`
  });
  // 모양 만들기: [도형, 색, 자리, 크기, 돌림, 몸통?] 를 하나로 합친다
  const col = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  function build(parts) {
    const P = [], N = [], K = [], B = [], I = [], M = new T.Matrix4(), Q = new T.Quaternion(), v = new T.Vector3(), nm = new T.Matrix3();
    for (const [g, c, p, s, r, b] of parts) {
      M.compose(new T.Vector3(...(p || [0, 0, 0])), Q.setFromEuler(new T.Euler(...(r || [0, 0, 0]))), typeof s === 'object' ? new T.Vector3(...s) : new T.Vector3(s || 1, s || 1, s || 1)); nm.getNormalMatrix(M);
      const o = P.length / 3, gp = g.attributes.position, gn = g.attributes.normal, f = typeof c === 'function' ? c : null, cc = f ? null : col(c);
      for (let i = 0; i < gp.count; i++) { v.fromBufferAttribute(gp, i); const k = f ? f(v.x, v.y, v.z) : cc; v.applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); K.push(...k); B.push(b ? 1 : 0); }
      const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) I.push(o + ix.getX(i)); else for (let i = 0; i < gp.count; i++) I.push(o + i);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 1)); g.setIndex(I); return g;
  }
  const uD = { value: new T.Vector3() }, uE = { value: new T.Vector2(1, SP) }, SHF = 'precision highp float; in vec3 shW; in float shA; uniform vec3 uD; uniform vec2 uE; out vec4 o; void main() { if (shA < .5 || length((shW.xy - uD.xy) * uE) > uD.z) discard; o = vec4(.045, .035, .16, .46); }';
  const SHP = 'shW = vec3(ws.xy + vec2(.50, .34) * max(ws.z, 0.), .018); gl_Position = projectionMatrix * viewMatrix * vec4(shW, 1.);';
  const shMat = (vs, un) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vs, fragmentShader: SHF, uniforms: Object.assign({}, un, { uD, uE }), transparent: true, depthWrite: false, side: T.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp });
  const shToy = shMat('precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in mat4 instanceMatrix; in vec4 iF; out vec3 shW; out float shA; void main() { vec3 ws = (instanceMatrix * vec4(position, 1.)).xyz; shA = iF.y; ' + SHP + ' }');
  const _M = new T.Matrix4(), _Q = new T.Quaternion(), _E = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
  const outMat = (w, c) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, side: T.BackSide, uniforms: { uW: { value: w }, uC: { value: new T.Vector3(...c) } },
    vertexShader: 'precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform float uW; in vec3 position, normal; in mat4 instanceMatrix; in vec4 iF; flat out float al; void main() { al = iF.y; vec3 a = abs(position); vec3 n = dot(normal, normal) > .01 ? normal : normalize(position); gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position + n * uW, 1.); gl_Position.z += .0006; }',
    fragmentShader: 'precision highp float; uniform vec3 uC; flat in float al; out vec4 o; void main() { if (al < .99 && fract(52.98 * fract(.0671 * gl_FragCoord.x + .00584 * gl_FragCoord.y)) > al) discard; o = vec4(uC, 1.); }' });
  function pool(geo, mat, max, noSh, ow, oc) {
    const m = new T.InstancedMesh(geo, mat, max), iT = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), iF = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); for (const a of [m.instanceMatrix, iT, iF]) a.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('iT', iT); geo.setAttribute('iF', iF); m.frustumCulled = false; m.count = 0; scene.add(m); let sh = null; if (!noSh) { sh = new T.InstancedMesh(geo, shToy, max); sh.instanceMatrix = m.instanceMatrix; sh.frustumCulled = false; sh.count = 0; sh.renderOrder = 2; scene.add(sh); } let ol = null; if (ow) { ol = new T.InstancedMesh(geo, outMat(ow, oc), max); ol.instanceMatrix = m.instanceMatrix; ol.frustumCulled = false; ol.count = 0; scene.add(ol); }
    return {
      m, n: 0, max,
      add(x, y, z, sx, sy, sz, rx, ry, rz, t, ta, fl, al, sd) { if (this.n >= max) return; _E.set(rx, ry, rz, 'ZXY'); m.setMatrixAt(this.n, _M.compose(_p.set(x, y, z), _Q.setFromEuler(_E), _s.set(sx, sy, sz))); iT.setXYZW(this.n, t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0, ta || 0); iF.setXYZW(this.n++, fl || 0, al == null ? 1 : al, sd || 0, 0); },
      flush() { m.count = this.n; m.visible = this.n > 0; if (sh) { sh.count = this.n; sh.visible = m.visible; } if (ol) { ol.count = this.n; ol.visible = m.visible; } if (this.n) for (const [a, k] of [[m.instanceMatrix, 16], [iT, 4], [iF, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true; } this.n = 0; }
    };
  }
  const mesh3 = (P, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  // 통통한 덩어리: 둘레 Rf(각), 두께 t. 앞은 -y
  function puffy(Rf, t, nu, nv, pw) {
    const P = [], I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const v = j / nv * Math.PI, u = i / nu * TAU, r = Math.pow(Math.max(0, Math.sin(v)), pw), c = Math.cos(v), y = -Math.sign(c) * Math.pow(Math.abs(c), .85) * t, q = Rf(u) * r; P.push(Math.cos(u) * q, y, Math.sin(u) * q); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu, c = a + nu, d = b + nu; I.push(a, c, b, b, c, d); }
    return mesh3(P, I);
  }
  const mixc = (a, b, k) => a.map((e, i) => e + (b[i] - e) * clamp(k, 0, 1));
  const GOLD = [.90, .50, .055], RIND = [.80, .27, .02], PALE = [.90, .66, .28];
  const starG = k => puffy(u => k * (.64 + .36 * Math.pow((Math.cos(5 * (u - Math.PI / 2)) + 1) / 2, 1.15)), k * .54, 80, 16, .60);
  const starC = k => (x, y, z) => { const r = Math.hypot(x, z) / k; return mixc(mixc(GOLD, RIND, (r - .62) * 1.7), RIND, y > .02 ? .5 : 0); };
  function moonG() { // 통통한 초승달: 굵기가 바뀌는 관을 활 모양으로 구부린다
    const P = [], I = [], nu = 16, nv = 34, a0 = .98, a1 = TAU - .98, rr = .40;
    for (let j = 0; j <= nv; j++) { const t = j / nv, a = a0 + (a1 - a0) * t, w = .335 * Math.pow(Math.sin(Math.PI * clamp(t, .0008, .9992)), .62), cx = Math.cos(a) * rr, cz = Math.sin(a) * rr; for (let i = 0; i < nu; i++) { const b = i / nu * TAU, n = Math.cos(b) * w; P.push(cx + Math.cos(a) * n, Math.sin(b) * w * .92, cz + Math.sin(a) * n); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu, c = a + nu, d = b + nu; I.push(a, b, c, b, d, c); }
    return mesh3(P, I);
  }
  const ball = (r, n = 20) => new T.SphereGeometry(r, n, Math.round(n * .7)), cyl = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n).rotateZ(-Math.PI / 2), box = (x, y, z) => new T.BoxGeometry(x, y, z); // cyl 은 +x 로 눕는다. a 가 앞쪽 끝
  const rockG = () => { const g = new T.IcosahedronGeometry(1, 4), p = g.attributes.position, nrm = g.attributes.normal, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * 2.6 + v.z * 1.7) + .08 * Math.sin(v.y * 3.3 - v.x * 2.1); p.setXYZ(i, v.x * k, v.y * k, v.z * k * .8); nrm.setXYZ(i, v.x, v.y, v.z); } return g; };
  const POOL = {
    star: pool(build([[starG(.76), starC(.76), 0, 1, 0, 1]]), toy([0, -.02, 1.0], [[-.36, .20, .095], [.30, -.36, .085], [.05, .46, .07], [-.30, -.42, .06], [.47, .17, .055]]), 240, 0, .042, [.20, .035, .13]),
    moon: pool(build([[moonG(), (x, y, z) => mixc([.93, .27, .025], [.62, .09, .012], (Math.hypot(x, z) - .56) * 3.4), 0, 1.08, 0, 1]]), toy([-.40, .02, .98], [[-.22, .50, .10], [-.30, -.47, .095], [.06, -.56, .06], [.12, .56, .055], [-.60, .34, .055]]), 240, 0, .042, [.20, .035, .13]),
    planet: pool(build([[ball(.60, 24), (x, y, z) => mixc([.94, .80, .52], [.86, .56, .26], .25 - z * .9), 0, 1, 0, 1], [new T.TorusGeometry(.90, .115, 8, 40), (x, y) => mixc([.62, .05, .06], [.86, .16, .10], (Math.hypot(x, y) - .84) * 6), 0, [1, 1, .42], [.30, -.20, 0]]]), toy([0, .10, 1.02], [[-.36, .34, .11], [.38, .33, .085], [.10, .48, .06], [-.42, -.24, .08], [.30, -.36, .10]]), 240, 0, .042, [.20, .035, .13]),
    ally: pool(build([[starG(.42), (x, y, z) => mixc([.95, .42, .58], [.80, .10, .30], (Math.hypot(x, z) / .42 - .6) * 1.8), 0, 1, 0, 1]]), toy([0, -.01, .58]), 60, 0, .03, [1., .93, .97]),
    coin: pool(build([[new T.CylinderGeometry(.27, .27, .19, 14, 1, false, 0, 1.15).rotateX(Math.PI / 2).translate(-.1, .06, 0), '#ffd050'], [ball(.05, 8), '#d98a14', [.03, .0, .09], [1, 1, .3]], [ball(.035, 8), '#d98a14', [.0, -.08, .09], [1, 1, .3]]]), toy(null, null, .8), 900, 0, .055, [.40, 1., .86]),
    crumb: pool(build([[new T.DodecahedronGeometry(.11, 1), '#b5641c', 0, [1, .85, .8]]]), toy(null, null, .2), 500),
    rock: pool(build([[rockG(), '#6a63b4', 0, 1, 0, 1]]), toy(null, [[-.35, .2, .26], [.4, -.25, .2], [.15, .5, .14]], .1), 40, 1),
    globeA: pool(build([[ball(1, 48), (x, y, z) => { const k = .5 + .5 * Math.sin(z * 9 + Math.sin(x * 2) * .5); return mixc([.30, .16, .62], [.62, .34, .80], k * k * (3 - 2 * k)); }], [new T.TorusGeometry(1.62, .17, 14, 90), (x, y) => mixc([.80, .46, .62], [.42, .28, .74], (Math.hypot(x, y) - 1.5) * 4), 0, [1, 1, .16]]]), toy(null, null, .3), 1, 1),
    globeB: pool(build([[ball(1, 48), (x, y, z) => mixc([.06, .30, .56], [.22, .66, .74], .5 + .5 * Math.sin(z * 5 + Math.sin(x * 3 + y * 2) * 1.1)), 0, 1, 0, 1]]), toy(null, null, .3), 1, 1),
    bit: pool(build([[box(.16, .16, .05), '#000000']]), toy(null, null, .5), 300),
    shell: pool(build([[cyl(.05, .05, .17, 10), '#f3ede0'], [cyl(.054, .054, .06, 10), '#ff7a3c', [-.06, 0, 0]]]), toy(null, null, .8), 80),
  };

  // ---- 무기: 장난감 대포. b = 통의 자리 [옆, 위], two = 뒤로도 쏘는 것, tri = 세 방향 --------------------------
  const GUNS = { single: { b: [[0, 0]], r: .13 }, bigger: { b: [[0, 0]], r: .2 }, shotgun: { b: [[-.09, 0], [.09, 0]], r: .11, bell: 1 }, dual: { b: [[-.13, 0], [.13, 0]], r: .1 }, dual_op: { b: [[-.13, 0], [.13, 0]], r: .1, two: 1 }, quad: { b: [[-.3, 0], [-.1, .05], [.1, .05], [.3, 0]], r: .09 }, triple: { b: [[-.17, 0], [0, .1], [.17, 0]], r: .095 }, triple_op: { tri: 1, b: [[0, 0]], r: .11 }, single_op: { b: [[0, 0]], r: .12, two: 1 } };
  const gunPool = {};
  function gun(k) {
    if (gunPool[k]) return gunPool[k];
    const D = GUNS[k] || GUNS.single, w = [], wide = D.tri ? 0 : Math.max(...D.b.map(q => Math.abs(q[0])));
    const one = a => { for (const [y, z] of D.b) { const c = Math.cos(a), s = Math.sin(a), at = x => [x * c - y * s, x * s + y * c, z], r = [0, 0, a]; w.push([cyl(D.r * (D.bell ? 1.25 : 1.05), D.r * .9, .50, 20), '#f3ede0', at(.33), 1, r], [cyl(D.r * 1.42, D.r * 1.25, .13, 22), '#ff7a3c', at(.60), 1, r], [cyl(D.r * .95, D.r * .95, .02, 18), '#2a2145', at(.668), 1, r], [cyl(D.r * 1.12, D.r * 1.12, .07, 20), '#38c3a4', at(.22), 1, r]); } };
    if (D.tri) for (let i = 0; i < 3; i++) one(i * TAU / 3); else { one(0); if (D.two) one(Math.PI); }
    w.push([ball(.2, 20), '#ff7a3c', 0, [1.15, 1 + wide * 2.6, .95]], [ball(.085, 14), '#ffd25c', [0, 0, .17], [1, 1, .7]], [cyl(.05, .06, .24, 12), '#5a4a86', [-.02, 0, -.2], 1, [0, Math.PI / 2, 0]]);
    return gunPool[k] = pool(build(w), toy(null, null, .8), 2);
  }
  // ---- 빛과 연기: 네모 하나를 여러 번 찍는다. 미리 곱한 색이라 밝아지는 것과 가리는 것을 한 번에 그린다 -------------
  const QM = 5200, qg = new T.InstancedBufferGeometry(), qp = new T.PlaneGeometry(2, 2); qg.index = qp.index; qg.setAttribute('position', qp.attributes.position);
  const QA = ['iP', 'iA', 'iC', 'iE'].map(n => { const a = new T.InstancedBufferAttribute(new Float32Array(QM * 4), 4); a.setUsage(T.DynamicDrawUsage); qg.setAttribute(n, a); return a; }); qg.instanceCount = 0; let qn = 0;
  // 종류: 0 부드러운 빛 1 뭉게구름 2 고리 3 캡슐(총알, 불꽃 줄기) 4 별 5 납작한 그늘 6 네 갈래 반짝임. iE.x = 1 이면 바닥에 눕는다
  const qmat = new T.RawShaderMaterial({
    glslVersion: T.GLSL3, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in vec4 iP, iA, iC, iE; out vec2 u; out vec4 c; flat out vec4 e; flat out float asp;
void main() { u = position.xy; c = iC; e = vec4(iP.w, iE.y, iA.w, iE.w); float L = max(length(iA.xy), 1e-4); asp = L / max(iA.z, 1e-4); vec2 n = vec2(-iA.y, iA.x) / L * iA.z, d = iA.xy * u.x + n * u.y; vec4 v; if (iE.x > .5) v = viewMatrix * vec4(iP.xyz + vec3(d.x, d.y / ${SP.toFixed(5)}, 0.), 1.); else { v = viewMatrix * vec4(iP.xyz, 1.); v.xy += d; } gl_Position = projectionMatrix * v; gl_Position.z -= iE.z; }`,
    fragmentShader: `precision highp float; in vec2 u; in vec4 c; flat in vec4 e; flat in float asp; out vec4 o;
void main() { float r = length(u), a = 0.; vec3 k = c.rgb; int t = int(e.x + .5);
  if (t == 0) { a = max(0., 1. - r); a = a * a * (1.6 - .6 * a); }
  else if (t == 1) { a = smoothstep(1., .72, r); k *= .80 + .26 * clamp(u.y * .7 - u.x * .35 + .35, 0., 1.); }
  else if (t == 2) { float w = max(e.z, .02); a = smoothstep(1., .96, r) * smoothstep(1. - w - .06, 1. - w * .55, r); }
  else if (t == 3) { vec2 q = vec2(max(0., abs(u.x) * asp - (asp - 1.)), u.y); float d = length(q); a = smoothstep(1., .55, d) * mix(1., smoothstep(-1., .7, u.x), e.z); k = mix(k, vec3(1.), smoothstep(.62, .25, d) * e.w); }
  else if (t == 4) { float g = atan(u.y, u.x) + e.w, s = .50 + .38 * pow(.5 + .5 * cos(5. * g), 1.3); a = smoothstep(s + .06, s - .04, r); k = mix(k, vec3(1.), smoothstep(s, s * .25, r) * .75); }
  else if (t == 5) a = smoothstep(1., .35, r);
  else if (t == 7) { float g = atan(u.y, u.x) + e.w, s = .72 + .12 * sin(g * 3.) + .10 * sin(g * 5. + 1.); a = smoothstep(s, s - .06, r); k = mix(k * .78, k * 1.12, smoothstep(s, s - .3, r)); }
  else { vec2 q = abs(u); a = min(1., max(0., 1. - (q.x + q.y + 14. * q.x * q.y)) * 1.9); }
  a *= c.a; if (a < .003) discard; o = vec4(k * a, a * (1. - e.y)); }`
  });
  const qm = new T.Mesh(qg, qmat); qm.frustumCulled = false; qm.renderOrder = 8; scene.add(qm);
  // 화면 자리 (x, ys) 이고 땅에서 h 만큼 뜬 곳. ax, ay = 반지름(px) 방향. add 1 = 더하는 빛
  // 더해지는 빛이 화면에 너무 많이 쌓이면 모두 함께 낮춘다. 하얗게 날아가 밥돌이와 적이 안 보이는 것을 막는다
  let gain = 1, load = 0; const dimLight = () => { gain += (Math.min(1, 5000 / Math.max(1, load)) - gain) * .5; gain = Math.max(.12, gain); load = 0; };
  function q(kind, x, ys, h, ax, ay, w, par, c, a, add, ground, bias, ex) { if (qn >= QM) return; if (add) { const l = Math.hypot(ax, ay); if (l < 200) load += a * l * Math.abs(w) * (kind === 2 ? .35 : 1); a *= gain; } const i = qn++; QA[0].setXYZW(i, X(x), Y(ys + h), Z(h) + (ground ? .03 : 0), kind); QA[1].setXYZW(i, ax / S, ay / S, w / S, par || 0); QA[2].setXYZW(i, c[0], c[1], c[2], a); QA[3].setXYZW(i, ground ? 1 : 0, add ? 1 : 0, bias == null ? .004 : bias, ex || 0); }
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const CO = { white: [1, 1, 1], mint: rgb('#6ff5d2'), teal: rgb('#1fc7a6'), gold: rgb('#ffcf4a'), warm: rgb('#ff9a3c'), dust: rgb('#c9cbe6'), cream: rgb('#fff0c4'), pink: rgb('#ff86b4'), shade: [.05, .04, .12], red: rgb('#ff5a5a'), purple: rgb('#a066ff'), green: rgb('#7be35f'), amber: rgb('#ff8a5c') };

  // ---- 살아 있는 조각들 (자리와 속도는 px, 한 걸음 = 1/60초) ----------------------------------------------------
  const parts = [], crumbs = [], CONF = ['#6ff5d2', '#ff86b4', '#ffcf4a', '#8fa8ff', '#ff7a3c'].map(col);
  const chip = (o) => { if (crumbs.length < 480) crumbs.push(Object.assign({ vx: 0, vy: 0, vh: 2, t: 0, l: 40, s: 1, r: rnd(0, TAU), vr: rnd(-.35, .35), k: Math.random(), g: .17 }, o)); };
  function P(o) { if (parts.length < 1500) parts.push(Object.assign({ t: 0, l: 20, vx: 0, vy: 0, h: 0, vh: 0, g: 0, dr: .92, r0: 4, r1: 0, len: 0, a: 1, add: 1, par: 0, c: CO.white }, o)); }
  function stepParts() {
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (++p.t >= p.l) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; } p.x += p.vx; p.y += p.vy; p.vx *= p.dr; p.vy *= p.dr; p.h += p.vh; p.vh = p.vh * p.dr - p.g; }
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const p = crumbs[i]; if (++p.t >= p.l) { crumbs[i] = crumbs[crumbs.length - 1]; crumbs.pop(); continue; }
      p.x += p.vx; p.y += p.vy; p.h += p.vh; p.vh -= p.g || .17; p.r += p.vr;
      if (p.h < 1 && p.vh < 0 && Math.hypot(p.x - W.g.circle_x, p.y - W.g.circle_y) < W.g.circle_range) { p.h = 1; p.vh *= -.42; p.vx *= .6; p.vy *= .6; }
    }
  }
  const busy = () => parts.length > 700, LV = {}; let lvN = -1, lvS = null;
  function levels() { const a = RatsUpgrades.state.selected; if (a === lvS && a.length === lvN) return; const grew = a === lvS && a.length > lvN; lvS = a; lvN = a.length; for (const k in LV) delete LV[k]; for (const u of a) { const m = /^o_(.*)_upgrade_0(\d)$/.exec(u.obj); if (m) LV[m[1]] = Math.max(LV[m[1]] || 0, +m[2]); }
    const u = a[lvN - 1], P0 = W.player; if (grew && u && P0 && (/_07$/.test(u.obj) || u.is_rare)) { // 줄 완성과 드문 카드만 크게
      const big = /_07$/.test(u.obj); for (let i = 0; i < (big ? 3 : 1); i++) P({ k: 2, x: P0.x, y: P0.y, gr: 1, l: 34 + i * 12, r0: 6, r1: 90 + i * 45, a: .85, par: .10, c: [CO.gold, CO.mint, CO.pink][i] }); P({ k: 0, x: P0.x, y: P0.y, h: 20, l: 50, r0: 1, r1: 1, a: 0, c: CO.gold, li: 2.2, lr: 190 });
      for (let i = 0; i < (big ? 60 : 20); i++) { const b = rnd(0, TAU), v = rnd(1, 3.4); chip({ c: CONF[i % 5], x: P0.x, y: P0.y, h: 22, vx: Math.cos(b) * v, vy: Math.sin(b) * v * .7, vh: rnd(2, 5.4), g: .09, l: rnd(60, 110) | 0, s: rnd(.8, 1.4) }); } } }
  const pw = k => 1 + .09 * Math.max(0, (LV[k] || 1) - 1) + (LV[k] >= 7 ? .25 : 0);
  // 새로 생긴 장식 효과를 조각으로 바꾼다. (x, y) 는 화면 자리
  function born(v, w) {
    const n = v.sprite_index, x = v.x, y = v.y;
    if (n.startsWith('s_hit_vfx')) {
      const h = 12, m = busy() ? 3 : 9, b = rnd(0, TAU), near = W.player && Math.hypot(x - W.player.x, y - W.player.y + 16) < 46; if (FX.flash && !near) P({ k: 0, x, y: y + h, h, l: 9, r0: 26, r1: 9, a: .75, c: CO.mint }); P({ k: 0, x, y: y + h, h, l: 9, r0: 1, r1: 1, a: 0, c: CO.mint, li: 1.5, lr: 62 });
      P({ k: 2, x, y: y + h, h, l: 13, r0: 4, r1: 19, a: near ? .4 : .85, par: .35, c: CO.mint }); if (!near) P({ k: 6, x, y: y + h, h, l: 8, r0: 15, r1: 5, a: .9, c: CO.mint });
      for (let i = 0; i < m; i++) { const a = b + i / m * TAU + rnd(-.3, .3), s = rnd(2.6, 5.4); P({ k: 3, x: x + Math.cos(a) * 3, y: y + h, h: h + Math.sin(a) * 3, vx: Math.cos(a) * s, vh: Math.sin(a) * s, l: rnd(11, 17) | 0, dr: .84, r0: 2.1, r1: .2, len: 8, c: i & 1 ? CO.mint : CO.cream, ex: 1 }); }
      if (!busy()) for (let i = 0; i < 3; i++) chip({ x, y: y + h, h, vx: rnd(-1.6, 1.6), vy: rnd(-1, 1), vh: rnd(1, 2.6), l: rnd(20, 32) | 0, s: rnd(.5, .9) });
    } else if (n === 's_gun_shot_vfx_01') {
      const d = v.image_angle, m = muzzle(d), dx = dcos(d), dy = -dsin(d);
      if (FX.flash) { P({ k: 0, x: m[0] + dx * 13, y: m[1] + dy * 13, h: m[2], l: 7, r0: 19, r1: 7, a: .75, c: CO.teal }); P({ k: 6, x: m[0] + dx * 13, y: m[1] + dy * 13, h: m[2], l: 6, r0: 14, r1: 5, c: CO.mint }); }
      P({ k: 0, x: m[0], y: m[1], h: m[2], l: 7, r0: 1, r1: 1, a: 0, c: CO.mint, li: 1.4, lr: 84 }); P({ k: 2, x: m[0] + dx * 7, y: m[1] + dy * 7, h: m[2], l: 10, r0: 3, r1: 13, a: .7, par: .3, c: CO.mint });
      for (let i = -2; i <= 2; i++) { const b = (d + i * 15 + rnd(-5, 5)) * Math.PI / 180, s = 5.4 - Math.abs(i) * 1.1; P({ k: 3, x: m[0] + dx * 9, y: m[1] + dy * 9, h: m[2], vx: Math.cos(b) * s, vy: -Math.sin(b) * s, l: 9, dr: .8, r0: 2.2, r1: .4, len: 7, c: i ? CO.warm : CO.mint, ex: .3 }); }
      for (let i = 0; i < 4; i++) P({ k: 1, x: m[0], y: m[1], h: m[2], vx: dx * rnd(.8, 2.2) + rnd(-.5, .5), vy: dy * rnd(.8, 2.2) + rnd(-.3, .3), vh: rnd(.1, .5), l: rnd(18, 28) | 0, r0: 2.6, r1: 7, a: .55, add: 0, c: CO.dust });
      chip({ sh: 1, x: V.gx, y: V.gy, h: V.gh + 3, vx: -dy * 1.3 - dx * .7 + rnd(-.3, .3), vy: dx * .9 - dy * .5, vh: rnd(2.2, 3), l: 46, s: 1.25 });
    } else if (n === 's_gun_shot_impact') P({ k: 0, x, y: y + 8, h: 8, l: 8, r0: 11, r1: 4, a: .6, c: CO.pink });
    else if (n === 's_projectile_explosion') P({ k: 2, x, y: y + 12, h: 12, l: 10, r0: 2, r1: 9, a: .7, par: .5, c: CO.mint });
    else if (n === 's_enemy_death_explosion') { // 치즈가 부서진다: 조각, 가루 구름, 번지는 고리, 반짝임
      const h = 13, bz = busy(), m = bz ? 4 : 13, y0 = y + 2;
      for (let i = 0; i < m; i++) { const a = rnd(0, TAU), s = rnd(.8, 3.1); chip({ x, y: y0, h: h + rnd(-4, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7, vh: rnd(1.6, 4.4), l: rnd(24, 40) | 0, s: rnd(.6, 1.5) }); }
      P({ k: 2, x, y: y0, h: 0, gr: 1, l: 22, r0: 6, r1: 46, a: .85, par: .26, c: CO.gold }); P({ k: 2, x, y: y0 + h, h, l: 13, r0: 5, r1: 31, a: .5, par: .16, c: CO.cream }); P({ k: 0, x, y: y0, h: h + 4, l: 15, r0: 1, r1: 1, a: 0, c: CO.warm, li: 2.1, lr: 105 });
      if (FX.flash) { P({ k: 0, x, y: y0 + h, h, l: 11, r0: 38, r1: 16, a: .5, c: CO.warm }); P({ k: 6, x, y: y0 + h, h, l: 9, r0: 28, r1: 8, a: .7, c: CO.warm }); }
      if (!bz) {
        P({ k: 7, x, y: y0, h: 0, gr: 1, l: 70, r0: 7, r1: 15, a: .8, add: 0, c: CO.gold, ex: rnd(0, 6) });
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + rnd(-.2, .2), s = rnd(3.4, 6.2); P({ k: 3, x, y: y0, h, vx: Math.cos(a) * s, vh: Math.sin(a) * s, l: rnd(13, 20) | 0, dr: .86, r0: 2.5, r1: .3, len: 10, c: i & 1 ? CO.gold : CO.warm, ex: .9 }); }
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rnd(0, 1), s = rnd(.8, 2); P({ k: 1, x: x + Math.cos(a) * 6, y: y0, h: h + Math.sin(a) * 6, vx: Math.cos(a) * s, vh: Math.sin(a) * s + .3, l: rnd(20, 34) | 0, dr: .9, r0: 8.5, r1: 1.5, a: .95, add: 0, c: i & 1 ? CO.cream : CO.gold }); }
        for (let i = 0; i < 5; i++) { const a = rnd(0, TAU), s = rnd(10, 22); P({ k: 6, x: x + Math.cos(a) * s, y: y0, h: h + Math.sin(a) * s, vh: .4, l: rnd(20, 38) | 0, r0: 7, r1: 0, c: CO.cream }); }
      }
    } else if (n === 's_regular_explosion') { if (!busy()) P({ k: 0, x, y, h: 8, l: 10, r0: 16, r1: 8, a: .4, c: CO.gold }); }
    else if (n === 's_smoke') P({ k: 1, x, y, h: 2, vx: rnd(-.1, .1), vh: .22, l: 24, r0: 2.4, r1: 4.6, a: .5, add: 0, c: CO.dust });
    else if (n === 's_bite_vfx') { for (let i = -1; i <= 1; i++) P({ k: 3, x: x + i * 6, y: y + 16, h: 24, vh: -1.6, l: 13, r0: 2.2, r1: .6, len: 8, dir: -Math.PI / 2, c: CO.purple, ex: .7 }); P({ k: 2, x, y: y + 16, h: 14, l: 14, r0: 4, r1: 17, a: .8, par: .4, c: CO.purple }); }
  }

  // ---- 달 바닥: 매끈한 땅에 큰 분화구 몇 개. 적과 같은 해와 같은 움직이는 빛을 받는다 --------------------------
  const MOON = { white: '#5f67b4', nerd: '#7562b0', soldier: '#548488', doctor: '#83629c', robot: '#5677b6', eletric: '#4d8898' }, uMoon = { value: new T.Vector3() };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const CRAT = [[-.50, .43, .165], [.43, .53, .205], [.71, -.10, .115], [.32, -.60, .155], [-.44, -.50, .20], [-.77, -.03, .085], [.10, .20, .07], [-.10, .80, .075], [.66, -.50, .055], [-.13, -.17, .05]];
  const land = new T.Mesh(new T.CircleGeometry(1, 160), new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { uV, uL, uLC, uM: uMoon, uK: { value: CRAT.map(c => new T.Vector3(...c)) } },
    vertexShader: 'precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; out vec2 u; out vec3 vW; void main() { u = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: LIT + `in vec2 u; in vec3 vW; uniform vec3 uM; uniform vec3 uK[10]; out vec4 o;
void main() { vec2 g = vec2(0.); float ao = 1., R0 = length(u); vec3 a = uM;
  g += .05 * vec2(cos(u.x * 5. + u.y * 2.), cos(u.y * 4. - u.x * 3.));
  for (int i = 0; i < 10; i++) { vec2 d = (u - uK[i].xy) / uK[i].z; float r = length(d); if (r > 1.5) continue; vec2 n = d / max(r, 1e-3); float in1 = smoothstep(.35, .82, r) * (1. - smoothstep(.86, 1., r)), out1 = smoothstep(.96, 1.08, r) * (1. - smoothstep(1.10, 1.42, r)); g += n * (in1 * 1.05 - out1 * .42); float k = 1. - smoothstep(.78, .98, r); ao *= 1. - .20 * k; a = mix(a, uM * vec3(.86, .84, 1.02), k); }
  float e = smoothstep(.955, 1., R0); g -= u / max(R0, 1e-3) * e * 1.3; vec3 N = normalize(vec3(-g, 1.)); a = mix(a, uM * 1.25 + .05, e * .7);
  o = vec4(tone(lit(a, N, .12) * ao + glow(a, N, vW)), 1.); }` })); scene.add(land);
  // 떠 있는 땅덩어리의 옆면
  const cliffP = pool((() => {
    const nu = 160, L = [[1, 0], [1.012, -.05], [1.004, -.16], [.985, -.45], [.95, -1.0], [.89, -1.7], [.76, -2.5], [.48, -3.2], [0, -3.5]], P = [], I = [];
    L.forEach(([r, z], j) => { for (let i = 0; i < nu; i++) { const a = i / nu * TAU, k = j > 2 ? (.020 * Math.sin(a * 5 + j * .4) + .010 * Math.sin(a * 9 - j * .5)) * Math.min(1, (j - 2) / 2) : 0; P.push(Math.cos(a) * r * (1 + k), Math.sin(a) * r * (1 + k), z * (1 + k * 2)); } });
    for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu, c = a + nu, d = b + nu; I.push(a, c, b, b, c, d); }
    return build([[mesh3(P, I), (x, y, z) => mixc([.24, .24, .62], [.13, .08, .36], -z / 2.6)]]);
  })(), toy(null, null, .1), 1, 1);

  // ---- 우주 배경 한 장 (은은하게. 적보다 튀지 않게) ----------------------------------------------------------------
  const bg = (() => {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1152; const g = c.getContext('2d'), rn = rng(11), gr = g.createLinearGradient(0, 0, 500, 1152); gr.addColorStop(0, '#1a1440'); gr.addColorStop(.55, '#2a1d58'); gr.addColorStop(1, '#17123a'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1152);
    const blob = (x, y, r, k, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, k + a + ')'); q.addColorStop(1, k + '0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    blob(1500, 200, 900, 'rgba(96,84,200,', .30); blob(420, 980, 900, 'rgba(120,70,180,', .22);
    for (let i = 0; i < 70; i++) { const x = rn() * 2048, y = rn() * 1152, r = rn() < .16 ? 1.5 + rn() : .5 + rn() * .7; g.fillStyle = `rgba(${220 + rn() * 35 | 0},${215 + rn() * 30 | 0},255,${.18 + rn() * .5})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (r > 1.9) blob(x, y, 13, 'rgba(200,200,255,', .32); }
    const u = { uM: { value: new T.CanvasTexture(c) }, uO: { value: new T.Vector4(0, 0, 1, 1) } }, m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthWrite: false, depthTest: false, uniforms: u, vertexShader: 'precision highp float; in vec3 position; uniform vec4 uO; out vec2 u; void main() { u = .5 + position.xy * .5 * uO.zw * .94 + uO.xy; gl_Position = vec4(position.xy, .999, 1.); }', fragmentShader: 'precision highp float; in vec2 u; uniform sampler2D uM; out vec4 o; void main() { o = vec4(texture(uM, u).rgb + (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5) / 255., 1.); }' }));
    m.frustumCulled = false; m.renderOrder = -10; scene.add(m); return u.uO.value;
  })();
  const ROCKS = Array.from({ length: 0 }, (_, i) => { const a = i * 2.4 + .5, r = 200 + (i * 53 % 120); return [Math.cos(a) * r * 1.3, Math.sin(a) * r * .72, 5 + (i * 7 % 11), i]; });

  // ---- 밥돌이 ----------------------------------------------------------------------------------------------
  let ham = null; const hamSh = []; const uFl = { value: 0 }, seedOf = (fur, n) => ((fur + .5) / 8 - .335 + 1 + n) / 5.37;
  const CAST = { white: [0, 0, -1], nerd: [3, 2, 1], soldier: [7, 2, 1], doctor: [5, 2, 1], robot: [2, 2, 1], eletric: [1, 2, 1] }; // [털, 씨앗, 옷] 밥돌이 = 토스트 게임과 같은 황금빛에 앞치마. 친구는 털과 옷을 고르고 머리 소품으로 직업을 알린다
  // 머리 소품. 햄스터 뼈대 단위: 머리 가운데 (0, 0, 1.03), 반지름 앞뒤 .38 옆 .45 위 .44. 앞은 +x
  const dome = (r, n = 30) => new T.SphereGeometry(r, n, 14, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2), zc = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n).rotateX(Math.PI / 2), arcY = (r, t) => new T.TorusGeometry(r, t, 10, 40, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), SIDE = [0, 0, Math.PI / 2], PROP = {
    nerd: () => [[starG(.15).rotateZ(Math.PI / 2), '#ff8fb4', [.27, -.25, 1.36], 1, [0, -.5, -.5]]],
    soldier: () => [[dome(1), '#5f8a4a', [-.05, 0, 1.25], [.42, .47, .36]], [zc(.52, .53, .04, 40), '#48703c', [-.03, 0, 1.25], [.87, .94, 1]], [starG(.10).rotateZ(Math.PI / 2), '#ffd25c', [.335, 0, 1.40], 1, [0, -.55, 0]]],
    doctor: () => [[new T.TorusGeometry(.385, .034, 10, 48), '#f4f7fb', [0, 0, 1.24], [.88, 1, 1.3], [0, .10, 0]], [cyl(.12, .12, .04, 30), '#dff0f8', [.38, 0, 1.31], 1, [0, -.35, 0]], [cyl(.035, .035, .05, 16), '#38c3a4', [.386, 0, 1.312], 1, [0, -.35, 0]]],
    robot: () => [[arcY(.475, .04), '#8e9bb5', [0, 0, 1.03]], ...[-1, 1].flatMap(k => [[cyl(.14, .14, .10, 28), '#aab6cc', [0, k * .455, 1.03], 1, SIDE], [cyl(.085, .085, .13, 22), '#ff7a3c', [0, k * .47, 1.03], 1, SIDE]]), [zc(.018, .018, .20, 10), '#8e9bb5', [0, 0, 1.60]], [ball(.06, 18), '#ff5a5a', [0, 0, 1.72]]],
    eletric: () => [-1, 1].flatMap(k => [[zc(.016, .016, .22, 10), '#5a4a86', [0, k * .15, 1.53], 1, [-k * .3, 0, 0]], [box(.05, .06, .15), '#ffd22e', [0, k * .19, 1.69], 1, [k * .5, 0, 0]], [box(.05, .15, .05), '#ffd22e', [0, k * .20, 1.755]], [box(.05, .06, .15), '#ffd22e', [0, k * .215, 1.82], 1, [k * .5, 0, 0]]]) }, propPool = {};
  const hamSize = sd => 1.03 + .13 * (sd * 3.7 % 1); // 햄스터 셰이더의 몸집 식과 같다
  const prop = k => !PROP[k] ? null : propPool[k] || (propPool[k] = pool(build(PROP[k]()), toy(null, null, .8), 8));
  function fillHoles(g) { // 라면 게임 world.js 의 것: 뒤통수와 등의 빠진 면 메우기
    const p = g.attributes.aP, ix = g.index.array, M = new Map(), id = [], E = new Map(), nx = new Map(), add = [];
    for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); if (!M.has(k)) M.set(k, i); id[i] = M.get(k); }
    for (let i = 0; i < ix.length; i += 3) { const t = [id[ix[i]], id[ix[i + 1]], id[ix[i + 2]]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], r = b + '_' + a; if (E.has(r)) E.delete(r); else E.set(a + '_' + b, [a, b]); } }
    for (const [a, b] of E.values()) nx.set(a, b); const seen = new Set();
    for (const a of nx.keys()) { if (seen.has(a)) continue; const l = []; let k = a; while (k !== undefined && !seen.has(k)) { seen.add(k); l.push(k); k = nx.get(k); } if (k !== a || l.length > 14 || p.getZ(a) < .1) continue; for (let i = 1; i < l.length - 1; i++) add.push(l[0], l[i + 1], l[i]); }
    if (add.length) { const n = new ix.constructor(ix.length + add.length); n.set(ix); n.set(add, ix.length); g.setIndex(new T.BufferAttribute(n, 1)); }
  }
  (async () => {
    const bin = Uint8Array.from(atob(window.HAM_DATA.bin), c => c.charCodeAt(0)).buffer; window.HAM_DATA.bin = '';
    ham = await window.HAM.makeCrew({ S: scene, cam, FU: { uShy: { value: 0 } } }, { json: async () => window.HAM_DATA.json, buf: async () => bin }, window.HAM.FIELD);
    ham.cull = 0; ham.shadow = () => { }; ham.LD.fill(1e9); for (const s of ham.sets) fillHoles(s.g);
    // 맞을 때 하얘지는 것만 덧붙인다(생김새는 그대로)
    const m = ham.sets[0].o.material, f0 = m.fragmentShader; m.uniforms.uFl = uFl; m.fragmentShader = f0.replace('uniform sampler2D uVest;', 'uniform sampler2D uVest; uniform float uFl;').replace('o = vec4(tone(fogIt(c, vW)), 1.);', 'o = vec4(mix(tone(fogIt(c, vW)), vec3(1., .98, .92), uFl), 1.);'); m.needsUpdate = true; if (!m.fragmentShader.includes('uFl), 1.)')) console.error('햄스터 셰이더에 번쩍임을 못 붙였다');
    for (const s of ham.sets) { const m0 = s.o.material, key = 'gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);'; if (!m0.vertexShader.includes(key)) { console.error('햄스터 그림자를 못 붙였다'); break; }
      const o = new T.Mesh(s.g, shMat(m0.vertexShader.replace('void main()', 'out vec3 shW; out float shA;\nvoid main()').replace(key, 'vec3 ws = vW; shA = 1.; ' + SHP), m0.uniforms)); o.frustumCulled = false; o.renderOrder = 2; scene.add(o); hamSh.push([o, s.o]); }
    GLX.ok = true;
  })().catch(e => { fail = true; console.error('3D 준비 실패', e); });

  const V = { yaw: -Math.PI / 2, ph: 0, id: -1, gx: 0, gy: 0, gh: 0, air: 0 }; let lastFrame = -1, seen = new WeakMap();
  const muzzle = dir => [V.gx + dcos(dir) * 15, V.gy - dsin(dir) * 15 + 0, V.gh]; // 총구: [화면 x, 땅 y(px), 높이(px)]
  function player(P0, dt) {
    const w = P0.my_weapon, dead = P0.state === 'dead', ent = P0.state === 'entrance'; if (ent && P0.delay_entrance > 0) return;
    if (V.id !== P0) { V.id = P0; V.yaw = -Math.PI / 2; V.air = 0; }
    const mv = Math.hypot(P0.velh, P0.velv), firing = w && w.state === 'idle' && W.g.game_state === 'combat'; let dx = P0.sidex * .8, dy = 0;
    if (w && w.wkind !== 'triple_op' && firing && C.count('enemy')) { dx = dcos(w.dir); dy = dsin(w.dir); } else if (mv > .2) { dx = P0.velh / mv; dy = -P0.velv / mv; }
    if (dead || W.g.game_state === 'reward' && mv < .2) { dx = .25 * P0.sidex; dy = -1; }
    const want = Math.atan2(dy * .5 - .55, dx); V.yaw += (want - V.yaw) * (1 - Math.pow(.80, dt)); // 얼굴이 늘 조금은 앞을 본다
    V.ph += dt / 60 * (mv > .2 ? .62 + mv * .30 : .5); const an = dead ? 15 : ent || W.g.game_state === 'won' ? 2 : mv > .2 ? 12 : 13, h = -P0.z, x = X(P0.x), y = Y(P0.y), z = Z(h), a = V.yaw;
    uFl.value = FX.flash ? (P0.delay_invulnerable > 0 && !dead ? .16 * (.5 + .5 * Math.sin(W.frame * .42)) : 0) + (P0.state === 'hurt' ? .25 : 0) : 0;
    const M = CAST[P0.ckey] || CAST.white; ham.add(x, y, z - (dead ? .1 : 0), a, V.ph, an, seedOf(M[0], M[1]), M[2]); const hd = !dead && prop(P0.ckey); if (hd) { const z1 = hamSize(seedOf(M[0], M[1])); hd.add(x, y, z + (mv > .2 ? .02 * Math.sin(V.ph * TAU * 2) : 0), z1, z1, z1, 0, 0, a, null, 0, uFl.value); }
    q(5, P0.x, P0.y + 1, 0, 17, 0, 9.5, 0, CO.shade, .25 * clamp(1 - h / 150, .15, 1), 0, 1);
    if (!dead && !ent && W.g.game_state === 'combat') { const c0 = Math.min(1, C.count('enemy') / 30), hot = P0.delay_invulnerable > 0, bi = c0 > .4 || hot ? .6 : .004, r0 = 25 + 1.2 * Math.sin(W.frame * .12); q(2, P0.x, P0.y + 1, 0, r0, 0, r0 * .62, .09, CO.shade, .35 + .3 * c0, 0, 1, bi); q(2, P0.x, P0.y + 1, 0, r0 - 1, 0, (r0 - 1) * .62, .05, hot ? CO.pink : CO.mint, .45 + .5 * Math.max(c0, hot ? 1 : 0), 0, 1, bi + .001); }
    const ca = Math.cos(a), sa = Math.sin(a), bob = mv > .2 ? .035 * Math.abs(Math.sin(V.ph * TAU * 2)) : 0;
    if (!dead) {
      if (dt && mv > .4 && W.frame % 5 === 0) P({ k: 1, x: P0.x - ca * 8, y: P0.y + sa * 5, h: 2, vx: rnd(-.2, .2), vh: .12, l: 22, r0: 2, r1: 5, a: .45, add: 0, c: CO.dust });
    }
    if (ent) { for (let i = 0; i < 2; i++) P({ k: 1, x: P0.x + rnd(-5, 5), y: P0.y, h: h + 20, vx: rnd(-.4, .4), l: 26, r0: 5, r1: 9, a: .5, add: 0, c: CO.dust }); V.air = 1; }
    else if (V.air) { V.air = 0; P({ k: 2, x: P0.x, y: P0.y, h: 0, gr: 1, l: 26, r0: 8, r1: 64, a: .8, par: .22 }); for (let i = 0; i < 16; i++) { const b = i / 16 * TAU; P({ k: 1, x: P0.x + Math.cos(b) * 10, y: P0.y + Math.sin(b) * 8, h: 3, vx: Math.cos(b) * 2.6, vy: Math.sin(b) * 2, vh: .3, l: 30, r0: 5, r1: 8, a: .7, add: 0, c: CO.dust }); } }
    if (!w || dead || ent) return;
    // 무기: 두 손 앞. 실제로 겨누는 쪽을 가리키고 쏠 때 뒤로 밀린다
    const gd = w.dir + w.twitch_angle * .6, gy = Math.atan2(dsin(gd) / SP, dcos(gd)), back = (1 - w.imagexscale) * .55, bx = ca * .40 + dcos(gd) * (.06 - back), by = sa * .40 + dsin(gd) * (.06 - back), gz = .60 + .26 * Math.max(0, dsin(gd)) + bob, s = 1.02 * (1 + (1 - w.imagexscale) * .4);
    V.gx = P0.x + bx * S; V.gy = P0.y - by * S * SP; V.gh = gz * S * CP + h; gun(w.wkind).add(x + bx, y + by, z + gz, s, s, s, 0, 0, gy, null, 0, uFl.value);
  }

  const TINT = { p: [.30, .85, .22], c: [.45, .02, .18], s: [.42, .20, .95], pc: [.08, .60, .62] }, tmr = () => W.frame / 60;
  function drawEnemy(e, dt) {
    const c = e.etype === 'planet' ? 16 : 14, t = e.is_stunned ? TINT.s : e.is_poisoned && e.is_cursed ? TINT.pc : e.is_poisoned ? TINT.p : e.is_cursed ? TINT.c : null, sx = K * Math.abs(e.imagexscale) * e.springxscale, sy = K * e.imageyscale * e.springyscale, fl = e.delay_white > 0 ? Math.min(1, e.delay_white / e.timer_white) * (FX.flash ? .38 : .2) : 0;
    const P0 = W.player, want = P0 ? clamp(Math.atan2(P0.x - e.x, 40 + Math.abs(P0.y - e.y)) * 1.1, -.85, .85) : 0; let o = seen.get(e); if (!o) { seen.set(e, o = { y: want }); P({ k: 2, x: e.x, y: e.y - 14, h: 14, l: 20, r0: 22, r1: 5, a: .5, c: CO.purple, par: .14 }); for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; P({ k: 6, x: e.x + Math.cos(b) * 18, y: e.y, h: 14 + Math.sin(b) * 18, vx: -Math.cos(b) * 1.2, vh: -Math.sin(b) * 1.2, l: 20, r0: 5, r1: 1, c: CO.pink }); } } o.y += (want - o.y) * .1; const wob = Math.sin(tmr() * 5 + e.id) * .09;
    POOL[e.etype].add(X(e.x), Y(e.y), Z(c * sy / K - e.z), sx, sx, sy, -.42, -e.image_angle * Math.PI / 180 + wob, o.y, t, t ? .5 : 0, fl, e.image_alpha, tmr() * .21 + e.id * .137);
    if (dt && !busy()) { const f = W.frame + e.id * 7; if (e.is_poisoned && f % 12 === 0) P({ k: 1, x: e.x + rnd(-9, 9), y: e.y + 1, h: rnd(12, 24) - e.z, vh: .55, l: 26, dr: 1, r0: 2.6, r1: 1, a: .95, add: 0, c: CO.green }); if (e.is_cursed && f % 9 === 0) P({ k: 3, x: e.x + rnd(-9, 9), y: e.y + 1, h: rnd(10, 22) - e.z, vh: .8, l: 20, dr: .98, r0: 2.6, r1: .4, len: 5, dir: Math.PI / 2, a: .9, c: CO.purple, ex: .3 }); }
    if (e.is_stunned) for (let i = 0; i < 3; i++) { const b = tmr() * 5 + i * TAU / 3; q(4, e.x + Math.cos(b) * 12, e.y - 32 + Math.sin(b) * 4 + e.z, 32 - e.z, 4.2, 0, 4.2, 0, CO.gold, 1, 0, 0, .02, b); }
  }
  function drawCoin(e) {
    const s = K * (.95 + .18 * e.value) * 1.12 * (e.state === 'collect' ? Math.max(.1, e.imageyscale) : 1), tm = tmr(); q(0, e.x, e.y + e.z - 6, 6 - e.z, 11 + e.value, 0, 11 + e.value, 0, CO.teal, .42 + .06 * Math.sin(tm * 6 + e.id), 1, 0, -.001);
    if ((W.frame + e.id * 13) % 70 < 9) q(6, e.x + 3, e.y + e.z - 10, 10 - e.z, 5, 0, 5, 0, CO.cream, .95, 1, 0, .01);
    POOL.coin.add(X(e.x), Y(e.y), Z(6 - e.z), s, s, s, .95, 0, tm * 2.4 + e.id, null, 0, e.delay_white > 0 ? .5 * e.delay_white / e.timer_white : 0);
  }
  function drawPart(p) {
    const k = p.t / p.l, e = 1 - (1 - k) * (1 - k), r = p.r0 + (p.r1 - p.r0) * e, a = p.a * (p.k === 1 ? Math.min(1, (1 - k) * 2.2) : 1 - k * k); let ax = r, ay = 0;
    if (p.len) { const d = p.dir != null ? p.dir : Math.atan2(p.vh - p.vy, p.vx), l = p.len * (1 - k * .6) + r; ax = Math.cos(d) * l; ay = Math.sin(d) * l; }
    if (p.li) { light(p.x, p.y - p.h, p.h, p.c, p.li * (1 - k) * (FX.flash ? 1 : .3), p.lr); if (!p.a) return; } q(p.k, p.x, p.y - p.h, p.h, ax, ay, r, p.par, p.c, a, p.add, p.gr, null, p.ex);
  }
  // 물결이 바뀔 때, 치즈를 먹을 때, 다칠 때의 효과. 규칙은 건드리지 않고 바뀐 것만 알아챈다
  const EV = { st: '', ps: '', coins: new Map() };
  function events(gx, gy, r, dt, P0) {
    const st = W.g.flow ? 'combat' : W.g.game_state, ps = P0 ? P0.state : '', wi = W.level ? W.level.wave_index : -1;
    if (wi !== EV.wi) { // 무한 모드의 웨이브 바뀜: 금빛 고리 한 번. 들어설 때는 색종이
      if (wi >= 30 && EV.wi === wi - 1) { P({ k: 2, x: gx, y: gy, gr: 1, l: 50, r0: 8, r1: r, a: .8, par: .06, c: CO.gold }); if (wi === 30) for (let i = 0; i < 90; i++) { const a = rnd(0, TAU), q0 = Math.sqrt(Math.random()) * r; chip({ c: CONF[i % 5], x: gx + Math.cos(a) * q0, y: gy + Math.sin(a) * q0, h: rnd(90, 230), vx: rnd(-.4, .4), vy: rnd(-.3, .3), vh: rnd(-.6, .4), g: .022, l: rnd(110, 190) | 0, s: rnd(.8, 1.4), vr: rnd(-.16, .16) }); } }
      EV.wi = wi;
    }
    if (st !== EV.st) {
      if (st === 'combat' && P0) { P({ k: 2, x: P0.x, y: P0.y, gr: 1, l: 38, r0: 8, r1: r, a: .6, par: .06, c: CO.mint }); }
      if (st === 'reward') { P({ k: 2, x: gx, y: gy, gr: 1, l: 46, r0: 8, r1: r, a: .6, par: .06, c: CO.gold }); for (let i = 0; i < 70; i++) { const a = rnd(0, TAU), q0 = Math.sqrt(Math.random()) * r; chip({ c: CONF[i % 5], x: gx + Math.cos(a) * q0, y: gy + Math.sin(a) * q0, h: rnd(90, 230), vx: rnd(-.4, .4), vy: rnd(-.3, .3), vh: rnd(-.6, .4), g: .022, l: rnd(110, 190) | 0, s: rnd(.8, 1.4), vr: rnd(-.16, .16) }); } }
      if (EV.st === 'reward' && P0) { P({ k: 2, x: P0.x, y: P0.y, gr: 1, l: 30, r0: 34, r1: 8, a: .9, par: .2, c: CO.gold }); P({ k: 0, x: P0.x, y: P0.y, h: 18, l: 34, r0: 1, r1: 1, a: 0, c: CO.gold, li: 1.6, lr: 110 }); for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), q0 = rnd(8, 22); P({ k: i % 3 ? 3 : 6, x: P0.x + Math.cos(a) * q0, y: P0.y + Math.sin(a) * q0 * .6, h: rnd(0, 12), vh: rnd(1.4, 3.4), dr: .97, l: rnd(24, 44) | 0, r0: i % 3 ? 1.8 : 7, r1: .3, len: i % 3 ? 11 : 0, dir: Math.PI / 2, c: i & 1 ? CO.gold : CO.mint, ex: .8 }); } }
      EV.st = st;
    }
    if (ps !== EV.ps) { if (ps === 'hurt') { P({ k: 2, gr: 1, x: P0.x, y: P0.y, h: 0, l: 18, r0: 24, r1: 52, a: .9, par: .2, c: CO.red }); P({ k: 0, x: P0.x, y: P0.y, h: 18, l: 18, r0: 1, r1: 1, a: 0, c: CO.red, li: 1.8, lr: 110 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P({ k: 3, x: P0.x + Math.cos(a) * 25, y: P0.y, h: 18 + Math.sin(a) * 25, vx: Math.cos(a) * 3.4, vh: Math.sin(a) * 3.4, l: 15, dr: .86, r0: 2.4, r1: .3, len: 6, c: CO.red, ex: 0 }); } } EV.ps = ps; }
    for (const [e, p] of EV.coins) if (!e.alive) { EV.coins.delete(e); if (!P0 || busy() || Math.hypot(p[0] - P0.x, p[1] - P0.y) > 46) continue; P({ k: 6, x: p[0], y: p[1], h: 12, l: 16, r0: 13, r1: 2, c: CO.cream }); P({ k: 2, x: p[0], y: p[1], h: 12, l: 14, r0: 3, r1: 14, a: .8, par: .3, c: CO.gold }); for (let i = 0; i < 5; i++) { const a = rnd(0, TAU); P({ k: 0, x: p[0], y: p[1], h: 12, vx: Math.cos(a) * 1.8, vh: Math.sin(a) * 1.8 + .8, l: 22, r0: 4, r1: .5, c: CO.gold }); } }
    for (const e of W.inst) if (e.alive && e.kind === 'coin') { const p = EV.coins.get(e); if (p) { if (dt && !busy() && Math.hypot(e.x - p[0], e.y - p[1]) > 2.2) P({ k: 0, x: e.x, y: e.y + 0, h: 6 - e.z, l: 14, r0: 5, r1: .5, a: .7, c: CO.gold }); p[0] = e.x; p[1] = e.y; } else EV.coins.set(e, [e.x, e.y]); }
    if (!P0) EV.coins.clear();
    for (let i = 0; i < 18; i++) { const t = tmr() * .10 + i * .618, k = t % 1, a = i * 2.4 + Math.floor(t) * 1.7, q0 = r * (.2 + .75 * ((i * 37 % 100) / 100)); q(0, gx + Math.cos(a) * q0 + Math.sin(t * 9) * 5, gy + Math.sin(a) * q0 - k * 74, k * 74, 2.6, 0, 2.6, 0, i % 3 ? CO.mint : CO.cream, .7 * Math.sin(k * Math.PI), 1); } // 떠오르는 빛가루
  }
  function explosion(e) {
    const n = C.HOLE.length, i = Math.min(n - 1, Math.floor(e.frame)), a = e.image_alpha * (e.destroy ? 1 - e.lerp_out : 1), c = e.exKind === 'poison' ? CO.green : e.exKind === 'curse' ? CO.purple : e.exKind.includes('lightning') ? CO.mint : CO.pink, R1 = e.radius;
    q(2, e.x, e.y, 0, R1, 0, R1, Math.max(.05, 1 - C.HOLE[i]), c, .55 * a, 0, 1); const dim = 1 / Math.max(1, C.count('explosion')); q(2, e.x, e.y, 0, R1, 0, R1, .08, CO.white, .4 * a * dim, 1, 1); if (FX.flash && i < 5) q(0, e.x, e.y, 0, R1 * 1.25, 0, R1 * 1.25, 0, c, .25 * dim * (1 - i / 5), 1, 1);
    if (seen.has(e)) return; seen.set(e, 1); if (!busy()) for (let k = 0; k < 9; k++) { const b = k / 9 * TAU + rnd(0, .5), s = R1 / 11, po = e.exKind === 'poison'; P({ k: po ? 1 : 6, x: e.x, y: e.y, h: 4, vx: Math.cos(b) * s, vy: Math.sin(b) * s, vh: rnd(.4, 1.3), l: 24, dr: .88, r0: 5, r1: 1, a: .9, add: po ? 0 : 1, c }); }
  }
  function shot(e, dt) {
    if (e.can_draw === false) return; let m = seen.get(e);
    if (!m) { // 그림만 총구에서 나와 곧 제 길로 모인다
      m = { t: 0, ox: 0, oy: 0 }; const w = W.player && W.player.my_weapon;
      if (e.kind === 'projectile' && e.type !== 7 && w && !e.destroy) { const z = muzzle(e.dir), lx = w.x + dcos(e.dir) * 14, ly = w.y - dsin(e.dir) * 14; if (Math.hypot(e.xstart - lx, e.ystart - ly) < 90) { m.ox = z[0] - lx; m.oy = z[1] - z[2] - ly; } } seen.set(e, m);
    }
    m.t += dt; const k = Math.exp(-m.t / 5), x = e.x + m.ox * k, y = e.y + m.oy * k, a = e.destroy ? 1 - e.lerp_out : 1, c = dcos(e.dir), s = dsin(e.dir), h = 18;
    if (e.kind === 'arrow') { q(3, x - c * 9, y + s * 9, h, c * 19 * pw('arrow'), s * 19 * pw('arrow'), 3.8 * pw('arrow'), 1, CO.red, .55 * a, 1, 0, .01, .2); q(3, x + c * 5, y - s * 5, h, c * 8 * pw('arrow'), s * 8 * pw('arrow'), 3 * pw('arrow'), 0, CO.amber, a, 0, 0, .012, 1); return; }
    if (e.type === 7) { q(0, x, y, h, 15 * pw('star'), 0, 15 * pw('star'), 0, CO.pink, .5 * a, 1, 0, .009); q(3, x - c * 9, y + s * 9, h, c * 11, s * 11, 3.2, 1, CO.pink, .5 * a, 1, 0, .009); q(4, x + c * 6, y - s * 6, h, 8.5 * pw('star'), 0, 8.5 * pw('star'), 0, CO.pink, a, 0, 0, .012, tmr() * 9); return; }
    const b = e.sprite_index === 's_big_projectile' ? 1.45 : 1.12, b0 = b * Math.min(1.5, pw('damage')); q(0, x + c * 7, y - s * 7, h, 21 * b0, 0, 21 * b0, 0, LV.damage >= 7 ? CO.purple : CO.teal, (.6 * a) * Math.min(1, 3 / Math.max(1, C.count('projectile'))), 1, 0, .009); q(3, x - c * 15, y + s * 15, h, c * 27 * b0, s * 27 * b0, 4.6 * b0, 1, CO.teal, .8 * a, 1, 0, .01, .1); q(3, x + c * 8, y - s * 8, h, c * 9.5 * b, s * 9.5 * b, 4.9 * b, 0, CO.mint, a, 0, 0, .012, 1); if (!e.destroy) light(x, y, h, CO.mint, .55, 52);
    if (dt && !e.destroy && !busy() && (W.frame + e.id) % 2 === 0) P({ k: 0, x: x - c * 8 + rnd(-2, 2), y: y + s * 8 + h + rnd(-2, 2), h, l: 15, r0: 4.5, r1: .5, a: .8, vh: rnd(-.2, .2), c: CO.mint });
  }
  function lightning(e) {
    const f = e.image_index / 15, a = (e.destroy ? 1 - e.lerp_out : 1) * Math.pow(1 - f, 1.4); if (f > .85 || e.delay_start > 0) return;
    const lean = Math.sin(e.id) * 26, sd = e.id * 7 + Math.floor(e.image_index / 3); let x0 = e.x + lean, h0 = 170;
    for (let i = 1; i <= 7; i++) { const k = i / 7, x1 = e.x + lean * (1 - k) + Math.sin(sd + i * 2.3) * 11 * (1 - k * k), h1 = 170 * (1 - k), dx = (x1 - x0) * .56, dh = (h1 - h0) * .56, mx = (x0 + x1) / 2, mh = (h0 + h1) / 2; q(3, mx, e.y - mh, mh, dx * 1.5, dh * 1.5, 7 * pw('lightning'), 0, LV.lightning >= 7 ? CO.purple : CO.teal, .40 * a, 1, 0, .014); q(3, mx, e.y - mh, mh, dx, dh, 2.1 * pw('lightning') * (1 - f * .6), 0, CO.mint, a, 1, 0, .015, 1); x0 = x1; h0 = h1; }
    q(0, e.x, e.y - 4, 4, 24, 0, 16, 0, CO.mint, .6 * a, 1, 0, .012); q(2, e.x, e.y, 0, (8 + f * 26) * pw('lightning'), 0, (8 + f * 26) * pw('lightning'), .3, CO.mint, .8 * a, 1, 1);
    light(e.x, e.y - 14, 14, CO.mint, 1.8 * a * (FX.flash ? 1 : .3), 120); if (seen.has(e)) return; seen.set(e, 1); if (!busy()) for (let i = 0; i < 12; i++) { const b = rnd(0, TAU); P({ k: 3, x: e.x, y: e.y, h: 5, vx: Math.cos(b) * 2.4, vy: Math.sin(b) * 1.4, vh: rnd(1, 2.6), g: .14, l: 17, dr: .95, r0: 1.4, r1: .3, len: 4, c: CO.mint, ex: 1 }); }
  }

  function view(cx, cy, vw, vh, dpr) {
    const w = innerWidth, h = innerHeight; if (view.w !== w || view.h !== h || view.d !== dpr) { view.w = w; view.h = h; view.d = dpr; R.setPixelRatio(dpr); R.setSize(w, h); }
    cam.right = vw / 2 / S; cam.left = -cam.right; cam.top = vh / 2 / S; cam.bottom = -cam.top; cam.updateProjectionMatrix(); const tx = X(cx), ty = Y(cy); cam.position.set(tx, ty - CP * 50, SP * 50); cam.lookAt(tx, ty, 0); cam.updateMatrixWorld();
    const asp = vw / vh / (16 / 9); bg.set((cx - 480) * .00022, -(cy - 320) * .00035, Math.min(1, asp), Math.min(1, 1 / asp)); dimLight(); qn = 0; ham.begin();
  }
  function finish() {
    ham.end(); for (const [o, b] of hamSh) o.visible = b.visible; setLights(); for (const k in POOL) POOL[k].flush(); for (const k in gunPool) gunPool[k].flush(); for (const k in propPool) propPool[k].flush(); cliffP.flush(); if (SET) for (const k in SET) SET[k].flush();
    qg.instanceCount = qn; qm.visible = qn > 0; if (qn) for (const a of QA) { a.clearUpdateRanges(); a.addUpdateRange(0, qn * 4); a.needsUpdate = true; }
    R.render(scene, cam); hero();
  }
  // 밥돌이는 늘 맨 위: 다 그린 뒤 밥돌이와 총만 작은 판에 한 번 더 찍어, 밝은 테두리와 발밑 고리를 둘러 얹는다. 모형과 색은 그대로
  const HR = 104; let hrt = null, heroOn = 0; const cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 1, 140); cam2.up.set(0, 0, 1);
  const hu = { uT: { value: null }, uR: { value: new T.Vector4() }, uP: { value: new T.Vector4() }, uC: { value: new T.Vector3() } }, hs = new T.Scene(), hm = new T.Mesh(new T.PlaneGeometry(2, 2), new T.RawShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: hu,
    vertexShader: 'precision highp float; in vec3 position; uniform vec4 uR; out vec2 u; void main() { u = .5 + position.xy * .5; gl_Position = vec4(uR.xy + position.xy * uR.zw, 0., 1.); }',
    fragmentShader: `precision highp float; uniform sampler2D uT; uniform vec4 uP; uniform vec3 uC; in vec2 u; out vec4 o; float ring(float r) { float m = 0.; for (int i = 0; i < 16; i++) { float a = float(i) * .3927; m = max(m, texture(uT, u + r * vec2(cos(a), sin(a))).a); } return m; }
      void main() { vec4 t = texture(uT, u); float m1 = ring(1.5 / %HR%.), m2 = max(m1, ring(3. / %HR%.)); vec2 e = (u - vec2(.5, uP.y)) * vec2(1., 1.62) * %HR%.; float d = length(e), k = uP.z;
        vec4 c = vec4(0.); float g = smoothstep(3.4, 2.2, abs(d - 25.)) * .62 * k; c = vec4(vec3(.09, .05, .20) * g, g); g = smoothstep(1.7, .8, abs(d - 25.)) * k; c = mix(c, vec4(uC, 1.), g);
        g = m2 * (.25 + .6 * uP.x); c = mix(c, vec4(.09, .05, .20, 1.), g); g = m1 * uP.x; c = mix(c, vec4(1., .98, .90, 1.), g); c = t + c * (1. - t.a); if (c.a < .004) discard; o = c * uP.w; }`.replaceAll('%HR%', HR) })); hm.frustumCulled = false; hs.add(hm);
  function hero() {
    const P0 = W.player; if (!heroOn || !P0) return; heroOn = 0; const w = P0.my_weapon, ppp = view.w * view.d / ((cam.right - cam.left) * S), N = Math.min(640, Math.ceil(HR * ppp)), keep = new Set([ham.group]); if (PROP[P0.ckey]) keep.add(prop(P0.ckey).m); if (w && P0.state !== 'dead') keep.add(gun(w.wkind).m);
    if (!hrt) hrt = new T.WebGLRenderTarget(N, N, { samples: 4 }); else if (hrt.width !== N) hrt.setSize(N, N);
    const sx = P0.x, sy = P0.y + P0.z - 20, h = HR / 2 / S; cam2.left = cam2.bottom = -h; cam2.right = cam2.top = h; cam2.updateProjectionMatrix(); const tx = X(sx), ty = Y(sy); cam2.position.set(tx, ty - CP * 50, SP * 50); cam2.lookAt(tx, ty, 0); cam2.updateMatrixWorld();
    const old = []; for (const c of scene.children) if (c.visible && !keep.has(c)) { old.push(c); c.visible = false; }
    R.setRenderTarget(hrt); R.setClearColor(0, 0); R.clear(); R.render(scene, cam2); R.setRenderTarget(null); R.setClearColor(0, 1); for (const c of old) c.visible = true;
    _p.set(tx, ty, 0).project(cam); const crowd = clamp((C.count('enemy') - 6) / 40, 0, 1), hot = P0.delay_invulnerable > 0, cc = hot ? CO.pink : CO.mint; hu.uT.value = hrt.texture; hu.uR.value.set(_p.x, _p.y, HR / S / (cam.right - cam.left), HR / S / (cam.top - cam.bottom)); hu.uC.value.set(cc[0], cc[1], cc[2]);
    hu.uP.value.set(.35 + .65 * crowd, .5 - (20 - P0.z) / HR, P0.state === 'dead' || P0.state === 'entrance' || W.g.game_state !== 'combat' && !W.g.flow ? 0 : Math.max(crowd, hot ? .8 : 0), 1); const ac = R.autoClear; R.autoClear = false; R.render(hs, cam2); R.autoClear = ac;
  }
  // cx, cy = 화면 가운데의 world 좌표, vw, vh = 보이는 크기(px)
  function render(cx, cy, vw, vh, dpr) {
    const n = W.frame - lastFrame, dt = clamp(n, 0, 6), P0 = W.player; if (n < 0 || n > 240) parts.length = crumbs.length = 0; lastFrame = W.frame;
    view(cx, cy, vw, vh, dpr);
    const kind = P0 ? P0.ckey : 'white', L = RatsWorld.R.L, r = Math.max(.5, W.g.circle_range + (L ? L.circle_offset : 0)), gx = W.g.circle_x, gy = W.g.circle_y, tm = tmr(), on = (x, y) => Math.hypot(x - gx, y - gy) < r;
    ground(gx, gy, r, r, col(MOON[kind] || MOON.white), 1);
    for (const [x, y, s, i] of ROCKS) POOL.rock.add(X(gx + x), Y(gy + y) + 14 * CP / SP, -14 + .12 * Math.sin(tm * .7 + i), s / S, s / S, s / S, i, i * 2 + tm * .06, i * 3 + tm * .09);
    globes(gx, gy, [-250, -112, 21], [262, 112, 13]);
    levels(); events(gx, gy, r, dt, P0);
    for (const v of W.vfx) if (!seen.has(v)) { seen.set(v, 1); born(v); }
    for (let i = 0; i < dt; i++) stepParts();
    // 그늘과 바닥에 눕는 빛 먼저, 뜬 것은 나중
    for (const e of W.inst) if (e.alive) {
      if (e.kind === 'enemy') { const b = e.etype === 'planet' ? 3 : 0; if (on(e.x, e.y)) q(5, e.x, e.y + 1, 0, 14 + b + e.z * .25, 0, 7.5 + b * .5 + e.z * .12, 0, CO.shade, .22 * e.shadow_alpha, 0, 1); }
      else if (e.kind === 'coin') { if (on(e.x, e.y)) q(5, e.x, e.y + 1, 0, 6, 0, 3.4, 0, CO.shade, .12 * e.shadow_alpha, 0, 1); }
      else if (e.kind === 'explosion') explosion(e);
      else if (e.kind === 'projectile' && e.can_draw && on(e.x, e.y + 24)) q(0, e.x, e.y + 24, 0, 12, 0, 8, 0, e.type === 7 ? CO.pink : CO.teal, .22, 1, 1);
    }
    for (const p of parts) if (p.gr) drawPart(p);
    if (P0) { player(P0, dt); heroOn = !(P0.state === 'entrance' && P0.delay_entrance > 0); }
    for (const e of W.inst) if (e.alive) switch (e.kind) {
      case 'enemy': drawEnemy(e, dt); break; case 'coin': drawCoin(e); break; case 'projectile': case 'arrow': shot(e, dt); break; case 'lightning': lightning(e); break;
      case 'star': POOL.ally.add(X(e.x), Y(e.y + 7), Z(10), K * e.imagexscale, K * e.imagexscale, K * e.imageyscale, -.42, 0, .5 * Math.sin(tm * 2 + e.index), null, 0, e.delay_white > 0 && FX.flash ? .6 * e.delay_white / e.timer_white : 0, 1, tm * .2 + e.index * .3); q(0, e.x, e.y - 3, 10, 17, 0, 17, 0, CO.pink, .30, 1, 0, -.002); break;
    }
    for (const p of crumbs) { const s = K * p.s * Math.min(1, (p.l - p.t) / 10), k = p.k < .3; if (p.c) { POOL.bit.add(X(p.x), Y(p.y), Z(p.h), s, s, s, p.r, p.r * .7, p.r * 1.3, p.c, .95); continue; } if (p.sh) { POOL.shell.add(X(p.x), Y(p.y), Z(p.h), s, s, s, p.r * .5, p.r, p.r * .8); continue; } POOL.crumb.add(X(p.x), Y(p.y), Z(p.h), s, s, s, p.r, p.r * .7, p.r * 1.3, k ? [.95, .30, .04] : null, k ? .6 : 0); }
    for (const p of parts) if (!p.gr) drawPart(p);
    finish();
  }

  // ---- 대기실과 첫 화면: 전투와 같은 해, 같은 그림자, 같은 장난감 재질 ------------------------------------------------
  const rbox = (x, y, z, r) => { const g = new T.BoxGeometry(2, 2, 2, 7, 7, 7), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), h = [x / 2 - r, y / 2 - r, z / 2 - r]; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)]; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, s[0] * h[0] + v.x * r, s[1] * h[1] + v.y * r, s[2] * h[2] + v.z * r); } return g; };
  const lathe = (L, n = 40) => new T.LatheGeometry(L.map(q => new T.Vector2(q[0], q[1])), n).rotateX(Math.PI / 2);
  const slab = (L, d, b = .07) => new T.ExtrudeGeometry(new T.Shape(L.map(q => new T.Vector2(q[0], q[1]))), { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5 }).rotateX(Math.PI / 2).translate(0, d / 2, 0);
  const ringF = (r, t) => new T.TorusGeometry(r, t, 12, 36).rotateX(Math.PI / 2), post = (r, h, n = 12) => new T.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2);
  let SET = null;
  function sets() {
    if (SET) return SET; const fin = [[.50, .10], [1.18, -.02], [1.16, .55], [.66, 1.65], [.50, 1.7]], WOOD = '#c9a06a', CH = (x, y, z) => mixc([.90, .47, .045], [.96, .66, .16], z / 2.6);
    return SET = {
      rocket: pool(build([[lathe([[0, .30], [.46, .32], [.66, .62], [.77, 1.3], [.79, 2.1], [.73, 3.0], [.60, 3.72]]), '#f6efe2'], [lathe([[.60, 3.70], [.50, 4.15], [.33, 4.65], [.15, 5.05], [0, 5.2]]), '#ff7a3c'], [ball(.10, 16), '#ffd25c', [0, 0, 5.24]], [lathe([[.60, 3.62], [.655, 3.66], [.655, 3.74], [.60, 3.78]]), '#38c3a4'], [lathe([[.76, 1.18], [.815, 1.22], [.82, 1.40], [.78, 1.44]]), '#38c3a4'],
        [ringF(.30, .075), '#ffd25c', [0, -.74, 2.45]], [ball(.28, 24), '#7fd4f7', [0, -.70, 2.45], [1, .38, 1]], [ball(.06, 10), '#ffffff', [-.10, -.82, 2.56], [1, .5, 1]], [slab(fin, .16), '#ff7a3c'], [slab(fin, .16), '#ff7a3c', 0, 1, [0, 0, Math.PI]], [slab(fin, .16), '#ff7a3c', 0, 1, [0, 0, -Math.PI / 2]], [lathe([[0, .02], [.40, .02], [.44, .10], [.30, .36], [0, .36]]), '#5a4a86'],
        [post(.05, 4.3), WOOD, [1.42, .1, 2.15]], [post(.05, 4.3), WOOD, [1.90, .1, 2.15]], ...Array.from({ length: 9 }, (_, i) => [cyl(.04, .04, .5, 10), WOOD, [1.66, .1, .35 + i * .46]])]), toy(null, null, .7), 2),
      desk: pool(build([[rbox(3.3, 1.15, .95, .16), '#7b6bb8', [0, 0, .5]], [rbox(3.5, 1.32, .16, .07), '#f3ede0', [0, 0, 1.02]], [rbox(1.32, .42, 1.02, .16), '#f3ede0', [-.72, .16, 1.70]], [rbox(1.06, .10, .74, .05), '#1c6d58', [-.72, -.05, 1.72]], [rbox(1.0, .30, .84, .14), '#f3ede0', [.72, .18, 1.60]], [rbox(.78, .10, .58, .05), '#1c6d58', [.72, .03, 1.62]],
        ...[[-.92, 1.90, .44], [-.80, 1.74, .68], [-.98, 1.58, .32], [.62, 1.72, .40], [.70, 1.56, .54]].map(([x, z, w]) => [rbox(w, .05, .07, .02), '#8dffd6', [x, x < 0 ? -.11 : -.03, z]]), [rbox(1.3, .42, .10, .05), '#ff7a3c', [-.3, -.38, 1.13]], ...Array.from({ length: 7 }, (_, i) => [rbox(.12, .2, .05, .02), '#fff3dc', [-.78 + i * .16, -.38, 1.19]]), [ball(.12, 14), '#ffd25c', [.95, -.38, 1.14], [1, 1.2, .6]], [rbox(.8, .06, .3, .05), '#ffd25c', [0, -.57, .52]]]), toy(null, null, .7), 1),
      cabin: pool(build([[slab([[-1.42, .05], [1.42, .05], [1.42, 1.55], [-1.42, 2.45]], 1.25, .10), CH, 0, 1, 0, 1], [slab([[-.30, 0], [.30, 0], [.30, .72], [.20, .92], [0, 1.0], [-.20, .92], [-.30, .72]], .10, .05), '#8a5634', [.05, -.76, .06]], [ball(.05, 10), '#ffd25c', [.24, -.88, .52]], [rbox(.62, .10, .52, .06), '#fff3dc', [.92, -.72, .92]], [rbox(.48, .10, .38, .04), '#8fdcff', [.92, -.76, .92]], [rbox(.05, .12, .42, .02), '#fff3dc', [.92, -.79, .92]],
        [post(.05, 1.7), '#fff3dc', [-1.05, 0, 3.0]], [ball(.085, 12), '#ffd25c', [-1.05, 0, 3.88]], [slab([[0, 0], [.85, -.24], [0, -.50]], .04, .02), '#ff86b4', [-1.02, 0, 3.76]], [rbox(.95, .5, .08, .04), '#c9a06a', [.05, -.98, .05]]]), toy(null, [[-.85, 1.45, .24], [-1.05, .62, .15], [-.30, 1.62, .15], [.95, .38, .16], [.45, 1.30, .11]], .5), 1),
      tree: pool(build([[post(.13, .9), '#7a5236', [0, 0, .45]], [ball(.62, 24), '#3f9f86', [0, 0, 1.25]], [ball(.44, 20), '#55bd9d', [-.34, -.12, 1.06]], [ball(.40, 20), '#66cfac', [.30, -.16, 1.40]]]), toy(null, null, .15), 12),
      plant_01: pool(build([[post(.035, .34, 8), '#2f9a63', [0, 0, .17]], [ball(.15, 12), '#4fc07c', [-.14, 0, .36], [1, .6, .5], [0, .4, 0]], [ball(.15, 12), '#4fc07c', [.14, 0, .40], [1, .6, .5], [0, -.4, 0]]]), toy(null, null, .3), 12),
      plant_02: pool(build([[post(.03, .34, 8), '#2f9a63', [0, 0, .17]], ...Array.from({ length: 5 }, (_, i) => [ball(.085, 12), '#ff86b4', [Math.cos(i * TAU / 5) * .11, -.02, .42 + Math.sin(i * TAU / 5) * .11], [1, .6, 1]]), [ball(.07, 12), '#ffd25c', [0, -.06, .42]]]), toy(null, null, .3), 12),
      plant_03: pool(build([-1, 0, 1].map(k => [cyl(.012, .05, .36, 8), '#43b277', [k * .09, 0, .18], 1, [0, -Math.PI / 2 + k * .3, 0]])), toy(null, null, .2), 12) };
  }
  const CRAT0 = CRAT.map(c => new T.Vector3(...c)), FLAT = CRAT.map(() => new T.Vector3(9, 9, .001));
  // 땅과 배경 자리 잡기. rx, ry = 화면에서 보이는 반지름(px)
  function ground(gx, gy, rx, ry, c, crat, tint) {
    uMoon.value.set(c[0], c[1], c[2]); land.material.uniforms.uK.value = crat ? CRAT0 : FLAT; uD.value.set(X(gx), Y(gy), rx / S * .985); uE.value.set(1, SP * rx / ry); land.position.set(X(gx), Y(gy), 0); land.scale.set(rx / S, ry / S / SP, 1); cliffP.add(X(gx), Y(gy), 0, rx / S, ry / S / SP, 1, 0, 0, 0, tint, tint ? .86 : 0);
  }
  function globes(gx, gy, a, b) { const far = 30, up = far * CP / SP, gl = (p, q, u, v) => p.add(X(gx + q[0]), Y(gy + q[1]) + up, -far, q[2] / S, q[2] / S, q[2] / S, u, v, 0, [.045, .035, .16], .72); gl(POOL.globeA, a, .42, .30); gl(POOL.globeB, b, .3, -.2); }
  function hamster(k, x, y, yaw, ph, an) { const M = CAST[k] || CAST.white, z1 = hamSize(seedOf(M[0], M[1])), hd = prop(k); ham.add(X(x), Y(y), 0, yaw, ph, an, seedOf(M[0], M[1]), M[2]); if (hd) hd.add(X(x), Y(y), 0, z1, z1, z1, 0, 0, yaw); q(5, x, y + 1, 0, 17, 0, 9.5, 0, CO.shade, .25, 0, 1); }
  const put = (p, x, y, s, rz, fl) => p.add(X(x), Y(y), 0, s, s, s, 0, 0, rz || 0, null, 0, fl || 0);
  const TREES = [[352, 296, .9], [386, 281, 1.15], [424, 272, .95], [604, 272, 1.0], [644, 283, 1.2], [676, 299, .9]];
  function lobby(dt, tm) {
    const D = sets(), P0 = W.player, it = RatsWorld.R.inter || [], hi = k => { const e = it.find(q => q.id === k); return e ? e.lerp : 0; }; ground(512, 352, 188, 83, col('#4a9a78'), 0, [.30, .16, .085]); globes(512, 352, [-268, -118, 24], [276, -84, 15]);
    for (const [x, y, s] of TREES) put(D.tree, x, y, s, x); for (const [n, x, y] of RatsWorld.R.lobby || []) if (n.startsWith('plant')) put(D[n], x, y + 2, 1, Math.sin(tm * 1.4 + x) * .12);
    put(D.rocket, 509, 293, .96, 0, .26 * hi('rocket')); put(D.desk, 394, 350, .92, 0, .26 * hi('computer')); put(D.cabin, 626, 395, .95, 0, .26 * hi('cabin'));
    for (const e of it) if (e.lerp > .02) { const [x, y, rx, ry] = { rocket: [509, 294, 40, 19], computer: [394, 351, 62, 27], cabin: [626, 396, 56, 27] }[e.id], w = 1 + .03 * Math.sin(tm * 5); q(2, x, y, 0, rx * w, 0, ry * w, .10, CO.gold, .95 * e.lerp, 0, 1, .004); q(0, x, y, 0, rx * 1.2, 0, ry * 1.2, 0, CO.gold, .22 * e.lerp, 1, 1); }
    const bl = .75 + .25 * Math.sin(tm * 3); light(394, 346, 40, CO.mint, .5 * bl, 80); light(626, 412, 16, CO.gold, .35, 60);
    for (let i = 0; i < 14; i++) { const t = tm * .08 + i * .618, k = t % 1, a = i * 2.4 + Math.floor(t) * 1.7, r0 = .25 + .7 * ((i * 37 % 100) / 100); q(0, 512 + Math.cos(a) * 180 * r0 + Math.sin(t * 9) * 5, 352 + Math.sin(a) * 78 * r0 - k * 60, k * 60, 2.4, 0, 2.4, 0, i % 3 ? CO.gold : CO.cream, .6 * Math.sin(k * Math.PI), 1); }
    for (let i = 0; i < dt; i++) stepParts(); for (const p of parts) if (p.gr) drawPart(p); if (P0) player(P0, dt); for (const p of parts) if (!p.gr) drawPart(p);
  }
  function menu(tm) {
    const D = sets(); ground(480, 372, 210, 96, col(MOON.white), 1); globes(480, 320, [-118, -62, 15], [196, -20, 9]);
    put(D.rocket, 566, 352, 1.0); hamster('white', 462, 368, -Math.PI / 2 - .12 + .12 * Math.sin(tm * .7), tm * .8, tm % 7 < 1.6 ? 2 : 13);
    const fl = (p, x, y, h, k, sd) => { const b = Math.sin(tm * 1.5 + sd) * 3; p.add(X(x), Y(y), Z(h + b), k, k, k, -.42, 0, .14 * Math.sin(tm + sd), null, 0, 0, 1, tm * .21 + sd); }; fl(POOL.star, 372, 356, 26, .78, .3); fl(POOL.moon, 398, 392, 20, .70, 1.7);
    for (let i = 0; i < 16; i++) { const t = tm * .07 + i * .618, k = t % 1, a = i * 2.4; q(0, 480 + Math.cos(a) * 170, 366 + Math.sin(a) * 60 - k * 80, k * 80, 2.2, 0, 2.2, 0, i % 3 ? CO.mint : CO.cream, .7 * Math.sin(k * Math.PI), 1); }
  }
  function stage(mode, cx, cy, vw, vh, dpr) { const n = W.frame - lastFrame, dt = clamp(n, 0, 6); if (n < 0 || n > 240) parts.length = crumbs.length = 0; lastFrame = W.frame; const tm = performance.now() / 1000; view(cx, cy, vw, vh, dpr); if (mode === 'menu') menu(tm); else lobby(dt, tm); finish(); }
  // 캐릭터 고르는 화면에 쓸 초상화: 같은 모형을 작은 판에 한 번 찍어 둔다
  const FACE = {};
  function portrait(k) {
    if (FACE[k]) return FACE[k]; if (!GLX.ok) return null; const N = 320, rt = new T.WebGLRenderTarget(N, N, { samples: 4 }), M = CAST[k] || CAST.white, z1 = hamSize(seedOf(M[0], M[1])), hd = prop(k), old = scene.children.map(c => [c, c.visible]);
    ham.begin(); ham.add(0, 0, 0, -Math.PI / 2 + .22, .2, 13, seedOf(M[0], M[1]), M[2]); ham.end(); if (hd) { hd.add(0, 0, 0, z1, z1, z1, 0, 0, -Math.PI / 2 + .22); hd.flush(); } for (const [c] of old) if (c !== ham.group && !(hd && c === hd.m)) c.visible = false;
    cam.left = -1.12; cam.right = 1.12; cam.top = 1.12; cam.bottom = -1.12; cam.updateProjectionMatrix(); cam.position.set(0, -CP * 50, .86 + SP * 50); cam.lookAt(0, 0, .86); cam.updateMatrixWorld(); uL.value.forEach(l => l.w = 0); uFl.value = 0;
    R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(scene, cam); const px = new Uint8Array(N * N * 4); R.readRenderTargetPixels(rt, 0, 0, N, N, px); R.setRenderTarget(null); R.setClearColor(0, 1); for (const [c, v] of old) c.visible = v; rt.dispose();
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, al = px[a + 3], m = al ? 255 / al : 0; im.data[b] = px[a] * m; im.data[b + 1] = px[a + 1] * m; im.data[b + 2] = px[a + 2] * m; im.data[b + 3] = al; } g.putImageData(im, 0, 0); return FACE[k] = c;
  }

  // ---- 3D 위에 얹는 글자와 막대 (world 좌표가 걸린 2D 판) ----------------------------------------------------------
  const HB = new WeakMap();
  function overlay(g) {
    // 적이 적으면 다친 적마다, 많으면 막 맞아 반 넘게 닳은 적만 잠깐 가늘게
    const ne = C.count('enemy'), many = ne > 14, mob = ne > 30, H = W.player, near = (x, y) => H && Math.abs(x - H.x) < 24 && y > H.y + H.z - 58 && y < H.y + 8; let bars = 0;
    for (const e of W.inst) if (e.alive && e.kind === 'enemy' && e.life < e.life_max && e.state !== 'dead') {
      let h = HB.get(e); if (!h || h[0] !== e.life) HB.set(e, h = [e.life, W.frame]); const age = W.frame - h[1], k = e.life / e.life_max, big = e.etype === 'planet', w = mob ? 15 : big ? 24 : 19, x = e.x - w / 2, y = e.y + e.z - (big ? 40 : 35);
      if (many && age >= (mob ? 18 : 45) || mob && (k > .5 || bars >= 14 || near(e.x, y))) continue; bars++; g.globalAlpha = mob ? .85 * (1 - age / 18) : 1;
      if (mob) { UI.rr(g, x, y, Math.max(1.8, w * k), 1.8, .9, '#ff9a6a'); } else { UI.rr(g, x - 1, y - 1, w + 2, 4.6, 2.3, 'rgba(34,24,62,.9)'); if (k > .02) UI.rr(g, x, y, Math.max(2.4, w * k), 2.6, 1.3, k > .5 ? '#ffd25c' : '#ff7a5c'); } g.globalAlpha = 1;
    }
    const P0 = W.player, w = P0 && P0.my_weapon; if (w && w.state === 'reload' && P0.state !== 'dead') { const x = P0.x - 13, y = P0.y + P0.z - 48; UI.rr(g, x - 1.2, y - 1.2, 28.4, 6, 3, 'rgba(34,24,62,.92)'); UI.rr(g, x, y, Math.max(3.6, 26 * w.reload_progress), 3.6, 1.8, '#6ff5d2'); }
    const put2 = []; // 먼저 나온 숫자가 자리를 갖고, 겹치는 새 숫자와 밥돌이를 가리는 숫자는 그리지 않는다
    for (const t of W.texts) { const px = t.x, py = t.y - 6 - t.age * .12, hw = (t.crit ? 13 : 9), hh = t.crit ? 9 : 7; if (mob && !t.label && (put2.length >= 12 || near(px, py) || put2.some(o => Math.abs(o[0] - px) < o[2] + hw && Math.abs(o[1] - py) < o[3] + hh))) continue; put2.push([px, py, hw, hh]); const a = t.age > t.life - 12 ? clamp((t.life - t.age) / 12, 0, 1) : 1, s = t.label || String(Math.max(1, Math.round(t.value))); g.save(); g.translate(t.x, t.y - 6 - t.age * .12); g.scale(t.scale, t.scale); UI.textOutline(g, 0, 0, s, t.crit ? 11.5 : 8.5, t.crit ? '#ffe14d' : t.color, t.crit ? '#9a2f12' : '#2a1d4e', a); g.restore(); }
  }
  Object.assign(GLX, { render, stage, portrait, overlay, parts, crumbs, R });
})();
