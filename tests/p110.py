import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
import os
import sys
exec(open(str(HERE/'shots78.py'),encoding='utf8').read().split('with sync_playwright()')[0])
P=sys.argv[1] if len(sys.argv)>1 else 'a'
NS=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '3,4,5,6,8,10').split(',')]
W=int(sys.argv[3]) if len(sys.argv)>3 else 1280
def sh(pg,n,w=600):
    pg.wait_for_timeout(w);pg.evaluate("()=>{clearTimeout(animT);fxEnd=0;const f=document.getElementById('fx');if(f)f.innerHTML=''}");pg.screenshot(path=str(OUT)+f'/{P}_{n}.png')
LOB="""(o)=>{globalThis.__ALLOWEMPTY=false;dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgSoloN',v:o.n});dispatch({type:'cfgDone'});for(let i=0;i<o.k;i++)addBot();bots=[];render();return S.cfg.soloN}"""
START="""()=>{dispatch({type:'start'});bots=[];render();return S.cfg.soloN}"""
def new(b,w=390,h=844):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
    pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    F=HTMLF;pg.goto(_pl.Path(F).resolve().as_uri());pg.evaluate("()=>localStorage.clear()");pg.goto(_pl.Path(F).resolve().as_uri());pg.wait_for_timeout(300);pg.click('text=建立遊戲');pg.wait_for_timeout(200)
    return pg
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n in NS:
        pg=new(b,W,800 if W<2000 else 1300);pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.evaluate(LOB,{'n':n,'k':n});sh(pg,f'lobby{n}')
        pg.evaluate(START);sh(pg,f'order{n}')
        pg.evaluate("()=>{dispatch({type:'ordDone'});dispatch({type:'oath'});dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'});S.ack=ackNeed();if(S.phase==='field')dispatch({type:'fieldGo'});S.ack=ackNeed();if(S.phase==='deal')dispatch({type:'stageIntro'});dispatch({type:'draw'});if(S.phase==='jintro')dispatch({type:'jdraw',force:true});S.anim=null;render()}")
        pg.evaluate("()=>{const long='最長的名字十二個字的玩家';S.players.forEach((p,i)=>{p.name=long.slice(0,12)});S.qCards=[];S.teams.forEach((t,i)=>{if(i%2)S.qCards.push({t:i,c:'swapQ'},{t:i,c:'double'},{t:i,c:'plus'})});S.teams.forEach((t,i)=>{if(i%2==0)t.hand=['swapQ','swapP','plus','double','punish']});S.stage=3;S.order[S.si]=3;S.q=0;S.phase='pre';openWindow('pre');S.win.done=S.teams.map((_,i)=>i%3==0);render()}");sh(pg,f'pre{n}')
        pg.evaluate("()=>{S.win=null;S.stage=1;S.order[S.si]=1;S.pool[1][0]={zh:'主持人會選哪一家早餐店？',fr:'x',me:true,mefr:'x',pts:3};S.q=0;S.phase='reveal';S.answers={};S.ansFrom=S.teams.map(t=>t.pa);S.teams.forEach((t,i)=>S.answers[t.pa]='沒有');S.revealed=[];S.jShown=false;render()}");sh(pg,f'reveal{n}')
        pg.close()
    pg=new(b,390,844);pg.evaluate(LOB,{'n':8,'k':8});pg.evaluate(START);sh(pg,'order8_phone')
    pg.close()
print('ERR',errs[:5])
