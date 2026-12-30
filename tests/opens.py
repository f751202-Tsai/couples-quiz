# 新畫面有沒有被擋住（12-30）：在各種畫面把「最上面那層」看得到的按鈕都點一遍（再往裡點一層），
# 按了以後如果開出新的一層（視窗、整頁、QR…），新的一層要在最上面看得到；
# 按了 ui 有變、畫面卻一模一樣（沒畫出來）也算問題。
# 用法：在 tests 裡 HTML=../index_9.html python opens.py
import os as _os,pathlib as _pl,json,sys
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()+'?test=1'
from playwright.sync_api import sync_playwright
# 會離開房間、清資料、下載、真的開始遊戲的按鈕不點（S 有變的按鈕本來就會跳過並還原）
SKIP={'titleTap','goHome','leaveRoom','clearData','retryRoom','histImg','histTxt','dlStats','reset','resetConfirm','lang','autoRun','botAdd','botDel','testMode'}
# 最上面那層看得到、按得到的按鈕
BTNS="""(skip)=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth};
 const out=[];document.querySelectorAll('[data-act]').forEach((e,i)=>{if(!vis(e)||skip.includes(e.dataset.act)||e.closest('.testbar,.tbar,#testbar'))return;const r=e.getBoundingClientRect();
  const t=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));if(!t||!(e===t||e.contains(t)||t.contains(e)))return;
  out.push({i,a:e.dataset.act,k:[e.dataset.act,e.dataset.mode||'',e.dataset.card||'',e.dataset.v||'',(e.innerText||'').trim().slice(0,12)].join('|')})});return out}"""
# 畫面上所有固定位置的層（視窗、整頁…）
LAYERS="""()=>{const o=[];document.querySelectorAll('body *').forEach(e=>{const c=getComputedStyle(e);if(c.position!=='fixed'||c.display==='none'||c.visibility==='hidden')return;const r=e.getBoundingClientRect();if(r.width<60||r.height<60)return;o.push((e.className&&e.className.baseVal===undefined?e.className:'')+'#'+(e.innerText||'').trim().slice(0,30))});return o}"""
SNAP="()=>JSON.stringify({S:typeof S!=='undefined'?S:null,ui:typeof ui!=='undefined'?ui:null})"
STATE="()=>JSON.stringify([typeof S!=='undefined'?S:null,role,asPlayer,myPid,typeof botView!=='undefined'?botView:null])"
UI="()=>JSON.stringify(typeof ui!=='undefined'?ui:null)"
RESTORE="(j)=>{const o=JSON.parse(j);S=o.S;Object.keys(ui).forEach(k=>delete ui[k]);Object.assign(ui,o.ui||{});render()}"
ONTOP="""(sig)=>{const L=[];document.querySelectorAll('body *').forEach(e=>{const c=getComputedStyle(e);if(c.position!=='fixed'||c.display==='none')return;const r=e.getBoundingClientRect();if(r.width<60||r.height<60)return;
  const s=(e.className&&e.className.baseVal===undefined?e.className:'')+'#'+(e.innerText||'').trim().slice(0,30);if(sig.includes(s))L.push(e)});
 const bad=[];L.forEach(e=>{const b=e.querySelector('.sheet,.pcardx,.cardbig,h2,h3,button')||e;const r=b.getBoundingClientRect();const x=Math.min(innerWidth-2,Math.max(1,r.left+Math.min(r.width/2,60))),y=Math.min(innerHeight-2,Math.max(1,r.top+Math.min(r.height/2,30)));
  const t=document.elementFromPoint(x,y);if(t&&t.closest('#testbar'))return;/* 測試模式的測試列不算 */if(!t||!(e.contains(t)))bad.push((e.className||e.tagName)+' 被 '+(t?(t.className||t.tagName):'無')+' 擋住')});return bad}"""
