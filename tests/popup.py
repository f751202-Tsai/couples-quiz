# 要玩家動作的視窗（選牌給別人、傳炸彈、選卡、作答…）出現時，正在看的分數／紀錄／規則／大卡等要自動關掉，不能擋住（0.2_05）
# python popup.py            手機尺寸，每種「要動作的」配每種「正在看的」
import os as _os,pathlib as _pl,sys
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index_9.html')
from playwright.sync_api import sync_playwright
SETUP="""(solo)=>{dispatch({type:'cfgMode',mode:solo?'solo':'friend'});dispatch({type:'cfgPreset',mode:'adv'});dispatch(solo?{type:'cfgSoloN',v:4}:{type:'cfgTeams',v:3});dispatch({type:'cfgDone'});
 for(let i=0;i<(solo?4:6);i++)addBot();bots=[];dispatch({type:'start'});bots=[];dispatch({type:'ordDone'});dispatch({type:'oath'});dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'});S.ack=ackNeed();
 mainTick=()=>{};broadcast=()=>{};checkFx=()=>{};bots=[];window.__B=JSON.stringify(S)}"""
# 準備一個「什麼都不用做」的畫面 → 打開正在看的 → 要動作的出現
JS="""(o)=>{S=JSON.parse(__B);ui={pick:null,confirm:null};fxClear();lastAnimId='x';LANG='zh';
 const T=S.teams,J=S.solo?S.judge:-1,m=S.solo?(o.judge?J:(J+1)%T.length):0,x=[0,1,2].find(i=>i!==m&&i!==J);S.stage=o.st|0;S.si=Math.max(0,S.order.indexOf(S.stage));S.q=0;S.pool[S.stage]=S.pool[S.stage].length?S.pool[S.stage]:BANKS[S.cfg.mode][S.stage].slice(0,3);
 S.win=null;S.rev=null;S.steal=S.loot=S.dig=S.bpass=S.inv=S.topic=S.talk=S.school=null;S.settle=null;S.cardsOn=S.jobsOn=true;T.forEach(t=>{t.hand=['plus','double','intel'];t.gained=0;t.job='gam';t.jobN=2;t.base=0});
 role='host';asPlayer=true;myPid=T[m].pa;S.phase='result';S.log=[{k:'top',q:0,s:0,d:{x:'測試'}}];S.answers={};T.forEach(t=>{S.answers[t.pa]='答案'});S.timer={dur:3e4,left:3e4,running:true};S.wleft=15000;
 const P=o.p,before={answer:'pre',answerE:'pre',topic:'result',school:'answering',talk:'reveal',inv:'pre',jobPick:'map',pick:'result',mate:'pre',sushi:'result',reveal:'answering'}[P]||(['bw','lootT','sgPol'].includes(P)?'result':'pre');
 S.phase=before;if(before==='answering'){S.timeUp=true}
 if(P==='ask'||P==='stealGive'||P==='stealTake'||P==='dig'||P==='loot'||P==='lootOut'){S.phase='pre';openWindow('pre');S.win.sel=T.map(()=>'no');S.win.done=T.map(()=>true);S.rev={kind:'pre',list:[{t:x,c:'plus',r:null,why:''},{t:m,c:'steal',r:null,why:''}],k:0,wl:800,ask:null,note:null}}
 if(P==='mate'){openWindow('pre');S.win.sel=T.map(()=>null);myPid=T[m].pa;S.win.pend[m]={pid:T[m].pb};S.win.sel[m]=null;S.win.pend[m]=null;S.win.can[m]=false;S.win.done[m]=true}
 refreshMe();if(o.host){asPlayer=false;me=null;const hp=myPid;hostPid=()=>hp/* 房主自己坐在這個位子 */}render();
 const HV={more:()=>handleLocal({type:'moreOpen'}),log:()=>handleLocal({type:'toggleLog'}),rules:()=>{handleLocal({type:'moreOpen'});handleLocal({type:'rulesOpen'})}},V={score:()=>handleLocal({type:'sheet',mode:'score'}),log:()=>handleLocal({type:'sheet',mode:'log'}),more:()=>handleLocal({type:'sheet',mode:'more'}),rules:()=>{handleLocal({type:'sheet',mode:'more'});handleLocal({type:'rulesOpen'})},qr:()=>{ui.sheet='more';code='123456';peerOk=true;ui.qr=true},
  prof:()=>{ui.prof=T[x].pa},card:()=>{ui.cview=T[m].hand[0]},img:()=>{ui.zoomImg=Object.keys(typeof BIMG!=='undefined'?BIMG:{})[0]},ask:()=>{ui.ask={msg:'確定嗎？',a:{type:'goHome'}}},zoom:()=>{ui.zoom='答案'},qv:()=>{window.__R=null;if(!S.rev){window.__R={p:S.phase,w:S.win,f:S.fieldsOn};S.phase='pre';openWindow('pre');S.win.sel=T.map(()=>'no');S.win.done=T.map(()=>true);S.win.can=T.map(()=>true);S.rev={kind:'pre',list:[{t:x,c:'plus',r:null,why:''},{t:m,c:'steal',r:null,why:''}],k:0,wl:800,ask:null,note:null}}S.fieldsOn=false;refreshMe();render();const b=document.querySelector('[data-act=qvOpen]');if(b)b.click()}};
 (o.host?HV:V)[o.v]();render();const open=!!(ui.morePage||ui.logOpen||ui.rules||ui.sheet||ui.prof||ui.cview||ui.zoomImg||ui.ask||ui.zoom||ui.qview&&document.querySelector('[data-act=qvClose]'));
 const A={stealGive:()=>{S.steal={by:x,to:m,pick:false}},stealTake:()=>{S.steal={by:m,to:x,pick:true}},dig:()=>{S.dig={t:m,cards:['plus','double'],show:true}},loot:()=>{S.loot={id:'L',t:m,o:x,c:'plus',k:'steal',low:false,show:true}},lootOut:()=>{S.loot={id:'L2',t:x,o:m,c:'plus',k:'steal',low:true,show:true}},
  bw:()=>{T[m].hand.push('bomb');S.bpass={t:m}},sgPol:()=>{S.steal={by:x,to:m,pick:false,job:true}},ask:()=>{S.rev.k=1;S.rev.ask={t:m,c:'steal',left:15000}},pick:()=>{S.phase='pre';openWindow('pre')},
  mate:()=>{S.win.can[m]=true;S.win.done[m]=false;S.win.sel[m]='plus';S.win.pend[m]={pid:T[m].pb}},
  answer:()=>{S.phase='answering';S.jready=!o.judge;S.timeUp=false;S.done2=[];S.written=T.map(t=>t.pb)},answerE:()=>{S.phase='answering';S.jready=true;S.timeUp=false;S.pickedBy=null;S.pickLock=[]},
  reveal:()=>{S.phase='reveal';S.timeUp=false;S.jShown=true;S.judged={}},
  topic:()=>{S.phase='topic';S.topic={a:0,b:1}},school:()=>{S.phase='fstep';S.fieldsOn=true;S.fRev=S.order.map(()=>true);S.fieldOf=S.order.map(()=>'school')},talk:()=>{S.phase='fstep';S.fieldsOn=true;S.fRev=S.order.map(()=>true);S.fieldOf=S.order.map(()=>'talk');S.talk={c:[x],sel:null}},
  inv:()=>{S.phase='answering';S.inv=1;S.timeUp=false},jobPick:()=>{S.phase='jobPick';S.jpick={sel:T.map(()=>null)}},sushi:()=>{S.phase='stageEnd';S.endStep=1;S.win={kind:'trim',done:T.map(()=>false),used:T.map(()=>false)};S.sushiSel={};S.trim={};T[m].hand=['plus','double','intel','plus','double','intel','plus']}};
 if(o.v==='qv'&&window.__R){S.rev=null;S.win=__R.w;S.phase=__R.p;S.fieldsOn=__R.f}/* 真的遊戲：翻完卡才會輪到這些 */
 A[P]();render();if(o.host)return [open,ui.morePage||ui.logOpen||ui.rules?'房主畫面沒關掉':!asPlayer&&me==null&&myPid===hostPid()?'OK':'房主畫面身分跑掉','']
 const SEL={stealGive:'stealGive',stealTake:'stealTake',dig:'digPick',loot:'lootOk',bw:'bombPass',sgPol:'stealGive',ask:'rTarget',pick:'#blsheet .pcard',mate:'bAgree',topic:'topicPick',school:'schoolPick',talk:'talkSel',inv:'invDone',jobPick:'jobPick,jobView',sushi:'trimTog',answer:'#ansIn',answerE:'#app .client .panel button',reveal:'#app .client [data-act^=judge],#app .client [data-act^=rule],#app .client [data-act=jd]'}[P];
 if(P==='lootOut'){const t=$('#toast'),r=t.getBoundingClientRect(),z=+getComputedStyle(t).zIndex,hi=[...document.querySelectorAll('.qr-ov,.zoom-ov,.modal')].some(e=>+getComputedStyle(e).zIndex>z);return [open,t.className.includes('show')&&!hi?'OK':'被擋住',ui.sheet||'']}
 const q=SEL[0]==='#'?SEL:SEL.split(',').map(a=>`[data-act="${a}"]`).join(','),els=[...document.querySelectorAll(q)].filter(e=>e.getBoundingClientRect().width>0);if(!els.length)return [open,'找不到 '+q,S.phase];
 const e=els[0];e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 return [open,h&&(h===e||e.contains(h)||h.contains(e)&&h.closest('button')===e)?'OK':'被擋住：'+(h?(h.closest('.modal,.bigov,.qr-ov,.zoom-ov')||h).className:'無'),ui.sheet||'']}"""
