/* 저장하고 종료 + 순위. 세 게임이 이 파일 하나를 같이 쓴다.
 * window.PLANREST 가 없으면 닉네임과 순위는 화면에 나오지 않고, 「저장하고 종료」만 돈다.
 *   PLANREST.record({ game, nick, progress(0~100), clearSec(초 또는 null) })
 *   PLANREST.rank(game) → Promise { day, rows:[{ nick, progress, clearSec, up, first, newClear, mine }] } 또는 null
 * 게임이 부르는 것: init, show, progress, clear, quit, askNick, on */
(function () {
  'use strict';
  const NICK = 'planrest.nick', SKIP = 'planrest.nick.skip', BEST = 'planrest.best.', SENT = 'planrest.sent.', EVERY = 120000, MAXN = 12;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const odd = c => c < 32 || c > 126 && c < 160 || c > 8202 && c < 8208 || c > 8231 && c < 8239 || c > 8287 && c < 8304 || c === 65279;   // 안 보이는 글자와 글 방향을 뒤집는 글자
  const cleanNick = s => Array.from(Array.from(String(s == null ? '' : s).replace(/\s+/g, ' ')).filter(c => !odd(c.codePointAt(0)) && !'<>|'.includes(c)).join('').trim()).slice(0, MAXN).join('').trim();   // planrest.js 의 tidy 와 같은 차례, 같은 결과
  const putNick = n => { const p = api(); if (p && typeof p.setNick === 'function') p.setNick(n); else put(NICK, n); };
  const api = () => { const p = window.PLANREST; return p && typeof p.record === 'function' && typeof p.rank === 'function' ? p : null; };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };   // 받은 글자는 여기로만 들어간다
  const hms = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), q = String(s % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + q : m + ':' + q; };
  const gapText = (s, big) => { s = Math.max(1, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), q = s % 60; return [h && h + '시간', m && m + '분', q && !h && !(big && m) && q + '초'].filter(Boolean).join(' '); };
  const sec = v => typeof v === 'number' && isFinite(v) && v > 0 ? v : null;

  let O = null, host = null, root = null, panel = null, visible = false, data, at = null, asked = false, busy = false, quitting = false;

  /* ---- 내 기록: 가장 좋은 것만 이 PC 에 남긴다. 「처음부터」를 눌러도 지워지지 않는다 ---- */
  const best = () => { let b = null; try { b = JSON.parse(get(BEST + O.game) || 'null'); } catch (e) { } return b && typeof b === 'object' ? { p: Math.min(100, Math.max(0, +b.p || 0)), c: b.c ? 1 : 0, s: sec(b.s) } : { p: 0, c: 0, s: null }; };
  function progress(p, cleared) { const b = best(), n = Math.min(cleared ? 100 : 99, Math.max(0, Math.floor(+p || 0))); if (n > b.p || cleared && !b.c) { b.p = Math.max(b.p, n); if (cleared) { b.c = 1; b.p = 100; } put(BEST + O.game, JSON.stringify(b)); soon(); } }
  function clear(s) { progress(100, true); const b = best(); s = sec(s); if (s && (!b.s || s < b.s)) { b.s = Math.round(s); put(BEST + O.game, JSON.stringify(b)); } return send().then(v => { if (v && asked) refresh(); }); }
  /* 보내는 때: 게임을 열 때, 기록이 올랐을 때(처음은 곧, 그 뒤로는 EVERY 에 한 번), 닉네임을 정했을 때, 클리어, 저장하고 종료. 이미 보낸 것과 같으면 보내지 않는다 */
  let timer = 0, last = -EVERY;
  function soon() { if (timer || !api()) return; timer = setTimeout(() => { timer = 0; send(); }, Math.max(1500, last + EVERY - Date.now())); }
  function send() {   // 닉네임이 없으면 보내지 않는다. 보냈으면 true
    const p = api(), nick = cleanNick(get(NICK)); if (!p || !nick || !O) return Promise.resolve(false);
    const b = best(), sig = JSON.stringify([nick, b.c ? 100 : b.p, b.c ? b.s : null]); if (!b.p && !b.c || get(SENT + O.game) === sig) return Promise.resolve(false); last = Date.now();
    const ok = v => { if (v === false) return false; put(SENT + O.game, sig); return true; }; try { return Promise.resolve(p.record({ game: O.game, nick, progress: b.c ? 100 : b.p, clearSec: b.c ? b.s : null })).then(ok, () => false); } catch (e) { return Promise.resolve(false); }
  }

  /* ---- 순위 셈 ---- */
  const cleared = r => r.newClear || r.clearSec || r.progress >= 100;
  const order = (a, b) => (cleared(b) ? 1 : 0) - (cleared(a) ? 1 : 0) || (cleared(a) ? (a.clearSec || Infinity) - (b.clearSec || Infinity) || 0 : b.progress - a.progress) || 0;
  function tidy(d) {
    if (!d || !Array.isArray(d.rows)) return null;
    const rows = d.rows.filter(r => r && cleanNick(r.nick)).map(r => ({ nick: cleanNick(r.nick), progress: Math.min(100, Math.max(0, Math.floor(+r.progress || 0))), clearSec: sec(r.clearSec), up: Math.max(0, Math.floor(+r.up || 0)), first: !!r.first, newClear: !!r.newClear, mine: !!r.mine, newTop: !!r.newTop, hasTop: 'newTop' in r }));
    return { day: d.day, rows };   // 차례와 mine 은 받은 그대로
  }
  /* 어제의 소식: [이름, 뒤에 붙는 말]. 많아야 네 줄. 새 1등은 newTop 이 오면 그것을, 없으면 어제 오른 만큼을 빼서 짐작한다 */
  function news(rows) {
    const out = [], more = l => l.length > 1 ? ' 외 ' + (l.length - 1) + '명' : '', before = rows.filter(r => !r.first).map(r => r.newClear ? { r, progress: Math.min(99, Math.max(0, r.progress - r.up)) } : { r, progress: r.clearSec ? 100 : r.progress - r.up, clearSec: r.clearSec }).sort((a, b) => order(a, b) || 0);
    const top = rows.some(r => r.hasTop) ? rows.find(r => r.newTop) : rows.length > 1 && (!before.length || before[0].r !== rows[0]) ? rows[0] : null;
    if (top) out.push([top.nick, (top.clearSec ? gapText(top.clearSec, 1) + (top.newClear ? ' 클리어,' : '으로') : cleared(top) ? '클리어,' : top.progress + '%로') + ' 새로운 1등!']);
    const c = rows.filter(r => r.newClear && r !== top); if (c.length) out.push([c[0].nick, more(c) + ' 클리어!']);
    const u = rows.filter(r => r.up > 0 && !r.first && !r.newClear && r !== top).sort((a, b) => b.up - a.up)[0]; if (u) out.push([u.nick, '하루에 +' + u.up + '%']);
    const f = rows.filter(r => r.first).length; if (f) out.push(['', '어제 처음 온 사람 ' + f + '명']); return out;
  }
  function gap(rows, i) {
    if (i <= 0) return i === 0 && rows.length > 1 ? '지금 1등입니다' : ''; const m = rows[i], a = rows[i - 1];
    if (cleared(m)) return m.clearSec && a.clearSec ? (m.clearSec > a.clearSec ? '바로 위 「' + a.nick + '」보다 ' + gapText(m.clearSec - a.clearSec) + ' 느림' : '바로 위 「' + a.nick + '」와 같은 시간') : '시간 기록 없이 클리어';
    if (cleared(a)) return '바로 위 「' + a.nick + '」부터는 클리어'; return '바로 위 「' + a.nick + (a.progress > m.progress ? '」까지 ' + (a.progress - m.progress) + '%' : '」와 같은 진행률');
  }
  const dayText = d => { const m = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(String(d || '')); return m ? +m[2] + '월 ' + +m[3] + '일까지' : ''; };

  /* ---- 화면 ---- */
  const CSS = `:host{all:initial;position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:var(--f);color:var(--t)}*{box-sizing:border-box;margin:0;user-select:none}
.p{position:absolute;width:276px;padding:10px 12px 9px;background:var(--b);border:2px solid var(--l);border-radius:8px;font-size:14.5px;line-height:1.38;pointer-events:auto;zoom:var(--z,1)}
h2{font:400 17.5px/1.2 var(--h);color:var(--a);display:flex;justify-content:space-between;align-items:baseline}h2 small{font:12.5px var(--f);color:var(--s)}
.n{margin:9px 0 8px;padding-bottom:7px;border-bottom:1px solid var(--d)}.n h2{margin-bottom:3px}.n div{display:flex;gap:4px}.n span{flex:none;white-space:nowrap}.n b{color:var(--a);font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.l{max-height:211px;overflow-y:auto;margin:5px -6px 0;scrollbar-width:thin;scrollbar-color:var(--d) transparent}.r{display:flex;gap:6px;height:23px;align-items:center;padding:0 6px;border-radius:4px}.r i{font-style:normal;width:22px;text-align:right;color:var(--s);flex:none}.r b{font-weight:400;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.r u{text-decoration:none;flex:none}.r.c u{color:var(--a)}.r.m{background:var(--m);color:var(--mt)}.r.m i,.r.m u{color:inherit}
.g{margin-top:6px;padding-top:6px;border-top:1px solid var(--d)}.g p{color:var(--s);font-size:13px;padding:1px 0 0}.e{padding:8px 0 4px;color:var(--s)}
.w{display:flex;justify-content:space-between;align-items:center;margin-top:7px;font-size:13px;color:var(--s)}
button{white-space:nowrap;font:13px var(--f);color:var(--t);background:var(--k);border:1px solid var(--l);border-radius:5px;padding:3px 8px;cursor:pointer}button:hover,button:focus-visible{filter:brightness(1.12);outline:2px solid var(--a);outline-offset:1px}button.y{background:var(--m);color:var(--mt)}
form{display:flex;gap:5px;margin:5px 0 4px}input{font:14px var(--f);flex:1;min-width:0;padding:3px 7px;border:1px solid var(--l);border-radius:5px;background:#fff;color:#2a1a10;user-select:text}input:focus{outline:2px solid var(--a)}
.q{margin:7px 0 8px;padding-bottom:7px;border-bottom:1px solid var(--d)}.h{font-size:12.5px;color:var(--s)}
.v{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:auto;background:rgba(20,12,30,.35)}.v>div{width:320px;padding:16px 18px;background:var(--b);border:2px solid var(--l);border-radius:10px;font-size:14px;zoom:var(--z,1)}.v .w{justify-content:flex-end;gap:6px;margin-top:10px}
.v.z{background:var(--o)}.v.z>div{width:auto;padding:22px 34px;text-align:center;font-size:18px}.v.z h2{display:block;font-size:26px;margin-bottom:6px}.v.z button{margin-top:14px;font-size:14px;padding:6px 16px}
.x{position:absolute;left:50%;top:14%;transform:translateX(-50%);padding:9px 18px;border-radius:7px;background:#c8321e;color:#fff;font-size:16px;zoom:var(--z,1)}`;
  function mount() {
    if (host) return; host = document.createElement('div'); root = host.attachShadow({ mode: 'open' }); const st = el('style'); st.textContent = CSS; root.append(st);
    const T = O.theme || {}; for (const [k, v] of Object.entries({ f: '"Malgun Gothic",sans-serif', h: '"Malgun Gothic",sans-serif', b: '#fff8e8', l: '#3a1a0a', t: '#3a1a0a', a: '#d8541a', s: '#8a5a38', d: 'rgba(58,26,10,.2)', m: '#ffd84a', mt: '#3a1a0a', k: '#fff', o: '#fff3dc', ...T })) host.style.setProperty('--' + k, v);
    for (const n of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'mousemove', 'click', 'dblclick', 'wheel', 'contextmenu']) host.addEventListener(n, e => e.stopPropagation());   // 여기서 누른 것이 게임까지 가지 않게
    const fit = () => host.style.setProperty('--z', Math.max(.7, Math.min(innerWidth / 1920, innerHeight / 1080) * 1.1).toFixed(3)); addEventListener('resize', fit); fit(); document.body.append(host);
  }
  function nickForm(done, cancelText, cancel) {
    const box = el('div'), f = el('form'), i = el('input'), ok = el('button', 'y', '정하기'), no = el('button', '', cancelText); i.maxLength = MAXN; i.value = cleanNick(get(NICK)); i.placeholder = '닉네임 (12자)'; i.setAttribute('aria-label', '닉네임'); i.autocomplete = 'off'; i.spellcheck = false; no.type = 'button';
    f.append(i, ok, no); f.onsubmit = e => { e.preventDefault(); const n = cleanNick(i.value); if (!n) { i.value = ''; i.focus(); return; } putNick(n); done(); send().then(refresh); }; no.onclick = cancel; i.onkeydown = e => { if (e.key === 'Escape') cancel(); };
    box.append(f, el('div', 'h', '닉네임과 기록은 순위에 보입니다')); box.input = i; return box;
  }
  const lineOf = (r, i) => { const d = el('div', 'r' + (cleared(r) ? ' c' : '') + (r.mine ? ' m' : '')); d.append(el('i', '', i + 1), el('b', '', r.nick), el('u', '', cleared(r) ? (r.clearSec ? hms(r.clearSec) : '클리어') : r.progress + '%')); return d; };
  function draw() {
    if (!O || !api()) { if (panel) panel.style.display = 'none'; return; } mount();
    if (!panel) { panel = el('div', 'p'); root.append(panel); } Object.assign(panel.style, at || O.place || { left: '24px', top: '24px' });
    panel.style.display = visible && !quitting ? '' : 'none'; if (!visible) return;
    const nick = cleanNick(get(NICK)), d = data, keep = panel.querySelector('input'), typing = keep && root.activeElement === keep ? keep.value : null; panel.replaceChildren();
    const h = el('h2', '', '순위'); h.append(el('small', '', d ? dayText(d.day) : '')); panel.append(h);
    if (!nick && !get(SKIP)) { const q = el('div', 'q'), f = nickForm(draw, '건너뛰기', () => { put(SKIP, '1'); draw(); }); q.append(f); panel.append(q); if (typing != null) { f.input.value = typing; f.input.focus(); } }
    if (d === undefined) panel.append(el('div', 'e', '불러오는 중')); else if (!d || !d.rows.length) panel.append(el('div', 'e', '아직 순위가 없습니다. 매일 아침 8시에 나옵니다'));
    else {
      const N = news(d.rows); if (N.length) { const n = el('div', 'n'); n.append(el('h2', '', '어제의 소식')); for (const [a, b] of N) { const v = el('div'); if (a) v.append(el('b', '', a)); v.append(el('span', '', b)); n.append(v); } panel.append(n); }
      const l = el('div', 'l'); d.rows.forEach((r, i) => l.append(lineOf(r, i))); panel.append(l);
      const mi = d.rows.findIndex(r => r.mine); if (mi >= 0) { const g = el('div', 'g'), t = gap(d.rows, mi); if (mi > 8) g.append(lineOf(d.rows[mi], mi)); if (t) g.append(el('p', '', t)); if (g.childNodes.length) panel.append(g); }
    }
    if (nick || get(SKIP)) { const w = el('div', 'w'), b = el('button', '', nick ? '바꾸기' : '닉네임 정하기'); b.onclick = askNick; w.append(el('span', '', nick ? '내 닉네임: ' + nick : '순위에 참여하려면'), b); panel.append(w); }
  }
  function refresh() { const p = api(); if (!p || busy) return; busy = true; let r; try { r = Promise.resolve(p.rank(O.game)); } catch (e) { r = Promise.resolve(null); } r.then(d => d, () => null).then(d => { busy = false; data = tidy(d); draw(); }); }
  let spot = null;
  function show(v, place) { v = !!v; place = place || null; const s = JSON.stringify(place); if (v === visible && s === spot) return; visible = v; spot = s; if (panel) panel.removeAttribute('style'); at = place; if (v && api() && !asked) { asked = true; refresh(); } draw(); }
  function askNick() {
    if (!api()) return; mount(); if (root.querySelector('.v')) return; const v = el('div', 'v'), b = el('div'), close = () => { v.remove(); draw(); }; b.append(el('h2', '', '닉네임'));
    const f = nickForm(close, '취소', close); b.append(f); v.append(b); v.onclick = e => { if (e.target === v) close(); }; root.append(v); f.input.focus(); f.input.select();
  }

  /* ---- 저장하고 종료. save() 가 true 를 돌려줘야만 닫는다 ---- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function note(txt) { mount(); const o = root.querySelector('.x'); if (o) o.remove(); const x = el('div', 'x', txt); root.append(x); setTimeout(() => x.remove(), 5000); }
  async function quit(save) {
    if (quitting) return false; quitting = true; let ok = false; try { ok = save() === true; } catch (e) { }
    if (!ok) { quitting = false; note('저장하지 못해서 닫지 않았습니다'); return false; }
    await Promise.race([send(), wait(1000)]); window.close(); await wait(300);
    mount(); if (panel) panel.style.display = 'none'; const v = el('div', 'v z'), b = el('div'), k = el('button', 'y', '게임으로 돌아가기'); k.onclick = () => location.reload(); b.append(el('h2', '', '저장했습니다'), el('div', '', '이 탭을 닫으셔도 됩니다'), k); v.append(b); root.append(v);
    for (const n of ['keydown', 'keyup']) addEventListener(n, e => { if (!e.composedPath().includes(host)) e.stopImmediatePropagation(); }, true); return true;
  }
  /* 저장이 정말 들어갔는지 다시 읽어 본다 */
  const store = (k, v) => put(k, v) && get(k) === v;

  window.RankBoard = { init(o) { O = o; let n = 0; const look = () => { if (api()) { send(); if (visible && !asked) { asked = true; refresh(); } draw(); } else if (n++ < 20) setTimeout(look, 250); }; look(); }, show, progress, clear, quit, askNick, store, get on() { return !!api(); }, get quitting() { return quitting; } };
})();