probs=[];seen=set();clicks=0
def clickKey(pg,k):
    for b in pg.evaluate(BTNS,list(SKIP)):
        if b['k']==k:pg.evaluate("(i)=>{const e=document.querySelectorAll('[data-act]')[i];if(e)e.click()}",b['i']);pg.wait_for_timeout(150);return True
    return False
def fresh(pg,setup,trail):
    pg.goto(HTMLU);pg.evaluate("()=>localStorage.clear()");pg.goto(HTMLU);pg.wait_for_timeout(300);setup(pg);pg.wait_for_timeout(250)
    pg.evaluate("()=>{try{stopFx()}catch(e){}}");pg.wait_for_timeout(100)  # 抽題這類動畫會蓋住整個畫面：停掉再點
    for k in trail:clickKey(pg,k)
def walk(pg,label,setup,depth,trail):
    global clicks
    base=pg.evaluate(SNAP);html0=pg.evaluate("()=>document.body.innerHTML");lay0=pg.evaluate(LAYERS);s0=pg.evaluate(STATE);u0=pg.evaluate(UI)
    for b in pg.evaluate(BTNS,list(SKIP)):
        key=label+'|'+'>'.join(trail)+'|'+b['k']
        if key in seen:continue
        seen.add(key);dirty=False
        try:
            html0=pg.evaluate("()=>document.body.innerHTML");lay0=pg.evaluate(LAYERS);u0=pg.evaluate(UI)  # 每次點之前重記（音效、分享開關這類全域設定還原不回來）
            if not clickKey(pg,b['k']):continue
            clicks+=1
            if _os.environ.get('DBG'):print(label,'>'.join(trail),b['k'].replace('\n',' '),flush=True)
            if pg.evaluate(STATE)!=s0:dirty=True;continue  # 改了遊戲狀態或角色：不是開畫面的按鈕
            u1=pg.evaluate(UI);html1=pg.evaluate("()=>document.body.innerHTML")
            if u1!=u0 and html1==html0:probs.append(f'{label}：{" > ".join(trail+[b["k"]])} 按了沒畫出來（ui 有變、畫面沒變）')
            lay1=pg.evaluate(LAYERS);new=[x for x in lay1 if x not in lay0]
            if new:
                bad=pg.evaluate(ONTOP,new)
                if len(bad)<len(new):bad=[]  # 新開的層裡有一層在最上面就好（例如原本的層重畫後被新視窗蓋住是對的）
                for x in bad:probs.append(f'{label}：{" > ".join(trail+[b["k"]])} 新的一層{x}')
                if depth<2 and not bad:walk(pg,label,setup,depth+1,trail+[b['k']])
        except Exception as e:probs.append(f'{label}：{b["k"]} 出錯 {str(e)[:160]}');dirty=True
        finally:
            try:
                if dirty:raise Exception
                pg.evaluate(RESTORE,base);pg.wait_for_timeout(60)
                if pg.evaluate(STATE)!=s0:raise Exception
            except Exception:fresh(pg,setup,trail)
