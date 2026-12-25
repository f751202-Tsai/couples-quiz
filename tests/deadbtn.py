# 沒反應的按鈕：看得到、沒變灰，按下去狀態（S / ui / 畫面）卻完全沒變
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
exec(open(str(HERE/'shots78.py'),encoding='utf8').read().split('with sync_playwright()')[0])
JS="""async()=>{const sel=[...document.querySelectorAll('button[data-act]:not([disabled])')].filter(b=>!(b.dataset.act==='sheet'&&b.dataset.mode===ui.sheet)/* 已經開著的分頁再按一次本來就不會變 */).filter(b=>b.offsetParent&&!['goHome','clearData','reload','hostResume','hostNew','joinOpen','histOpen','upAv','upQImg'].includes(b.dataset.act));
 const snap=()=>JSON.stringify(S)+'|'+JSON.stringify(ui)+'|'+asPlayer+'|'+myPid+'|'+LANG+'|'+soundOn;const S0=JSON.stringify(S),U0=JSON.stringify(ui),A0=[asPlayer,myPid,me];const dead=[];
 const keys=sel.map(b=>[b.dataset.act,b.dataset.team,b.dataset.mode,b.dataset.v,b.dataset.card,b.dataset.stage,b.dataset.qi,b.dataset.pid,b.textContent.trim().slice(0,24)]);
 for(const k of keys){const q='button[data-act="'+k[0]+'"]'+(k[1]!==undefined?'[data-team="'+k[1]+'"]':'')+(k[2]!==undefined?'[data-mode="'+k[2]+'"]':'')+(k[3]!==undefined?'[data-v="'+k[3]+'"]':'')+(k[4]!==undefined?'[data-card="'+k[4]+'"]':'')+(k[5]!==undefined?'[data-stage="'+k[5]+'"]':'')+(k[6]!==undefined?'[data-qi="'+k[6]+'"]':'')+(k[7]!==undefined?'[data-pid="'+k[7]+'"]':'');
  const b=[...document.querySelectorAll(q)].find(x=>!x.disabled&&x.offsetParent);if(!b)continue;const before=snap(),h0=document.getElementById('app').innerHTML;window.confirm=()=>true;lastPhaseAt=0;const r0=(globalThis.__REJ||[]).length;b.click();await new Promise(r=>setTimeout(r,30));
  if(snap()===before&&document.getElementById('app').innerHTML===h0)dead.push(k.filter(x=>x!==undefined).join(' '));
  else if((globalThis.__REJ||[]).length>r0)dead.push('按了被擋下：'+k.filter(x=>x!==undefined).join(' ')+' → '+JSON.stringify(globalThis.__REJ.slice(r0)));
  S=JSON.parse(S0);ui=JSON.parse(U0);[asPlayer,myPid,me]=A0;render()}
 return dead}"""
