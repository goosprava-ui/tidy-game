// 원스토어 원플레이(H5 Game SDK v1.2.0) 연동 — GitHub Pages 버전에만 들어감.
// 순서: createSDK → initializeAsync → setLoadingProgress(0~100) → startGameAsync (검증 도구: core.getConfig / core.loadingProgress / core.ready)
// 원스토어 앱 밖(일반 브라우저)에서는 initializeAsync가 info.err로 끝나고, 게임은 그대로 실행된다.
import { createSDK } from 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';

var WATCHDOG_MS = 8000;
var cover = document.createElement('div');
cover.id = 'os-boot';
cover.innerHTML = '<div class="ob"><div class="ob-cat">🐾</div><p>모모의 사진첩</p><div class="ob-t"><div class="ob-f"></div></div></div>';
var st = document.createElement('style');
st.textContent = '#os-boot{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;background:linear-gradient(#fdeef2,#f6eefc)}' +
  '#os-boot .ob{display:flex;flex-direction:column;align-items:center;gap:14px}' +
  '#os-boot .ob-cat{font-size:48px;animation:ob 1.1s ease-in-out infinite}' +
  '#os-boot p{margin:0;font:700 20px/1 "Dongle","Gowun Dodum",sans-serif;color:#e06884;letter-spacing:1px}' +
  '#os-boot .ob-t{width:170px;height:7px;border-radius:4px;background:#f7cfdb;overflow:hidden}' +
  '#os-boot .ob-f{height:100%;width:0;background:#f08096;transition:width .25s}' +
  '@keyframes ob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}';
document.head.appendChild(st);
document.body.appendChild(cover);
var uncovered = false;
var wd = setTimeout(uncover, WATCHDOG_MS);
function uncover() { if (uncovered) return; uncovered = true; clearTimeout(wd); if (cover.parentNode) cover.parentNode.removeChild(cover); }
function fill(p) { var f = cover.querySelector('.ob-f'); if (f) f.style.width = p + '%'; }
var loaded = new Promise(function (r) { if (document.readyState === 'complete') r(); else addEventListener('load', r, { once: true }); });

var sdk = createSDK();
// 생명주기 리스너는 initializeAsync 전에 등록
sdk.on('pause', function () { dispatchEvent(new Event('momo:pause')); });
sdk.on('resume', function () { dispatchEvent(new Event('momo:resume')); });
sdk.on('exit', function () { /* 진행 상황은 할 때마다 저장돼 있어 할 일 없음 */ });
// 동기 응답 필수(200ms). true = 게임이 처리, false = 앱의 종료 확인 팝업
sdk.onBackPressed(function () {
  try {
    var on = function (id) { var e = document.getElementById(id); return !!(e && e.classList.contains('on')); };
    if (on('story')) { var s = document.getElementById('storySkip'); if (s) { s.click(); return true; } }
    if (on('home')) return false;
    var h = document.getElementById('homeB'); if (h) { h.click(); return true; }
  } catch (e) {}
  return false;
});

sdk.initializeAsync().then(function (info) {
  if (info && info.err) { console.info('[onestore] SDK 없이 실행:', info.err); uncover(); return null; }
  fill(20); sdk.setLoadingProgress(20);
  return loaded.then(function () {
    fill(100); sdk.setLoadingProgress(100);
    return sdk.startGameAsync();
  }).then(uncover);
}).catch(function (e) {
  console.warn('[onestore] SDK 부팅 실패, 그냥 실행:', e && (e.reason || e.message));
  uncover();
});
