(function () {
  'use strict';
  const DAYS = [
    { sub: '서류 산더미', am: '금요일에 맛있는 거 먹자!', pm: '첫날부터 칼퇴? 대박!' }],
    CHEER = ['와, 속 시원하다!', '싹 정리됐다!', '서류 진짜 많네', '6시 칼퇴 간다!', '책상 깨끗하고 좋다!', '가방은 이미 쌌지'], LOSE = ['커피 한잔하고 다시 간다', '아, 거의 다 왔는데', '내일의 나야, 부탁해'];
  const NAME = { dol: '밥돌이', sun: '밥순이' }, other = () => R3.who === 'sun' ? 'dol' : 'sun', box = document.createElement('div'), veil = document.createElement('div'), note = document.createElement('div'), six = document.createElement('div'); six.id = 'six'; box.id = 'talk'; veil.id = 'veil'; note.id = 'memo';
  let hi = 0, Q = [], T = 0, icon = {}, last = -1;
  const show = (w, t) => { const me = w === 'me' ? R3.who : w === 'mate' ? other() : null; box.className = w + ' on' + (E ? ' cine' : hi ? ' hi' : ''); box.innerHTML = `<img src="${me ? (R3.faces || {})[me] || '' : icon[w] || ''}"><div>${me ? `<b>${NAME[me]}</b>` : ''}<span>${t}</span></div>`; };
  const off = () => { box.className = E ? 'cine' : hi ? 'hi' : ''; };
  const memo = (t, c = '') => { note.className = t ? 'on ' + c : ''; if (t) note.innerHTML = `<i></i>${t}`; };
  let E = null; const END = [[0, () => STORY.stop()]];
  window.STORY = {
    DAYS, NAME, other, CHEER, LOSE, face: w => (R3.faces || {})[w] || '',
    init(ic) { icon = ic; for (const d of [veil, note, box, six]) document.body.append(d); },
    six() { six.className = ''; six.innerHTML = '<b>6시</b><u>칼퇴!</u>' + Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283 + Math.random() * .2, r = 26 + Math.random() * 20; return `<i style="--x:${(Math.cos(a) * r).toFixed(1)}vw;--y:${(Math.sin(a) * r * .62).toFixed(1)}vw;--r:${Math.random() * 720 | 0}deg;background:${['#ffd24a', '#ff7a5a', '#6dd6a8', '#7fb4ff', '#fff'][i % 5]}"></i>`; }).join(''); void six.offsetWidth; six.className = 'on'; clearTimeout(six.t); six.t = setTimeout(() => { six.className = ''; }, 2000); },
    say(...L) { Q = L.slice(); T = 0; }, hush() { Q = []; T = 0; off(); memo(''); },
    begin(i) { const d = DAYS[i]; hi = [0, 1, 0, 1, 1][i]; off(); if (!d) return; if (i) this.say([1.2, ''], [3, 'mate', d.am]); else this.say([1.2, ''], [3, 'mate', d.am], [2.2, 'docs', '가긴 어딜 가?'], [2.4, 'me', '6시엔 간다!']); },
    cheer() { let k; do k = Math.random() * CHEER.length | 0; while (k === last); last = k; this.say([.5, ''], [2.6, 'me', CHEER[k]]); },
    tick(dt) { if (E) { E.t += dt; while (E && END[E.i] && E.t >= END[E.i][0]) END[E.i++][1](); return; } if (T > 0) { T -= dt; if (T > 0) return; off(); memo(''); } const q = Q.shift(); if (!q) return; T = q[0]; if (q[1]) { show(q[1], q[2]); if (q[3]) memo(q[2], 'keep'); } },
    end(stamp, done) { this.hush(); veil.className = 'dusk'; E = { t: 0, i: 0, stamp, done }; }, get t() { return E ? E.t : -1; }, stop() { if (!E) return; const d = E.done; E = null; veil.className = ''; veil.innerHTML = ''; this.hush(); d(); }
  };
})();
