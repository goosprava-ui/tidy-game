"""앱인토스용 빌드: tidy/index.html → toss/index.html (vite 소스)"""
src=open('/home/claude/tidy/index.html',encoding='utf-8').read()
src=src.replace('<title>모모의 사진첩 프로토타입</title>','<title>모모의 사진첩</title>')
# 구글 폰트(외부) 제거 → 번들 폰트
import re
src=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">\n?','',src)
src=re.sub(r'<link href="https://fonts.googleapis.com/[^"]*" rel="stylesheet">\n?','',src)
assert 'googleapis' not in src
# 저장소 교체 + 본체를 __boot로
gs=src.index('<script>\n{\n');ge=src.index('\n}\n</script>',gs)
body=src[gs:ge].replace('localStorage.','window.__STORE.')
# 백그라운드 전환 시 소리 멈춤
body+="\ndocument.addEventListener('visibilitychange',()=>{try{if(!ac)return;if(document.hidden)ac.suspend();else ac.resume()}catch(e){}});"
src=src[:gs]+body+src[ge:]
src=src.replace('<script>\n{\n','<script>\nwindow.__boot=function(){\n',1)
end=src.rindex('\n}\n</script>');src=src[:end]+'\n};\n</script>'+src[end+len('\n}\n</script>'):]
# Safe Area (SDK 값 우선, 없으면 env)
css='''<style>
.app{padding-top:calc(max(var(--sa-t,0px),env(safe-area-inset-top),44px) + 60px)!important;padding-bottom:calc(max(var(--sa-b,0px),env(safe-area-inset-bottom)) + 10px)!important;padding-left:calc(var(--sa-l,env(safe-area-inset-left)) + 10px)!important;padding-right:calc(var(--sa-r,env(safe-area-inset-right)) + 10px)!important}
#exitM{position:fixed;inset:0;z-index:99999;background:rgba(60,40,50,.35);display:flex;align-items:center;justify-content:center}
#exitM .exb{background:#fff;border-radius:22px;padding:22px 22px 16px;width:min(300px,84vw);text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.18);font-family:'Gowun Dodum',sans-serif;color:#5b4652}
#exitM p{margin:4px 0 6px;font-size:18px;font-weight:700}#exitM small{color:#8a6f7c}
#exitM .exr{display:flex;gap:10px;margin-top:16px}#exitM button{flex:1;border:0;border-radius:14px;padding:12px;font:inherit;font-size:16px;cursor:pointer}
#exNo{background:#f6e7ec;color:#5b4652}#exYes{background:#f08096;color:#fff}
</style>
'''
src=src.replace('</head>',css+'</head>',1)
src=src.replace('</body>','<script type="module" src="/src/toss.js"></script>\n</body>',1)
assert 'serviceWorker' not in src
open('/home/claude/toss/index.html','w',encoding='utf-8').write(src)
print('ok',len(src)//1024,'KB')
