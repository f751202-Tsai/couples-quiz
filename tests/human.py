# 真人模擬：房主用「我也要玩」當一位玩家，只按畫面上看得到、沒變灰的按鈕；其他位置是機器人。
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
# 畫面 60 秒（模擬時間）沒有任何進展就算「卡住」，截圖並記下畫面上的字。
import sys,json,random
from playwright.sync_api import sync_playwright
import os
F=HTMLF;O=str(OUT)+'/'
HUMAN=r"""()=>{
 const vis=e=>{if(!e||e.disabled)return false;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&s.pointerEvents!=='none'};
 const bad=document.querySelector('.vbadge');if(role==='host'&&slotOf(hostPid())&&!['config','lobby'].includes(S.phase)&&!(bad&&vis(bad)))return 'NO_BADGE';/* 12-27：大廳不顯示徽章 */
 document.querySelectorAll('textarea,input:not([type]),input[type=text]').forEach(e=>{if(vis(e)&&!e.value&&e.id!=='botView'){e.value='珍奶'+Math.floor(Math.random()*3);e.dispatchEvent(new Event('input',{bubbles:true}))}});
 const skip=new Set(['undo','goHome','pause','resume','moreOpen','moreClose','hostView','playMe','ordEdit','editName','toggleLog','showQR','delBot','addBot','lrOpen','reset','backCfg','leaveSlot','tabs','sheet','sheetClose','cview','cardView','fieldView','zoomPid','zoomMine','zoomImg','zoomAns','viewImg','upAv','upQImg','proxyOpen','ynForceEnd','ynCancel','kingForceEnd','skipFx','rulesOpen','langOpen','titleTap','profOpen','qImg','ynStart','kingStart','reopenWin','swapRoles','tnEdit','switchMe','leaveSpec','pickSpec','slLeave','leaveRoom','reclaimOpen','reclaimClose','bUndo','bReject']);
 if(asPlayer&&(/目前在等[\s\S]{0,40}房主：/.test(document.body.innerText)||/房主 …/.test((document.querySelector('.waitbox')||{}).innerText||''))&&Math.random()<.5){bad.click();return 'badge→房主'}
 const all=[...document.querySelectorAll('[data-act]')].filter(vis).filter(b=>(!skip.has(b.dataset.act)||(b.dataset.act==='sheet'&&b.classList.contains('hot'))||(b.dataset.act==='cardView'&&b.classList.contains('live')))&&!(b.closest('header')));/* 卡片欄亮框「可以用卡」、亮著的卡：真人會去點（占卜師 12-25 改成從卡片欄用） */
 const inModal=all.filter(b=>b.closest('.modal'));
 const big=all.filter(b=>b.classList.contains('big')&&!b.classList.contains('ghost'));
 const pool=inModal.length?inModal:big.length&&Math.random()<.6?big:all;
 {const wb=document.querySelector('.waitbox');if(asPlayer&&wb&&/(^|\s)我(\s|：|…|$)/.test(wb.innerText)&&!all.length){window.__wm=(window.__wm||0)+1;if(window.__wm===6)return 'NOWAIT:等我但沒按鈕:'+S.phase+':'+wb.innerText.replace(/\n/g,' ').slice(0,80)}else window.__wm=0}
 if(asPlayer&&!all.length&&!document.querySelector('.waitbox,.wtimer,.timer,#fx .ov,.fx-title,.acked')&&!['final'].includes(S.phase)){window.__nw=(window.__nw||0)+1;if(window.__nw===6)return 'NOWAIT:'+S.phase+':'+(document.querySelector('main,.client')||document.body).innerText.slice(0,120).replace(/\n/g,' ')}else window.__nw=0;
 if(!pool.length||(!asPlayer&&Math.random()<.3)){if(window.__idle=(window.__idle||0)+1,window.__idle>3){window.__idle=0;bad.click();return 'badge'}return ''}window.__idle=0;const b=pool[Math.floor(Math.random()*pool.length)];b.click();return b.dataset.act}"""
