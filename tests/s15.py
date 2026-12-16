# 12-15 改的畫面截圖
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
O=str(OUT)+'/';import os;os.makedirs(O,exist_ok=True);errs=[]
BASE="""(o)=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:o.mode||'solo'});dispatch({type:'modeUse',mode:'adv'});if(o.mode&&o.mode!=='solo')dispatch({type:'cfgTeams',v:o.n||3});else dispatch({type:'cfgSoloN',v:o.n||4});dispatch({type:'cfgDone'});handleLocal({type:'playMe'});if((o.mode||'solo')==='solo')handleLocal({type:'joinSoloBtn'});else dispatch({type:'joinSlot',team:0,slot:'a',name:'我'});for(let i=0;i<(o.bots||((o.n||4)-1));i++)addBot();bots=[];dispatch({type:'start'});
 S.anim=null;S.stage=o.st||0;S.q=0;S.qNum=1;S.si=0;S.order=[S.stage,1,2,3];S.teams.forEach(t=>{t.hand=[];t.score=3});if(S.solo){S.jorder=S.teams.map((_,i)=>i);S.jpos=0;S.judge=o.j==null?1:o.j}S.win=null;S.rev=null;S.fieldsOn=true;S.fieldOf=[o.f||null,null,null,null];S.fRev=[true,true,true,true];S.phase='pre';asPlayer=!!o.ap;myPid=hostPid();render()}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    def pg_(w,h):
        pg=b.new_page(viewport={'width':w,'height':h});pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        u=HTMLU+'?test=1';pg.goto(u);pg.evaluate("()=>localStorage.clear()");pg.goto(u);pg.wait_for_timeout(300);return pg
    shot=lambda pg,n:pg.screenshot(path=O+n+'.png')
    # 1 連線卡：3～8 人，1 張和 2 張
    pg=pg_(1572,1038)
    for n in [3,4,5,6,8]:
        for k in [1,2]:
            pg.evaluate(BASE,{'n':n,'st':2})
            pg.evaluate("""(k)=>{const J=S.judge;S.answers={};S.ansFrom=[];S.teams.forEach((t,i)=>{S.answers[t.pa]=i===J?'台北':'黃金';S.ansFrom.push(t.pa)});const o=S.teams.map((_,i)=>i).filter(i=>i!==J);o.slice(0,k).forEach(i=>S.teams[i].link=true);S.jready=true;S.jShown=true;S.phase='reveal';render()}""",k)
            pg.wait_for_timeout(150);shot(pg,f'link_{n}_{k}')
    # 2 結算頁有題目
    pg.evaluate(BASE,{'n':6,'st':1});pg.evaluate("()=>{S.phase='reveal';S.jShown=true;S.teams.forEach((t,i)=>t.base=i%2);S.judged={};S.teams.forEach((_,i)=>S.judged[i]=1);dispatch({type:'confirmScore'});if(S.phase==='fstep')dispatch({type:'fsGo'});if(S.win&&S.win.none)dispatch({type:'winTimeout'});render()}")
    pg.wait_for_timeout(3500);pg.evaluate("()=>render()");shot(pg,'result_pc')
    # 3 學校：各自為營公布答案前（房主畫面）
    pg.evaluate(BASE,{'n':5,'st':2,'f':'school'});pg.evaluate("()=>{const J=S.judge;S.answers={};S.ansFrom=[];S.teams.forEach((t,i)=>{S.answers[t.pa]='珍珠奶茶';S.ansFrom.push(t.pa)});S.jready=true;S.jShown=false;S.phase='reveal';render()}");pg.wait_for_timeout(150);shot(pg,'school_solo_pc')
    # 4 偵訊室：組隊猜題者翻完
    pg.evaluate(BASE,{'mode':'friend','n':3,'bots':5,'st':2,'f':'intg'});pg.evaluate("()=>{S.answers={};S.ansFrom=[];S.revealed=[];S.teams.forEach(t=>{[t.pa,t.pb].forEach(id=>{if(id){S.answers[id]='火鍋';S.ansFrom.push(id)}})});S.jready=true;S.phase='reveal';S.teams.forEach(t=>{if(t.pa)S.revealed.push(t.pa)});render()}");pg.wait_for_timeout(150);shot(pg,'intg_team_pc')
    # 5 確認頁 3 秒、這題無人蓋卡、轉場卡換來投注站
    pg.evaluate(BASE,{'n':4,'st':1});pg.evaluate("()=>{blToConf();render()}");pg.wait_for_timeout(300);shot(pg,'qconf_pc')
    pg.evaluate(BASE,{'n':4,'st':1});pg.evaluate("()=>{openWindow('pre');blCheck();render()}");pg.wait_for_timeout(300);shot(pg,'none_pc')
    pg.evaluate(BASE,{'n':4,'st':1,'f':'bet'});pg.evaluate("()=>{S.win={kind:'bet',done:S.teams.map(()=>true),used:S.teams.map(()=>false),can:S.teams.map(()=>false),sel:S.teams.map(()=>null),pend:S.teams.map(()=>null)};S.wleft=15000;render()}");pg.wait_for_timeout(300);shot(pg,'betstep_pc')
    # 6 關卡開始 30 秒、排座位怎麼玩
    pg.evaluate(BASE,{'n':4,'st':2});pg.evaluate("()=>{S.phase='stageIntro';S.autoK=null;render()}");pg.wait_for_timeout(600);shot(pg,'stageintro_pc')
    pg.evaluate(BASE,{'n':6});pg.evaluate("()=>{S.phase='intro';S.ordDone=false;render()}");pg.wait_for_timeout(200);shot(pg,'seat_pc')
    pg.close()
    # 手機
    pg=pg_(390,800)
    pg.evaluate(BASE,{'n':4,'st':1,'ap':True});pg.evaluate("()=>{S.teams[0].hand=['plus'];openWindow('pre');ui.sheet=null;render()}");pg.wait_for_timeout(300);pg.evaluate("()=>{ui.sheet=null;render()}");shot(pg,'ph_pre_timer')
    pg.close();pg=pg_(390,800);pg.evaluate(BASE,{'n':4,'st':1,'ap':True});pg.evaluate("()=>{blToConf();render()}");pg.wait_for_timeout(300);shot(pg,'ph_qconf')
    pg.close();pg=pg_(390,800);pg.evaluate(BASE,{'n':5,'st':2,'f':'school','ap':True,'j':0});pg.evaluate("()=>{S.answers={};S.ansFrom=[];S.teams.forEach((t,i)=>{S.answers[t.pa]='珍珠奶茶';S.ansFrom.push(t.pa)});S.jready=true;S.jShown=false;S.phase='reveal';render()}");pg.wait_for_timeout(150);shot(pg,'ph_school_judge')
    pg.close();pg=pg_(390,800);pg.evaluate(BASE,{'n':5,'st':2,'f':'school','ap':True,'j':1});pg.evaluate("()=>{S.answers={};S.ansFrom=[];S.teams.forEach((t,i)=>{S.answers[t.pa]='珍珠奶茶';S.ansFrom.push(t.pa)});S.jready=true;S.jShown=false;S.phase='reveal';render()}");pg.wait_for_timeout(150);shot(pg,'ph_school_player')
    pg.close();pg=pg_(390,800);pg.evaluate(BASE,{'n':4,'st':1,'ap':True});pg.evaluate("()=>{S.phase='config';ui.wzSub='cards';ui.qopen={cards:true};dispatch({type:'custNew',mode:'adv'});render()}");pg.wait_for_timeout(200);shot(pg,'ph_cards')
    pg.close()
    b.close()
print('ERR',errs)