SET=SET.replace("S.ack=ackNeed();dispatch({type:'deal'})}","S.ack=ackNeed();dispatch({type:'deal'});if(S.phase==='jobPick'){S.teams.forEach((t,i)=>dispatch({type:'jobPick',team:i,mode:['gam','troll','doc','pol'][i%4]}));if(S.phase==='jobPick')dispatch({type:'jobEnd'});dispatch({type:'jobGo'})}}")
def chk(pg,name):
    pg.evaluate("()=>{window.__mk=window.__mk||1}")
    d=pg.evaluate(JS);print(name,'OK' if not d else d)
    if not pg.evaluate("()=>!!window.__mk"):print('   ⚠️ 檢查途中頁面重新載入了：',name)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for f in ['school','yue','qc']:
      for mode in ['solo','friend']:
        pg=new(b);pg.evaluate(SET,{'mode':mode,'nb':4,'f':f});toQ(pg);pg.wait_for_timeout(4200);pg.evaluate("()=>{S.anim=null;render()}")
        tag=mode+'/'+f
        if f in('qc',):
            if f=='qc':pg.evaluate("()=>{const i=S.solo?S.teams.findIndex((t,j)=>j!==S.judge):0;S.teams[i].hand=['swapQ'];S.win.done[i]=false;dispatch({type:'useCard',team:i,card:'swapQ',confirmed:true});render()}")
            chk(pg,tag+' host pre')
            for who in (["S.teams[S.judge].pa","S.teams.find((t,i)=>i!==S.judge).pa"] if mode=='solo' else ["S.teams[0].pa","S.teams[0].pb"]):
                asP(pg,who);chk(pg,tag+' player '+who[:22])
            pg.close();continue
        pg.evaluate("()=>{S.win=null;S.jShown=true;S.phase='reveal';S.teams.forEach((t,i)=>{t.base=0;if(t.pa)S.answers[t.pa]='答案'+i});dispatch({type:'confirmScore'});render()}")
        chk(pg,tag+' host '+pg.evaluate("()=>S.phase"))
        for who in (["S.teams[S.judge].pa","S.teams.find((t,i)=>i!==S.judge).pa"] if mode=='solo' else ["S.teams[0].pa"]):
            asP(pg,who);chk(pg,tag+' player('+('judge' if 'S.judge].pa' in who else 'other')+') '+pg.evaluate("()=>S.phase"))
        pg.close()

    # 🎭 職業：選職業、職業介紹、出卡時間的職業卡（點卡→確認蓋牌）、選對象、占卜師、職訓局重選（房主＋手機）
    J0="""(o)=>{mainTick=()=>{};botTick=()=>{};/* 停住倒數和機器人：只照下面的步驟走，不會途中自己跳到下一步 */dispatch({type:'cfgMode',mode:o.mode});dispatch({type:'cfgPreset',mode:'adv'});S.cfg.fields.on=false;/* 場地固定不抽，才會直接到出卡時間 */dispatch({type:'cfgDone'});for(let i=0;i<o.nb;i++)addBot();if(o.mode==='solo')dispatch({type:'joinSolo',pid:hostPid(),name:'炸雞',av:'a3'},true);dispatch({type:'start'});bots=[];
     if(o.mode==='solo'){dispatch({type:'ordDone'});S.ack=ackNeed()}dispatch({type:'oath'});dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'});S.anim=null;S.wleft=1e9;render();return S.phase}"""
    ME="S.solo?S.teams[(S.judge+1)%NT()].pa:S.teams[0].pa"
    for mode,nb in [('solo',4),('friend',6)]:
        pg=new(b);print(mode,'→',pg.evaluate(J0,{'mode':mode,'nb':nb}))
        chk(pg,mode+' 選職業 host');asP(pg,ME);chk(pg,mode+' 選職業 手機');pg.evaluate("()=>{asPlayer=false;render()}")
        pg.evaluate("()=>{const me=S.solo?(S.judge+1)%NT():0;S.teams.forEach((t,i)=>dispatch({type:'jobPick',team:i,mode:i===me?'pol':['gam','troll','doc','seer'][i%4]}));if(S.phase==='jobPick')dispatch({type:'jobEnd'});S.anim=null;S.wleft=1e9;render()}")
        st=pg.evaluate("()=>S.phase+' '+JSON.stringify(S.jpick)+' asP='+asPlayer+' paused='+S.paused")
        if not st.startswith('jobIntro'):print('   選職業沒進到職業介紹：',st)
        chk(pg,mode+' 職業介紹 host');asP(pg,ME);chk(pg,mode+' 職業介紹 手機');pg.evaluate("()=>{asPlayer=false;render()}")
        pg.evaluate("()=>{dispatch({type:'jobGo'});S.order[S.si]=1;S.stage=1;S.ack=ackNeed();if(S.phase==='field')dispatch({type:'fieldGo'});S.ack=ackNeed();if(S.phase==='deal')dispatch({type:'stageIntro'});dispatch({type:'draw'});if(S.phase==='jintro'){S.jok=jWaiters();dispatch({type:'jdraw',force:true})}S.anim=null;S.wleft=1e9;S.teams.forEach(t=>t.score=5);render()}")
        asP(pg,ME);pg.evaluate("()=>{ui.sheet='cards';render()}");chk(pg,mode+' 出卡時間 手機（職業卡第一張）')
        pg.evaluate("()=>{S.wleft=1e9;const b=document.querySelector('[data-card=\"job\"]');if(b)b.click()}")
        pg.evaluate("()=>{const b=document.querySelector('[data-act=\"confirmUse\"]');if(b)b.click()}")
        ok=pg.evaluate("()=>{const me=S.solo?(S.judge+1)%NT():0;return S.win&&(S.win.sel[me]==='job')}");print(mode,'手機按確認蓋牌 → 記成職業卡','OK' if ok else '✗ 沒記到（按了沒用）')
        if not ok:print('   ',pg.evaluate("()=>JSON.stringify({ph:S.phase,paused:S.paused,win:S.win&&{sel:S.win.sel,can:S.win.can,kind:S.win.kind},conf:ui.confirm,rej:(globalThis.__REJ||[]).slice(-3),asP:asPlayer,me,myPid})"))
        if not ok:errs.append(mode+' 蓋職業卡')
        pg.evaluate("()=>{asPlayer=false;const me=S.solo?(S.judge+1)%NT():0;if(S.win&&S.win.pend[me])dispatch({type:'bAgree',team:me,pid:S.teams[me].pb},true);S.teams.forEach((_,i)=>{if(S.win&&!S.rev&&S.win.can[i]&&S.win.sel[i]==null)dispatch({type:'bPick',team:i,mode:'no'})});let g=0;while(S.rev&&!(S.rev.ask&&S.rev.ask.t===me)&&g++<30){if(S.rev.ask){dispatch({type:'rTarget',team:S.rev.ask.t,target:blTargets(S.rev.ask.t,'job')[0]});continue}dispatch({type:'rStep'})}S.anim=null;S.wleft=1e9;render()}")
        chk(pg,mode+' 職業選對象 host');asP(pg,ME);chk(pg,mode+' 職業選對象 手機')
        pg.close()
    pg=new(b);pg.evaluate(J0,{'mode':'solo','nb':4});pg.evaluate("()=>{S.teams.forEach((t,i)=>dispatch({type:'jobPick',team:i,mode:'seer'}));if(S.phase==='jobPick')dispatch({type:'jobEnd'});dispatch({type:'jobGo'});S.order[S.si]=1;S.stage=1;S.ack=ackNeed();if(S.phase==='field')dispatch({type:'fieldGo'});S.ack=ackNeed();if(S.phase==='deal')dispatch({type:'stageIntro'});dispatch({type:'draw'});if(S.phase==='jintro'){S.jok=jWaiters();dispatch({type:'jdraw',force:true})}S.teams.forEach((_,i)=>{if(S.win&&!S.rev&&S.win.can[i])dispatch({type:'bPick',team:i,mode:'no'})});let g=0;while(S.rev&&g++<30)dispatch({type:'rStep'});if(S.win&&S.win.none)dispatch({type:'winTimeout'});if(S.phase==='qconf')dispatch({type:'qcGo'});dispatch({type:'judgeDone',pid:S.teams[S.judge].pa,text:'珍珠奶茶'},true);if(S.inv)dispatch({type:'invDone'});S.anim=null;S.wleft=1e9;render()}")
    asP(pg,"S.teams[(S.judge+1)%NT()].pa");chk(pg,'solo 占卜師按鈕 手機');pg.close()
    pg=new(b);pg.evaluate(J0,{'mode':'friend','nb':6});pg.evaluate("()=>{['gam','troll','doc'].forEach((j,i)=>dispatch({type:'jobPick',team:i,mode:j}));dispatch({type:'jobGo'});S.fieldsOn=true;S.fieldOf=[null,'jobc',null,null];S.fRev=[true,false,false,false];enterField(1,'end');S.ack=ackNeed();dispatch({type:'fieldGo'});S.anim=null;S.wleft=1e9;render()}")
    chk(pg,'friend 職訓局重選 host');asP(pg,"S.teams[0].pa");chk(pg,'friend 職訓局重選 手機');pg.close()

    # 組隊、完全沒有手機：場地流程靠主持人代按
    for f in ['yue','school']:
        pg=new(b,1280,800);pg.evaluate("""(f)=>{dispatch({type:'cfgMode',mode:'couple'});S.cfg.teams=3;FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=[f,'rev','bid'].includes(k));dispatch({type:'cfgDone'});dispatch({type:'start'});dispatch({type:'oath'});dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'});S.ack=ackNeed();if(S.phase==='field')dispatch({type:'fieldGo'});S.ack=ackNeed();if(S.phase==='deal')dispatch({type:'stageIntro'});dispatch({type:'draw'});S.anim=null;S.fieldOf[S.si]=f;S.fRev[S.si]=true;
          {S.stage=1;S.q=0;S.order[S.si]=1;S.phase='reveal';S.teams.forEach(t=>t.base=0);dispatch({type:'confirmScore'})}render()}""",f)
        chk(pg,'無手機 '+f+' '+pg.evaluate("()=>S.phase"))
        pg.close()
    # 迴轉壽司店選卡、關卡結束丟牌、廟宇（主持人、手機、沒手機代按）
    G2="""(o)=>{dispatch({type:'cfgMode',mode:o.mode});if(o.mode!=='solo')S.cfg.teams=3;FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=['sushi','temple','rev','yue'].includes(k));dispatch({type:'cfgDone'});for(let i=0;i<(o.nb||0);i++)addBot();dispatch({type:'start'});bots=[];
     S.fieldOf[0]='sushi';S.fieldUsed=[...new Set(S.fieldOf)];if(S.solo){dispatch({type:'ordDone'})}S.ack=ackNeed();dispatch({type:'oath'});S.ack=ackNeed();dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'});S.ack=ackNeed();if(S.phase==='field')dispatch({type:'fieldGo'});S.ack=ackNeed();if(S.phase==='deal')dispatch({type:'stageIntro'});S.anim=null;render()}"""
    for mode,nb in [('solo',4),('friend',6),('couple',0)]:
        pg=new(b,1280,800) if nb==0 else new(b);pg.evaluate(G2,{'mode':mode,'nb':nb});pg.evaluate("()=>{S.anim=null;lastPhaseAt=0;render()}")
        chk(pg,mode+' 壽司店選卡 host '+pg.evaluate("()=>S.phase+'/'+(S.win&&S.win.kind)"))
        pg.evaluate("()=>{ui.proxy=0;render()}");chk(pg,mode+' 壽司店代按');pg.evaluate("()=>{ui.proxy=null;render()}")
        if nb:
            for who in ["S.teams[0].pa","S.teams[1].pb||S.teams[1].pa"]:
                asP(pg,who);pg.evaluate("()=>{ui.sheet='cards';render()}");chk(pg,mode+' 壽司店手機 '+who[:16])
            pg.evaluate("()=>{asPlayer=false;render()}")
        pg.evaluate("()=>{S.teams.forEach((t,i)=>{if(S.win&&!S.win.done[i])dispatch({type:'sushiPick',team:i,card:t.hand[0]})});dispatch({type:'draw'});if(S.phase==='jintro')dispatch({type:'jdraw',force:true});S.fieldOf[S.si]='temple';S.anim=null;S.win=null;openWindow('pre');render()}")
        chk(pg,mode+' 廟宇 pre host')
        pg.evaluate("()=>{S.teams.forEach((t,i)=>t.hand=i===0?['double','mime','punish','swapQ','intel','plus']:['double']);S.phase='stageEnd';S.endStep=0;S.anim=null;trimStart();ui.proxy=0;render()}")
        chk(pg,mode+' 丟牌 host 代按')
        pg.evaluate("()=>{ui.trimSel={0:[0,1]};render()}");chk(pg,mode+' 丟牌 host 選好')
        if nb:
            asP(pg,"S.teams[0].pa");pg.evaluate("()=>{ui.sheet='cards';render()}");chk(pg,mode+' 丟牌手機')
        pg.close()
