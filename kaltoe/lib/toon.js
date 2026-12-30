/* 만화풍 재질과 외곽선. THREE(전역, r170) 가 먼저 있어야 한다.
   색은 화면 색 그대로 다룬다(renderer.outputColorSpace = LinearSRGB). 그래서 그림에 칠한 색이 그대로 나온다.
   정점색: rgb = 곱하는 색, a = 외곽선 굵기(0~1). */
(() => {
const VERT = `
#define LAMBERT
varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec4 vC; varying vec3 vWN; varying vec3 vObj;
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
uniform float depthBias; uniform float viewBias;
void main(){
  vUv = uv;
  #ifdef USE_COLOR_ALPHA
    vC = color;
  #elif defined(USE_COLOR)
    vC = vec4(color,1.);
  #else
    vC = vec4(1.);
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC.rgb *= instanceColor;
  #endif
  #include <beginnormal_vertex>
  #include <morphinstance_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  vObj = position;
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  gl_Position.z -= depthBias * gl_Position.w;
  if (viewBias > 0.) { vec4 pb = projectionMatrix * (mvPosition + vec4(0.,0.,viewBias,0.)); gl_Position.z = pb.z / pb.w * gl_Position.w; }
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vN = normalize(transformedNormal);
  vWN = inverseTransformDirection(vN, viewMatrix);
  vV = -mvPosition.xyz;
}`;
const FRAG = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec4 vC; varying vec3 vWN; varying vec3 vObj;
uniform sampler2D map; uniform bool useMap; uniform vec3 tint; uniform vec3 shade; uniform vec3 shade2; uniform vec3 lightDirW;
uniform float shift; uniform float soft; uniform float alphaCut; uniform float opacity; uniform float lit;
uniform float rim; uniform vec3 rimColor; uniform float spec; uniform vec3 specColor; uniform float shadowAmt; uniform vec3 ambientTint;
uniform float flipBack; uniform sampler2D shiftMap; uniform bool useShiftMap;
uniform vec3 blush; uniform float yFlat; uniform float sss; uniform float uOut; uniform float uTr;
float smooth_(float z){ return smoothstep(.10,.55,z); }
void main(){
  vec4 t = useMap ? texture2D(map, vUv) : vec4(1.);
  t.rgb *= tint * vC.rgb; t.a *= opacity;
  if (t.a < alphaCut) discard;
  vec3 N = normalize(vWN); if(!gl_FrontFacing && flipBack>.5) N = -N;
  vec3 V = normalize(vV);
  vec3 L = normalize(vec3(lightDirW.x, lightDirW.y*(1.-yFlat), lightDirW.z));
  float nl = dot(N, L) * .5 + .5;
  float sh = shift;
  if (useShiftMap) sh += (texture2D(shiftMap, vUv).r - .5);
  float k = smoothstep(.5 - soft, .5 + soft, nl + sh);
  float sm = mix(1., getShadowMask(), shadowAmt);
  sm = smoothstep(.25,.75,sm);
  k = min(k, sm);
  float k2 = smoothstep(.22 - soft, .22 + soft, nl + sh);
  vec3 sc = mix(shade * shade2, shade, k2); vec3 spc = specColor;
  // 푸른 머리카락은 그늘도 윤기도 푸르게
  if (spec > 0.) { float cool = smoothstep(.02,.12,t.b-t.r); sc = mix(sc, mix(vec3(.50,.50,.68), vec3(.68,.68,.83), k2), cool); spc = mix(spc, vec3(.62,.76,1.), cool); }
  vec3 c = t.rgb * mix(vec3(1.), mix(sc, vec3(1.), k), lit);
  if (sss > 0.) { float e = nl + sh; float b = smoothstep(.40,.50,e) * (1.-smoothstep(.50,.66,e)); c = mix(c, c*vec3(1.05,.80,.76), b*sss*sm); }
  if (spec > 0.) { float cl = smoothstep(.02,.12,t.b-t.r); c *= mix(vec3(1.), mix(vec3(1.03,.90,.93), vec3(.88,.96,1.08), cl), smoothstep(.55,.95,vUv.y)*.8); }
  // 머리카락 윤기 띠: 시선과 법선의 위아래 각으로 정한다
  if (spec > 0.) {
    vec3 vn = normalize(vN);
    float h = vn.y;
    float jag = sin(vUv.x*23.)*.018 + sin(vUv.x*61.+1.3)*.008;
    float band = smoothstep(.062,.018,abs(h-.42+jag))*.72;
    band *= smoothstep(.15,.6,vn.z);
    float fine = .85+.15*sin(vUv.x*170.+sin(vUv.x*43.)*3.); float halo = exp(-pow((h-.40+jag*1.6)/.115,2.)) * smooth_(vn.z);
    float thin = smoothstep(.030,.012,abs(h-.24+jag*.8)) * smoothstep(.2,.7,vn.z);
    c = mix(c, spc, halo*.34*fine*mix(.3,1.,k)); c = mix(c, mix(c,spc,.9), (band*.80+thin*.18)*spec*1.25*mix(.35,1.,k));
  }
  float fr = 1. - max(dot(normalize(vN), V), 0.);
  float side = smoothstep(-.1,.6,dot(normalize(vN), normalize(vec3(.8,.35,-.1))));
  c += rimColor * smoothstep(.62,.78,fr) * rim * (.35+.65*k) * t.rgb;
  c += vec3(.62,.74,1.) * smoothstep(.66,.80,fr) * side * rim * 1.5 * (.25+t.rgb*.6);
  c *= ambientTint;
  gl_FragColor = uOut > .5 ? vec4(c, t.a) : vec4(pow(max(c,vec3(0.)), vec3(2.2)), (uTr > .5 || t.a < .999) ? t.a : 0.);
}`;
const OVERT = `
#define LAMBERT
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
varying vec4 vC; varying vec2 vUv;
uniform float width; uniform vec2 res; uniform float maxPx; uniform float minPx;
#ifdef HAS_ON
attribute vec3 _outn;
#endif
void main(){
  vUv = uv;
  #ifdef USE_COLOR_ALPHA
    vC = color;
  #elif defined(USE_COLOR)
    vC = vec4(color,1.);
  #else
    vC = vec4(1.);
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC.rgb *= instanceColor;
  #endif
  #include <beginnormal_vertex>
  #ifdef HAS_ON
    objectNormal = _outn;
  #endif
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #ifdef FLIP_SIDED
    transformedNormal = -transformedNormal;
  #endif
  vec2 n = normalize((projectionMatrix * vec4(normalize(transformedNormal),0.)).xy * vec2(res.x/res.y,1.) + 1e-6);
  // 가까이서는 실제 굵기, 멀리서는 최소 굵기
  float px = width * projectionMatrix[1][1] * res.y * .5 / gl_Position.w;
  px = clamp(px, minPx, maxPx) * vC.a;
  gl_Position.xy += n * vec2(res.y/res.x,1.) * px * 2. / res.y * gl_Position.w;
  gl_Position.z += .00004 * gl_Position.w;
}`;
const OFRAG = `
varying vec4 vC; varying vec2 vUv; uniform sampler2D map; uniform bool useMap; uniform vec3 tint; uniform vec3 lineMul; uniform vec3 lineColor; uniform float lineMix; uniform float alphaCut; uniform vec3 ambientTint; uniform float uOut;
void main(){
  if (vC.a < .02) discard;
  vec4 t = useMap ? texture2D(map, vUv) : vec4(1.);
  if (t.a < alphaCut) discard;
  vec3 c = mix(t.rgb*tint*vC.rgb*lineMul, lineColor, lineMix);
  c *= ambientTint; gl_FragColor = uOut > .5 ? vec4(c, 1.) : vec4(pow(max(c,vec3(0.)), vec3(2.2)), 0.);
}`;
const col = h => { const c = new THREE.Color(); c.setHex(h, THREE.LinearSRGBColorSpace); return c; };
const LIGHT = new THREE.Vector3(.45, .62, .75).normalize();
const shared = { lightDirW: { value: LIGHT.clone() }, res: { value: new THREE.Vector2(1, 1) }, ambientTint: { value: new THREE.Color(1, 1, 1) }, minPx: { value: .7 }, maxPx: { value: 6 }, uOut: { value: 0 } };

// 종류별 기본값. 재질 이름 앞부분으로 고른다.
const KIND = {
  face:  { shade: 0xf6d6cc, shade2: 0xf0d4d0, shift: .20, soft: .035, rim: .0, line: .0011, lineMul: 0x9a5148, shadowAmt: .55, yFlat: .55, sss: .55 },
  skin:  { shade: 0xebc3bd, shade2: 0xe6c8cb, shift: .06, soft: .035, rim: .10, line: .0011, lineMul: 0x9a5148, sss: .9 },
  hair:  { shade: 0xe6b09a, shade2: 0xd8a29c, shift: .06, soft: .05, rim: .22, spec: .55, specColor: 0xffe9c8, line: .00075, lineMul: 0xa8705a },
  cloth: { shade: 0xb3aed0, shade2: 0xaca6cc, shift: .02, soft: .035, rim: .12, line: .0012, lineMul: 0x6b5a72 },
  metal: { shade: 0x9a9cc0, shade2: 0x9a9cc0, shift: .0, soft: .02, rim: .3, line: .0012, lineMul: 0x55506a },
  eye:   { lit: 0, line: 0 },
  flat:  { lit: 0, line: 0 },
};
function make(mat, o, geo) {
  const map = o.map !== undefined ? o.map : mat.map;
  if (map) { map.colorSpace = THREE.NoColorSpace; map.anisotropy = 8; map.needsUpdate = true; }
  const hasC = !!geo.attributes.color;
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {
    map: { value: null }, useMap: { value: !!map }, tint: { value: o.tint ?? new THREE.Color(1, 1, 1) },
    shade: { value: col(o.shade ?? 0xc0b0c8) }, shade2: { value: col(o.shade2 ?? 0xd0c0d8) }, shift: { value: o.shift ?? 0 }, soft: { value: o.soft ?? .04 },
    alphaCut: { value: o.alphaCut ?? 0 }, opacity: { value: o.opacity ?? 1 }, lit: { value: o.lit ?? 1 }, rim: { value: o.rim ?? 0 }, rimColor: { value: col(o.rimColor ?? 0xfff2e2) },
    spec: { value: o.spec ?? 0 }, specColor: { value: col(o.specColor ?? 0xffffff) }, shadowAmt: { value: o.shadowAmt ?? .9 }, flipBack: { value: 1 },
    shiftMap: { value: null }, useShiftMap: { value: false }, blush: { value: new THREE.Color(0, 0, 0) }, yFlat: { value: o.yFlat ?? 0 }, sss: { value: o.sss ?? 0 }, uTr: { value: o.transparent ? 1 : 0 }, depthBias: { value: o.depthBias ?? 0 }, viewBias: { value: o.viewBias ?? 0 },
  }]);
  u.map.value = map ?? null;
  for (const k of ['lightDirW', 'ambientTint', 'uOut']) u[k] = shared[k];
  const m = new THREE.ShaderMaterial({ name: mat.name, uniforms: u, vertexShader: VERT, fragmentShader: FRAG, lights: true, side: o.side ?? mat.side, transparent: !!o.transparent, depthWrite: o.depthWrite ?? !o.transparent, vertexColors: hasC });
  if (o.transparent) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; }
  return m;
}
function makeLine(mat, o, geo) {
  const map = o.map !== undefined ? o.map : mat.map;
  return new THREE.ShaderMaterial({ name: mat.name + '_line', side: THREE.BackSide, vertexShader: OVERT, fragmentShader: OFRAG, vertexColors: !!geo.attributes.color, defines: geo.attributes._outn ? { HAS_ON: 1 } : {},
    uniforms: { map: { value: map ?? null }, useMap: { value: !!map }, tint: { value: o.tint ?? new THREE.Color(1, 1, 1) }, width: { value: o.line }, res: shared.res, minPx: shared.minPx, maxPx: shared.maxPx, ambientTint: shared.ambientTint, uOut: shared.uOut,
      lineMul: { value: col(o.lineMul ?? 0x705050) }, lineColor: { value: col(o.lineColor ?? 0x5a3028) }, lineMix: { value: o.lineMix ?? .0 }, alphaCut: { value: o.alphaCut ?? 0 } } });
}
/** look(name, mat) → {kind, ...덮어쓰기} 또는 null(그리지 않음) */
function apply(root, look) {
  const add = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const l = look(o.material.name, o.material, o);
    if (!l) { o.visible = false; return; }
    const p = { ...KIND[l.kind ?? 'cloth'], ...l };
    const src = o.material;
    if (src.color && p.tint === undefined && p.useTint) p.tint = src.color.clone().convertLinearToSRGB();
    o.material = make(src, p, o.geometry);
    o.castShadow = p.cast ?? (p.kind !== 'eye' && p.kind !== 'flat'); o.receiveShadow = true;
    o.renderOrder = p.order ?? 0;
    if (/^eye_(line|brow)$/.test(src.name) && o.isSkinnedMesh) { const q = new THREE.SkinnedMesh(o.geometry, make(src, { ...p, transparent: true, opacity: src.name === 'eye_brow' ? .40 : .35, viewBias: .030, order: 12 }, o.geometry)); q.bind(o.skeleton, o.bindMatrix); q.morphTargetInfluences = o.morphTargetInfluences; q.morphTargetDictionary = o.morphTargetDictionary; q.frustumCulled = false; q.renderOrder = 12; q.name = o.name + '_over'; q.userData.line = true; add.push([o.parent, q]); }
    if (p.line > 0) {
      let q;
      const lm = makeLine(src, p, o.geometry);
      if (o.isSkinnedMesh) { q = new THREE.SkinnedMesh(o.geometry, lm); q.bind(o.skeleton, o.bindMatrix); q.bindMode = o.bindMode; }
      else q = new THREE.Mesh(o.geometry, lm);
      q.position.copy(o.position); q.quaternion.copy(o.quaternion); q.scale.copy(o.scale);
      if (o.morphTargetInfluences) { q.morphTargetInfluences = o.morphTargetInfluences; q.morphTargetDictionary = o.morphTargetDictionary; }
      q.frustumCulled = false; q.name = o.name + '_line'; q.userData.line = true;
      add.push([o.parent, q]);
    }
  });
  add.forEach(([p, q]) => p.add(q));
}
/** 그림자를 만드는 해. 사람 크기(약 1.7m) 하나에 맞춘 범위 */
function sun(size = 2.2, map = 2048) {
  const s = new THREE.DirectionalLight(0xffffff, 1);
  s.castShadow = true; s.shadow.mapSize.set(map, map); s.shadow.bias = -.0008; s.shadow.normalBias = .007; s.shadow.radius = 2;
  Object.assign(s.shadow.camera, { left: -size / 2, right: size / 2, top: size / 2, bottom: -size / 2, near: .1, far: 12 });
  s.position.copy(LIGHT).multiplyScalar(5).add(new THREE.Vector3(0, .85, 0)); s.target.position.set(0, .85, 0);
  return s;
}
function setup(renderer) {
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; THREE.ColorManagement.enabled = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
}
window.TOON = { apply, sun, setup, shared, LIGHT, KIND, col };
})();
