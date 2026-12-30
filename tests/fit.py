# 手機每一頁：內容能不能一頁看完（不用往下捲）；不行的列出來
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
exec(open(str(HERE/'inv.py'),encoding='utf8').read().split('out=[];issues=[]')[0])
import json
res=[]
MEAS="""()=>{const f=document.querySelector('.foot');const ft=f?f.getBoundingClientRect().top:innerHeight;const over=document.scrollingElement.scrollHeight-innerHeight;
 const hid=[...document.querySelectorAll('.waitbox,.abar button,.anspanel,.wchips')].filter(e=>!e.closest('.foot')&&e.getBoundingClientRect().bottom>ft+2).map(e=>e.className.split(' ')[0]);return [over,[...new Set(hid)]]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n in [4,8]:
        for st,stn in [(3,'簡單'),(0,'普通'),(1,'困難')]:
            for ph,shown in [('pre',0),('answering',0),('reveal',0),('reveal',1),('post',1)]:
                for who in ['judge','player']:
                    pg=new(b,390,800);pg.evaluate(SETUP,n);pg.evaluate(STATE,{'st':st,'ph':ph,'shown':shown})
                    pg.evaluate("(w)=>{clearTimeout(animT);const f=document.getElementById('fx');if(f)f.innerHTML='';const j=S.judge;const t=w==='judge'?j:(j+1)%S.teams.length;const pid=S.teams[t].pa;botView=pid;asPlayer=true;myPid=pid;ui.sheet=null;render()}",who)
                    pg.wait_for_timeout(150);o,h=pg.evaluate(MEAS)
                    if o>4 or h:
                        tag=f'{n}人_{stn}_{ph}{shown}_{who}';res.append(f'{tag}: 多 {o}px，被擋：{h}');pg.screenshot(path=str(OUT)+f'/fit_{tag}.png')
                    pg.close()
    b.close()
print('\n'.join(res) or 'OK');print(len(res))
