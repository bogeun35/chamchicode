(function () {
  'use strict';
  const T = THREE, PI = Math.PI, SZ = 1.22, seed = (fur, n) => ((fur + .5) / 8 - .335 + 1 + n) / 5.37;
  const WHO = { dol: { name: '밥돌이', s: seed(0, 0), g: -1 }, sun: { name: '밥순이', s: seed(1, 2), g: 1 } };
  window.BAP3 = async (scene, cam, sunDir) => {
    const D = window.HAM_DATA, bin = Uint8Array.from(atob(D.bin), c => c.charCodeAt(0)).buffer; D.bin = '';
    const FU = { uShy: { value: 0 }, uOut: { value: 0 }, uFl: { value: 0 }, uCam: { value: new T.Vector3() } }, fake = { position: FU.uCam.value, updateMatrixWorld() { }, projectionMatrix: cam.projectionMatrix, matrixWorldInverse: cam.matrixWorldInverse };
    const S = new T.Group(); scene.add(S); const crew = await window.HAM.makeCrew({ S, cam: fake, FU }, { json: async () => D.json, buf: async () => bin }, window.HAM.FIELD);
    crew.cull = 0; crew.shadow = () => { }; crew.LD.fill(1e9); const m = crew.sets[0].o.material, bad = [];
    const rep = (s, a, b) => { if (!s.includes(a)) bad.push(a.slice(0, 30)); return s.split(a).join(b); };
    const cp = s => rep(s, 'uniform vec3 uSun, cameraPosition;', 'uniform vec3 uSun, uCam;').split('cameraPosition').join('uCam'), out = 'gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);', up = `{ vec3 w = iA.xyz + (vW - iA.xyz) * ${SZ}; gl_Position = projectionMatrix * viewMatrix * vec4(w.x, w.z, -w.y, 1.); }`;
    m.uniforms.uSun = { value: new T.Vector3(sunDir.x, -sunDir.z, sunDir.y).normalize() }; m.vertexShader = rep(cp(m.vertexShader), out, up);
    m.uniforms.uSun.value.set(-.45, -.5, .74).normalize();
    m.fragmentShader = rep(rep(cp(m.fragmentShader), 'uniform sampler2D uVest;', 'uniform sampler2D uVest; uniform float uFl, uOut;'), 'o = vec4(tone(fogIt(c, vW)), 1.);', `vec3 t = mix(tone(fogIt(c, vW)), vec3(1., .98, .92), uFl); o = vec4(uOut > .5 ? t : pow(t, vec3(2.2)) * ${window.MAPN === 0 ? ".80" : "1.12"}, 1.);`); m.needsUpdate = true; if (bad.length) console.error('밥돌이 셰이더를 못 맞춤', bad);
    const dm = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: 'precision highp float;\n#define saturate(a) clamp(a, 0., 1.)\nout vec4 o;\n#include <packing>\nvoid main() { o = packDepthToRGBA(gl_FragCoord.z); }', side: T.DoubleSide });
    for (const s of crew.sets) { s.o.castShadow = true; s.o.customDepthMaterial = dm; s.o.renderOrder = 2; }
    const add = (who, x, y, z, yaw, ph, an) => { const w = WHO[who] || WHO.dol; crew.add(x, -z, y, yaw - PI / 2, ph, an, w.s, w.g); };
    return {
      WHO, crew, group: S, add, SZ, fl: v => { FU.uFl.value = v; }, begin() { FU.uCam.value.set(cam.position.x, -cam.position.z, cam.position.y); crew.begin(); }, end: () => crew.end(),
      face(ren, who, N = 256) { const s = new T.Scene(), c = new T.OrthographicCamera(-.86, .86, .86, -.86, .1, 20); c.position.set(0, 1.5, 6); c.lookAt(0, 1.2, 0); s.add(S); const o = [new T.Vector2(), ren.getPixelRatio()]; ren.getSize(o[0]); const ca = new T.Color(); ren.getClearColor(ca); const al = ren.getClearAlpha(); ren.setRenderTarget(null); ren.setPixelRatio(1); ren.setSize(N, N, false); ren.setClearColor(0, 0); ren.clear(); FU.uOut.value = 1; FU.uCam.value.set(0, -6, 1.4); crew.begin(); add(who, 0, 0, 0, .18, .2, 5); crew.end(); ren.render(s, c); const k = document.createElement('canvas'); k.width = k.height = N; k.getContext('2d').drawImage(ren.domElement, 0, 0); FU.uOut.value = 0; scene.add(S); ren.setPixelRatio(o[1]); ren.setSize(o[0].x, o[0].y, false); ren.setClearColor(ca, al); return k.toDataURL(); }
    };
  };
})();