# 隨時亂看（0.2_08）：任何時候都可能打開分數、紀錄、更多、規則，看一下子或看很久才關。
# 看的時候拿掉視窗比對後面：冒出「打開前沒有的、要按的按鈕」卻沒自動跳出來 → 沒通知到；動畫、提示條被視窗蓋住、打到一半的答案不見、關不掉也算問題
PEEK=r"""()=>{const P=window.__pk=window.__pk||{n:0,auto:0,bad:[],kinds:{}};const vis=e=>{if(!e||e.disabled)return false;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&s.pointerEvents!=='none'};
 const KEYS=['rules','logOpen','morePage'],on=()=>!!(ui.rules||ui.logOpen||ui.morePage||['score','log','more'].includes(ui.sheet));
 const hit=e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!h&&(h===e||e.contains(h))};
 const IGN=new Set(['undo','goHome','pause','resume','moreOpen','moreClose','hostView','playMe','toggleLog','showQR','sheetClose','cview','cardView','fieldView','jobView','jobInfo','zoomPid','zoomMine','zoomImg','zoomAns','viewImg','rulesOpen','rulesClose','langOpen','profOpen','qImg','cinfo','skipFx','ynForceEnd','kingForceEnd','proxyOpen','reopenWin','editName','lrOpen','tabs']);
 const ADV=new Set(['next','nextStage','draw','deal','mapNext','stageIntro','fieldGo','jobGo','oath','fsGo','spSkip','genDone','ordEdit']);/* 推進用的按鈕：關掉就看得到，不算漏通知 */
 const btns=()=>[...document.querySelectorAll('[data-act]')].filter(vis).filter(b=>b.dataset.act==='sheet'?b.classList.contains('hot')&&b.dataset.mode==='cards':!IGN.has(b.dataset.act)).map(b=>[b.dataset.act,b.dataset.team||'',b.dataset.mode||'',b.dataset.card||''].join('/'));
 const under=()=>{const U=ui,T0=[...document.querySelectorAll('.sheet')].map(e=>e.scrollTop);ui={...U};KEYS.forEach(k=>ui[k]=false);if(['score','log','more'].includes(ui.sheet))ui.sheet=null;render();const H=!asPlayer;let x;if(H){asPlayer=true;myPid=hostPid()}render();x=btns().filter(k=>!ADV.has(k.split('/')[0]));if(H){asPlayer=false;me=null}ui=U;render();/* 這裡自己把視窗拿掉又放回來：位置放回去、不重播滑入動畫，不然會誤報 */[...document.querySelectorAll('.sheet')].forEach((e,i)=>{e.classList.add('still');const m=e.closest('.modal');if(m)m.classList.add('still');if(T0[i])e.scrollTop=T0[i]});return x};
 const where=()=>S.phase+(S.stage!=null?'/關'+S.stage:'')+(asPlayer?'/玩家':'/房主');const say=x=>{if(!P.bad.includes(x))P.bad.push(x)};
 const draft=()=>{const a=document.querySelector('#ansIn');if(P.draft&&a&&S.phase==='answering'&&P.q===S.qNum+'/'+S.undoN&&a.value!==P.draft)say('打到一半的答案不見：'+where());P.draft=null};
 if(['config','lobby','final'].includes(S.phase)){P.open=false;return ''}
 if(P.open){
  if(!on()){P.open=false;P.auto++;draft();return 'auto'}
  const nw=under().filter(x=>!P.base.includes(x));if(nw.length){say('要按的沒跳出來：'+where()+' 正在看'+P.kind+' 後面多了 '+[...new Set(nw)].slice(0,4).join('、'));P.base.push(...nw)}
  const mz=Math.max(0,...[...document.querySelectorAll('.modal,.qr-ov,.bigov')].filter(e=>e.getBoundingClientRect().width>0&&!e.closest('#fx')).map(e=>+getComputedStyle(e).zIndex||0));
  const fx=document.querySelector('#fx');if(fx&&fx.querySelector('.fx-ov,.draw-ov')&&(+getComputedStyle(fx.querySelector('.fx-ov,.draw-ov')).zIndex||+getComputedStyle(fx).zIndex||0)<mz&&(+getComputedStyle(fx).zIndex||0)<mz)say('動畫被視窗蓋住：'+where()+' '+P.kind);
  const to=document.querySelector('#toast');if(to&&to.classList.contains('show')&&(+getComputedStyle(to).zIndex||0)<mz)say('提示條被蓋住：'+where()+' '+P.kind);
  /* 長視窗滑到最下面，重畫後不能自己跳回上面 */const sh=[...document.querySelectorAll('.sheet')].filter(e=>e.scrollHeight>e.clientHeight+8).pop(),sk=sh&&sh.scrollHeight+P.kind;if(sh){if(P.sk===sk&&P.st>0&&sh.scrollTop<P.st-4)say('滑下去又跳回上面：'+where()+' '+P.kind);sh.scrollTop=9999;P.sk=sk;P.st=sh.scrollTop}else P.sk=null;
  if(--P.left>0)return 'look';
  const act=ui.rules?'rulesClose':ui.logOpen?'toggleLog':ui.morePage?'moreClose':'sheetClose',c=[...document.querySelectorAll(`[data-act="${act}"]`)].filter(vis).find(e=>{e.scrollIntoView({block:'nearest'});return hit(e)});/* 分數表長時關閉鈕在最下面，真人會往下滑 */
  if(c)c.click();if(!on()){P.open=false;draft();return 'close'}if(fx&&fx.querySelector('.fx-ov,.draw-ov')){P.try=0;return 'look'}/* 動畫播放中本來就按不到 */if(++P.try>12){say('關不掉：'+where()+' '+P.kind+(c?' 按了沒用':' 找不到能按的關閉鈕，擋住的是 '+[...document.querySelectorAll(`[data-act="${act}"]`)].map(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return (r.top|0)+'~'+(r.bottom|0)+':'+(h?h.outerHTML.slice(0,90):'無')}).join(' | ')));KEYS.forEach(k=>ui[k]=false);ui.sheet=null;render();P.open=false}return 'look'}
 if(Math.random()>.12)return '';
 const t=[...document.querySelectorAll(asPlayer?'[data-act=sheet]:not([data-mode=cards]),[data-act=moreOpen]':'[data-act=moreOpen],[data-act=toggleLog]')].filter(vis).filter(hit);if(!t.length)return '';
 const b=t[Math.floor(Math.random()*t.length)],base=btns();const a=document.querySelector('#ansIn');if(a&&vis(a)&&!a.disabled){if(!a.value){a.value='打到一半';a.dispatchEvent(new Event('input',{bubbles:true}))}P.draft=a.value;P.q=S.qNum+'/'+S.undoN}
 b.click();if(!on()){P.draft=null;return ''}
 P.kind=b.dataset.mode||b.dataset.act;if(['more','moreOpen'].includes(P.kind)&&Math.random()<.6){const r=[...document.querySelectorAll('[data-act=rulesOpen],.modal [data-act=toggleLog]')].filter(vis).filter(hit);if(r.length){const z=r[Math.floor(Math.random()*r.length)];z.click();P.kind+='→'+z.dataset.act}}
 P.open=true;P.sk=null;P.try=0;P.n++;P.kinds[P.kind]=(P.kinds[P.kind]||0)+1;P.base=[...base,...under()];P.left=Math.random()<.7?2+Math.floor(Math.random()*9):30+Math.floor(Math.random()*60);return 'open'}"""
