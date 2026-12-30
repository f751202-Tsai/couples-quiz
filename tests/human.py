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
SIG=r"""()=>{if(!S)return'';const o={};for(const k in S)if(!['wleft','timer','tEnd','autoK','anim','log','bidT0','lastBeep'].includes(k))o[k]=S[k];return JSON.stringify(o)}"""
INFO=r"""()=>({ph:S.phase,q:S.qNum,si:S.si,judge:S.judge,me:slotOf(hostPid())?slotOf(hostPid()).team:null,asP:asPlayer,txt:(document.body.innerText||'').slice(0,600)})"""
def run(b,mode,preset,n,seed):
    random.seed(seed)
    pg=b.new_page(viewport={'width':430,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.clock.install()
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
    last=pg.evaluate(SIG);nowait=[];still=0;clicks=[];stalls=[];t=0;rej=[];rejN=0
    while t<3000000:
        pg.clock.run_for(400);t+=400
        try:c=pg.evaluate(HUMAN)
        except Exception as e:c='ERR '+str(e)[:80]
        if c and c.startswith('NOWAIT'):nowait.append(c);c=''
        if c:clicks.append(c)
        # 我按了卻被擋下（例如手機蓋職業卡被丟掉）：記下按了什麼、在哪個畫面
        r=pg.evaluate("()=>{const w=globalThis.__REJ||[];const n=w.length;return [n,w.filter(x=>x.pid===hostPid())]}")
        if r[0]>rejN:
            mine=r[1][len([x for x in rej]):]
            for x in mine:rej.append(x)
            rejN=r[0]
        if c=='NO_BADGE':stalls.append(('沒有切換徽章',pg.evaluate(INFO)));break
        s=pg.evaluate(SIG)
        if s==last:still+=400
        else:still=0;last=s
        ph=pg.evaluate("()=>S&&S.phase")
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
    pg.close();return ph,q,stalls+[('沒寫在等什麼',x) for x in nowait[:3]]+[('我按了被擋下',x) for x in rej[:5]],errs[:3],t//1000,jn
if __name__=='__main__':
    combos=[('solo','basic',3),('solo','normal',4),('solo','adv',4),('friend','basic',2),('friend','normal',2),('friend','adv',3),('couple','adv',2),('solo','adv',6)]
    sel=sys.argv[1:] and [combos[int(x)] for x in sys.argv[1].split(',')] or combos
    bad=0
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for k,(m,pr,n) in enumerate(sel):
            for seed in [1,2]:
                ph,q,st,er,sec,jn=run(b,m,pr,n,seed)
                print(f'{m} {pr} {n}人 seed{seed}: 結束在 {ph} 第{q}題 模擬{sec}秒 職業用了{jn}次', '卡住:'+json.dumps(st,ensure_ascii=False)[:900] if st else '', 'ERR:'+str(er) if er else '',flush=True)
                if st or er or ph!='final':bad+=1
        b.close()
    print('BAD',bad)
