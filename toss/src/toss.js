// 앱인토스 연동: 저장(Storage), 게임 로그인, 리더보드, Safe Area, 뒤로가기·종료 확인, 소리 일시정지, 분석 로그
import '@fontsource/dongle/400.css';
import '@fontsource/dongle/700.css';
import '@fontsource/gowun-dodum/400.css';
import { Storage, SafeArea, Game, getAnonymousKey, getUserKeyForGame, graniteEvent, closeView, Analytics } from '@apps-in-toss/web-framework';

const KEY = 'tidy-save';
const mem = {};
let native = false, booted = false, lastStars = -1;
const $ = (id) => document.getElementById(id);
const safe = (fn) => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); return r; } catch (e) {} };
const log = (name, params = {}) => safe(() => Analytics.log({ log_name: name, log_type: 'event', params }));

function starsOf(json) { try { const s = JSON.parse(json || '{}'); return Object.values(s.best || {}).reduce((a, b) => a + (+b || 0), 0); } catch (e) { return 0; } }

let tmr = null;
function persist() {
  clearTimeout(tmr);
  tmr = setTimeout(() => {
    const v = mem[KEY];
    if (v == null) return;
    if (native) safe(() => Storage.setItem(KEY, v)); else try { localStorage.setItem(KEY, v); } catch (e) {}
  }, 250);
}
function onSaved(v) {
  const st = starsOf(v);
  if (st > lastStars) {
    if (lastStars >= 0) log('stars_up', { stars: st });
    lastStars = st;
    if (native && st > 0) safe(() => Game.setLeaderboardScore.isSupported() && Game.setLeaderboardScore({ score: String(st) }));
  }
}
window.__STORE = {
  getItem: (k) => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); if (k === KEY) { persist(); onSaved(mem[k]); } },
  removeItem: (k) => { delete mem[k]; if (native) safe(() => Storage.removeItem(k)); else try { localStorage.removeItem(k); } catch (e) {} },
};

function withTimeout(p, ms) { return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]); }

async function load() {
  try {
    const v = await withTimeout(Promise.resolve(Storage.getItem(KEY)), 2500);
    native = true;
    if (v != null) mem[KEY] = v;
  } catch (e) {
    native = false;
    try { const v = localStorage.getItem(KEY); if (v != null) mem[KEY] = v; } catch (e2) {}
  }
  lastStars = starsOf(mem[KEY]);
}

function applySafeArea(i) {
  try { console.log('[momo] safeArea', JSON.stringify(i)); } catch (e) {}
  if (!i) return;
  const r = document.documentElement.style;
  r.setProperty('--sa-t', (i.top || 0) + 'px'); r.setProperty('--sa-b', (i.bottom || 0) + 'px');
  r.setProperty('--sa-l', (i.left || 0) + 'px'); r.setProperty('--sa-r', (i.right || 0) + 'px');
}

function confirmExit() {
  if ($('exitM')) return;
  const m = document.createElement('div');
  m.id = 'exitM';
  m.innerHTML = '<div class="exb"><p>게임을 그만할까요?</p><small>진행 상황은 저장돼요 🐾</small><div class="exr"><button id="exNo">계속하기</button><button id="exYes">그만하기</button></div></div>';
  document.body.appendChild(m);
  $('exNo').onclick = () => m.remove();
  $('exYes').onclick = () => { persistNow(); safe(() => closeView()); };
}
function persistNow() { clearTimeout(tmr); const v = mem[KEY]; if (v != null && native) safe(() => Storage.setItem(KEY, v)); }

function onBack() {
  if ($('exitM')) { $('exitM').remove(); return; }
  const on = (id) => { const e = $(id); return e && e.classList.contains('on'); };
  if (on('story') && $('storySkip')) { $('storySkip').click(); return; }
  if (on('photo')) { const b = $('phB'); if (b && b.style.visibility !== 'hidden') { b.click(); return; } }
  if (!on('home')) { $('homeB') && $('homeB').click(); return; }
  confirmExit();
}

window.__onBack = onBack;
function addRankButton() {
  try {
    if (!native || !Game.openLeaderboard.isSupported()) return;
    const box = document.querySelector('#home .hbtns');
    if (!box || $('rankB')) return;
    const b = document.createElement('button');
    b.className = 'tool lite2'; b.id = 'rankB';
    b.textContent = window.__LANG === 'en' ? '🏆 Ranking' : '🏆 순위';
    b.onclick = () => { log('open_rank'); safe(() => Game.openLeaderboard()); };
    box.insertBefore(b, box.firstChild.nextSibling);
  } catch (e) {}
}

(async () => {
  await load();
  try { applySafeArea(SafeArea.get()); SafeArea.subscribe({ onEvent: applySafeArea }); } catch (e) {}
  if (native) {
    safe(async () => {
      const fn = getAnonymousKey || getUserKeyForGame;
      const r = await fn();
      if (r && r.hash) mem['toss-user'] = r.hash;
    });
    try { graniteEvent.addEventListener('backEvent', { onEvent: onBack, onError: () => {} }); } catch (e) {}
  }
  if (!booted) { booted = true; window.__boot(); }
  addRankButton();
  log('game_open', { stars: lastStars });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { persistNow(); log('app_hidden'); } });
})();
