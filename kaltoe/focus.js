(function () {
  'use strict';
  const box = document.createElement('div'); box.id = 'ui2'; document.body.append(box); const mk = c => { const d = document.createElement('div'); d.className = c; d.style.display = 'none'; box.append(d); return d; };
  const step = mk('step'), foc = mk('foc'), tip = mk('tip'), F = window.FOCUS = { el: { step, foc, tip } }; let downT = -1, keyT = -1, fullKey = '', fullAt = 0;
  const pc = (d, x, y) => { d.style.left = x / 19.2 + '%'; d.style.top = y / 10.8 + '%'; }, html = (d, h) => { if (d.H !== h) { d.H = h; d.innerHTML = h; } };
  addEventListener('pointerdown', () => { downT = performance.now(); }, true); addEventListener('keydown', e => { if (!e.repeat) keyT = performance.now(); }, true);
  F.full = k => { if (k !== fullKey) { fullKey = k; fullAt = performance.now(); } };
  F.ok = (el, e) => !el.closest('.full') || !e || !e.isTrusted || (e.detail ? downT : keyT) > fullAt + 400;
  F.step = (at, text) => { step.style.display = at ? '' : 'none'; if (at) { pc(step, at.x, at.y); html(step, `<b>${text}</b><i></i>`); } };
  F.ring = (at, r = 46) => { foc.style.display = at ? '' : 'none'; if (at) { pc(foc, at.x, at.y); foc.style.width = foc.style.height = r / 9.6 + '%'; foc.style.height = 'auto'; } };
  F.tip = (at, h) => { tip.style.display = at ? '' : 'none'; if (at) { html(tip, h); pc(tip, Math.max(215, Math.min(1705, at.x)), at.y); tip.style.transform = at.y < 330 ? 'translate(-50%,2.6em)' : 'translate(-50%,-100%)'; } };
  const on = () => !!document.fullscreenElement, keep = v => { try { sessionStorage.setItem('kaltoe_fs', v ? 1 : ''); } catch (e) {} }; let leaving = false; addEventListener('beforeunload', () => { leaving = true; });
  const fail = () => { if (document.getElementById('nofs')) return; const d = document.createElement('div'); d.id = 'nofs'; d.innerHTML = '<p>전체화면 불가<br></p>'; const a = document.createElement('button'), b = document.createElement('button'); a.textContent = '새 창'; b.textContent = '닫기'; a.onclick = () => { window.open(location.href, '_blank'); d.remove(); }; b.onclick = () => d.remove(); d.append(a, b); document.body.append(d); };
  F.toggle = () => { if (on()) { keep(0); document.exitFullscreen(); return; } if (!document.fullscreenEnabled) { fail(); return; } document.documentElement.requestFullscreen().then(() => keep(1), fail); };
  const lab = () => on() ? '전체화면 끄기 (F)' : '전체화면 (F)'; F.btn = E => { const b = E(lab(), 'fs', F.toggle); return b; };
  document.addEventListener('fullscreenchange', () => { if (!on() && !leaving) keep(0); document.querySelectorAll('.fs').forEach(b => { b.textContent = lab(); }); });
  let want = ''; try { want = sessionStorage.getItem('kaltoe_fs'); } catch (e) {} if (want) { let left = 6; const again = e => { if (on() || !left-- || !document.fullscreenEnabled) { removeEventListener('pointerup', again, true); return; } if (e.target.closest && e.target.closest('.fs')) { left = 0; return; } document.documentElement.requestFullscreen().then(() => { left = 0; }, () => {}); }; addEventListener('pointerup', again, true); }
  addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey) F.toggle(); });
})();
