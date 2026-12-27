// 로켓 쥐 — 대기실 화면: 컴퓨터(o_upgrades_area, 영구 업그레이드 3×3) / 오두막(o_character_cabin, 캐릭터·재능) / 일시정지.
// 근거: notes/meta.md §2 (컴퓨터), notes/characters.md §3 (오두막), notes/ui_flow.md §6.3 (일시정지).
(function () {
  'use strict';
  const { lerp, clamp, dcos } = GM;
  const G = RatsGame, UI = RatsUI, A = RatsArt, S = n => RatsSound.play(n);
  const T = UI.T, ICON = {};

  // ---- 컴퓨터 -------------------------------------------------------------------------------
  function openComputer() {   // open_ui (UA@1410)
    G.SAVE.has_visited_global_upgrades = true; G.save(); S('select');
    const ui = { kind: 'computer', lerp: 0, closing: false, sx: 0, sy: 0, cards: [] };
    G.MAIN.forEach((row, i) => row.forEach((u, j) => ui.cards.push({ u, i, j, delay_upgrading: 0, lerp_upgrade: 0, buy_lock: true, equip_lock: true, unequip_lock: true,
      spring: 1, white: 0, lerp_equipped: 0, time: 0 })));
    for (let i = 0; i < 3; i++) { const s = G.SAVE.main_upgrades_selected[G.MAIN_CATS[i]]; if (s >= 0) { ui.sx = s; ui.sy = i; break; } }   // UAC L169–172
    return ui;
  }
  function equip(ui, c) { G.SAVE.main_upgrades_selected[G.MAIN_CATS[c.i]] = c.j; const P = RatsCombat.W.player; if (P) P.main_upgrades[c.i] = c.u; c.white = 12; c.spring = 1.4; S('select'); G.save(); }   // UA@6319
  function unequip(ui, c) { G.SAVE.main_upgrades_selected[G.MAIN_CATS[c.i]] = -1; const P = RatsCombat.W.player; if (P) P.main_upgrades[c.i] = null; c.spring = 1.2; S('click'); G.save(); }   // UA@5917
  function buy(ui, c) {   // upgrade_card (UA@5025)
    const price = G.main_upgrade_get_price(c.u, c.u.level);
    S('buy'); c.unequip_lock = true; c.spring = 1.4; c.white = 24; c.lerp_upgrade = 0; c.buy_lock = true;
    RatsCombat.screen_shake(6, .8); RatsCombat.W.g.aberration += 4;
    G.SAVE.coins -= price; G.SAVE.spent_coins += price; G.SAVE.main_upgrades_progress[c.u.name] = (G.SAVE.main_upgrades_progress[c.u.name] || 0) + 1; c.u.level += 1; G.save();
    equip(ui, c);
  }
  function stepComputer(ui, I) {
    ui.lerp = ui.closing ? lerp(ui.lerp, 0, .1 + .2 * (1 - ui.lerp)) : lerp(ui.lerp, 1, .1 + .15 * ui.lerp);
    if (ui.closing) { if (ui.lerp < .01) ui.closed = true; return; }
    if (I.click && UI.hit(ui.hits, I) === 'close') I.back = true;
    if (I.back) { ui.closing = true; S('click'); return; }
    // 손가락·마우스: 누르면 고르고, 이미 고른 것을 톡 누르면 장착을 바꾸고, 꾹 누르면 산다
    const pk = UI.press(ui.hits); if (G.TOUCH.active) { if (!ui._down) { ui._down = 1; ui._was = pk && pk === 'c' + ui.sy + ui.sx; if (pk && pk[0] === 'c' && pk !== 'close' && !ui._was) { ui.sy = +pk[1]; ui.sx = +pk[2]; S('upgrade_hover'); } } if (!pk || pk === 'close') I.enter_held = false; } else ui._down = 0;
    const dx = I.card_right - I.card_left, dy = I.card_down - I.card_up;                     // UAS L168–172
    if (dx || dy) { ui.sx = clamp(ui.sx + dx, 0, G.MAIN[clamp(ui.sy + dy, 0, 2)].length - 1); ui.sy = clamp(ui.sy + dy, 0, 2); S('upgrade_hover'); }
    const cur = ui.cards.find(c => c.i === ui.sy && c.j === ui.sx);
    const HOLD = 8, enter = I.enter_held, released = ui._held && !enter;                     // L194–202
    for (const c of ui.cards) {
      c.u.level = G.SAVE.main_upgrades_progress[c.u.name] || 0;
      const price = G.main_upgrade_get_price(c.u, c.u.level);
      c.can_buy = price <= G.SAVE.coins && c.u.level < c.u.max && !c.buy_lock;               // L90–91
      c.is_equipped = G.SAVE.main_upgrades_selected[G.MAIN_CATS[c.i]] === c.j;
      c.lerp_equipped = c.is_equipped ? lerp(c.lerp_equipped, 1, .1 + .15 * c.lerp_equipped) : lerp(c.lerp_equipped, 0, .1 + .2 * c.lerp_equipped);
      if (c !== cur || !c.is_upgrading) c.lerp_upgrade = lerp(c.lerp_upgrade, 0, .1 + .2 * (1 - c.lerp_upgrade));
      c.is_upgrading = false; c.spring = lerp(c.spring, 1, .2); if (c.white > 0) c.white--; c.time += 8 + 8 * c.lerp_upgrade;
    }
    if (cur) {
      if (released && cur.u.level > 0 && (cur.delay_upgrading < HOLD || !cur.can_buy)) { if (!cur.is_equipped) { if (!cur.equip_lock) equip(ui, cur); } else if (!cur.unequip_lock) unequip(ui, cur); }   // L207–213
      if (released || !enter) { cur.buy_lock = false; cur.equip_lock = false; cur.unequip_lock = false; }   // L216–220
      if (cur.can_buy && enter) { if (cur.delay_upgrading++ >= HOLD) { if (cur.lerp_upgrade >= .99) buy(ui, cur); cur.is_upgrading = true; cur.lerp_upgrade = lerp(cur.lerp_upgrade, 1, .2 - .15 * cur.lerp_upgrade); if (RatsCombat.W.frame % 5 === 0) S('coin_tick_up'); } }   // L224–231
      else { if (!enter) cur.buy_lock = false; cur.delay_upgrading = 0; }
    }
    if (cur && I.click && !released && ui._was && UI.hit(ui.hits, I) === 'c' + ui.sy + ui.sx && cur.u.level > 0) { if (cur.is_equipped) unequip(ui, cur); else equip(ui, cur); }
    ui._held = enter;
  }
  function drawComputer(g, ui, s, Wd, Ht, t) {   // UAD (meta.md §2.5)
    if (ui.lerp <= .01) return; const a = ui.lerp; s = Math.min(s, Wd / 650, Ht / 370);   // 좁은 화면에선 패널이 넘치지 않게 축소
    const Wp = 640 * s, Hp = 360 * s, X0 = (Wd - Wp) / 2, Y0 = (Ht - Hp) / 2 + 40 * s * (1 - a);
    g.fillStyle = `rgba(0,0,0,${.3 * a})`; g.fillRect(0, 0, Wd, Ht);
    g.globalAlpha = a;
    UI.sheet(g, X0 + 8 * s, Y0 + 4 * s, Wp - 16 * s, Hp - 8 * s, s); ui.hits = [];
    UI.textOutline(g, X0 + Wp / 2 + 145 * s, Y0 + 30 * s, '강화대', 16 * s, '#ffd25c', '#1d1630', a);
    const gridW = 260 * s, gridH = 300 * s, GX = X0 + 24 * s, GY = Y0 + (Hp - gridH) / 2 - 10 * s, gapX = -12 * s, gapY = 20 * s;   // L33–45
    for (let i = 0; i < 3; i++) {
      const row = G.MAIN[i], n = row.length, rowW = 80 * s * n + gapX * (n - 1), allH = 80 * s * 3 + gapY * 3, rx = (gridW - rowW) / 2, ry = (gridH - allH) / 2;
      UI.textOutline(g, X0 + 43 * s, GY + ry + gapY * (i + 1) + 80 * (i + .5) * s - 8 * s, T('main_upgrades_' + G.MAIN_CATS[i]), 9 * s, '#6ff5d2', '#1d1630', a);   // 줄 이름은 카드 왼쪽에
      for (let j = 0; j < n; j++) {
        const c = ui.cards.find(q => q.i === i && q.j === j), u = c.u;
        const cx = GX + rx + gapX * j + 80 * (j + .5) * s, cy = GY + ry + gapY * (i + 1) + 80 * (i + .5) * s - 8 * s;   // L118–119
        const sel = ui.sx === j && ui.sy === i;
        g.save(); g.translate(cx, cy); g.scale(s * c.spring, s * (2 - c.spring)); g.globalAlpha = a * (u.level <= 0 ? .8 : 1);
        g.drawImage(A.cardSprite(u.level <= 0 ? 's_upgrade_card_02' : u.level >= u.max ? 's_upgrade_card_rare_leveled' : 's_upgrade_card_03'), -40, -40);
        const ic = ICON[u.icon] || (ICON[u.icon] = A.bake(32, 32, q => A.SYM[u.icon === 'plus' ? 'cards' : u.icon](q), 1)); g.drawImage(ic, -16, -14);
        if (u.level > 0) UI.textOutline(g, 0, -20, U_roman(u.level), 9, '#fff', '#1d1630', a);
        if (c.lerp_upgrade > .01) { g.globalAlpha = a * .8; g.fillStyle = '#ffd25c'; g.fillRect(-22, 26, 44 * c.lerp_upgrade, 4); }
        if (c.white > 0) { g.globalAlpha = a * c.white / 24; UI.rr(g, -24, -33, 48, 66, 6, '#fff'); }
        if (c.lerp_equipped > .02) { g.globalAlpha = a * c.lerp_equipped; g.strokeStyle = '#5be36a'; g.lineWidth = 2; g.beginPath(); g.roundRect(-26, -35, 52, 70, 8); g.stroke(); }
        if (sel) { g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.roundRect(-28 - dcos(t * 8) , -37, 56 + 2 * dcos(t * 8), 74, 9); g.stroke(); }
        g.restore(); g.globalAlpha = a; ui.hits.push({ x: cx - 30 * s, y: cy - 38 * s, w: 60 * s, h: 88 * s, k: 'c' + i + j });
        const price = G.main_upgrade_get_price(u, u.level), max = u.level >= u.max;   // L293–316
        if (max) UI.textOutline(g, cx, cy + 41 * s, T('main_upgrades_max'), 8 * s, '#ffd25c', '#1d1630', a); else UI.coin(g, cx, cy + 41 * s, String(price), 8 * s, price <= G.SAVE.coins ? '#7dffb0' : '#ff9aa8', a, 'center');
      }
    }
    // 설명 (선택 카드)
    const ov = UI.over(ui.hits, G.I), pk = ov && /^c\d\d$/.test(ov) && !(ui.btn && UI.hitAt([ui.btn], G.I.hx, G.I.hy)) ? ov : null, c = ui.cards.find(q => pk ? q.i === +pk[1] && q.j === +pk[2] : q.i === ui.sy && q.j === ui.sx);   // 마우스를 올린 카드의 설명을 먼저
    if (c) {
      const u = c.u, lines = [`Lvl ${u.level}/${u.max}`].concat(UI.fmt(T(u.name), u.vars(u)).split('\n'));
      const x = X0 + 330 * s, y = Y0 + 70 * s;
      g.globalAlpha = a; UI.rr(g, x - 10 * s, y - 16 * s, 284 * s, (lines.length * 15 + 56) * s, 12 * s, 'rgba(14,8,40,.55)');
      lines.forEach((l, k) => UI.drawRich(g, x, y + k * 15 * s, l, 10 * s, a, 'left', t)); const yb = y + (lines.length * 15 + 16) * s, max = u.level >= u.max, can = !max && c.can_buy !== false && G.main_upgrade_get_price(u, u.level) <= G.SAVE.coins;
      const b = UI.btn(g, x + 72 * s, yb, 140 * s, 24 * s, max ? '끝까지 올렸어요' : can ? '꾹 눌러 사기' : '치즈가 모자라요', can, s, 'c' + ui.sy + ui.sx); ui.btn = b; ui.hits.push(b); if (u.level > 0) UI.textOutline(g, x + 152 * s, yb, c.is_equipped ? '쓰는 중' : '쉬는 중', 9 * s, c.is_equipped ? '#7dffb0' : '#bbb0dd', '#1d1630', a, 'left');
    }
    const im = RatsGL.ok ? RatsGL.portrait(G.SAVE.character_selected) : null; if (im) { g.globalAlpha = a; const px = X0 + 472 * s, py = Y0 + 262 * s; g.fillStyle = 'rgba(14,8,40,.4)'; g.beginPath(); g.ellipse(px, py + 44 * s, 44 * s, 9 * s, 0, 0, 7); g.fill(); g.drawImage(im, px - 58 * s, py - 62 * s + dcos(t * 3) * s, 116 * s, 116 * s); }
    UI.textOutline(g, X0 + Wp - 20 * s, Y0 + Hp - 8 * s - 8 * s, UI.touch ? '카드를 꾹 누르면 사기 · 톡 누르면 쓰기/쉬기' : '마우스를 올리면 설명 · 꾹 누르면 사기 · 톡 누르면 쓰기/쉬기 · 방향키와 Enter 도 돼요', 8 * s, '#c3b9e6', '#1d1630', a, 'right'); ui.hits.push(UI.btn(g, X0 + Wp - 28 * s, Y0 + 26 * s, 26 * s, 22 * s, '✕', false, s, 'close'));   // L517–522
    UI.coin(g, X0 + 30 * s, Y0 + 26 * s, String(G.SAVE.coins), 12 * s, '#ffe14d', a);
    g.globalAlpha = 1;
  }
  const U_roman = n => RatsUpgrades.roman(n);

  // ---- 오두막 (캐릭터 선택 + 재능) ----------------------------------------------------------------
  function openCabin() { G.SAVE.has_visited_character_cabin = true; G.save(); S('select'); const ci = G.CHARS.findIndex(c => c.key === G.SAVE.character_selected); return { kind: 'cabin', lerp: 0, closing: false, ci: Math.max(0, ci), mode: 'chars', tsel: 0 }; }
  function stepCabin(ui, I) {
    ui.lerp = ui.closing ? lerp(ui.lerp, 0, .1 + .2 * (1 - ui.lerp)) : lerp(ui.lerp, 1, .1 + .15 * ui.lerp);
    if (ui.closing) { if (ui.lerp < .01) ui.closed = true; return; }
    if (window.RatsTalents && ui.mode === 'tree') { RatsTalents.stepTree(ui, I); return; }
    if (I.click) { const h = UI.hit(ui.hits, I); if (h === 'close') I.back = true; else if (h == null) I.enter = false; else if (typeof h === 'number' && h !== ui.ci) { ui.ci = h; I.enter = false; S('upgrade_hover'); } }
    if (I.back) { ui.closing = true; S('click'); return; }
    if (I.card_left) { ui.ci = (ui.ci + G.CHARS.length - 1) % G.CHARS.length; S('upgrade_hover'); }
    if (I.card_right) { ui.ci = (ui.ci + 1) % G.CHARS.length; S('upgrade_hover'); }
    const ch = G.CHARS[ui.ci], unlocked = G.SAVE.characters_unlocked.includes(ch.key);
    if (I.enter && unlocked) {
      if (G.SAVE.character_selected !== ch.key) { G.SAVE.character_selected = ch.key; G.save(); S('upgrade_choose'); RatsWorld.enterLobby(); RatsWorld.R.ui = openCabin(); RatsWorld.R.ui.lerp = 1; }
      else if (window.RatsTalents) { ui.mode = 'tree'; ui.tsel = 0; ui._held = true; ui.equip_lock = true; ui._down = 1; S('select'); }
    }
  }
  function drawCabin(g, ui, s, Wd, Ht, t) {
    if (ui.lerp <= .01) return; const a = ui.lerp; s = Math.min(s, Wd / 650, Ht / 370);
    const Wp = 640 * s, Hp = 360 * s, X0 = (Wd - Wp) / 2, Y0 = (Ht - Hp) / 2 + 40 * s * (1 - a);
    g.fillStyle = `rgba(0,0,0,${.35 * a})`; g.fillRect(0, 0, Wd, Ht); g.globalAlpha = a;
    UI.sheet(g, X0 + 8 * s, Y0 + 4 * s, Wp - 16 * s, Hp - 8 * s, s); ui.hits = [];
    if (ui.mode === 'tree' && window.RatsTalents) { RatsTalents.drawTree(g, ui, s, X0, Y0, Wp, Hp, a, t); g.globalAlpha = 1; return; }
    const n = G.CHARS.length; UI.textOutline(g, X0 + Wp / 2, Y0 + 30 * s, '친구들', 16 * s, '#ffd25c', '#1d1630', a);
    G.CHARS.forEach((ch, i) => {
      const x = X0 + Wp / 2 + (i - (n - 1) / 2) * 100 * s, y = Y0 + 128 * s - (i === ui.ci ? 5 * s : 0), sel = i === ui.ci, un = G.SAVE.characters_unlocked.includes(ch.key), use = G.SAVE.character_selected === ch.key; g.globalAlpha = a;
      UI.rr(g, x - 46 * s, y - 62 * s, 92 * s, 128 * s, 14 * s, sel ? '#ff9a3c' : use ? '#6ff5d2' : '#5a4c9c'); UI.rr(g, x - 43 * s, y - 59 * s, 86 * s, 122 * s, 12 * s, sel ? '#5b4aa6' : '#352a68');
      const im = RatsGL.ok ? RatsGL.portrait(ch.key) : null, bob = sel ? 1.5 * dcos(t * 5) * s : 0; if (im) { g.save(); if (!un) g.filter = 'brightness(0) opacity(.45)'; g.drawImage(im, x - 46 * s, y - 60 * s + bob, 92 * s, 92 * s); g.restore(); g.globalAlpha = a; } else { const fr = A.ratFrames(ch.key).idle[0]; g.save(); g.translate(x, y + 18 * s); g.scale(s, s); g.globalAlpha = a * (un ? 1 : .25); g.drawImage(fr, -28, -45); g.restore(); }
      if (!un) UI.textOutline(g, x, y - 12 * s, '?', 26 * s, '#ffffff', '#1d1630', a); UI.textOutline(g, x, y + 42 * s, un ? UI.who(ch) : '???', 10 * s, '#ffffff', '#1d1630', a); if (use) UI.textOutline(g, x, y + 55 * s, '함께하는 중', 7 * s, '#6ff5d2', '#1d1630', a); ui.hits.push({ x: x - 46 * s, y: y - 62 * s, w: 92 * s, h: 128 * s, k: i });
    });
    const ov = UI.over(ui.hits.slice(0, n), G.I), ch = G.CHARS[ov == null ? ui.ci : ov], un = G.SAVE.characters_unlocked.includes(ch.key), mine = G.SAVE.character_selected === ch.key;
    if (un) ui.hits.push(UI.btn(g, X0 + Wp / 2, Y0 + 246 * s, 190 * s, 30 * s, (mine ? '재능 보기' : '이 친구로 바꾸기') + (UI.touch ? '' : ' · Enter'), true, s, ui.ci));
    else UI.fmt(T(ch.key + '_unlock'), []).split('\n').forEach((l, k) => UI.drawRich(g, X0 + Wp / 2, Y0 + (238 + k * 16) * s, l, 11 * s, a, 'center', t));
    UI.textOutline(g, X0 + Wp / 2, Y0 + Hp - 24 * s, UI.touch ? '톡 눌러 고르기' : '마우스나 ← → 로 고르기 · Esc 닫기', 8 * s, '#c3b9e6', '#1d1630', a);
    UI.coin(g, X0 + 30 * s, Y0 + 26 * s, String(G.SAVE.coins), 12 * s, '#ffe14d', a); ui.hits.push(UI.btn(g, X0 + Wp - 28 * s, Y0 + 26 * s, 26 * s, 22 * s, '✕', false, s, 'close'));
    g.globalAlpha = 1;
  }

  // ---- 대기실 HUD: 상호작용 안내 + 치즈 --------------------------------------------------------------
  const V_dpr = () => RatsMain.V.dpr;
  function drawHUD(g, u, Wd, Ht, t, inter, ui) {
    if (ui) return;   // 패널이 열리면 뒤의 치즈·하트가 삐져나오지 않게
    const P = RatsCombat.W.player; if (P) RatsActors.drawPlayerHUD(g, u, Wd, Ht, t, null);
    // 물건마다 이름표를 띄우고, 가까이 가면 키와 할 일을 크게. 로켓은 멀리서도 화살표가 까딱거린다
    const v = RatsMain.view, hits = RatsWorld.R.hits = []; if (!v) return; const X = x => (x - v.x) * v.k, Y = y => (y - v.y) * v.k, z = Math.min(u * 1.1, Wd / 330), tm = performance.now() / 1000;
    const SPOT = { rocket: ['로켓', '로켓 타고 출발', 509, 188, [470, 196, 80, 108]], computer: ['강화대', '강화대 쓰기', 392, 296, [332, 300, 122, 82]], cabin: ['친구 집', '친구 만나기', 626, 306, [572, 314, 112, 96]] };
    for (const it of inter) { const [name, act, wx, wy, b] = SPOT[it.id], main = it.id === 'rocket', x = X(wx), y = Math.max(Y(wy), 30 * z); hits.push({ x: X(b[0]), y: Y(b[1]), w: b[2] * v.k, h: b[3] * v.k, k: it.id });
      if (it.sel) { const px = 15 * z, txt = UI.touch ? '눌러서 ' + act : act, key = UI.touch ? 0 : 24 * z; UI.setFont(g, px); const w = g.measureText(txt).width + key + 24 * z, h = 30 * z, yy = y - 4 * z - 2 * z * Math.sin(tm * 5); g.save(); g.globalAlpha = Math.max(.35, it.lerp);
        UI.rr(g, x - w / 2, yy - h / 2 + 3 * z, w, h, 14 * z, '#8a3d14'); UI.rr(g, x - w / 2, yy - h / 2, w, h, 14 * z, '#ff9a3c'); g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(x - 7 * z, yy + h / 2 - 1); g.lineTo(x + 7 * z, yy + h / 2 - 1); g.lineTo(x, yy + h / 2 + 8 * z); g.fill();
        if (key) { const kx = x - w / 2 + 20 * z; UI.rr(g, kx - 10 * z, yy - 9 * z, 20 * z, 21 * z, 5 * z, '#b8aee0'); UI.rr(g, kx - 10 * z, yy - 11 * z, 20 * z, 20 * z, 5 * z, '#ffffff'); UI.setFont(g, 14 * z); g.fillStyle = '#2a1546'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('E', kx, yy - .5 * z); }
        g.restore(); UI.textOutline(g, x + key / 2, yy + .5 * z, txt, px, '#ffffff', '#8a3d14', 1); hits.push({ x: x - w / 2, y: yy - h / 2, w, h, k: it.id }); }
      else { const up = main ? 4 * z * Math.abs(Math.sin(tm * 3.2)) : 0; UI.textOutline(g, x, y - up - (main ? 9 * z : 0), main ? '여기서 출발' : name, (main ? 13 : 10) * z, main ? '#ffd25c' : '#ffffff', '#1d1630', 1);
        if (main) { g.fillStyle = '#ffd25c'; g.strokeStyle = '#1d1630'; g.lineWidth = 2 * z; g.beginPath(); g.moveTo(x - 7 * z, y - up + 1 * z); g.lineTo(x + 7 * z, y - up + 1 * z); g.lineTo(x, y - up + 10 * z); g.closePath(); g.stroke(); g.fill(); } } }
    const near = inter.some(q => q.sel); if (!near) UI.textOutline(g, Wd / 2, Ht - 46 * u, UI.touch ? '화면을 끌어 로켓으로 가 보세요' : 'WASD 나 방향키로 로켓까지 가 보세요', 10 * u, '#ffffff', '#1d1630', .95);
    const d = V_dpr(); hits.push(UI.btn(g, Wd - 78 * d - 46 * u, 20 * u, 84 * u, 20 * u, (G.FULL.on ? '작은 화면' : '전체화면') + (UI.touch ? '' : ' · F'), false, u, 'full'));
  }
  function step(ui, I) { if (ui.kind === 'computer') stepComputer(ui, I); else stepCabin(ui, I); }
  function draw(g, ui, s, Wd, Ht, t) { if (ui.kind === 'computer') drawComputer(g, ui, s, Wd, Ht, t); else drawCabin(g, ui, s, Wd, Ht, t); }
  window.RatsLobbyUI = { openComputer, openCabin, step, draw, drawHUD };

  // ---- 일시정지 (o_pause, ui_flow.md §6.3) ----------------------------------------------------------
  const P = { sel: 0 };
  const pauseItems = () => (RatsPause.menu ? [] : ['resume_button', 'restart_button', 'lobby_button']).concat(['vol_sfx', 'vol_bgm', 'fx_shake', 'fx_flash', 'full'], RatsPause.menu ? ['back_button'] : []);
  const FXN = k => k === 'full' ? '전체화면: ' + (G.FULL.on ? '켬' : '끔') + (UI.touch ? '' : ' · F') : k === 'vol_sfx' ? '효과음' : k === 'vol_bgm' ? '배경음악' : k === 'fx_shake' ? '화면 흔들림: ' + (RatsGL.FX.shake ? RatsGL.FX.shake < 1 ? '약하게' : '세게' : '끔') : k === 'fx_flash' ? '번쩍임: ' + (RatsGL.FX.flash ? '켬' : '끔') : T(k);
  const volOf = k => Math.round(RatsSound.vol[k.slice(4)] * 10); const setVol = (k, n) => { RatsSound.setVolume(k.slice(4), clamp(n, 0, 10) / 10); S('coin_collect'); };
  window.RatsPause = { menu: false, hits: [], kind: h => pauseItems()[Math.floor(h / 10)],
    openMenu() { this.menu = true; P.sel = 0; S('click'); },
    step(I) {
      const items = pauseItems(); P.sel = Math.min(P.sel, items.length - 1);
      if (I.card_up) P.sel = (P.sel + items.length - 1) % items.length; if (I.card_down) P.sel = (P.sel + 1) % items.length; if (I.card_up || I.card_down) S('upgrade_hover');
      let dir = I.card_right - I.card_left; if (I.hmoved) { const h = UI.over(this.hits, I); if (h != null) P.sel = Math.floor(h / 10); }
      if (I.click) { const h = UI.hit(this.hits, I); if (h == null) I.enter = false; else { P.sel = Math.floor(h / 10); const r = this.hits.find(q => q.k === h); if (items[P.sel].startsWith('vol_')) { I.enter = false; const f = (I.mx - r.bx) / r.bw; setVol(items[P.sel], Math.round(f * 10)); } } }
      const k = items[P.sel];
      if (this.menu && (I.back || I.enter && k === 'back_button')) { this.menu = false; P.sel = 0; S('click'); I.enter = I.back = I.pause = false; return; }
      if (I.back && !I.pause) RatsCombat.W.g.pause = false;
      if (k.startsWith('vol_')) { if (I.enter) dir = volOf(k) >= 10 ? -10 : 1; if (dir) setVol(k, volOf(k) + dir); return; }
      if ((I.enter || dir) && k.startsWith('fx_')) { const F = RatsGL.FX; if (k === 'fx_shake') F.shake = F.shake === .4 ? 1 : F.shake ? 0 : .4; else F.flash = F.flash ? 0 : 1; RatsGL.saveFX(); S('click'); return; }
      if (k === 'full') { if ((I.enter || dir) && !I.click) G.FULL.toggle(); return; }
      if (I.enter) { RatsCombat.W.g.pause = false; if (k === 'restart_button') RatsMain.goto('game'); else if (k === 'lobby_button') RatsMain.goto('lobby'); P.sel = 0; }
    },
    draw(g, u, Wd, Ht) {
      g.fillStyle = 'rgba(12,6,32,.6)'; g.fillRect(0, 0, Wd, Ht); const items = pauseItems(), s = Math.min(u, Wd / 260, Ht / (items.length * 31 + 70)), ph = (items.length * 31 + 52) * s, pw = 230 * s, x = Wd / 2, y0 = (Ht - ph) / 2; UI.sheet(g, x - pw / 2, y0, pw, ph, s);
      UI.textOutline(g, x, y0 + 24 * s, this.menu ? '설정' : '잠깐 쉬기', 16 * s, '#ffd25c', '#1d1630');
      this.hits = items.map((k, i) => { const y = y0 + (56 + i * 31) * s, on = P.sel === i; if (!k.startsWith('vol_')) return UI.btn(g, x, y, 196 * s, 25 * s, FXN(k), on, s, i * 10);
        const bx = x - 14 * s, bw = 92 * s, n = volOf(k); UI.rr(g, x - 98 * s, y - 12.5 * s, 196 * s, 25 * s, 10 * s, on ? 'rgba(255,154,60,.45)' : 'rgba(255,255,255,.08)'); UI.textOutline(g, x - 88 * s, y, FXN(k), 11 * s, '#ffffff', '#1d1630', 1, 'left'); UI.rr(g, bx, y - 4 * s, bw, 8 * s, 4 * s, '#1a1238'); if (n) UI.rr(g, bx, y - 4 * s, Math.max(8 * s, bw * n / 10), 8 * s, 4 * s, '#6ff5d2'); g.fillStyle = '#fff'; g.beginPath(); g.arc(bx + bw * n / 10, y, 6 * s, 0, 7); g.fill(); return { x: x - 98 * s, y: y - 12.5 * s, w: 196 * s, h: 25 * s, k: i * 10, bx, bw }; });
    },
  };
})();
