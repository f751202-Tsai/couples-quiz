import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
def new(b,w=390,h=844):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
    pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto(HTMLU+'?test=1');pg.evaluate("()=>localStorage.clear()");pg.goto(HTMLU+'?test=1');pg.wait_for_timeout(300);pg.click('text=建立遊戲');pg.wait_for_timeout(200)
    return pg
errs=[]
SET="""(o)=>{dispatch({type:'cfgMode',mode:o.mode});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<o.nb;i++)addBot();if(o.mode==='solo')dispatch({type:'joinSolo',pid:hostPid(),name:'炸雞',av:'a3'},true);dispatch({type:'start'});bots=[];
 S.fieldOf[0]=o.f;S.fieldUsed=[...new Set(S.fieldOf)];if(o.mode==='solo'){dispatch({type:'ordDone'});S.ack=ackNeed()}dispatch({type:'oath'});dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'})}"""
def toQ(pg):pg.evaluate("()=>{S.ack=ackNeed();dispatch({type:'fieldGo'});S.ack=ackNeed();dispatch({type:'stageIntro'});dispatch({type:'draw'});if(S.phase==='jintro'){S.jok=jWaiters();dispatch({type:'jdraw'})}S.anim=null}")
def asP(pg,js="S.teams.find((t,i)=>i!==S.judge).pa"):pg.evaluate("()=>{asPlayer=true;myPid="+js+";ui.sheet=null;ui.autoSheet=false;render();ui.sheet=null;render()}")
def sh(pg,n,w=700):pg.wait_for_timeout(w);pg.screenshot(path=f'ui60/s78_{n}.png')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=new(b);pg.on('pageerror',lambda e:errs.append(str(e)));pg.evaluate(SET,{'mode':'friend','nb':6,'f':'bet'})
    asP(pg,"S.teams[0].pa");sh(pg,'1field',1200)
    pg.evaluate("()=>{asPlayer=false;S.phase='map';render()}");pg.evaluate("()=>{asPlayer=true;myPid=S.teams[0].pa;render()}");sh(pg,'2map',1200)
    pg.evaluate("()=>{asPlayer=false;S.phase='field';render()}");toQ(pg);asP(pg,"S.teams[0].pa");pg.wait_for_timeout(3500);sh(pg,'3bet')
    pg.evaluate("()=>{ui.fview=true;render()}");sh(pg,'4modal',400)
    pg.evaluate("()=>{ui.fview=false;asPlayer=false;dispatch({type:'bet',pid:S.teams[0].pa,mode:'y'},true);dispatch({type:'bet',pid:S.teams[1].pa,mode:'n'},true);render()}");sh(pg,'h1host')
    pg.evaluate("()=>{ui.rules=true;render()}");sh(pg,'h2rules',400);pg.evaluate("()=>{ui.rOpen=3;render()}");sh(pg,'h2rules3',400);pg.evaluate("()=>{ui.rOpen=null;ui.rules=false;render()}");pg.set_viewport_size({'width':1280,'height':800});sh(pg,'h1wide',600);pg.set_viewport_size({'width':390,'height':844});pg.evaluate("()=>{ui.rules=true;render()}")
    pg.evaluate("()=>{ui.rules=false;S.teams.forEach((t,i)=>{t.base=i===1?1:0});S.phase='post';applyScores();render()}");sh(pg,'h3result',2800)
    pg.close()
    pg=new(b);pg.on('pageerror',lambda e:errs.append(str(e)));pg.evaluate(SET,{'mode':'solo','nb':4,'f':'rev'})
    pg.evaluate("()=>{S.order=[1];}");
    pg.evaluate("()=>{S.fieldOf[0]='vote';S.stage=1;S.si=0;S.order=[1,2];S.counts[1]=3}");toQ(pg)
    pg.evaluate("()=>{S.stage=1;S.teams.forEach(t=>{const a=S.answers;});S.ansFrom=S.teams.map(t=>t.pa);S.teams.forEach((t,i)=>{S.answers[t.pa]=['去買雞排','偷看隔壁','剛好路過','被冤枉','找失物'][i]});S.phase='reveal';S.jShown=true;S.teams.forEach((t,i)=>t.base=0);dispatch({type:'confirmScore'})}")
    pg.wait_for_timeout(3500);asP(pg);sh(pg,'5vote')
    pg.evaluate("()=>{asPlayer=false;render()}");sh(pg,'h4vote')
    pg.close();b.close()
print(errs)
