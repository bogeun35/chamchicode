(function () {
  'use strict';
  const A = window.ARM_ADD = window.ARM_ADD || {}, { ring, shreds, ice, blades, roll, strip, curls, cup, paper, HUE, W, LG, MG, DK, INK, PAPER, ST, GLOSS, MATTE } = window.ARM_KIT, T = THREE, PI = Math.PI;
  const put = (k, f, v) => { (A[k] = A[k] || {})['3_' + f] = v; }, FZ = { rot: [PI / 2, 0, 0] }, FX = { rot: [0, 0, PI / 2] };
  const GOLD = { metal: .85, rough: .25 };

  put('stapler', 0, { head(P) { P('v_s0', b => {
    b.box(0, .43, -.30, .62, .22, .24, .03, '#ffc928', GLOSS); b.box(0, .43, -.30, .20, .226, .246, .01, INK); for (const s of [-1, 1]) { b.can(s * .20, .57, -.30, .075, .075, .10, .02, DK, GLOSS); b.can(s * .20, .63, -.30, .045, .045, .03, .008, '#7dffb0', { glow: 1.5 }); }
    for (const s of [-1, 1]) b.tube([[s * .30, .44, -.26], [s * .43, .40, -.10], [s * .42, .22, .08], [s * .33, .14, .16]], .026, '#ffc928', GLOSS);
  }); } });
  put('stapler', 1, { head(P) { P('v_s1', b => {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { b.box(s * .43, .07 + i * .125, -.04 - i * .05, .17, .10, .50 - i * .08, .012, i % 2 ? '#c4ccd9' : '#f1f4f9', ST); for (let j = 0; j < 6 - i; j++) b.box(s * .43, .123 + i * .125, -.24 + j * .08, .172, .008, .012, .001, '#8d97aa'); }
    b.box(0, .40, -.24, .46, .15, .30, .02, '#eef1f6', ST); for (let j = 0; j < 7; j++) b.box(0, .478, -.36 + j * .04, .462, .008, .010, .001, '#8d97aa');
  }); } });

  put('pencil', 0, { head(P) { P('v_n0', b => {
    for (const z of [-.20, .14]) b.box(0, .715, z, .30, .06, .07, .015, DK, GLOSS); b.can(0, .82, -.12, .092, .098, .66, .03, '#1d2440', { ...FZ, ...GLOSS }); b.tor(0, .82, .20, .094, .018, '#ffd257', GOLD); b.tor(0, .82, -.16, .100, .014, '#ffd257', GOLD); b.can(0, .82, .27, .072, .050, .12, .01, INK, { ...FZ, ...GLOSS });
    b.can(0, .82, .42, .062, .004, .22, .002, '#ffd257', { ...FZ, ...GOLD }); b.box(.085, .87, -.24, .018, .018, .30, .006, '#ffd257', GOLD);
  }); } });
  put('pencil', 1, { head(P) { P('v_n1', b => {
    b.box(0, .74, -.17, .60, .12, .20, .02, DK, GLOSS); [['#ff5fa8', -.21, -.16], ['#ffee38', -.07, .02], ['#5fe08a', .07, -.03], ['#4fc8ff', .21, .14]].forEach(([c, x, r]) => { b.box(x, .95, -.17, .105, .36, .105, .02, c, { ...GLOSS, glow: .35, rot: [0, 0, r * .5] }); b.box(x - r * .11, 1.15, -.17, .080, .08, .080, .015, W, { rot: [0, 0, r * .5], ...GLOSS }); });
  }); } });

  put('spray', 0, { head(P) { P('v_p0', b => { b.can(0, .86, .30, .06, .27, .30, .01, '#e8402c', { ...FZ, ...GLOSS }); b.can(0, .86, .452, .235, .235, .010, .002, '#8f2015', { ...FZ, ...MATTE }); b.tor(0, .86, .455, .262, .022, W, GLOSS); b.box(0, .86, .10, .16, .12, .16, .02, DK, GLOSS); }); } });
  put('spray', 1, { head(P) { P('v_p1', b => {
    b.can(0, .52, -.30, .17, .17, .72, .05, '#3aa9f0', GLOSS); b.can(0, .93, -.30, .06, .09, .10, .02, '#dfe4ec', ST); b.tor(0, 1.0, -.30, .085, .018, '#e8402c', { rot: [PI / 2, 0, 0] }); for (const y of [.36, .66]) b.tor(0, y, -.30, .172, .014, W, { rot: [PI / 2, 0, 0] });
    b.tube([[0, .98, -.28], [.16, 1.05, -.12], [.12, .96, .10]], .024, '#dfe4ec', ST); ice(b, 22, (i, r) => { const a = i / 22 * PI * 2; return [Math.sin(a) * .34, .10 + r() * .05, Math.cos(a) * .34]; }, .045);
  }); } });

  put('shred', 0, { base(P) { P('v_h0', b => {
    b.box(0, .42, -.40, .92, .82, .26, .03, HUE.shred, GLOSS); b.box(0, .84, -.40, .84, .03, .20, .01, INK); for (let i = 0; i < 46; i++) b.box(-.40 + (i * .618 % 1) * .80, .86 + (i * .377 % 1) * .17, -.48 + (i * .29 % 1) * .17, .030, .15, .010, .002, [PAPER, '#ffe9b0', '#e6ecf8', '#d9cdf6'][i % 4], { rot: [Math.sin(i * 3) * .9, i, Math.sin(i * 7) * 1.0], k: 1 });
    for (const s of [-1, 1]) b.box(s * .30, .60, -.266, .16, .16, .01, .004, W, GLOSS);
  }); } });
  put('shred', 1, { base(P) { P('v_h1', b => {
    b.box(0, .90, -.18, .66, .20, .40, .025, '#3fbf5e', GLOSS); b.box(0, 1.0, -.18, .58, .02, .32, .01, '#1e7d38'); for (const s of [-1, 1]) { b.box(s * .14, 1.05, -.18, .24, .14, .28, .01, PAPER, MATTE); b.box(s * .14, 1.05, -.18, .246, .146, .035, .004, '#c98a4a'); b.box(s * .14, 1.05, -.18, .035, .146, .286, .004, '#c98a4a'); }
    for (const [x, n] of [[-.27, 3], [.27, 5], [.16, 2]]) for (let i = 0; i < n; i++) b.can(x, .80 + i * .034, .16, .062, .062, .028, .006, i % 2 ? '#ffd257' : '#f2b92c', GOLD);
  }); } });

  put('water', 0, { head(P) { P('v_w0', b => { b.box(0, .87, 0, .66, .05, .54, .02, HUE.water, GLOSS); [[-.17, .99, .10, .22, .3], [.15, 1.0, .08, .24, -.2], [0, 1.0, -.14, .25, .5], [-.22, .97, -.15, .18, .9], [.23, .97, -.16, .18, -.7], [.01, 1.19, -.02, .21, .8]].forEach(([x, y, z, s, a]) => b.box(x, y, z, s, s, s, .03, '#cdefff', { rot: [a * .3, a, a * .2], rough: .08, glow: .16 })); }); } });
  put('water', 1, { head(P) { P('v_w1', b => {
    b.can(0, 1.02, 0, .04, .05, .34, .01, '#dfe4ec', ST); b.tor(0, 1.18, 0, .38, .032, '#dfe4ec', { rot: [PI / 2, 0, 0], ...ST }); for (const a of [0, PI / 2]) b.box(0, 1.18, 0, .76, .03, .05, .01, '#dfe4ec', { rot: [0, a, 0], ...ST }); for (const s of [-1, 1]) { b.tube([[s * .06, .92, 0], [s * .30, .98, .02], [s * .46, .86, .05]], .034, HUE.water, GLOSS); b.can(s * .47, .80, .05, .13, .05, .13, .01, '#ffc928', GLOSS); b.can(s * .47, .732, .05, .125, .125, .012, .003, INK); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.can(Math.sin(a) * .38, 1.17, Math.cos(a) * .38, .022, .022, .04, .006, HUE.water, GLOSS); }
  }); } });

  put('fan', 0, { head(P) { P('v_f0', b => { b.can(0, 1.00, 0, .07, .10, .08, .02, DK, GLOSS); for (let i = 0; i < 6; i++) b.tor(Math.sin(i * 1.3) * .03, 1.06 + i * .085, Math.cos(i * 1.3) * .03, .08 + i * .058, .030, i % 2 ? W : HUE.fan, { rot: [PI / 2 + Math.sin(i * 2) * .10, 0, 0], ...GLOSS }); }); } });
  put('fan', 1, { head(P) { P('v_f1', b => { b.box(0, .985, -.02, .80, .05, .10, .015, DK, GLOSS); for (const s of [-1, 1]) { b.add(ring(.235, .205, .15, .008).rotateY(PI / 2), s * .25, 1.22, 0, '#ff8a3a', GLOSS); b.group(s * .25, 1.22, 0, 0, q => { blades(q, 4, .19, W); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; q.tube([[0, 0, .07], [Math.sin(a) * .1, Math.cos(a) * .1, .08], [Math.sin(a) * .21, Math.cos(a) * .21, .07]], .008, '#ff8a3a', GLOSS); } }); } }); } });

  put('tape', 0, { head(P) { P('v_t0', b => { b.add(ring(.34, .20, .34), 0, .98, -.12, '#c08a4a', { rough: .25 }); b.add(ring(.335, .25, .346, .003), 0, .98, -.12, '#a8743a', { rough: .3 }); b.add(ring(.215, .16, .352, .004), 0, .98, -.12, '#f2dfc2', MATTE); for (const s of [-1, 1]) b.box(s * .215, .76, -.12, .05, .50, .16, .02, DK, GLOSS); b.can(0, .98, -.12, .05, .05, .50, .01, '#dfe4ec', { ...FX, ...ST }); strip(b, [[.10, 1.24], [.28, 1.02], [.40, .74], [.46, .44]], .30, 0); }); } });
  put('tape', 1, { head(P) { P('v_t1', b => { b.can(0, .86, -.02, .035, .035, .86, .01, '#dfe4ec', { ...FX, ...ST }); [['#ff6fae', -.28], ['#58c8ff', 0], ['#8be05a', .28]].forEach(([c, x]) => { b.add(ring(.20, .10, .17), x, .86, -.02, c, GLOSS); b.add(ring(.115, .07, .18, .004), x, .86, -.02, W, MATTE); strip(b, [[.08, 1.03], [.22, .90], [.34, .70]], .13, x); }); for (const s of [-1, 1]) b.box(s * .43, .70, -.02, .045, .36, .12, .015, DK, GLOSS); }); } });

  put('copy', 0, { base(P) { P('v_c0', b => { for (const s of [-1, 1]) { const x = -.10 + s * .40; b.box(x, 1.02, -.12, .34, .10, .42, .015, DK, GLOSS); for (let i = 0; i < 9; i++) b.box(x + Math.sin(i * 5) * .010, 1.085 + i * .032, -.12 + Math.cos(i * 4) * .010, .30, .028, .38, .004, i % 3 === 1 ? '#bfe0ff' : PAPER, { rot: [0, Math.sin(i * 3) * .05, 0], ...MATTE }); } b.box(-.10, 1.02, -.12, .30, .05, .20, .012, '#5fd07c', { glow: .5 }); }); } });
  put('copy', 1, { base(P) { P('v_c1', b => { for (const s of [-1, 1]) b.box(-.10 + s * .66, 1.02, -.14, .07, .34, .24, .02, DK, GLOSS); b.can(-.10, 1.12, -.14, .17, .17, 1.24, .01, PAPER, { ...FX, ...MATTE }); b.can(-.10, 1.12, -.14, .06, .06, 1.44, .01, HUE.stapler, { ...FX, ...GLOSS }); [[1.27, 0, .20, 0], [1.20, .16, .20, .55], [1.06, .28, .18, 1.0]].forEach(([y, z, d, r]) => b.box(-.10, y, z, 1.18, .010, d + .02, .003, PAPER, { rot: [r, 0, 0], k: 1 })); for (let i = 0; i < 5; i++) b.box(-.10, 1.284, -.06 + i * .032, 1.0 - (i % 2) * .3, .004, .010, .001, '#4a8fe0', { k: 1 }); }); } });

  put('coffee', 0, { base(P, G) { P('v_k0', b => { for (const s of [-1, 1]) { b.can(s * .38, .98, -.05, .14, .16, .14, .02, DK, GLOSS); b.can(s * .38, 1.17, -.05, .12, .235, .24, .01, '#5a2f18', MATTE); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .21 * Math.sqrt(i / 26); b.can(s * .38 + Math.sin(a) * r, 1.30 + (1 - i / 26) * .06, -.05 + Math.cos(a) * r, .032, .032, .045, .014, i % 3 ? '#4a2412' : '#7b4528', { rot: [a, 0, a * 2], ...GLOSS }); } } }); G('v_k0g', '#fff0dc', .26, b => { for (const s of [-1, 1]) b.can(s * .38, 1.22, -.05, .15, .27, .34, .01, '#fff'); }); } });
  put('coffee', 1, { base(P) { P('v_k1', b => { [-.46, 0, .46].forEach((x, i) => { const y = i === 1 ? .12 : 0, z = i === 1 ? -.16 : .02; b.can(x, 1.12 + y * .3, z, .15, .20, .42, .012, W, GLOSS); b.can(x, 1.11 + y * .3, z, .172, .192, .18, .006, i === 1 ? HUE.coffee : '#3aa9f0', GLOSS); b.can(x, 1.345 + y * .3, z, .215, .205, .05, .012, i === 1 ? DK : W, GLOSS); b.can(x + .06, 1.46 + y * .3, z, .020, .020, .26, .004, '#e8402c', { rot: [0, 0, -.18], ...GLOSS }); }); }); } });
})();
