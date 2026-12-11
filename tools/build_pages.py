"""tidy/index.html → tidy-game/index.html (PWA + 원스토어 원플레이 SDK)"""
src=open('/home/claude/tidy/index.html',encoding='utf-8').read()
cur=open('/home/claude/tidy-game/index.html',encoding='utf-8').read()
lines=cur.split('\n')
head='\n'.join(lines[5:12]); assert 'manifest' in head
sw=[l for l in lines if 'serviceWorker' in l][0]
boot=open('/home/claude/tidy-game/tools/onestore-boot.js',encoding='utf-8').read()
t=src.replace('<title>모모의 사진첩 프로토타입</title>',head,1)
t=t.replace('</head>','<script type="module">\n'+boot+'\n</script>\n</head>',1)
t=t.replace('</script>\n</body>','</script>\n'+sw+'\n</body>',1)
assert 'h5sdk.onestore.net' in t and 'sw.js' in t
open('/home/claude/tidy-game/index.html','w',encoding='utf-8').write(t);print('ok',len(t))