SC={
 '首頁':"()=>{}",
 '房間設置':"()=>{document.querySelector('[data-act=\"newGame\"],[data-act=\"hostStart\"]')}",
 '組隊大廳房主':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'friend'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});peerOk=true;code='TEST';render()}",
 '各自為營大廳房主':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});peerOk=true;code='TEST';render()}",
 '各自為營大廳玩家':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<3;i++)addBot();bots=[];peerOk=true;code='TEST';asPlayer=true;myPid=S.teams[0].pa;render()}",
 '組隊大廳玩家':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'friend'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();bots=[];peerOk=true;code='TEST';asPlayer=true;myPid=S.teams[0].pa;render()}",
 '遊戲中房主':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();dispatch({type:'start'});bots=[];dispatch({type:'ordDone'});dispatch({type:'oath'});S.log.push({k:'x',d:{}});peerOk=true;code='TEST';render()}",
 '遊戲中玩家':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'friend'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();dispatch({type:'start'});bots=[];dispatch({type:'oath'});S.log.push({k:'x',d:{}});peerOk=true;code='TEST';asPlayer=true;myPid=S.teams[0].pa;render()}",
 '出卡前房主各自為營':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();dispatch({type:'start'});bots=[];for(let k=0;k<60&&S.phase!=='answering';k++){try{S.ack=typeof ackNeed==='function'?ackNeed():S.ack}catch(e){}if(S.phase==='jintro'){try{S.jok=jWaiters()}catch(e){}}for(const t of ['ordDone','oath','deal','mapNext','jobEnd','jobGo','fieldGo','stageIntro','draw','jdraw','startAnswer'])if(S.phase!=='answering')try{dispatch({type:t})}catch(e){}}S.anim=null;S.log.push({k:'x',d:{}});peerOk=true;code='TEST';render()}",
 '出卡前玩家各自為營':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();dispatch({type:'start'});bots=[];for(let k=0;k<60&&S.phase!=='answering';k++){try{S.ack=typeof ackNeed==='function'?ackNeed():S.ack}catch(e){}if(S.phase==='jintro'){try{S.jok=jWaiters()}catch(e){}}for(const t of ['ordDone','oath','deal','mapNext','jobEnd','jobGo','fieldGo','stageIntro','draw','jdraw','startAnswer'])if(S.phase!=='answering')try{dispatch({type:t})}catch(e){}}S.anim=null;S.log.push({k:'x',d:{}});peerOk=true;code='TEST';asPlayer=true;myPid=S.teams[(S.judge+1)%S.teams.length].pa;render()}",
 '出卡前房主組隊':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'friend'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();dispatch({type:'start'});bots=[];for(let k=0;k<60&&S.phase!=='answering';k++){try{S.ack=typeof ackNeed==='function'?ackNeed():S.ack}catch(e){}if(S.phase==='jintro'){try{S.jok=jWaiters()}catch(e){}}for(const t of ['ordDone','oath','deal','mapNext','jobEnd','jobGo','fieldGo','stageIntro','draw','jdraw','startAnswer'])if(S.phase!=='answering')try{dispatch({type:t})}catch(e){}}S.anim=null;S.log.push({k:'x',d:{}});peerOk=true;code='TEST';render()}",
 '出卡前玩家組隊':"()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'friend'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();dispatch({type:'start'});bots=[];for(let k=0;k<60&&S.phase!=='answering';k++){try{S.ack=typeof ackNeed==='function'?ackNeed():S.ack}catch(e){}if(S.phase==='jintro'){try{S.jok=jWaiters()}catch(e){}}for(const t of ['ordDone','oath','deal','mapNext','jobEnd','jobGo','fieldGo','stageIntro','draw','jdraw','startAnswer'])if(S.phase!=='answering')try{dispatch({type:t})}catch(e){}}S.anim=null;S.log.push({k:'x',d:{}});peerOk=true;code='TEST';asPlayer=true;myPid=S.teams[(S.judge+1)%S.teams.length].pa;render()}",
}
def mk(name,js):
    def f(pg):
        if name=='房間設置':pg.click('text=建立遊戲');pg.wait_for_timeout(200)
        else:pg.evaluate(js)
    return f
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h,dev in [(1280,800,'電腦'),(390,844,'手機')]:
        for name,js in SC.items():
            if len(sys.argv)>1 and sys.argv[1] not in name:continue
            pg=b.new_page(viewport={'width':w,'height':h})
            errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
            st=mk(name,js);fresh(pg,st,[])
            ph=pg.evaluate("()=>typeof S!=='undefined'&&S?S.phase:''");walk(pg,f'{dev} {name}（{ph}）',st,1,[])
            for e in sorted(set(errs)):probs.append(f'{dev} {name}：JS 錯誤 {e[:150]}')
            pg.close()
    b.close()
print('\n'.join(probs) or 'OK');print('點了',clicks,'個按鈕；',len(probs),'個問題')
