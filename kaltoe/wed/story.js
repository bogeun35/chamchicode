(function () {
  'use strict';
  const DAYS = [
    { sub: '서류 산더미', am: '금요일에 맛있는 거 먹자!', pm: '첫날부터 칼퇴? 대박!' }, { sub: '복사 100장', am: '맛집은 내가 찾아볼게!', pm: '내일도 칼퇴 되겠지?', me: '가방 벌써 쌌어!' },
    { sub: '택배 폭탄', am: '먹고 싶은 게 벌써 열 개야', pm: '벌써 수요일 끝!' }, { sub: '전체 회의', am: '오늘 회의 길대. 힘내자', pm: '내일이야! 뭐 먹지?' }, { sub: '드디어 금요일', am: '점심 일부러 조금 먹었어!', pm: '6시다! 밥 먹으러 가자!' }],
    CHEER = ['와, 속 시원하다!', '싹 정리됐다!', '서류 진짜 많네', '6시 칼퇴 간다!', '책상 깨끗하고 좋다!', '가방은 이미 쌌지'], LOSE = ['커피 한잔하고 다시 간다', '아, 거의 다 왔는데', '내일의 나야, 부탁해'];
  const NAME = { dol: '밥돌이', sun: '밥순이' }, other = () => R3.who === 'sun' ? 'dol' : 'sun', box = document.createElement('div'), veil = document.createElement('div'), note = document.createElement('div'), six = document.createElement('div'); six.id = 'six'; box.id = 'talk'; veil.id = 'veil'; note.id = 'memo';
  let hi = 0, Q = [], T = 0, icon = {}, last = -1;
  const show = (w, t) => { const me = w === 'me' ? R3.who : w === 'mate' ? other() : null; box.className = w + ' on' + (E ? ' cine' : hi ? ' hi' : ''); box.innerHTML = `<img src="${me ? (R3.faces || {})[me] || '' : icon[w] || ''}"><div>${me ? `<b>${NAME[me]}</b>` : ''}<span>${t}</span></div>`; };
  const off = () => { box.className = E ? 'cine' : hi ? 'hi' : ''; };
  const memo = (t, c = '') => { note.className = t ? 'on ' + c : ''; if (t) note.innerHTML = `<i></i>${t}`; };
  let E = null; const END = [[.6, () => show('mate', DAYS[4].pm)], [3.6, () => { off(); memo('먼저 퇴근합니다', 'white'); }], [6.6, () => memo('')], [8.2, () => show('me', '…다들 퇴근하자')], [10.4, () => { off(); }], ...[0, 1, 2, 3, 4].map(i => [11 + i * .55, () => { if (!i) veil.innerHTML = '<div>' + '월화수목금'.split('').map(d => `<u>${d}<s></s></u>`).join('') + '</div>'; const u = veil.querySelectorAll('u')[i]; if (u) u.className = 'on'; E.stamp(i); }]),
    [15.4, () => { veil.innerHTML = ''; memo('금요일에 맛있는 거 먹자!', 'keep'); }], [18.2, () => { memo(''); show('mate', '그래서 뭐 먹을까?'); }], [20.4, () => { show('mate', '꼬르륵…'); }], [22, () => show('me', '일단 나가자!')], [24.2, () => { off(); }], [25.6, () => { veil.className = 'dark'; }], [27.2, () => { veil.innerHTML = '<p>월요일에 또 봐…</p>'; }], [29, () => STORY.stop()]];
  const skip = document.createElement('div'); skip.textContent = '건너뛰기  Space'; skip.style.cssText = 'position:fixed;right:1.6vw;bottom:2.4vh;z-index:9;display:none;cursor:pointer;background:rgba(20,23,46,.94);border:1px solid #5a659f;border-radius:4px;color:#fff;font:400 max(1.7vh,16px) DH,"Malgun Gothic";padding:.6em 1em;white-space:pre'; skip.onclick = () => STORY.stop(); addEventListener('keydown', e => { if (E && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); STORY.stop(); } }, true);
  window.STORY = {
    DAYS, NAME, other, CHEER, LOSE, face: w => (R3.faces || {})[w] || '',
    init(ic) { icon = ic; for (const d of [veil, note, box, six, skip]) document.body.append(d); },
    six() { six.className = ''; six.innerHTML = '<b>6시</b><u>칼퇴!</u>' + Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283 + Math.random() * .2, r = 26 + Math.random() * 20; return `<i style="--x:${(Math.cos(a) * r).toFixed(1)}vw;--y:${(Math.sin(a) * r * .62).toFixed(1)}vw;--r:${Math.random() * 720 | 0}deg;background:${['#ffd24a', '#ff7a5a', '#6dd6a8', '#7fb4ff', '#fff'][i % 5]}"></i>`; }).join(''); void six.offsetWidth; six.className = 'on'; clearTimeout(six.t); six.t = setTimeout(() => { six.className = ''; }, 2000); },
    say(...L) { Q = L.slice(); T = 0; }, hush() { Q = []; T = 0; off(); memo(''); },
    begin(i) { const d = DAYS[i]; hi = window.DN ? 0 : [0, 1, 0, 1, 1][i]; off(); if (!d) return; if (i) this.say([1.2, ''], [3, 'mate', d.am]); else this.say([1.2, ''], [3, 'mate', d.am], [2.2, 'docs', '가긴 어딜 가?'], [2.4, 'me', '6시엔 간다!']); },
    cheer() { let k; do k = Math.random() * CHEER.length | 0; while (k === last); last = k; this.say([.5, ''], [2.6, 'me', CHEER[k]]); },
    tick(dt) { if (E) { E.t += dt; while (E && END[E.i] && E.t >= END[E.i][0]) END[E.i++][1](); return; } if (T > 0) { T -= dt; if (T > 0) return; off(); memo(''); } const q = Q.shift(); if (!q) return; T = q[0]; if (q[1]) { show(q[1], q[2]); if (q[3]) memo(q[2], 'keep'); } },
    end(stamp, done) { this.hush(); veil.className = 'dusk'; E = { t: 0, i: 0, stamp, done }; skip.style.display = ''; }, get t() { return E ? E.t : -1; }, stop() { if (!E) return; const d = E.done; E = null; skip.style.display = 'none'; veil.className = ''; veil.innerHTML = ''; this.hush(); d(); }
  };
})();
