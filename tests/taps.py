# 第一下一定要有反應（12-30）：用手機觸控、像人一樣（按鈕出現 0.42～0.8 秒後才按）把一場遊戲的粉紅大按鈕一路按到底，
# 每一下都要有反應（遊戲往下、跳確認框、跳提示都算）；另外在幾個地方真的連按兩下，只能往下走一步。
# 用法：在 tests 裡 HTML=../index_9.html python taps.py   （只跑一種：python taps.py solo）
import os as _os,pathlib as _pl,json,sys,random
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()+'?test=1'
from playwright.sync_api import sync_playwright
random.seed(int(_os.environ.get('SEED','7')))
SET="""(m)=>{const FD='__FD__';globalThis.__STT={on:true};myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:m});dispatch({type:'cfgPreset',mode:'adv'});
 try{cfgStages().forEach(s=>{S.cfg.st[s].count=1;S.cfg.st[s].countAuto=false})}catch(e){}
 if(FD)S.cfg.fields={on:true,sel:Object.fromEntries(Object.keys(FIELDS).map(k=>[k,k===FD]))};dispatch({type:'cfgDone'});for(let i=0;i<4;i++)addBot();peerOk=true;code='TEST';dispatch({type:'start'});render();
 window.__acts=[];window.__ct=[];window.__ck=0;addEventListener('click',()=>{window.__ct.push(performance.now());window.__ck=1;setTimeout(()=>window.__ck=0,0)},true);const d=dispatch;dispatch=a=>{if(window.__ck)window.__acts.push(a.type);return d(a)};
 window.__toasts=0;const tt=toast;toast=(...x)=>{window.__toasts++;return tt(...x)}}"""
BTN="""()=>{const bs=[...document.querySelectorAll('.modal [data-act=askYes],.abar button.big,.ctrl button.big')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0});
 const M=[...document.querySelectorAll('.modal button')].filter(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0&&!x.disabled}),f=a=>M.find(x=>x.dataset.act===a);/* 視窗裡要先選人的場地（學校、脫口秀）：沒選先選一個，選了按視窗裡的送出（0.2_11） */
 const b=bs.find(x=>x.dataset.act==='askYes')||(!S.school&&f('schoolPick'))||(S.talk&&S.talk.sel==null&&f('talkSel'))||f('fsGo')||f('invDone')||bs[bs.length-1];if(!b)return null;const r=b.getBoundingClientRect();const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 return {act:b.dataset.act,dis:b.disabled,txt:b.innerText.trim().replace(/\\s+/g,' ').slice(0,14),x:r.left+r.width/2,y:r.top+r.height/2,top:!!t&&(t===b||b.contains(t))}}"""
SIG="()=>JSON.stringify([S.phase,S.qi,S.stage,S.judge,(S.log||[]).length,S.ack,S.jok,S.mapStep,!!ui.ask,window.__toasts,S.school&&S.school.pid,S.talk&&S.talk.sel])"
def run(b,mode):
    c=b.new_context(viewport={'width':390,'height':800},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=c.new_page();pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(HTMLU);pg.evaluate("()=>localStorage.clear()");pg.goto(HTMLU);pg.wait_for_timeout(300)
    pg.evaluate(SET.replace('__FD__',_os.environ.get('FIELD','')),mode)  # FIELD=school 只出這個場地;pg.wait_for_timeout(300)
    cdp=c.new_cdp_session(pg)
    def tap(x,y,hold):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});pg.wait_for_timeout(hold)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    taps=0;lost=[];dbl=[];dblN=0;late=0;prev=None;seenAt=0;t=0
    while t<480000:  # 模擬 480 秒（12-30 加了職業、場地後一場變長，240 秒跑不完）
        if pg.evaluate("()=>!S||S.phase==='final'"):break  # 到結算就停（結算頁的按鈕會離開遊戲）
        bt=pg.evaluate(BTN)
        if not bt or bt['dis'] or not bt['top'] or bt['act'] in ('goHome','reset','leaveRoom','again','newGame'):pg.wait_for_timeout(60);t+=60;prev=None;continue
        k=(bt['act'],bt['txt'],pg.evaluate(SIG))
        if k!=prev:prev=k;pg.wait_for_timeout(random.randint(420,800));t+=600;continue  # 看到新按鈕：人要反應一下才按
        s0=pg.evaluate(SIG);a0=len(pg.evaluate("()=>window.__acts"))
        double=bt['act']!='askYes' and taps%4==2  # 每 4 下有 1 次真的連按兩下
        tap(bt['x'],bt['y'],random.randint(50,160))
        if double:pg.wait_for_timeout(random.randint(90,180));tap(bt['x'],bt['y'],random.randint(40,90));dblN+=1
        taps+=1;ok=False
        for _ in range(30):
            pg.wait_for_timeout(50);t+=50
            if pg.evaluate(SIG)!=s0:ok=True;break
        if not ok:lost.append(f"{json.loads(s0)[0]}：按「{bt['txt']}」（{bt['act']}）沒反應")
        elif double:
            pg.wait_for_timeout(700);t+=700
            acts=pg.evaluate("()=>window.__acts")[a0:]
            mine=acts  # 只記點擊送出的動作
            g=pg.evaluate("()=>{const c=window.__ct;return c[c.length-1]-c[c.length-2]}")  # 兩下真正隔多久：電腦忙的時候第二下會晚按，超過 0.4 秒就不算連按（跟遊戲的規則一樣：新畫面出現 0.4 秒內才擋，0.2_12 從 0.6 改）
            if g>400:dblN-=1;late+=1
            elif len(mine)>1:dbl.append(f"{json.loads(s0)[0]}：連按兩下「{bt['txt']}」走了 {len(mine)} 步 {mine}（隔 {g:.0f} 毫秒）")
        prev=None
    if late:print(f'   （{late} 次連按因為電腦忙、隔太久，不算）')
    end=pg.evaluate("()=>S?S.phase:'(沒有遊戲)'");c.close()
    return taps,lost,dbl,dblN,end
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);bad=0
    for mode in (sys.argv[1:] or ['solo','friend']):
        taps,lost,dbl,dblN,end=run(b,mode)
        print(f"{mode}：點了 {taps} 下（其中連按兩下 {dblN} 次），最後停在 {end}；沒反應 {len(lost)}，連按走兩步 {len(dbl)}")
        for x in lost+dbl:print('  ',x)
        if end!='final':print('   沒有跑到結算');bad+=1
        bad+=len(lost)+len(dbl)
    b.close()
    print('問題',bad)
    sys.exit(1 if bad else 0)