V=['score','log','more','rules','qr','prof','card','img','ask','zoom','qv']
C=[('stealGive',1,0,0),('stealTake',1,0,0),('dig',1,0,0),('loot',1,0,0),('lootOut',1,0,0),('sgPol',1,0,0),('bw',1,0,0),('ask',1,0,0),('pick',1,0,0),('mate',0,0,0),('answerE',1,0,0),('answer',1,2,0),('answer',1,2,1),('topic',1,0,1),('school',1,2,1),('talk',1,2,1),('inv',1,2,1),('jobPick',1,0,0),('sushi',1,0,0)]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);bad=0;n=0
    for solo in (1,0):
        pg=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);err=[]
        pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.goto(_pl.Path(HTMLF).resolve().as_uri());pg.wait_for_timeout(300);pg.click('text=建立遊戲');pg.wait_for_timeout(200);pg.evaluate(SETUP,solo)
        for P,s,st,jd in C:
            if s!=solo:continue
            R={}
            for v in V:
                n+=1
                try:r=pg.evaluate(JS,{'p':P,'v':v,'st':st,'judge':jd})
                except Exception as e:r=[False,'錯誤 '+str(e).split('\n')[0][:160],'']
                if r[1]!='OK':bad+=1;R.setdefault(r[1],[]).append(v)
                elif not r[0]:R.setdefault('沒打開',[]).append(v);bad+=v=='qv'
            if P!='lootOut':# 房主切在房主畫面看更多、紀錄、規則，輪到房主自己當玩家動作也要關掉（0.2_08）
                for v in ('more','log','rules'):
                    n+=1
                    try:r=pg.evaluate(JS,{'p':P,'v':v,'st':st,'judge':jd,'host':1})
                    except Exception as e:r=[False,'錯誤 '+str(e).split('\n')[0][:160],'']
                    if r[1]!='OK' or not r[0]:bad+=1;R.setdefault('房主：'+(r[1] if r[1]!='OK' else '沒打開'),[]).append(v)
            print(P,'（主持人）' if jd else '','✓' if not [k for k in R if k!='沒打開'] else '✗',R or '')
        if solo:
            pg.evaluate(JS,{'p':'stealGive','v':'rules','st':0,'judge':0})
            r=pg.evaluate("""()=>{const o=[];const op=()=>{ui.sheet='score';ui.rules=true;render()},st=()=>!!(ui.sheet||ui.rules);S.steal=null;S.rev=null;S.win=null;S.phase='pre';render();op();o.push(st());
              S.rev={kind:'pre',list:[{t:0,c:'plus',r:null,why:''},{t:1,c:'plus',r:null,why:''}],k:0,wl:800,ask:null,note:null};S.win={kind:'pre',done:S.teams.map(()=>true),used:S.teams.map(()=>false),can:S.teams.map(()=>true),sel:S.teams.map(()=>'no'),pend:S.teams.map(()=>null)};render();o.push(st());
              op();S.rev.k=1;render();o.push(st());S.steal={by:0,to:me,pick:false};S.steal.by=(me+1)%4;render();o.push(st());S.steal=null;render();op();o.push(st());return o}""")
            ok=r==[True,False,True,False,True];n+=1;bad+=not ok;print('開始翻卡關掉；翻卡中自己打開不再關；輪到我又關掉；做完可以再打開','✓' if ok else '✗',r)
        if solo:
            r=pg.evaluate("""async()=>{S=JSON.parse(__B);ui={pick:null,confirm:null};S.phase='pre';S.gid='t'+Math.random();myPid=S.teams[1].pa;role='host';asPlayer=true;S.win={kind:'pre',done:S.teams.map(()=>true),used:S.teams.map(()=>false),can:S.teams.map(()=>true),sel:S.teams.map(()=>'no'),pend:S.teams.map(()=>null)};
              S.rev={kind:'pre',list:[{t:0,c:'plus',r:'ok',why:''},{t:2,c:'double',r:null,why:''}],k:1,wl:800,ask:null,note:null};render();const q=()=>!!document.querySelector('.cflip-in'),o=[q()];handleLocal({type:'sheet',mode:'score'});o.push(q());
              const b=document.querySelector('[data-act=sheetClose]');for(const t of ['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(t,{bubbles:true}));await new Promise(r=>setTimeout(r,500));o.push(ui.sheet);return o}""")
            ok=r==[True,False,None];n+=1;bad+=not ok;print('翻牌中看分數：後面不做 3D 翻轉；愛鳳沒送出點擊也關得掉','✓' if ok else '✗',r)
        if err:print('ERR',err[:3]);bad+=1
        pg.close()
    b.close()
print('共',n,'種，有問題',bad);sys.exit(1 if bad else 0)
