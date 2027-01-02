# 離開畫面紅字：打字時也只有一行、輸入框不被換掉、回來就拿掉（0.2_14）。用法：HTML=../index_9.html python awaybar.py
import os,sys,pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8');bad=0
def ok(n,c):
    global bad;bad+=not c;print('✓' if c else '✗',n)
N="()=>(document.body.innerText.match(/離開畫面中/g)||[]).length"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader']);pg=b.new_page(viewport={'width':390,'height':780});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort());pg.goto(pathlib.Path(os.environ.get('HTML','../index_9.html')).resolve().as_uri());pg.wait_for_timeout(300)
    for mode in('solo','friend'):
        pg.evaluate("""m=>{LANG='zh';testMode=true;role='host';startHost(false);dispatch({type:'cfgMode',mode:m});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();bots=[];dispatch({type:'start'});testMode=false;S.cardsOn=S.jobsOn=S.fieldsOn=false;S.judge=0;S.stage=1;myPid=S.teams[1].pa;asPlayer=true;ui.draft=null;for(let i=0;i<80;i++){drawQuestion();S.anim=S.win=S.rev=null;S.phase='answering';S.jready=true;S.answers={};S.done2=[];S.timer={dur:45000,left:45000,running:false};render();if(document.querySelector('#ansIn'))break}S.awayNow=null;$('#fx').innerHTML='';render()}""",mode)
        if not pg.evaluate("()=>!!document.querySelector('#ansIn')"):ok(mode+' 有輸入框',False);continue
        pg.click('#ansIn');pg.keyboard.type('abc');away="S.teams[%d].pa"%(2 if mode=="solo" else 0)
        pg.evaluate("()=>{window.__el=document.querySelector('#ansIn');__el.setSelectionRange(1,1);window.__v=__el.value;for(let i=5;i<25;i++){S.awayNow={[%s]:i*1000};render()}}"%away)
        ok(mode+' 打字時重畫 20 次：只有一行、秒數是最新',pg.evaluate(N)==1 and pg.query_selector('[data-awaybar]') is not None and '24秒' in ''.join(pg.inner_text('[data-awaybar]').split()))
        ok(mode+' 輸入框、文字、游標都沒動',pg.evaluate("()=>__el===document.activeElement&&__v.length>=3&&__el.value===__v&&__el.selectionStart===1"))
        pg.evaluate("()=>{S.awayNow=null;render()}");ok(mode+' 回來：打字中也拿掉',pg.evaluate(N)==0)
        pg.evaluate("()=>{document.activeElement.blur();S.awayNow={[%s]:5000};render();render()}"%away);ok(mode+' 沒在打字：一行',pg.evaluate(N)==1)
        pg.evaluate("()=>{asPlayer=false;render();render()}");ok(mode+' 房主畫面：一行',pg.evaluate(N)==1)
    ok('沒有程式錯誤 '+' '.join(err[:2]),not err);b.close()
print('問題',bad);sys.exit(bad>0)
