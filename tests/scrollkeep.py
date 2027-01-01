# 長視窗（分數、更多、規則、紀錄）：滑下去、展開段落之後，畫面重畫不能跳回最上面、不能收起來，最下面的關閉鈕要按得到（0.2_08）
import os,pathlib,sys
from playwright.sync_api import sync_playwright
H=os.environ.get('HTML') or str(pathlib.Path(__file__).resolve().parent.parent/'index_9.html')
SET="""solo=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:solo?'solo':'friend'});dispatch({type:'cfgPreset',mode:'adv'});dispatch(solo?{type:'cfgSoloN',v:8}:{type:'cfgTeams',v:4});dispatch({type:'cfgDone'});for(let i=0;i<8;i++)addBot();bots=[];dispatch({type:'start'});bots=[];mainTick=()=>{};broadcast=()=>{};checkFx=()=>{};
 asPlayer=true;myPid=S.teams[0].pa;S.phase='pre';S.win=null;S.stage=0;S.si=0;S.q=0;S.pool[0]=BANKS[S.cfg.mode][0].slice(0,3);S.log=[];for(let q=0;q<30;q++)S.log.push({k:'q',q,s:0,d:{x:'測試'}});render()}"""
JS="""([k,host])=>{asPlayer=!host;me=host?null:0;ui.sheet=null;ui.rules=ui.logOpen=ui.morePage=false;render();
 ({score:()=>handleLocal({type:'sheet',mode:'score'}),log:()=>handleLocal({type:'sheet',mode:'log'}),more:()=>handleLocal({type:'sheet',mode:'more'}),rules:()=>handleLocal({type:'rulesOpen'}),logOpen:()=>handleLocal({type:'toggleLog'})})[k]();
 const sh=()=>[...document.querySelectorAll('.sheet')].pop();if(k==='rules')[...sh().querySelectorAll('details')].slice(0,5).forEach(d=>{d.open=true});const op=()=>[...sh().querySelectorAll('details')].map(d=>+d.open).join('');
 const e=sh();e.scrollTop=99999;const a=e.scrollTop,o=op();render();render();const n=sh(),c=[...n.querySelectorAll('[data-act=sheetClose],[data-act=rulesClose],[data-act=toggleLog]')].pop(),r=c.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [a,n.scrollTop,o===op(),h===c||c.contains(h)]}"""
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for w,h in ((390,664),(360,640)):
        for solo in (1,0):
            pg=b.new_page(viewport={'width':w,'height':h});pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_());pg.goto(pathlib.Path(H).resolve().as_uri());pg.wait_for_timeout(300);pg.evaluate(SET,solo)
            for k,host in (('score',0),('log',0),('more',0),('rules',0),('logOpen',1),('rules',1)):
                try:r=pg.evaluate(JS,[k,host])
                except Exception as e:r=['錯誤',str(e).split('\n')[0][:150],False,False]
                ok=r[0]==r[1] and r[2] and r[3];bad+=not ok;print(w,'各自為營' if solo else '組隊','房主' if host else '玩家',k,'✓' if ok else '✗',r)
            pg.close()
    b.close()
print('有問題',bad);sys.exit(1 if bad else 0)
