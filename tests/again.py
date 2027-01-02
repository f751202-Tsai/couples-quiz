# 再玩一次後，房主要按得到「回到設定」，設定後開得了下一場（0.2_17）。用法：HTML=../index_9.html python again.py
import os,sys,pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8');bad=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader'])
    for m in('solo','friend','couple'):
        for w,h in((1280,800),(390,780)):
            for ap in(0,1):
                er=[];pg=b.new_page(viewport={'width':w,'height':h});pg.on('pageerror',lambda e:er.append(str(e)[:150]));pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort());pg.goto(pathlib.Path(os.environ.get('HTML','../index_9.html')).resolve().as_uri());pg.wait_for_timeout(200)
                pg.evaluate("""([m,ap])=>{LANG='zh';testMode=true;role='host';startHost(false);dispatch({type:'cfgMode',mode:m});dispatch({type:'cfgDone'});const hp=hostPid();myName='房主';
                  if(m==='solo')dispatch({type:'joinSolo',pid:hp,name:'房主',av:'a1'},true);else dispatch({type:'joinSlot',pid:hp,team:0,slot:'a',name:'房主',av:'a1'},true);for(let i=0;i<6;i++)addBot();bots=[];dispatch({type:'start'});testMode=false;S.phase='final';S.anim=null;asPlayer=!!ap;myPid=hp;refreshMe();$('#fx').innerHTML='';render()}""",[m,ap]);pg.wait_for_timeout(500)
                r='OK'
                try:
                    pg.click('[data-act=again]',timeout=2000);pg.click('[data-act=askYes]',timeout=2000);pg.wait_for_timeout(700)
                    seat=pg.evaluate("()=>[S.phase,!!slotOf(hostPid())]");pg.click('[data-act=backCfg]',timeout=2000);pg.wait_for_timeout(500);ph=pg.evaluate("()=>[S.phase,!!document.querySelector('.roomset')]")
                    if seat!=['lobby',True] or ph!=['config',True]:r=f'沒回到設定 {seat} {ph}'
                    else:
                        pg.evaluate("()=>{dispatch({type:'cfgDone'});dispatch({type:'start'})}");x=pg.evaluate('()=>S.phase')
                        if x!='intro':r='設定完開不了 '+x
                except Exception as e:r='按不到 '+str(e).split('\n')[0]
                if er:r+=' '+er[0]
                bad+=r!='OK';print(m,w,'玩家畫面' if ap else '房主畫面',r);pg.close()
    b.close()
print('問題',bad);sys.exit(bad>0)
