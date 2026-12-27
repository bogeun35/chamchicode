// 로켓 쥐 — 메인 루프·화면 배치. 원작 update_resolution(scr_camera L41–93): 기본 640×360, view_scale = 정수 배율,
// 카메라 = max(640, w/scale) × max(360, h/scale), GUI 는 창 해상도에 ui_scale(=view_scale) 로 그림.
(function () {
  'use strict';
  const { dcos, dsin, lerp, clamp } = GM;
  const C = RatsCombat, W = C.W, G = RatsGame, UI = RatsUI, A = RatsArt;
  const cv = document.getElementById('game'), g = cv.getContext('2d');
  const V = { w: 640, h: 360, scale: 1, camW: 640, camH: 360, dpr: 1 };
  function resize() {
    V.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(innerWidth * V.dpr), h = Math.round(innerHeight * V.dpr);
    cv.width = w; cv.height = h; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    V.w = w; V.h = h;
    V.scale = Math.max(Math.min(w / 640, h / 360), 1);   // L56–58 은 round — 웹 창에선 넘치지 않게 내림
    V.portrait = h > w; if (V.portrait) V.scale = Math.max(1, w / 360);   // 세로 폰: 원작엔 없는 화면이라 GUI 를 폭 기준으로
    V.camW = Math.max(640, w / V.scale); V.camH = Math.max(360, h / V.scale);                // L62–66
  }
  addEventListener('resize', resize); resize();

  // ---- 장면 ----------------------------------------------------------------------------------
  const SC = { name: 'menu', t: 0, trans: null };
  window.RatsMain = { SC, V, goto, cv };
  function goto(name) {   // room_transition(o_transition_square): 덮었다가 열기 (square_vel 0.028, 사이 10프레임)
    if (SC.trans) return;
    SC.trans = { to: name, progress: 0, dir: 1, hold: 10 }; RatsSound.play('select');
  }
  function stepTransition() {
    const T = SC.trans; if (!T) return;
    if (T.dir === 1) { T.progress += .028 * (1 + .25 * T.progress); if (T.progress >= 1) { T.progress = 1; T.dir = 0; enterScene(T.to); } }
    else if (T.dir === 0) { if (--T.hold <= 0) T.dir = -1; }
    else { T.progress -= .028 * (1 + .25 * (1 - T.progress)); if (T.progress <= 0) SC.trans = null; }
  }
  function enterScene(name) {
    SC.name = name; SC.t = 0;
    if (name === 'lobby') RatsWorld.enterLobby();
    else if (name === 'game') RatsWorld.enterGame();
    else if (name === 'menu') { C.resetWorld(); RatsSound.music(null); }
  }

  // ---- 루프 (60 스텝/초 고정) ------------------------------------------------------------------
  let last = performance.now(), acc = 0;
  window.__gameSpeed = { mult: 1, set(n) { this.mult = n; return n; } };
  function frame(now) {
    const dt = Math.min(.25, (now - last) / 1000); last = now; acc += dt * window.__gameSpeed.mult;
    let n = 0;
    while (acc >= 1 / 60 && n < 8 * window.__gameSpeed.mult) { tick(); acc -= 1 / 60; n++; }
    if (n >= 8 * window.__gameSpeed.mult) acc = 0;
    render();
    requestAnimationFrame(frame);
  }
  function tick() {
    G.readInput(); SC.t++;
    stepTransition();
    if (SC.name === 'menu') {
      const I = G.I; if (SC.trans) return; if (RatsPause.menu) { RatsPause.step(I); return; }
      if (I.pause || I.click && UI.hit(RatsPause.hits, I) === 'opt') { RatsPause.openMenu(); return; }
      if (I.click && UI.hit(RatsPause.hits, I) === 'full') return;
      if (I.enter && RatsGL.ready()) goto('lobby'); return;
    }
    RatsWorld.tick();
    G.stepCamera();
  }
  // 지금 화면에서 그 자리가 전체화면 단추인가
  G.FULL.hit = (x, y) => { if (SC.trans) return false; if (SC.name === 'menu' || W.g.pause && RatsWorld.R.scene === 'game') { const h = UI.hitAt(RatsPause.hits, x, y); return h === 'full' || typeof h === 'number' && (SC.name !== 'menu' || RatsPause.menu) && RatsPause.kind(h) === 'full'; } return SC.name === 'lobby' && !RatsWorld.R.ui && UI.hitAt(RatsWorld.R.hits, x, y) === 'full'; };
  window.RatsTick = tick; window.RatsRender = () => render();
  // 테스트용 손잡이 (허브 콘솔에서 rats.step(초) 등)
  window.rats = { step(sec = 1) { for (let i = 0; i < sec * 60; i++) tick(); render(); }, get W() { return RatsCombat.W; }, get save() { return RatsGame.SAVE; }, goto: n => enterScene(n), mute() { RatsSound.setVolume('sfx', 0); RatsSound.setVolume('bgm', 0); } };

  // ---- 그리기 ---------------------------------------------------------------------------------
  function render() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const gl3 = RatsGL.ok; RatsGL.show(gl3);   // 전투는 3D 그림판, 이 판은 그 위의 글자
    if (gl3) g.clearRect(0, 0, V.w, V.h); else { g.fillStyle = '#120c24'; g.fillRect(0, 0, V.w, V.h); }
    if (SC.name === 'menu') drawMenu();
    else {
      const cam = G.CAM, k = (V.portrait ? V.w / 420 : Math.min(V.w / 640, V.h / 360)) / cam.size, vw = V.w / k, vh = V.h / k;   // 원작: 카메라 ≥ 640×360 을 창 전체에 늘려 그림(Draw_77)
      const cx = cam.x + cam.xoffset - vw / 2 + (cam.view_shake_x || 0) * RatsGL.FX.shake, cy = cam.y + cam.yoffset - vh / 2 + (cam.view_shake_y || 0) * RatsGL.FX.shake;   // L47–51
      window.RatsMain.view = { x: cx, y: cy, k };
      if (gl3) { if (SC.name === 'lobby') RatsGL.stage('lobby', cx + vw / 2, cy + vh / 2, vw, vh, V.dpr); else RatsGL.render(cx + vw / 2, cy + vh / 2, vw, vh, V.dpr); }
      g.setTransform(k, 0, 0, k, -cx * k, -cy * k);
      RatsWorld.drawWorld(g, { x: cx, y: cy, w: vw, h: vh, k, gl: gl3 });
      g.setTransform(1, 0, 0, 1, 0, 0);
      RatsWorld.drawGUI(g, V.scale, V.w, V.h, SC.t);
    }
    drawTransition(); const F = G.FULL; if (F.msg > 0) { F.msg--; const u = V.scale; UI.textOutline(g, V.w / 2, V.h * .5, F.text, Math.min(13 * u, V.w / 34), '#ffd25c', '#120c24', Math.min(1, F.msg / 30)); }
  }
  function drawMenu() {
    const u = V.scale, W0 = V.w, H0 = V.h;
    if (RatsGL.ok) { const vw = V.portrait ? 250 : Math.max(330, 200 * W0 / H0), vh = vw * H0 / W0; RatsGL.stage('menu', V.portrait ? 480 : 482, V.portrait ? 330 : 382 - vh * .36, vw, vh, V.dpr); }
    else { const grd = g.createLinearGradient(0, 0, 0, H0); grd.addColorStop(0, '#1a1440'); grd.addColorStop(1, '#2a1d58'); g.fillStyle = grd; g.fillRect(0, 0, W0, H0); }
    // 제목. 팬 이식판이라는 표시와 원작 이름은 늘 보이게 둔다
    const k = Math.min(u * 1.12, W0 / 300), y = H0 * (V.portrait ? .20 : .20) + 2.5 * k * dcos(performance.now() / 20);
    UI.textOutline(g, W0 / 2, y + 2.5 * k, '로켓 밥돌이', 46 * k, '#8a3d14', '#2a1546'); UI.textOutline(g, W0 / 2, y, '로켓 밥돌이', 46 * k, '#ffd25c', '#2a1546');
    UI.textOutline(g, W0 / 2, y + 36 * k, '원작 「로켓 쥐 (ROCKET RATS)」 · 무료 팬 이식판', 9.5 * k, '#ffffff', '#2a1546');
    if (RatsPause.menu) { RatsPause.draw(g, u, W0, H0); return; }
    const by = H0 - (V.portrait ? 90 : 44) * u, pul = 1 + .02 * dcos(performance.now() / 4); RatsPause.hits = [UI.btn(g, W0 / 2, by, 150 * u * pul, 28 * u * pul, RatsGL.ok ? UI.touch ? '톡 눌러 시작' : '시작 · Enter' : '불러오는 중', true, u, 'start'), UI.btn(g, W0 - 40 * u, 20 * u, 60 * u, 20 * u, '설정', false, u, 'opt'), UI.btn(g, W0 - 120 * u, 20 * u, 84 * u, 20 * u, (G.FULL.on ? '작은 화면' : '전체화면') + (UI.touch ? '' : ' · F'), false, u, 'full')];
    UI.textOutline(g, 6 * u, H0 - 9 * u, '그림·소리는 새로 만든 무료 팬 이식판입니다', 7 * u, '#c3b9e6', '#120c24', 1, 'left');
  }
  function drawTransition() {
    const T = SC.trans; if (!T) return;
    const p = T.progress, s = 16 * V.scale, cols = Math.ceil(V.w / s) + 1, rows = Math.ceil(V.h / s) + 1;
    g.fillStyle = '#000';
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const d = (i / cols + j / rows) / 2, a = clamp(p * 2 - d, 0, 1); if (a > 0) { const q = s * a; g.fillRect(i * s + (s - q) / 2, j * s + (s - q) / 2, q + 1, q + 1); } }
  }
  requestAnimationFrame(frame);
})();
