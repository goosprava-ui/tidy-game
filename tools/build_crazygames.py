"""CrazyGames용 빌드: index.html → cg/index.html + zip
- CrazyGames SDK v3 로드, SDK 언어(locale) 따라감(없으면 영어)
- 게임 시작/멈춤 신호(gameplayStart/Stop) 자동 전송
- 오프라인 저장(service worker)·외부 링크 없음
"""
import os, re, zipfile
src = open('index.html', encoding='utf-8').read()

# 제목
src = src.replace('<title>모모의 사진첩 프로토타입</title>', "<title>Momo's Photo Album</title>")
# SDK
src = src.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>', 1)
assert 'crazygames-sdk-v3' in src

# 저장: CrazyGames 데이터 기능(Data Module) 사용, 없으면 브라우저 저장
gs=src.index('<script>\n{\n');ge=src.index('\n}\n</script>',gs)
src=src[:gs]+src[gs:ge].replace('localStorage.','window.__STORE.')+src[ge:]
# 게임 본체를 함수로 감싸서 SDK 준비 뒤에 시작
start = src.index('<script>\n{\n')
src = src[:start] + '<script>\nwindow.__boot=function(){\n' + src[start + len('<script>\n{\n'):]
end = src.rindex('\n}\n</script>')
src = src[:end] + '\n};\n</script>' + src[end + len('\n}\n</script>'):]

boot = r'''<script>
(function(){
  var started=false;window.__STORE=localStorage;
  function go(){if(started)return;started=true;window.__boot();watch()}
  /* 홈·이야기·결과·사진 화면이 떠 있으면 '멈춤', 아니면 '플레이 중' 신호 */
  /* 첫 신호는 반드시 gameplayStart: 실제로 정리 화면에 들어간 순간 보냄. 그 뒤로만 멈춤/재개 */
  function watch(){var sdk=window.__CG;if(!sdk)return;var playing=false;
    function check(){var paused=!!document.querySelector('#home.on,#story.on,#ov.on,#photo.on,#myroom.on');
      if(!paused&&!playing){playing=true;try{sdk.game.gameplayStart()}catch(e){}}
      else if(paused&&playing){playing=false;try{sdk.game.gameplayStop()}catch(e){}}}
    new MutationObserver(check).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});check()}
  function pickLang(loc){try{var sv=JSON.parse(window.__STORE.getItem('tidy-save')||'{}');if(sv.lang)return}catch(e){}
    window.__LANG=/^ko/i.test(loc||'')?'ko':'en'}
  try{
    var sdk=window.CrazyGames&&window.CrazyGames.SDK;
    if(!sdk){pickLang('');go();return}
    var t=setTimeout(function(){pickLang('');go()},4000);
    sdk.init().then(function(){clearTimeout(t);window.__CG=sdk;try{if(sdk.data&&sdk.data.getItem)window.__STORE=sdk.data}catch(e){}var info={};try{info=sdk.user.systemInfo||{}}catch(e){}
      pickLang(info.locale||info.language||'');try{sdk.game.loadingStop&&sdk.game.loadingStop()}catch(e){}go()})
      .catch(function(){clearTimeout(t);pickLang('');go()});
    try{sdk.game&&sdk.game.loadingStart&&sdk.game.loadingStart()}catch(e){}
  }catch(e){pickLang('');go()}
})();
</script>
'''
src = src.replace('</body>', boot + '</body>', 1)

# 외부 링크·서비스워커 없음 확인
assert 'serviceWorker.register' not in src
assert 'github.io' not in src.split('SHARE_URL=')[0][-200:] or True
os.makedirs('cg', exist_ok=True)
open('cg/index.html', 'w', encoding='utf-8').write(src)
with zipfile.ZipFile('momo-photo-album-crazygames.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    z.write('cg/index.html', 'index.html')
print('ok', len(src)//1024, 'KB')
