/* 재질 이름 → 그리는 법. 새 재질은 "종류_이름" 으로 짓는다(face_, skin_, hair_, cloth_, metal_, eye_, flat_) */
window.LOOK = {
  over: { cloth_collar: { shadowAmt: .35, tint: new THREE.Color(1, .985, .965), shift: .10 } },
  pick(n, m, o, vrm0) {
    if (vrm0) { // 바탕 모델 그대로 볼 때
      if (/EyeExtra/.test(n)) return null;
      if (/EyeWhite/.test(n)) return { kind: 'eye', order: 1 };
      if (/EyeIris/.test(n)) return { kind: 'eye', transparent: true, order: 2 };
      if (/EyeHighlight/.test(n)) return { kind: 'eye', transparent: true, order: 3 };
      if (/Eyeline|Eyelash|FaceBrow/.test(n)) return { kind: 'eye', transparent: true, order: 4 };
      if (/Mouth/.test(n)) return { kind: 'face', line: 0 };
      if (/Face_00_SKIN/.test(n)) return { kind: 'face', alphaCut: .5 };
      if (/SKIN/.test(n)) return { kind: 'skin', alphaCut: .5 };
      if (/HAIR/.test(n)) return { kind: 'hair', alphaCut: .5 };
      return { kind: 'cloth', alphaCut: .5 };
    }
    const k = n.split('_')[0];
    const base = { kind: TOON.KIND[k] ? k : 'cloth' };
    if (k === 'eye') Object.assign(base, { transparent: !/white/.test(n), order: /white/.test(n) ? 1 : /iris/.test(n) ? 2 : /light/.test(n) ? 3 : 4 });
    if (n === 'eye_brow') Object.assign(base, { depthBias: .0011, order: 6, opacity: .92 }); return { ...base, ...(this.over[n] ?? {}) };
  },
};
