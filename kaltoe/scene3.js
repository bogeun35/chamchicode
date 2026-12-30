(function () {
  'use strict';
  const T = window.THREE, R3 = window.R3 = { ready: false }; if (!T || !window.K3) return;
  const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), X = sx => (sx - 960) / 100, Z = sy => (sy - 540) / 100, lin = h => new T.Color(h).convertSRGBToLinear(), ease = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
  const cv = document.createElement('canvas'); cv.id = 'g'; document.body.prepend(cv);
  let ren; try { ren = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }); } catch (e) { return; }
  TOON.setup(ren); ren.setClearColor(0, 0); const sh = TOON.shared; sh.lightDirW.value.set(-.36, .62, .70).normalize();
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 16 / 9, 2, 95), LAY = cam.layers.enable(1), CAM = R3.cam = { fov: 36, pit: 41, d: 16.1, x: .5, y: .62, z: .1 }, U = { uT: { value: 0 } };

  const pbr = new T.MeshStandardMaterial({ vertexColors: true });
  pbr.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM; varying vec3 vM; varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM; vO = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vM; varying vec3 vO;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>', `#include <color_fragment>
if(vM.x<-1.5){float w=sin(vO.x*150.)*sin((vO.y+vO.z)*150.);diffuseColor.rgb*=1.+.07*w+.10*(n2(vO.xz*9.+vO.y*7.)-.5);}
else if(vM.x<-.5){vec2 q=vec2(vO.x*1.6,vO.z*26.+vO.y*26.);float g=n2(q+n2(q*.35)*2.5)*.6+n2(q*3.1)*.4;diffuseColor.rgb*=mix(vec3(.84,.76,.68),vec3(1.05,1.04,1.02),smoothstep(.2,.75,g));}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vM.z;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.y;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * max(vM.x, 0.);');
  };
  const lineM = new T.ShaderMaterial({ side: T.BackSide, uniforms: { res: sh.res, px: { value: 1.15 } }, vertexShader: 'attribute vec3 color;varying vec3 c;uniform vec2 res;uniform float px;void main(){c=color;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec2 n=(projectionMatrix*vec4(normalMatrix*normal,0.)).xy*vec2(res.x/res.y,1.);n=normalize(n+1e-6);p.xy+=n*vec2(res.y/res.x,1.)*px*2./1080.*p.w;p.z+=.00006*p.w;gl_Position=p;}', fragmentShader: 'varying vec3 c;void main(){float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(mix(c*vec3(.34,.24,.30),vec3(.09,.05,.11),.35),0.);}' });
  const lined = m => { const l = new T.Mesh(m.geometry, lineM); l.layers.set(1); l.position.copy(m.position); m.add(l); l.position.set(0, 0, 0); return m; };
  const solid = (f, par) => { const b = new K3.B(true); f(b); const m = new T.Mesh(b.geo(), pbr); m.castShadow = m.receiveShadow = true; (par || scene).add(m); return lined(m); };
  const tex = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 12; return t; };

  const SUN = V(-.46, .74, -.52).normalize(), sun = new T.DirectionalLight(lin('#fff1d6'), 3.5);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 21, bottom: -21, near: 1, far: 66 }); sun.position.copy(SUN).multiplyScalar(30); scene.add(sun, sun.target);
  scene.add(new T.HemisphereLight(lin('#e6e6ff'), lin('#e8cdb8'), 1.75)); const fill = new T.DirectionalLight(lin('#fff0e6'), .75); fill.position.set(-3, 6, 8); scene.add(fill);
  { // 비치는 방: 창과 천장등이 매끈한 물건에 비친다
    const pm = new T.PMREMGenerator(ren), s = new T.Scene(), q = (w, h, c, k, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.BoxGeometry(24, 16, 24), new T.MeshBasicMaterial({ color: lin('#c9b7a4').multiplyScalar(.55), side: T.BackSide })));
    for (let i = -2; i < 3; i++) q(3, 5, '#e6f3ff', 5, i * 4.2, 3, -11); q(8, 2, '#ffe9c4', 3, 0, 7.5, 2); q(20, 10, '#a87c58', .5, 0, -7, 3);
    scene.environment = pm.fromScene(s, .03).texture; scene.environmentIntensity = .55;
  }

  const ZW = -3.75, XL = -9.35, XR = 9.75, WH = 4.6; let pads = [], goal;
  function room(def, paths, decor) {
    const FW = 26, FD = 14, FX = -13, FZ = -5, S = 160; // 바닥 그림: 1 = 160 점
    const wood = (x, w, h, bump) => {
      x.fillStyle = bump ? '#808080' : '#c4935f'; x.fillRect(0, 0, w, h); const pw = 1.9 * S, ph = .23 * S;
      for (let j = 0; j * ph < h; j++) for (let i = -1; i * pw < w; i++) {
        const X0 = i * pw + (j * 0.37 % 1) * pw, Y = j * ph, r = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1;
        if (bump) { x.fillStyle = '#202020'; x.fillRect(X0, Y, pw, 2.4); x.fillRect(X0, Y, 2.4, ph); continue; }
        x.fillStyle = `hsl(${29 + r * 4},${40 + r * 6}%,${67 + r * 6}%)`; x.fillRect(X0, Y, pw, ph); x.lineWidth = 1.2;
        for (let m = 0; m < 7; m++) { const y = Y + 4 + m * ph / 7.4; x.strokeStyle = `rgba(${m % 2 ? '92,54,28' : '255,226,180'},${.05 + (r * 7 * (m + 1) % 1) * .08})`; x.beginPath(); x.moveTo(X0, y); x.bezierCurveTo(X0 + pw * .3, y + (r - .5) * 14, X0 + pw * .7, y + (r * 3 % 1 - .5) * 14, X0 + pw, y); x.stroke(); }
        x.fillStyle = 'rgba(110,70,52,.5)'; x.fillRect(X0, Y, pw, 1.8); x.fillRect(X0, Y, 1.8, ph);
      }
    };
    const fm = new T.MeshStandardMaterial({ map: tex(FW * S, FD * S, (x, w, h) => wood(x, w, h)), bumpMap: tex(FW * S / 2, FD * S / 2, (x, w, h) => { x.scale(.5, .5); wood(x, w * 2, h * 2, 1); }, false), bumpScale: 1.2, roughness: .36 });
    const fl = new T.Mesh(new T.PlaneGeometry(FW, FD), fm); fl.rotation.x = -PI / 2; fl.position.set(FX + FW / 2, 0, FZ + FD / 2); fl.receiveShadow = true; scene.add(fl);
    const ct = tex(2560, 1280, x => {
      x.scale(128, 128); x.translate(10.6, 4); x.lineJoin = 'round';
      const line = (lw, c) => { for (const p of paths) { x.beginPath(); p.raw.forEach((a, i) => i ? x.lineTo(X(a[0]), Z(a[1])) : x.moveTo(X(a[0]) - 1, Z(a[1]))); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); } };
      x.fillStyle = '#5f7cc4'; x.fillRect(-11, -5, 22, 12); line(1.56, '#ffd99a'); line(1.49, '#5f7cc4'); line(1.36, '#7c98dc');
      for (let i = 0; i < 26000; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(40,56,120,.09)'; x.fillRect(Math.random() * 20 - 10.6, Math.random() * 10 - 4, .05, .018); }
      const o = {}; for (const p of paths) for (let d = 130; d < p.len - 70; d += 135) { SIM.at(p, d, 0, o); x.save(); x.translate(X(o.x), Z(o.y)); x.rotate(Math.atan2(o.dy, o.dx)); x.beginPath(); for (const [a, b] of [[-.15, -.2], [.12, 0], [-.15, .2], [-.03, 0]]) x.lineTo(a, b); x.closePath(); x.fillStyle = 'rgba(190,212,255,.5)'; x.fill(); x.restore(); }
    });
    const cm = new T.MeshStandardMaterial({ map: ct, roughness: .95 }), ribbon = p => { const P = [], N = [], UV = [], I = [], o = {}, n = Math.ceil(p.len / 8), prof = [[-.87, 0, -1, .2], [-.86, .035, -.7, .7], [-.83, .05, 0, 1], [.83, .05, 0, 1], [.86, .035, .7, .7], [.87, 0, 1, .2]]; for (let i = 0; i <= n; i++) { SIM.at(p, Math.min(p.len - .01, i / n * p.len), 0, o); const l = Math.hypot(o.dx, o.dy) || 1, nx = -o.dy / l, nz = o.dx / l; for (const [w, h, a, b] of prof) { const x = X(o.x) + nx * w, z = Z(o.y) + nz * w; P.push(x, h, z); N.push(nx * a, b, nz * a); UV.push((x + 10.6) / 20, 1 - (z + 4) / 10); } } const k = prof.length; for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j; I.push(a, a + k, a + 1, a + 1, a + k, a + k + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); const m = new T.Mesh(g, cm); m.receiveShadow = true; scene.add(m); }; cm.side = T.DoubleSide; paths.forEach(ribbon);
    const WX = [-7.1, -3.55, 0, 3.55, 7.1], WW = 2.5, Y0 = 1.0, Y1 = 3.12, wall = '#fff2e2';
    solid(b => {
      const o = { rough: .9 }, L = XR - XL, cx = (XL + XR) / 2; b.box(cx, Y0 / 2, ZW - .15, L, Y0, .3, .01, wall, o); b.box(cx, (Y1 + WH) / 2, ZW - .15, L, WH - Y1, .3, .01, wall, o);
      let x0 = XL; for (const w of [...WX, 99]) { const x1 = w === 99 ? XR : w - WW / 2; b.box((x0 + x1) / 2, (Y0 + Y1) / 2, ZW - .15, x1 - x0, Y1 - Y0 + .02, .3, .01, wall, o); x0 = w + WW / 2; }
      b.box(cx, .42, ZW + .03, L, .84, .06, .01, '#e6bd8e', { rough: .5 }); b.box(cx, .87, ZW + .05, L, .07, .12, .025, '#c08a58', { rough: .4 }); b.box(cx, .07, ZW + .06, L, .14, .1, .02, '#a9764a', { rough: .5 }); for (let i = 0; i < 37; i++) b.box(XL + .26 + i * .51, .46, ZW + .065, .42, .58, .03, .012, '#efcba0', { rough: .5, glow: -1 });
      for (const w of WX) { for (const s of [-1, 1]) b.box(w + s * WW / 2, 2.06, ZW - .02, .13, 2.24, .2, .025, '#fffaf0', { rough: .4 }); b.box(w, Y1, ZW - .02, WW + .13, .13, .2, .025, '#fffaf0', { rough: .4 }); b.box(w, Y0, ZW + .06, WW + .3, .09, .36, .03, '#fffaf0', { rough: .4 }); b.box(w, 2.06, ZW - .06, .07, 2.1, .08, .015, '#fffaf0'); b.box(w, 2.48, ZW - .06, WW, .06, .08, .015, '#fffaf0'); }
      for (let i = 0; i < 4; i++) { const x = (WX[i] + WX[i + 1]) / 2; b.box(x, WH / 2, ZW + .1, .52, WH, .34, .05, '#fff3e0', { rough: .7 }); b.box(x, .12, ZW + .12, .6, .24, .42, .03, '#c08a58'); b.box(x, 1.0, ZW + .29, .3, .05, .02, .01, '#ffb54d', { glow: .4 }); b.box(x, 2.45, ZW + .34, .13, .34, .14, .03, '#3b4668', { metal: .4 }); b.box(x, 2.45, ZW + .36, .10, .28, .14, .03, '#ffe2a6', { glow: 2.6 }); }
      const dz0 = Z(640) - 1.15, dz1 = Z(640) + 1.15; b.box(XL - .15, WH / 2, (ZW + dz0) / 2, .3, WH, dz0 - ZW, .01, wall, o); b.box(XL + .03, .42, (ZW + dz0) / 2, .06, .84, dz0 - ZW, .01, '#e6bd8e', { rough: .5 }); b.box(XL + .05, .87, (ZW + dz0) / 2, .12, .07, dz0 - ZW, .025, '#c08a58'); b.box(XL - .15, 3.7, (dz0 + dz1) / 2, .3, 1.9, 2.4, .01, wall, o);
      for (const z of [dz0, dz1]) b.box(XL, 1.36, z, .34, 2.72, .16, .04, '#4a5f98', { metal: .5, rough: .35 }); b.box(XL, 2.72, (dz0 + dz1) / 2, .4, .2, 2.5, .05, '#4a5f98', { metal: .5, rough: .35 }); b.box(XL + .21, 2.72, (dz0 + dz1) / 2, .02, .1, 1.7, .008, '#9fe8ff', { glow: 1.8 }); b.box(XL - .15, 1.0, dz1 + .5, .3, 2, .9, .01, wall, o);
      const ez0 = Z(760) - .8, ez1 = Z(760) + .8; b.box(XR + .15, WH / 2, (ZW + ez0) / 2, .3, WH, ez0 - ZW, .01, wall, o); b.box(XR - .03, .42, (ZW + ez0) / 2, .06, .84, ez0 - ZW, .01, '#e6bd8e', { rough: .5 }); b.box(XR - .05, .87, (ZW + ez0) / 2, .12, .07, ez0 - ZW, .025, '#c08a58');
      for (const z of [ez0, ez1]) b.box(XR, 1.2, z, .3, 2.4, .14, .04, '#4a5f98', { metal: .5, rough: .35 }); b.box(XR, 2.4, (ez0 + ez1) / 2, .36, .18, 1.8, .05, '#4a5f98', { metal: .5, rough: .35 }); b.box(XR + .1, 1.2, (ez0 + ez1) / 2, .02, 2.3, 1.5, .008, '#ffdf9a', { glow: 1.5 });
    });
    { // 해가 드는 모양: 벽 위로 이어진 보이지 않는 창살이 그림자만 던진다
      const b = new K3.B(true), y1 = 17; for (const w of [-14.2, -10.65, ...WX, 10.65]) { b.box(w + 1.775, y1 / 2 + 1.9, ZW - .15, 1.05, y1, .1, .01, '#fff'); b.box(w, y1 / 2 + 1.9, ZW - .15, .08, y1, .08, .01, '#fff'); }
      for (let y = 3.4; y < y1; y += 3.1) { b.box(-1, y, ZW - .15, 34, .8, .1, .01, '#fff'); b.box(-1, y + 1.75, ZW - .15, 34, .07, .08, .01, '#fff'); } const m = new T.Mesh(b.geo(), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.castShadow = true; scene.add(m);
    }
    const sky = tex(2048, 512, (x, w, h) => {
      const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#6db8f5'); q.addColorStop(.6, '#cdeaff'); q.addColorStop(1, '#fff0d2'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.92)';
      for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(110 + i * 235 + k * 30, 120 + (i * 53) % 90 - Math.sin(k / 4 * PI) * 22, 20 + Math.sin(k / 4 * PI) * 20, 0, 7); x.fill(); }
      for (let l = 0; l < 2; l++) for (let i = 0; i < 26; i++) { const H = 130 + (i * 53 + l * 31) % 150 - l * 40, X0 = i * 82 - l * 34; x.fillStyle = l ? '#7fa6d6' : '#a9c9ea'; x.fillRect(X0, h - H, 72, H); x.fillStyle = l ? 'rgba(255,240,190,.75)' : 'rgba(255,255,255,.45)'; for (let a = 0; a < 4; a++) for (let b = 0; b < 9; b++) if ((a * 3 + b + i) % 4) x.fillRect(X0 + 8 + a * 15, h - H + 12 + b * 22, 9, 12); }
      for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? '#6fb56c' : '#8bc97a'; x.beginPath(); x.arc(i * 54, h - 8, 34 + i % 3 * 7, 0, 7); x.fill(); }
    });
    const sk = new T.Mesh(new T.PlaneGeometry(30, 7.5), new T.MeshBasicMaterial({ map: sky, color: new T.Color(1.25, 1.25, 1.25) })); sk.position.set(0, 1.2, ZW - 3.2); scene.add(sk);
    const glass = new T.Mesh(new T.PlaneGeometry(2.1, 2.6), new T.MeshStandardMaterial({ color: lin('#bfe8ff'), roughness: .05, metalness: .1, transparent: true, opacity: .28, side: T.DoubleSide })); for (const s of [-1, 1]) { const m = glass.clone(); m.rotation.y = PI / 2 + s * .9; m.scale.x = .5; m.position.set(XL + .4, 1.32, Z(640) + s * .8); scene.add(m); }
    solid(b => {
      decor.forEach((q, i) => { const k = q[0]; b.group(X(q[1]), 0, Z(q[2]) - .12, 0, g => { if (k === 'desk2') { K3.M.desk(g); g.group(-.1, K3.DH, -.08, 0, p => K3.M.pc(p)); g.box(.5, K3.DH + .03, .15, .3, .05, .24, .008, '#fff'); g.box(.5, K3.DH + .08, .15, .28, .04, .22, .008, '#ffd9a0', { rot: [0, .2, 0] }); } else if (K3.M[k]) K3.M[k](g, i); }, k === 'plant' ? 1.15 : 1.08); });
      b.group(-1.2, 0, ZW + .72, 0, K3.M.counter, .9); b.group(-6.4, 0, ZW + .55, 0, K3.M.vend, 1.05); b.group(-5.35, 0, ZW + .42, 0, q => K3.M.bin(q)); b.group(-4.95, 0, ZW + .42, 0, q => K3.M.bin(q, '#5dbb63')); b.group(-8.75, 0, ZW + .55, 0, q => K3.M.plant(q, 2), 1.35); b.group(8.95, 0, ZW + .6, 0, q => K3.M.plant(q, 0), 1.4); b.group(1.0, 0, ZW + .5, 0, q => K3.M.plant(q, 1), .95); b.group(X(690), 0, Z(890), 0, K3.M.table, .8);
      for (const x of [-7.1, 3.55]) for (let i = 0; i < 3; i++) { const px = x - .7 + i * .7; b.can(px, Y0 + .12, ZW + .1, .09, .11, .16, .02, ['#ff9b6a', '#fff6e6', '#6f8fd0'][i]); for (let j = 0; j < 7; j++) b.sph(px + Math.sin(j * 2.4) * .07, Y0 + .27 + (j % 3) * .05, ZW + .1 + Math.cos(j * 2.4) * .06, .06, j % 2 ? '#4fae58' : '#7fcf6f', { sc: [1, 1.3, 1], seg: 8 }); }
      b.can(5.32, 2.95, ZW + .32, .3, .3, .07, .02, '#fffaf0', { rot: [PI / 2, 0, 0], seg: 32 }); b.tor(5.32, 2.95, ZW + .34, .3, .035, '#33426e', { metal: .4 }); b.box(5.32, 3.03, ZW + .37, .03, .2, .02, .008, '#2b2b3a'); b.box(5.24, 2.95, ZW + .37, .17, .03, .02, .008, '#ff7a45');
      for (const x of [-3.55, .35, 3.9]) b.group(x, 3.3, -1.7, 0, K3.M.lamp, 1);
    });
    { // 이름판
      const sg = tex(1024, 256, (x, w, h) => { x.font = '800 150px "Malgun Gothic"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('1F  로비', w / 2, h / 2 + 6); }), sm = new T.Mesh(new T.PlaneGeometry(1.5, .375), new T.MeshBasicMaterial({ map: sg, transparent: true, color: new T.Color(2.2, 1.7, .9), depthWrite: false }));
      solid(b => b.box(-1.775, 3.02, ZW + .3, 1.5, .44, .08, .03, '#2e3b66', { rough: .4 })); sm.position.set(-1.775, 3.02, ZW + .35); scene.add(sm);
    }
    { // 창에서 내려오는 빛줄기
      const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uT;void main(){float a=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x)*pow(max(u.y,0.),1.4)*.13*(.9+.1*sin(uT*.5+u.x*5.));gl_FragColor=vec4(vec3(1.,.86,.58)*a,1.);}' });
      for (const w of WX) for (const s of [-1, 1]) { const k = 2.6 / SUN.y, g = new T.BufferGeometry(), x = w + s * .62, dx = -SUN.x * k, dz = -SUN.z * k; g.setAttribute('position', new T.Float32BufferAttribute([x - .55, 3.05, ZW, x + .55, 3.05, ZW, x - .55 + dx, .45, ZW + dz, x + .55 + dx, .45, ZW + dz], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); g.setIndex([0, 2, 1, 1, 2, 3]); scene.add(new T.Mesh(g, bm)); }
    }
    { // 떠다니는 먼지
      const n = 260, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 19 - 9.5; p[i * 3 + 1] = Math.random() * 3; p[i * 3 + 2] = Math.random() * 8 - 3.6; s[i] = Math.random(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1));
      const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uP: { value: 1 } }, vertexShader: 'attribute float s;varying float a;uniform float uT,uP;void main(){vec3 p=position;p.x+=sin(uT*.2+s*40.)*.4;p.y=mod(p.y+uT*.05*(.4+s),3.);p.z+=cos(uT*.17+s*30.)*.3;a=.35+.35*sin(uT*(.6+s)+s*50.);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=(1.5+s*2.5)*uP;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.9,.66)*smoothstep(.5,.1,d)*a*.6,1.);}' })); m.frustumCulled = false; scene.add(m); R3.dust = m;
    }
    const pt = tex(256, 160, (x, w, h) => { x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 26); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); x.setLineDash([20, 13]); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.fillRect(w / 2 - 28, h / 2 - 6, 56, 12); x.fillRect(w / 2 - 6, h / 2 - 28, 12, 56); });
    pads = def.pads.map((p, i) => { solid(b => K3.M.desk(b, i)).position.set(X(p[0]), 0, Z(p[1])); const m = new T.Mesh(new T.PlaneGeometry(.92, .52), new T.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(X(p[0]), K3.DH + .012, Z(p[1])); scene.add(m); return m; });
    goal = solid(K3.M.goal); goal.position.set(X(def.goal[0]), 0, Z(def.goal[1]));
    { const t = tex(256, 180, (x, w, h) => { x.font = '800 104px "Malgun Gothic"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('퇴근', w / 2, h / 2 + 4); }), m = new T.Mesh(new T.PlaneGeometry(.58, .41), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(0, .985, .205); m.rotation.x = -.16; goal.add(m); goal.lamp = m; }
    for (const p of def.props) solid(K3.M.tap).position.set(X(p.x), .02, Z(p.y));
  }

  const mirU = { tR: { value: null }, tM: { value: new T.Matrix4() }, mir: { value: .0 } }, mcam = new T.PerspectiveCamera(); let MR = null, mFloor = null;
  const ctx = { scene, thin: f => { const b = new K3.B(true); f(b); const m = new T.Mesh(b.geo(), pbr); m.receiveShadow = true; scene.add(m); return m; }, solid, lined, tex, lin, U, SUN, sun, floor: m => { mFloor = m; mirU.mir.value = 1; }, mirror: m => { m.onBeforeCompile = q => { Object.assign(q.uniforms, mirU); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 tM; varying vec4 vR; varying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq = modelMatrix * vec4(position, 1.); vR = tM * wq; vWp = wq.xyz;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tR; uniform float mir; varying vec4 vR; varying vec3 vWp;').replace('#include <opaque_fragment>', `{ vec2 q = vR.xy / vR.w; vec3 a = vec3(0.); float w = 0.; for (int i = 0; i < 16; i++) { float t = (float(i) + .5) / 16., g = float(i) * 2.4; vec2 o = vec2(cos(g), sin(g) * 1.9) * sqrt(t) * .0055; float k = 1.2 - t; a += min(texture2D(tR, q + o).rgb, vec3(3.)) * k; w += k; } a /= w; float f = 1. - max(0., normalize(cameraPosition - vWp).y); outgoingLight = mix(outgoingLight, a, mir * (.20 + .5 * f * f * f)); }\n#include <opaque_fragment>`); }; } };
  function mirrorPass() { if (!mFloor || !mirU.mir.value) return; if (!MR || MR.width !== W >> 1) { MR && MR.dispose(); MR = new T.WebGLRenderTarget(W >> 1, H >> 1, { type: T.HalfFloatType, samples: 2 }); } const p = cam.position, f = V(0, 0, -1).applyQuaternion(cam.quaternion); mcam.position.set(p.x, -p.y, p.z); mcam.up.set(0, -1, 0); mcam.lookAt(p.x + f.x, -(p.y + f.y), p.z + f.z); mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.updateMatrixWorld(); mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert(); mirU.tM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse); mirU.tR.value = null; mFloor.visible = false; ren.setRenderTarget(MR); ren.clear(); ren.render(scene, mcam); mFloor.visible = true; mirU.tR.value = MR.texture; }

  const dc = document.createElement('canvas'); dc.width = 1920; dc.height = 1080; const dt2 = new T.CanvasTexture(dc); dt2.colorSpace = T.SRGBColorSpace; dt2.generateMipmaps = false; dt2.minFilter = T.LinearFilter;
  const dm = new T.Mesh(new T.PlaneGeometry(19.2, 10.8), new T.MeshBasicMaterial({ map: dt2, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); dm.rotation.x = -PI / 2; dm.position.y = .055; dm.renderOrder = 2; dm.visible = false; scene.add(dm);
  R3.decal = { c: dc.getContext('2d'), touch(on) { dm.visible = on; if (on) dt2.needsUpdate = true; } };
  const pudM = live => new T.MeshStandardMaterial({ color: lin(live ? '#58b4ff' : '#4aa3e6'), roughness: .03, metalness: .15, transparent: true, opacity: .74, envMapIntensity: 2.2, emissive: lin(live ? '#2f8cff' : '#000000'), emissiveIntensity: live ? .5 : 0 }), pudA = pudM(false), pudB = pudM(true), puds = new Map();
  const pudG = (() => { const s = new T.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2, r = 1 + .06 * Math.sin(a * 3 + 1) + .03 * Math.sin(a * 5); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * .95); } return new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .06, bevelThickness: .03, bevelSegments: 4, curveSegments: 4 }).rotateX(-PI / 2); })();
  const SN = 80, shotM = new T.InstancedMesh(K3.rbox(.24, .06, .09, .015, 1), new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.3, 1.7) }), SN);
  const trail = new T.InstancedMesh(new T.PlaneGeometry(1, .1).translate(-.5, 0, 0).rotateX(-PI / 2 + .5), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float a=u.x*u.x*smoothstep(0.,.5,u.y)*smoothstep(1.,.5,u.y);gl_FragColor=vec4(vec3(2.2,1.3,.45)*a,1.);}' }), SN); shotM.frustumCulled = trail.frustumCulled = false; scene.add(shotM, trail);
  const ring = new T.Mesh(new T.RingGeometry(.40, .47, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.25, .5), transparent: true, opacity: window.MAPN === 0 ? .38 : .9, depthWrite: false })); ring.renderOrder = 3; scene.add(ring);
  const flash = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy*.8;q.z+=.3;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float r=length(u)*2.,a=atan(u.y,u.x),s=pow(abs(cos(a*2.5)),6.);float v=smoothstep(1.,0.,r)*(.35+s*(1.-r))*k;gl_FragColor=vec4(vec3(3.2,2.,.7)*max(v,0.),1.);}' })); flash.visible = false; scene.add(flash);

  const NZ = 220, PT = {}, SETS = ['torso', 'torsoParty', 'torsoPaper', 'hips', 'headParty', 'headSleep', 'headWide', 'headPaper', 'vest', 'cup', 'glasses', 'hairM', 'hairS', 'hairF', 'band', 'ribbon', 'upper', 'fore', 'hand', 'thigh', 'shin', 'shoe', 'stack'], TWO = { upper: 1, fore: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, TINT = { torso: 1, vest: 1, hips: 1, hairM: 1, hairS: 1, hairF: 1, upper: 1, fore: 1, thigh: 1, shin: 1 };
  const zs = new T.Group(); scene.add(zs);
  function parts() {
    for (const n of SETS) {
      const N = NZ * (TWO[n] ? 2 : 1), m = new T.InstancedMesh(K3.Z[n], new T.MeshBasicMaterial({ name: n }), N), kind = /^head|hand/.test(n) ? 'skin' : /hair/.test(n) ? 'hair' : 'cloth'; if (TINT[n]) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); const g = new T.Group(); g.add(m);
      TOON.apply(g, () => ({ kind, line: .0062, shadowAmt: 0, rim: .28, ...(kind === 'hair' ? { shade: 0xc9b4c6, shade2: 0xb9a4c0, spec: .34, specColor: 0xffe6d6, lineMul: 0x7c626c } : {}), ...(kind === 'skin' ? { shade: 0xb8d2c4, shade2: 0xa8c4c4, lineMul: 0x6f8a62, sss: 0, shift: .12 } : {}) }));
      const L = g.children.find(q => q !== m), l = new T.InstancedMesh(K3.Z[n], L.material, N); l.layers.set(1); l.instanceMatrix = m.instanceMatrix; if (m.instanceColor) l.instanceColor = m.instanceColor; m.frustumCulled = l.frustumCulled = false; m.receiveShadow = false; m.castShadow = true; m.count = l.count = 0; zs.add(m, l); PT[n] = { m, l, n: 0 };
    }
  }
  const put = (n, M, col) => { const p = PT[n], k = p.n; if (k >= p.m.instanceMatrix.count) return; M.toArray(p.m.instanceMatrix.array, k * 16); if (p.m.instanceColor) { const a = p.m.instanceColor.array; a[k * 3] = col[0]; a[k * 3 + 1] = col[1]; a[k * 3 + 2] = col[2]; } p.n++; };
  const hx = h => { const v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }, SHIRT = ['#fffaf0', '#cfe3ff', '#ffe3e6', '#fff0c4', '#d9f0e0'].map(hx), PANT = ['#5d5a78', '#7a665e', '#4a5a80', '#6b6f7e'].map(hx), HAIR = ['#5a4038', '#3f3648', '#8a5a3a', '#6a4a55', '#2f3548', '#a0714a'].map(hx), KNIT = ['#8f6f86', '#5f7f9c', '#c98f62', '#7d9470', '#b8787c'].map(hx), POSE = [[-1.18, -1.10], [-1.28, -.12], [-.52, -.38], [-1.66, -.98]], SUIT = ['#4a60a4', '#59617c', '#3f7078'].map(hx);
  const _q = new T.Quaternion(), _e = new T.Euler(), _p = V(0, 0, 0), _s = V(1, 1, 1), pool = [...Array(14)].map(() => new T.Matrix4()), OFFH = new T.Matrix4().makeTranslation(0, .2, 0);
  const J = (out, par, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { out.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(s, s, s)); if (par) out.premultiply(par); return out; };
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), HOT = hx('#fff2a0');
  function zombie(o) {
    if (FOE && FOE.has(o.type)) return FOE.add(o);
    const [R, B, A, E, HD, LG, S2, U2, F2] = pool, sd = o.seed, r = k => Math.abs(Math.sin(sd * 12.9898 + k * 78.233) * 43758.5453) % 1, paper = o.type === 'paper', girl = r(1) < (paper ? .25 : .42), w = o.still ? .12 : 1, s = Math.sin(o.f), k = Math.cos(o.f), S = o.s * (girl ? .955 : 1) * (.97 + r(2) * .06), zp = o.zap ? (Math.random() - .5) * .07 : 0, mix = c => o.hit > .02 || o.zap ? lerp(c, HOT, o.zap ? .5 : Math.min(.65, o.hit * .8)) : c;
    const top = mix(paper ? SUIT[r(3) * 3 | 0] : SHIRT[r(3) * 5 | 0]), pan = mix(paper ? SUIT[r(3) * 3 | 0].map(v => v * .86) : PANT[r(4) * 4 | 0]), hr = HAIR[r(5) * 6 | 0];
    J(R, null, o.x + zp, 0, o.z, 0, o.yaw, 0, S); if (o.down > 0) { J(A, R, 0, .13 * o.down, -.1 * o.down, -1.5 * o.down, 0, 0); R.copy(A); } else if (o.slip > 0) { J(A, R, 0, .18 * o.slip, 0, -1.0 * o.slip, 0, .2 * o.slip); R.copy(A); }
    const lim = r(6) * .5 + .5, bob = Math.abs(k) * .03 * w; J(B, R, 0, .90 + bob, 0, .10 - o.hit * .45, s * .10 * w, s * .055 * w); put('hips', B, pan);
    for (const d of [-1, 1]) { const g = s * d * w, up = Math.max(0, -d * k) * w; const drag = d > 0 && r(21) < .35 ? 1 : 0; J(LG, B, d * .087, -.02, 0, (drag ? .16 : -.10) + o.hit * .45 - g * (drag ? .16 : .46) * (d > 0 ? lim : 1), drag * .25, d * .05 - s * .055 * w); put('thigh', LG, pan); J(S2, LG, 0, -.42, 0, drag ? .22 : .10 + up * .75, 0, 0); put('shin', S2, pan); put('shoe', J(U2, S2, 0, 0, 0, 0, d * .1, 0)); }
    const st = paper ? 0 : r(13) * 4 | 0, flip = r(14) < .5 ? 1 : -1, slump = st === 2 ? .20 : st === 3 ? -.05 : (r(15) - .3) * .12, tilt = (r(16) - .5) * .16; J(A, B, 0, .03, 0, .06 + slump, -s * .14 * w, -s * .05 * w + tilt); put('torso', A, top); if (!paper && r(17) < .45) put('vest', A, mix(KNIT[r(18) * 5 | 0])); put(paper ? 'torsoPaper' : 'torsoParty', A);
    J(HD, A, 0, .5, .01, -.34 - slump * .5 + k * .05 * w - o.hit * .3 + o.down * .2, s * .10 * w + (r(7) - .5) * .3, s * .09 * w + (r(8) - .5) * .42 - tilt * .6, 1.06); put(paper ? 'headPaper' : st === 2 || r(19) < .22 ? 'headSleep' : st === 3 || r(19) > .7 ? 'headWide' : 'headParty', HD); put(girl ? 'hairF' : paper || r(9) < .35 ? 'hairS' : 'hairM', HD, hr); if (paper) put('glasses', HD); else if (r(10) < .7) put(girl ? 'ribbon' : 'band', HD);
    const hold = o.sh > 0, cup = st === 1 && r(20) < .6; for (const d of [-1, 1]) {
      const a = d > 0 ? s : -s, low = r(11 + d) * .3, up = hold ? -.75 : POSE[st][d === flip ? 0 : 1], sip = cup && d !== flip, hang = up > -.3 && !sip, U = hold ? -.75 : sip ? -.30 : up + low + a * (hang ? .42 : .12) * w + o.down * .6, F = hold ? -.72 : sip ? -1.30 : hang ? -.22 - Math.max(0, a) * .2 : -.28 - low * .5 + a * .10 * w;
      J(U2, A, d * .195, .40, 0, U, 0, hold ? d * .16 : d * (.10 - .04 * a) + o.down * d * .5); put('upper', U2, top); J(F2, U2, 0, -.27, 0, F, 0, hold ? -d * .42 : -d * .12); put('fore', F2, top); put('hand', J(E, F2, 0, -.2, 0, hold ? -.2 : sip || hang ? .1 : .42 + a * .12, d * (hold || sip ? 1.2 : .2), 0).multiply(OFFH));
      if (sip) put('cup', J(E, F2, -d * .02, -.285, .045, -(U + F + slump + .1), 0, 0));
    }
    if (hold) put('stack', J(E, A, 0, .22, .42, -.05, 0, 0, .55 + .45 * o.sh));
  }
  let FOE = null; const flush = () => { if (FOE) FOE.flush(); for (const n of SETS) { const p = PT[n]; if (!p) break; p.m.count = p.l.count = p.n; p.m.visible = p.l.visible = p.n > 0; if (p.n) { p.m.instanceMatrix.needsUpdate = true; if (p.m.instanceColor) p.m.instanceColor.needsUpdate = true; } p.n = 0; } };

  let hero = null; const HS = 1.30, turn = (a, b, k) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return a + d * k; };
  function loadHero(done) {
    if (window.BAP3) { const piv = new T.Group(), gun = new T.Group(); scene.add(piv); piv.add(gun); if (window.OFFICE_ARM) { const g = OFFICE_ARM('stapler', 1, undefined, R3.kit); (g.parent || scene).remove(g); g.scale.setScalar(.82); gun.add(g); } BAP3(scene, cam, SUN).then(bap => { hero = { bap, piv, gun, yaw: 0, ph: 0 }; done(); }, e => { console.error(e); R3.err = String(e); done(); }); return; }
    const s = atob(window.CHAR_W || ''), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); window.CHAR_W = null;
    new T.GLTFLoader().parse(a.buffer, '', g => {
      const o = g.scene, piv = new T.Group(); TOON.apply(o, (n, m, q) => { const l = LOOK.pick(n, m, q); return l && { ...l, shadowAmt: 0, rim: (l.kind === 'face' ? 0 : .28), ...(l.kind === 'eye' || l.kind === 'flat' ? {} : { line: l.kind === 'hair' ? .0055 : .006 }) }; }); piv.add(o); piv.scale.setScalar(HS); scene.add(piv); piv.traverse(q => { q.renderOrder += 2; });
      const mx = new T.AnimationMixer(o), act = {}, face = []; let head; o.traverse(b => { if (b.name === 'J_Bip_C_Head') head = b; if (b.morphTargetDictionary && !b.userData.line) face.push(b); }); for (const c of g.animations) { act[c.name] = mx.clipAction(c); act[c.name].play(); act[c.name].setEffectiveWeight(c.name === '서기' ? 1 : 0); }
      hero = { piv, mx, act, face, head, w: { 서기: 1 }, yaw: 0 }; done();
    }, e => { console.error(e); R3.err = String(e); done(); });
  }
  const pose = dt => { const b = hero.head; if (hero.hq) b.quaternion.copy(hero.hq); hero.mx.update(dt); (hero.hq = hero.hq || new T.Quaternion()).copy(b.quaternion); b.scale.setScalar(1.16); b.rotateX(-.22); };
  function moveHero(h, dt, clock) {
    if (hero && hero.bap) { // 얼굴이 늘 조금은 앞을 보게 돌린다
      const f = PI / 2 - (h.face || 0) * PI / 4, w = Math.atan2(Math.sin(f), Math.cos(f) + .5), run = h.moving, hit = h.swing > .02, x = X(h.x), z = Z(h.y), k = h.swing || 0; hero.yaw = turn(hero.yaw, w, Math.min(1, dt * 14)); hero.ph += dt * (run ? 1.75 : .5); const y = hero.yaw, b = hero.bap, bob = run ? .04 * Math.abs(Math.sin(hero.ph * PI * 4)) : 0;
      b.begin(); if (hero.piv.visible) b.add(R3.who, x, .02, z, y, hero.ph, h.cheer ? 2 : run ? 12 : 13); if (h.mate) b.add(STORY.other(), h.mate.x, .02, h.mate.z, h.mate.yaw, hero.ph + .37, h.mate.run ? 12 : h.cheer ? 2 : 13); b.end(); hero.piv.position.set(x, .02, z); hero.piv.rotation.set(0, y, 0); hero.gun.position.set(0, .50 + bob + k * .05, .66 - k * .16); hero.gun.rotation.x = -k * .35; hero.gun.visible = !h.cheer && !h.mate;
      if (hit && !hero.was) hero.fl = 1; hero.was = hit; hero.fl = Math.max(0, (hero.fl || 0) - dt * 9); flash.visible = hero.fl > 0; flash.material.uniforms.k.value = hero.fl; flash.position.set(x + Math.sin(y) * 1.05, .82, z + Math.cos(y) * 1.05); ring.position.set(x, .062, z); ring.scale.setScalar(1 + .04 * Math.sin(clock * 4)); ring.material.color.setRGB(1.5, 1.3, .8); return; }
    if (!hero) return; const hit = h.swing > .02, run = h.moving && !hit, W = { 서기: run || hit ? 0 : 1, 달리기: run ? 1 : 0, 때리기: hit ? 1 : 0 }, k = Math.min(1, dt * 14);
    for (const n in hero.act) { hero.w[n] = (hero.w[n] || 0) + ((W[n] || 0) - (hero.w[n] || 0)) * (n === '때리기' && hit ? Math.min(1, dt * 30) : k); hero.act[n].setEffectiveWeight(hero.w[n]); }
    if (hit) { const c = hero.act['때리기']; c.time = c.getClip().duration * Math.min(.98, .12 + (1 - h.swing) * .8); c.timeScale = 0; } hero.act['달리기'].timeScale = 1.15; pose(dt);
    hero.yaw = turn(hero.yaw, PI / 2 - (h.face || 0) * PI / 4, Math.min(1, dt * 16)); const p = hero.piv; p.position.set(X(h.x), .04, Z(h.y)); p.rotation.set(0, hero.yaw, 0); if (h.nap > 0) { p.rotation.set(0, 0, 1.45); p.position.y = .3; }
    const bl = clock % 3.7 < .13 || h.nap > 0 ? 1 : 0; for (const m of hero.face) { const d = m.morphTargetDictionary, f = m.morphTargetInfluences; f.fill(0); if ('눈감기' in d) f[d['눈감기']] = bl; if ('입_미소' in d) f[d['입_미소']] = hit ? .2 : .8; if ('화남' in d) f[d['화남']] = hit ? .35 : 0; }
    if (hit && !hero.was) hero.fl = 1; hero.was = hit; hero.fl = Math.max(0, (hero.fl || 0) - dt * 9); flash.visible = hero.fl > 0; flash.material.uniforms.k.value = hero.fl; const a = (h.face || 0) * PI / 4; flash.position.set(X(h.x) + Math.cos(a) * .75, 1.25, Z(h.y) + Math.sin(a) * .75); ring.position.set(X(h.x), .062, Z(h.y)); ring.scale.setScalar(1 + .04 * Math.sin(clock * 4)); ring.material.color.setRGB(...(h.held ? [2, .7, .2] : [1.5, 1.3, .8]));
  }

  const TG = {}, tools = new Map(), glassM = new T.MeshStandardMaterial({ color: lin('#8fd8ff'), roughness: .04, metalness: 0, transparent: true, opacity: .72, envMapIntensity: 2.4 });
  function tool(kind) {
    const g = new T.Group(), add = (n, m) => { if (!TG[n]) { const b = new K3.B(true); K3.M[n](b); TG[n] = b.geo(); } const q = new T.Mesh(TG[n], m || pbr); q.castShadow = m !== glassM; q.receiveShadow = true; g.add(q); return m ? q : lined(q); };
    if (kind === 'stapler') { add('stapler'); g.arm = add('staplerTop'); g.arm.position.set(0, .15, -.38); } else if (kind === 'water') { add('water'); add('bottle', glassM); g.bub = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.SphereGeometry(.02, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(1.3, 1.5, 1.6) })); g.add(m); return m; }); } else add('tap'); scene.add(g); return g;
  }
  function moveTools(o, dt) {
    const seen = new Set(); for (const t of o.sim.towers.concat(o.drag ? [o.drag] : [])) {
      seen.add(t); if (t === o.lift) { const g = tools.get(t); if (g) g.visible = false; continue; } let g = tools.get(t); if (!g || g.kind !== t.kind) { g = tool(t.kind); g.kind = t.kind; g.born = 0; g.yaw = .9; tools.set(t, g); }
      g.visible = true; g.born += dt; const q = Math.min(1, g.born / .26), pop = t.ghost ? 1 : ease(q) + Math.sin(q * PI) * .22; g.scale.setScalar((t.kind === 'water' ? 1.15 : 1) * pop + .001); g.position.set(X(t.x), K3.DH + .002 + (1 - ease(q)) * .5 + (t.ghost ? .15 : 0), Z(t.y) - (t.kind === 'water' ? .05 : 0));
      if (g.arm) { let b = null, bd = 330; for (const z of o.sim.zs) { const d = Math.hypot(z.x - t.x, z.y - t.y); if (d < bd) { bd = d; b = z; } } if (b) g.yaw = turn(g.yaw, Math.atan2(b.x - t.x, b.y - t.y), Math.min(1, dt * 10)); g.rotation.y = g.yaw; g.arm.rotation.x = -.34 * (1 - Math.min(1, t.kick || 0)); }
      if (g.bub) g.bub.forEach((m, i) => { const p = (U.uT.value * .5 + i / 4) % 1; m.position.set(Math.sin(i * 9 + p * 5) * .07, .64 + p * .32, Math.cos(i * 5) * .06); });
    }
    for (const [t, g] of tools) if (!seen.has(t)) { scene.remove(g); tools.delete(t); }
  }

  const fs = new T.Scene(), fc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; fs.add(quad); let RT, AO, BL = [], W = 0, H = 0;
  const pass = (f, un) => new T.ShaderMaterial({ uniforms: un, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false, blending: T.NoBlending }), go = (m, rt) => { quad.material = m; ren.setRenderTarget(rt); ren.render(fs, fc); }, tx = () => ({ value: null }), v2 = () => ({ value: new T.Vector2() });
  const mAO = pass(`uniform sampler2D tD;uniform mat4 iP;uniform vec2 px;uniform float pj;vec3 vp(vec2 q){vec4 p=iP*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return p.xyz/p.w;}
void main(){if(texture2D(tD,u).x>.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(u),n=normalize(cross(dFdx(p),dFdy(p)));float r=.6,s=min(.09,r*pj/-p.z),o=0.,an=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<14;i++){float t=(float(i)+.5)/14.,a=an+float(i)*2.4;vec3 v=vp(u+vec2(cos(a)*px.x,sin(a))*s*t)-p;float d=dot(v,v);o+=max(0.,dot(v,n)-.02-.002*-p.z)/(d+.03)*max(0.,1.-d/(r*r*1.5));}gl_FragColor=vec4(max(0.,1.-o*.10));}`, { tD: tx(), iP: { value: cam.projectionMatrixInverse }, px: v2(), pj: { value: 1 } });
  const mDn = pass('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,u+vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*px).rgb,vec3(8.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*(th>0.?smoothstep(th,th*2.2,l):1.),1.);}', { t: tx(), px: v2(), th: { value: 0 } });
  const mUp = pass('uniform sampler2D t;uniform sampler2D b;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){c+=texture2D(t,u+vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*px).rgb*2.;c+=texture2D(t,u+(i<2?vec2(float(i)*2.-1.,0.):vec2(0.,float(i)*2.-5.))*px*1.4).rgb;}gl_FragColor=vec4(texture2D(b,u).rgb+c/16.*.85,1.);}', { t: tx(), b: tx(), px: v2() });
  const mFin = pass(`uniform sampler2D tC;uniform sampler2D tA;uniform sampler2D tB;uniform vec2 ap;
void main(){vec4 t=texture2D(tC,u);vec3 c=t.rgb;float a=0.;for(int i=0;i<9;i++)a+=texture2D(tA,u+vec2(float(i%3)-1.,float(i/3)-1.)*ap*1.3).x;a/=9.;c*=mix(vec3(1.),mix(vec3(.46,.37,.52),vec3(1.),a),clamp(t.a,0.,1.));
c+=texture2D(tB,u).rgb*.17;float L=dot(c,vec3(.25,.65,.1));c=max(vec3(0.),mix(vec3(L),c,1.10));vec3 h=max(c-.62,vec3(0.));c=min(c,vec3(.62))+.38*(1.-exp(-h/.42));vec2 q=u-.5;c*=mix(vec3(1.),vec3(.96,.96,.98),smoothstep(.16,.62,dot(q,q)*1.25));c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.,1.);}`, { tC: tx(), tA: tx(), tB: tx(), ap: v2() });
  function size(w, h) {
    if (w === W && h === H) return; W = w; H = h; ren.setPixelRatio(1); ren.setSize(W, H, false); for (const r of [RT, AO, ...BL]) r && r.dispose(); const hf = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
    RT = new T.WebGLRenderTarget(W, H, { ...hf, depthBuffer: true, samples: 4, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }); AO = new T.WebGLRenderTarget(W >> 1, H >> 1, { depthBuffer: false }); BL = []; for (let i = 0; i < 6; i++) BL.push(new T.WebGLRenderTarget(W >> i + 1, H >> i + 1, hf)); for (let i = 0; i < 5; i++) BL.push(new T.WebGLRenderTarget(W >> 5 - i, H >> 5 - i, hf));
    sh.res.value.set(W, H); sh.minPx.value = H / 1080 * .95; sh.maxPx.value = H / 1080 * 2; if (R3.dust) R3.dust.material.uniforms.uP.value = H / 1080 * 1.6;
  }
  const off = R3.off = { 비침: false, 그림자: false, 선: false, 구석그늘: false, 번짐: false };
  function render() {
    ren.info.autoReset = false; ren.info.reset(); sun.castShadow = !off.그림자; lineM.visible = !off.선; if (!off.비침) mirrorPass(); ren.setRenderTarget(RT); ren.clear(); ren.render(scene, cam); mAO.uniforms.tD.value = RT.depthTexture; mAO.uniforms.px.value.set(H / W, 1); mAO.uniforms.pj.value = .5 / Math.tan(cam.fov * PI / 360); if (!off.구석그늘) go(mAO, AO); let s = RT.texture; if (!off.번짐) {
    for (let i = 0; i < 6; i++) { mDn.uniforms.t.value = s; mDn.uniforms.px.value.set(.5 / (W >> i), .5 / (H >> i)); mDn.uniforms.th.value = i ? 0 : 1.0; go(mDn, BL[i]); s = BL[i].texture; } for (let i = 0; i < 5; i++) { mUp.uniforms.t.value = s; mUp.uniforms.b.value = BL[4 - i].texture; mUp.uniforms.px.value.set(1 / (W >> 6 - i), 1 / (H >> 6 - i)); go(mUp, BL[6 + i]); s = BL[6 + i].texture; } }
    const F = mFin.uniforms; F.tC.value = RT.texture; F.tA.value = AO.texture; F.tB.value = s; F.ap.value.set(2 / W, 2 / H); go(mFin, null);
  }

  const mv = R3.move = { t: 99 };
  function aim(dt, shake) {
    mv.t += dt; const q = mv.t < 2.6 ? Math.pow(Math.sin(Math.min(1, mv.t / 2.6) * PI), 1.5) : 0, p = (CAM.pit - q * 3.5) * PI / 180, d = CAM.d - q * 1.5, x = CAM.x - q * .9, y = CAM.y, z = CAM.z + q * .1; cam.fov = CAM.fov; cam.position.set(x + Math.sin(U.uT.value * .23) * .03, y + Math.sin(p) * d, z + Math.cos(p) * d); cam.lookAt(x, y, z);
    if (shake > 0) { cam.position.x += (Math.random() - .5) * shake * .3; cam.position.y += (Math.random() - .5) * shake * .3; } cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  }
  const _v = V(0, 0, 0), ray = new T.Raycaster(), fp = new T.Plane(V(0, 1, 0), 0);
  R3.px = (sx, sy, h = 0) => { _v.set(X(sx), h, Z(sy)).applyMatrix4(cam.matrixWorldInverse); const dz = -_v.z; _v.applyMatrix4(cam.projectionMatrix); return { x: (_v.x * .5 + .5) * (R3.VW || 1920), y: (.5 - _v.y * .5) * 1080, k: 5.4 / (Math.tan(cam.fov * PI / 360) * dz) }; };
  R3.floor = (px, py) => { ray.setFromCamera(new T.Vector2(px / ((R3.VW || 1920) / 2) - 1, 1 - py / 540), cam); const q = ray.ray.intersectPlane(fp, _v); return q ? { x: q.x * 100 + 960, y: q.z * 100 + 540 } : { x: px, y: py }; };

  const ZY = new WeakMap();
  R3.draw = o => {
    const { sim, dt, clock } = o; U.uT.value += dt; size(o.W, o.H); cv.style.width = o.cw; cv.style.height = o.ch; aim(dt, o.shake);
    pads.forEach((m, i) => { const free = !sim.towers.some(t => t.pad === i && t !== o.lift), hot = o.over === i || o.sel === i; m.visible = free; m.material.color.setRGB(...(hot ? [2.4, 1.5, .4] : [1, 1, 1])); m.material.opacity = hot ? 1 : sim.phase === 'build' ? .75 + .2 * Math.sin(clock * 3 + i) : .35; });
    goal.lamp.material.color.setRGB(...(sim.late > 20 ? [2.6, .6, .4] : [.7, 2.2, 1.3]));
    const live = new Set(); for (const p of sim.puddles) if (sim.wetOn(p)) { live.add(p); let m = puds.get(p); if (!m) { m = new T.Mesh(pudG, pudA); m.receiveShadow = true; m.renderOrder = 1; m.age = 0; puds.set(p, m); scene.add(m); } m.age = Math.min(1, m.age + dt * 1.2); const r = p.r / 100 * (.25 + .75 * ease(m.age)); m.material = sim.charge(p) ? pudB : pudA; m.scale.set(r * .94, 1, r * .94); m.position.set(X(p.x), .02, Z(p.y)); } for (const [p, m] of puds) if (!live.has(p)) { scene.remove(m); puds.delete(p); }
    moveTools(o, dt); moveHero(sim.hero, dt, clock);
    for (const z of sim.zs) { const a = Math.atan2(z.dx || .001, z.dy || 0); let y = ZY.get(z); y = y === undefined ? a : turn(y, a, Math.min(1, dt * 7)); ZY.set(z, y); zombie({ type: z.type, seed: z.off || 1, f: z.walk * 1.05 + (z.off || 0), x: X(z.x), z: Z(z.y), yaw: y, hit: Math.max(0, Math.min(1, (z.hit || 0) / .14)), zap: z.zap > 0, down: 0, slip: z.slip > 0 ? Math.sin(Math.min(1, z.slip / .7) * PI) : 0, still: z.held || z.stun > 0, sh: z.sh > 0 ? z.sh / z.shMax : 0, s: 1.17 }); }
    for (const q of o.sleepers) { const k = ease(q.t / .38), out = Math.max(0, (q.t - 1.4) / .3); zombie({ type: q.type, seed: q.seed || (q.seed = Math.random() * 9 + 1), f: 0, x: X(q.x) - (q.flip ? -1 : 1) * .3 * k, z: Z(q.y), yaw: q.flip ? -PI / 2 : PI / 2, hit: 0, zap: false, down: k, slip: 0, still: true, sh: 0, s: 1.17 * (1 - ease(out)) + .001 }); }
    flush();
    let n = 0; const m = pool[13]; for (const s of sim.shots) { if (s.wait > 0 || n >= SN) continue; const mine = s.v === 1000; m.compose(_p.set(X(s.x), mine ? 1.15 : .95, Z(s.y + (mine ? 52 : 50))), _q.setFromEuler(_e.set(0, -(s.a || 0), 0)), _s.set(1, 1, 1)); shotM.setMatrixAt(n, m); trail.setMatrixAt(n++, m); } shotM.count = trail.count = n; shotM.visible = trail.visible = n > 0; shotM.instanceMatrix.needsUpdate = trail.instanceMatrix.needsUpdate = true;
    render();
  };
  function icons() {
    const S = 220, s = new T.Scene(), c = new T.OrthographicCamera(-1.15, 1.15, 1.15, -1.15, .1, 20); c.position.set(0, 1.0 + Math.sin(.2) * 6, Math.cos(.2) * 6); c.lookAt(0, 1.0, 0); c.layers.enable(1); s.add(zs); ren.setSize(S * 4, S * 4, false); sh.res.value.set(S * 4, S * 4); sh.minPx.value = 5; sh.maxPx.value = 6; sh.uOut.value = 1; ren.setRenderTarget(null); const out = {};
    for (const [n, seed] of [['party', 3.3], ['paper', 5.2]]) { zombie({ type: n, seed, f: .9, x: 0, z: 0, yaw: .5, hit: 0, down: 0, slip: 0, sh: n === 'paper' ? 1 : 0, s: 1.17 }); flush(); ren.render(s, c); const k = document.createElement('canvas'); k.width = k.height = S; const q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, S, S); out[n] = k; } sh.uOut.value = 0; scene.add(zs); W = H = 0; return out;
  }

  R3.still = o => { for (let i = 0; i < 3; i++) { size(o.W, o.H); cam.aspect = o.W / o.H; if (o.cam) Object.assign(CAM, o.cam); aim(0, 0); const h = o.hero; if (hero) { hero.piv.visible = !!h; if (h) { moveHero({ x: h.x * 100 + 960, y: h.z * 100 + 540, face: 0, swing: h.swing || 0, moving: !!h.run }, i ? .5 : 5, 1); if (h.run) { hero.act['달리기'].time = h.run; pose(0); } hero.piv.rotation.y = h.yaw; hero.yaw = h.yaw; flash.position.set(h.x + Math.sin(h.yaw) * .95 + (h.fx || 0), h.fy || 1.52, h.z + Math.cos(h.yaw) * .95); flash.visible = !!h.flash; flash.material.uniforms.k.value = h.flash || 0; ring.visible = !!h.ring; } } for (const z of o.zs || []) zombie({ hit: 0, down: 0, slip: 0, sh: 0, s: 1.17, ...z }); flush(); shotM.visible = trail.visible = false; if (o.shots) { let n = 0; const m = pool[13]; for (const q of o.shots) { m.compose(_p.set(q.x, q.y || 1.2, q.z), _q.setFromEuler(_e.set(0, q.a, 0)), _s.set(1, 1, 1)); shotM.setMatrixAt(n, m); trail.setMatrixAt(n++, m); } shotM.count = trail.count = n; shotM.visible = trail.visible = true; shotM.instanceMatrix.needsUpdate = trail.instanceMatrix.needsUpdate = true; } for (const [k, t] of tools) { scene.remove(t); tools.delete(k); } for (const q of o.tools || []) { const g = tool(q.kind); g.position.set(q.x, q.y, q.z); g.rotation.y = q.yaw || 0; g.scale.setScalar(q.s || 1); if (g.arm) g.arm.rotation.x = -.34 * (1 - (q.kick || 0)); if (g.bub) g.bub.forEach((m, i) => m.position.set(Math.sin(i * 9) * .07, .66 + i * .08, Math.cos(i * 5) * .06)); tools.set(q, g); } render(); } return ren.info.render.triangles; };
  R3.frame = (zl, dt) => { U.uT.value += dt; aim(0, 0); if (hero) pose(dt); for (const z of zl) zombie({ hit: 0, down: 0, slip: 0, sh: 0, s: 1.17, ...z }); flush(); render(); };
  R3.canvas = cv; R3.show = on => { cv.style.display = on ? 'block' : 'none'; }; R3.show(false);
  R3.load = (def, paths, decor) => new Promise(ok => { try { if (typeof def === 'string') window.ROOMS[def](ctx); else room(def, paths, decor); if (!window.FOES3) parts(); if (window.FOES3) FOE = FOES3(scene); loadHero(() => { try { size(1920, 1080); aim(0, 0); ren.compile(scene, cam); R3.ready = !!hero; } catch (e) { R3.err = String(e.stack || e); } ok(); }); } catch (e) { R3.err = String(e.stack || e); ok(); } });
  R3.kit = { ren, sh, scene, cam, CAM, U, size, aim, moveHero, foe: () => FOE, shotM, trail, flash, ring, render, tool, pudG, pudA, pudB, solid, lined, lin, ctx, pbr, turn, ease, SN };
  R3.info = () => ren.info.render; R3.hero = () => hero; R3.scene = scene; R3.sun = sun;
})();
