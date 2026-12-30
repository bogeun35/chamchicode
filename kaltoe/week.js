(function () {
  'use strict';
  const KEY = 'kaltoe_week', D = ROOMSIM.MAPS, ARMS = ROOMSIM.ARMS;
  const PERKS = [['cash', 2, '비상금', '하루를 8만원 더 가지고 시작'], ['life', 2, '든든한 아침밥', '목숨이 5 늘어남'], ['run', 1, '운동화', '걸음이 빨라짐'], ['pow', 3, '손목 스냅', '내가 저절로 쏘는 힘 두 배'], ['earn', 3, '알뜰 장부', '적을 잡아 버는 돈이 10% 늘어남'], ['ult', 2, '도장 인주', '결재 도장이 1.3배 빨리 참']];
  window.WEEK_STATE = () => {
    const w = { at: 0, stars: [], cur: null, perks: [], hard: '보통', quiet: false, who: 'dol', tot: { kills: 0, by: {}, arms: {} }, ...(window.WEEK || {}) }; w.perks = w.perks.filter(k => PERKS.some(p => p[0] === k)); // 없어진 요령은 별을 돌려준다
    w.save = () => { try { localStorage.setItem(KEY, JSON.stringify({ at: w.at, stars: w.stars, cur: w.cur, perks: w.perks, hard: w.hard, quiet: w.quiet, who: w.who, seen: w.seen, tot: w.tot })); } catch (e) {} };
    w.sum = () => w.stars.reduce((a, b) => a + (b || 0), 0); w.used = () => w.perks.reduce((a, k) => a + PERKS.find(p => p[0] === k)[1], 0); w.perkMap = () => Object.fromEntries(w.perks.map(k => [k, 1])); w.open = i => i === 0 || !!w.stars[i - 1];
    w.win = (i, n, r) => { if (i > 4) { w.cur = null; w.at = 0; w.save(); return; } w.stars[i] = Math.max(w.stars[i] || 0, n); w.cur = null; w.at = Math.min(4, i + 1); w.tot.kills += r.kills; for (const a of r.arms) w.tot.arms[a] = (w.tot.arms[a] || 0) + 1; for (const k in r.by) w.tot.by[k] = (w.tot.by[k] || 0) + r.by[k]; w.save(); };
    return w;
  };
  const go = (i, how) => { const h = '#d' + i + how; if (location.hash === h) location.reload(); else { location.hash = h; location.reload(); } }, star = n => '★'.repeat(n || 0) + '☆'.repeat(3 - (n || 0));
  const cal = (o, pick) => { const r = o.E('', 'week'); D.slice(0, 5).forEach((d, i) => { const ok = o.wk.open(i); r.append(o.E(`<u>${d.day}</u><b>${ok ? d.name : '?'}</b><em>${ok ? star(o.wk.stars[i]) : '잠김'}</em><i>${ok ? STORY.DAYS[i].sub : '앞 날을 막으면 열려요'}</i>`, 'day' + (i === pick ? ' now' : ''), () => o.go(i), !ok)); }); return r; };
  let tab = 0;
  window.WEEK_UI = {
    title(o) {
      const { E, ui, wk, begin, redraw, HARD, MAPN } = o, f = E('<h1>나의 칼퇴를 사수해!</h1>', 'full'), cur = wk.cur && wk.cur.day === MAPN ? wk.cur : null;
      if (tab) {
        const left = wk.sum() - wk.used(); f.append(E(`<p>회사 생활 요령 · 남은 별 <b style="color:#ffd24a">★ ${left}</b><br>다시 누르면 별을 돌려받아요. 언제든 바꿀 수 있어요.</p>`)); const g = E('', 'perks'); for (const [k, c, n, t] of PERKS) { const on = wk.perks.includes(k); g.append(E(`<b>${n}</b> ★${c}${on ? ' · 쓰는 중' : ''}<small>${t}</small>`, 'perk' + (on ? ' on' : ''), () => { if (on) wk.perks = wk.perks.filter(q => q !== k); else if (left >= c) wk.perks.push(k); wk.save(); redraw(); }, !on && left < c)); } f.append(g, E('달력으로', '', () => { tab = 0; redraw(); })); ui.append(f); return;
      }
      f.append(E('<p>금요일에 옆자리 짝과 맛있는 저녁을 먹으려면, 날마다 6시에 퇴근해야 해요.<br>책상에 무기를 놓고, 붙잡는 회사 물건들을 막으세요.</p>'));
      { const r = E('', 'who'); for (const k of ['dol', 'sun']) r.append(E(`<img src="${(R3.faces || {})[k] || ''}"><b>${k === 'dol' ? '밥돌이' : '밥순이'}</b><small>${wk.who === k ? '주인공' : '옆자리 짝'}</small>`, wk.who === k ? 'on' : '', () => { wk.who = R3.who = k; wk.save(); redraw(); })); f.append(r); }
      f.append(cal({ ...o, go: i => { if (i !== MAPN) go(i, ''); } }, MAPN));
      if (cur) f.append(E(`${D[MAPN].day}요일 이어서 하기`, 'go', () => begin(cur.snap))); f.append(E(`${D[MAPN].day}요일 ${cur ? '처음부터' : '출근하기'}`, cur ? '' : 'go', () => begin()));
      const r = E('', 'row'); for (const k in HARD) r.append(E(k, wk.hard === k ? 'on' : '', () => { wk.hard = k; wk.save(); redraw(); })); if (D[6]) r.append(E('무기 시험 방', '', () => go(6, 'go'))); if (wk.sum()) r.append(E(`요령 고르기 ★${wk.sum() - wk.used()}`, '', () => { tab = 1; redraw(); })); f.append(r); ui.append(f);
    },
    won(o) {
      const { E, ui, wk, s, MAPN, begin } = o, last = MAPN > 3, gym = MAPN >= 5, n = s.stars, f = E(`<div class="stars">${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s></div><h1>${gym ? '체육관을 지켰어요!' : last ? '금요일 6시, 주말이에요!' : `${D[MAPN].day}요일, 칼퇴 성공!`}</h1>`, 'full'); f.style.background = 'linear-gradient(rgba(30,28,60,.34),rgba(30,28,60,.74))';
      const sum = (L) => { const q = E('', 'sum'); for (const [a, b] of L) q.append(E(`${a}<b>${b}</b>`)); f.append(q); };
      if (gym) { sum([['막아 낸 것', s.kills], ['남은 목숨', s.life], ['무기', s.arms.length]]); const r = E('', 'row'); r.append(E('한 번 더', 'on', () => begin()), E('달력으로', '', () => go(0, ''))); f.append(r); } else if (!last) {
        const m = D[MAPN + 1], bw = s.arms.slice().sort((a, b) => (b.n || 0) + (b.h || 0) - (a.n || 0) - (a.h || 0))[0]; sum([['막아 낸 것', s.kills], ...(bw && (bw.n || bw.h) ? [['오늘의 으뜸', `${ARMS[bw.kind].name} ${'★'.repeat(bw.lv)} ${(bw.n || 0) + (bw.h || 0)}마리`]] : []), ['남은 목숨', s.life], ['별', n < 3 ? (n < 2 ? '목숨 10부터 둘' : '목숨 18부터 셋') : '다 모음']]); { const d = STORY.DAYS[MAPN], said = (w, t) => f.append(E(`<img src="${STORY.face(w)}"><div><small>${STORY.NAME[w]}</small>${t}</div>`, 'said')); said(STORY.other(), d.pm); if (d.me) said(R3.who, d.me); } if (MAPN === 0) f.append(E('<p>모은 별로 요령을 고를 수 있어요.</p>'));
        f.append(E(`${m.day}요일로`, 'go', () => go(MAPN + 1, 'go'))); const r = E('', 'row'); r.append(E('요령 고르고 가기', '', () => { tab = 1; go(MAPN + 1, ''); }), E('이 날 다시', '', () => begin())); f.append(r);
      } else {
        const t = wk.tot, top = Object.keys(t.arms).sort((a, b) => t.arms[b] - t.arms[a])[0]; f.append(E('<p>다섯 번 모두 칼퇴했어요. 한 주 동안 수고하셨어요.</p>')); f.append(cal({ ...o, go: i => go(i, '') }, -1)); sum([['한 주 동안 막아 낸 것', t.kills.toLocaleString()], ['모은 별', wk.sum() + ' / 15'], ['가장 많이 쓴 무기', top ? ARMS[top].name : '-'], ['결재 도장으로', (t.by.ult || 0).toLocaleString()]]); const r = E('', 'row'); r.append(E('달력으로', 'on', () => go(0, '')), E('금요일 한 번 더', '', () => begin())); f.append(r);
      }
      ui.append(f);
    }
  };
})();