SEEDJS="(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()"
STEP=r"""()=>{const o={};if(S)for(const k in S)if(!['wleft','timer','tEnd','autoK','anim','log','bidT0','lastBeep'].includes(k))o[k]=S[k];const j=S?JSON.stringify(o):'';let h=5381;for(let i=0;i<j.length;i++)h=(h*33^j.charCodeAt(i))|0;const w=globalThis.__REJ||[];return [j.length+':'+h,S&&S.phase,w.length,w.filter(x=>x.pid===hostPid())]}"""
BOTH="()=>{const r=("+PEEK+")();return ['open','look','close'].includes(r)?null:("+HUMAN+")()}"
INFO=r"""()=>({ph:S.phase,q:S.qNum,si:S.si,judge:S.judge,me:slotOf(hostPid())?slotOf(hostPid()).team:null,asP:asPlayer,txt:(document.body.innerText||'').slice(0,600)})"""
def run(b,mode,preset,n,seed,peek=True):
    random.seed(seed)
    pg=b.new_page(viewport={'width':430,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.clock.install();pg.add_init_script(SEEDJS%seed)
    pg.goto('file://'+F+'?test=1');pg.evaluate("()=>localStorage.clear()");pg.goto('file://'+F+'?test=1');pg.clock.run_for(500)
    pg.evaluate("""(o)=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:o.mode});dispatch({type:'cfgPreset',mode:o.preset});if(o.mode==='solo')dispatch({type:'cfgSoloN',v:o.n});else dispatch({type:'cfgTeams',v:o.n});dispatch({type:'cfgDone'});render()}""",{'mode':mode,'preset':preset,'n':n})
    pg.clock.run_for(300)
    if mode=='solo':
        pg.evaluate("()=>{handleLocal({type:'playMe'});handleLocal({type:'joinSoloBtn'})}")
        pg.evaluate("(n)=>{for(let i=0;i<n-1;i++)addBot()}",n)
    else:
        pg.evaluate("()=>{handleLocal({type:'playMe'})}");pg.evaluate("()=>dispatch({type:'joinSlot',pid:hostPid(),team:0,slot:'a',name:'我',av:myAv})")
        pg.evaluate("(n)=>{for(let i=0;i<n*2-1;i++)addBot()}",n)
    pg.clock.run_for(500)
    pg.evaluate("()=>{dispatch({type:'start'});asPlayer=true;myPid=hostPid();render()}")
    last=pg.evaluate(STEP)[0];nowait=[];still=0;clicks=[];stalls=[];t=0;rej=[];rejN=0
    while t<3000000:
        pg.clock.run_for(400);t+=400
        try:c=pg.evaluate(BOTH if peek else HUMAN)
        except Exception as e:c='ERR '+str(e)[:80]
        if c and c.startswith('NOWAIT'):nowait.append(c);c=''
        if c:clicks.append(c)
        # 我按了卻被擋下（例如手機蓋職業卡被丟掉）：記下按了什麼、在哪個畫面
        sg,ph,*r=pg.evaluate(STEP)
        if r[0]>rejN:
            mine=r[1][len([x for x in rej]):]
            for x in mine:rej.append(x)
            rejN=r[0]
        if c=='NO_BADGE':stalls.append(('沒有切換徽章',pg.evaluate(INFO)));break
        if c is None:still=0;c=''# 正在看別的：不算卡住
        if sg==last:still+=400
        else:still=0;last=sg
        if ph=='final':break
        if still>=60000:
            i=pg.evaluate(INFO);tag=f'{mode}_{preset}_{n}_{seed}_{i["ph"]}_q{i["q"]}'
            pg.evaluate("()=>{asPlayer=false;myPid=hostPid();render()}");pg.screenshot(path=O+tag+'_房主.png')
            hostTxt=pg.evaluate("()=>document.body.innerText.slice(0,500)")
            pg.evaluate("()=>{asPlayer=true;myPid=hostPid();render()}");pg.screenshot(path=O+tag+'_我.png')
            stalls.append((tag,i,hostTxt,clicks[-8:]));break
    ph=pg.evaluate("()=>S&&S.phase");q=pg.evaluate("()=>S&&S.qNum")
    jn=pg.evaluate("()=>(S.log||[]).filter(e=>e.k==='job'||e.k==='jobNoEff').length")
    if pg.evaluate("()=>!!S.jobsOn") and jn==0:stalls.append(('有開職業卻整場一次都沒用到（可能按了被擋掉）',ph))
    k=pg.evaluate("()=>window.__pk||{n:0,auto:0,bad:[],kinds:{}}")
    if peek:print(f'  {mode} {preset} {n} seed{seed} 亂看 {k["n"]} 次（自動關掉 {k["auto"]} 次）',json.dumps(k['kinds'],ensure_ascii=False),flush=True)
    stalls+=[('亂看',x) for x in k['bad'][:8]]
    pg.close();return ph,q,stalls+[('沒寫在等什麼',x) for x in nowait[:3]]+[('我按了被擋下',x) for x in rej[:5]],errs[:3],t//1000,jn
if __name__=='__main__':
    combos=[('solo','basic',3),('solo','normal',4),('solo','adv',4),('friend','basic',2),('friend','normal',2),('friend','adv',3),('couple','adv',2),('solo','adv',6)]
    sel=sys.argv[1:] and [combos[int(x)] for x in sys.argv[1].split(',')] or combos
    seeds=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else random.sample(range(1,9999),2)# 亂數種子會印出來，出問題可以用同一個重跑：human.py 組合 種子
    peek=_os.environ.get('NOPEEK')!='1'
    bad=0
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for k,(m,pr,n) in enumerate(sel):
            for seed in seeds:
                ph,q,st,er,sec,jn=run(b,m,pr,n,seed,peek)
                print(f'{m} {pr} {n}人 seed{seed}: 結束在 {ph} 第{q}題 模擬{sec}秒 職業用了{jn}次', '卡住:'+json.dumps(st,ensure_ascii=False)[:900] if st else '', 'ERR:'+str(er) if er else '',flush=True)
                if st or er or ph!='final':bad+=1
        b.close()
    print('BAD',bad)
