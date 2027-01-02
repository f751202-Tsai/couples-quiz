# 離開畫面：手機切走當下不通知，回來滿 3 秒才送出秒數；斷線時等連上才送；房主畫面才跳警報（0.2_15）。用法：HTML=../index_9.html python away.py
import os,sys,pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8');bad=0
def ok(n,c):
    global bad;bad+=not c;print('✓' if c else '✗',n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader']);pg=b.new_page(viewport={'width':1280,'height':760});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort());pg.goto(pathlib.Path(os.environ.get('HTML','../index_9.html')).resolve().as_uri());pg.wait_for_timeout(300)
    pg.evaluate("""()=>{LANG='zh';testMode=true;role='host';startHost(false);dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();bots=[];dispatch({type:'start'});testMode=false;S.cardsOn=S.jobsOn=S.fieldsOn=false;S.judge=0;S.stage=1;drawQuestion();S.anim=S.win=S.rev=null;S.phase='answering';S.jready=true;S.answers={};S.done2=[];S.timer={dur:45000,left:45000,running:false};$('#fx').innerHTML='';render();
     window.__hp=myPid;window.__out=[];window.__vis=v=>{Object.defineProperty(document,'visibilityState',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))};
     window.__ph=(open)=>{role='client';myPid=S.teams[1].pa;refreshMe();conn={open,send:m=>__out.push(typeof m==='string'?JSON.parse(m):m)}}}""")
    sent="()=>JSON.stringify(__out.filter(x=>JSON.stringify(x).includes('away')))"
    pg.evaluate("()=>{__ph(true);__vis('hidden')}");ok('切走當下：什麼都沒送',pg.evaluate(sent)=='[]')
    pg.wait_for_timeout(1000);pg.evaluate("()=>__vis('visible')");ok('1 秒回來：不送',pg.evaluate(sent)=='[]')
    pg.evaluate("()=>{__ph(false);__vis('hidden')}");pg.wait_for_timeout(4000);pg.evaluate("()=>__vis('visible')");ok('4 秒回來但斷線：先留著',pg.evaluate(sent)=='[]')
    pg.evaluate("()=>{__ph(true);flushAway()}");x=pg.evaluate(sent);ok('連上才送，秒數是手機算的 4 秒 '+x[:120],x.count('"away"')==1 and '"sec":4' in x)
    pg.evaluate("()=>{const a=S.teams[1].pa;role='host';conn=null;myPid=__hp;dispatch({type:'away',sec:4,pid:a},true);render()}");pg.wait_for_timeout(700)
    t=pg.inner_text('body');ok('房主畫面跳警報、寫離開遊戲畫面 4 秒','離開畫面警報' in t and '離開遊戲畫面 4 秒' in t.replace('\xa0',' '))
    if os.environ.get('SHOT'):pg.screenshot(path=os.environ['SHOT'])
    ok('沒有程式錯誤 '+' '.join(err[:2]),not err);b.close()
print('問題',bad);sys.exit(bad>0)
