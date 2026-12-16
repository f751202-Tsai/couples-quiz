# 沒反應的按鈕：看得到、沒變灰，按下去狀態（S / ui / 畫面）卻完全沒變
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
exec(open(str(HERE/'shots78.py'),encoding='utf8').read().split('with sync_playwright()')[0])
JS="""async()=>{const sel=[...document.querySelectorAll('button[data-act]:not([disabled])')].filter(b=>b.offsetParent&&!['goHome','clearData','reload','hostResume','hostNew','joinOpen','histOpen','upAv','upQImg'].includes(b.dataset.act));
 const snap=()=>JSON.stringify(S)+'|'+JSON.stringify(ui)+'|'+asPlayer+'|'+myPid+'|'+LANG+'|'+soundOn;const S0=JSON.stringify(S),U0=JSON.stringify(ui),A0=[asPlayer,myPid,me];const dead=[];
 const keys=sel.map(b=>[b.dataset.act,b.dataset.team,b.dataset.mode,b.dataset.v,b.dataset.card,b.dataset.stage,b.dataset.qi,b.dataset.pid,b.textContent.trim().slice(0,24)]);
 for(const k of keys){const q='button[data-act="'+k[0]+'"]'+(k[1]!==undefined?'[data-team="'+k[1]+'"]':'')+(k[2]!==undefined?'[data-mode="'+k[2]+'"]':'')+(k[3]!==undefined?'[data-v="'+k[3]+'"]':'')+(k[4]!==undefined?'[data-card="'+k[4]+'"]':'')+(k[5]!==undefined?'[data-stage="'+k[5]+'"]':'')+(k[6]!==undefined?'[data-qi="'+k[6]+'"]':'')+(k[7]!==undefined?'[data-pid="'+k[7]+'"]':'');
  const b=[...document.querySelectorAll(q)].find(x=>!x.disabled&&x.offsetParent);if(!b)continue;const before=snap(),h0=document.getElementById('app').innerHTML;window.confirm=()=>true;lastPhaseAt=0;b.click();await new Promise(r=>setTimeout(r,30));
  if(snap()===before&&document.getElementById('app').innerHTML===h0)dead.push(k.filter(x=>x!==undefined).join(' '));
  S=JSON.parse(S0);ui=JSON.parse(U0);[asPlayer,myPid,me]=A0;render()}
 return dead}"""
def chk(pg,name):
    d=pg.evaluate(JS);print(name,'OK' if not d else d)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for f in ['intg','school','vote','bet','qc']:
      for mode in ['solo','friend']:
        pg=new(b);pg.evaluate(SET,{'mode':mode,'nb':4,'f':f});toQ(pg);pg.wait_for_timeout(4200);pg.evaluate("()=>{S.anim=null;render()}")
        tag=mode+'/'+f
        if f in('bet','qc'):
            if f=='qc':pg.evaluate("()=>{const i=S.solo?S.teams.findIndex((t,j)=>j!==S.judge):0;S.teams[i].hand=['swapQ'];S.win.done[i]=false;dispatch({type:'useCard',team:i,card:'swapQ',confirmed:true});render()}")
            chk(pg,tag+' host pre')
            for who in (["S.teams[S.judge].pa","S.teams.find((t,i)=>i!==S.judge).pa"] if mode=='solo' else ["S.teams[0].pa","S.teams[0].pb"]):
                asP(pg,who);chk(pg,tag+' player '+who[:22])
            pg.close();continue
        pg.evaluate("()=>{S.win=null;S.jShown=true;S.phase='reveal';S.teams.forEach((t,i)=>{t.base=0;if(t.pa)S.answers[t.pa]='答案'+i});dispatch({type:'confirmScore'});render()}")
        chk(pg,tag+' host '+pg.evaluate("()=>S.phase"))
        if f=='intg':
            pg.evaluate("()=>{asPlayer=false;dispatch({type:'intgPick',mode:intgCands()[0]});render()}");chk(pg,tag+' host 偵訊中')
            pg.evaluate("()=>{asPlayer=false;dispatch({type:'intgEnd'});render()}");chk(pg,tag+' host 偵訊後（換人）')
        for who in (["S.teams[S.judge].pa","S.teams.find((t,i)=>i!==S.judge).pa"] if mode=='solo' else ["S.teams[0].pa"]):
            asP(pg,who);chk(pg,tag+' player('+('judge' if 'S.judge].pa' in who else 'other')+') '+pg.evaluate("()=>S.phase"))
        pg.close()

    # 組隊、完全沒有手機：場地流程靠主持人代按
    for f in ['bet','vote','school','intg']:
        pg=new(b,1280,800);pg.evaluate("""(f)=>{dispatch({type:'cfgMode',mode:'couple'});S.cfg.teams=3;FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=[f,'rev','qc','market'].includes(k));dispatch({type:'cfgDone'});dispatch({type:'start'});dispatch({type:'oath'});dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'});S.ack=ackNeed();if(S.phase==='field')dispatch({type:'fieldGo'});S.ack=ackNeed();if(S.phase==='deal')dispatch({type:'stageIntro'});dispatch({type:'draw'});S.anim=null;S.fieldOf[S.si]=f;S.fRev[S.si]=true;
          if(f==='bet'){S.phase='pre';S.bets={};openWindow('pre')}else{S.stage=1;S.q=0;S.order[S.si]=1;S.phase='reveal';S.teams.forEach(t=>t.base=0);dispatch({type:'confirmScore'})}render()}""",f)
        chk(pg,'無手機 '+f+' '+pg.evaluate("()=>S.phase"))
        if f=='intg':
            pg.evaluate("()=>{dispatch({type:'intgPick',mode:'team1a'});dispatch({type:'intgEnd'});render()}");chk(pg,'無手機 intg 偵訊後')
        pg.close()
    # 迴轉壽司店選卡、關卡結束丟牌、廟宇（主持人、手機、沒手機代按）
    G2="""(o)=>{dispatch({type:'cfgMode',mode:o.mode});if(o.mode!=='solo')S.cfg.teams=3;FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=['sushi','temple','rev','bet'].includes(k));dispatch({type:'cfgDone'});for(let i=0;i<(o.nb||0);i++)addBot();dispatch({type:'start'});bots=[];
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
        pg.evaluate("()=>{S.teams.forEach((t,i)=>t.hand=i===0?['double','drawC','punish','link','excl','intel','plus']:['double']);S.phase='stageEnd';S.endStep=0;S.anim=null;trimStart();ui.proxy=0;render()}")
        chk(pg,mode+' 丟牌 host 代按')
        pg.evaluate("()=>{ui.trimSel={0:[0,1]};render()}");chk(pg,mode+' 丟牌 host 選好')
        if nb:
            asP(pg,"S.teams[0].pa");pg.evaluate("()=>{ui.sheet='cards';render()}");chk(pg,mode+' 丟牌手機')
        pg.close()
