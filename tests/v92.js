AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
function newGame(mode,nb,opts={}){globalThis.__NOFIELDS=false;for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);
 D({type:'cfgMode',mode});if(opts.only){FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=opts.only.includes(k))}if(opts.teams)S.cfg.teams=opts.teams;
 D({type:'cfgDone'});if(S.phase!=='lobby')throw 'cfgDone '+S.phase;
 for(let k=0;k<nb;k++)addBot();D({type:'start'});bots=[];return S}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
const hview=()=>{role='host';asPlayer=false;render();return appEl.innerHTML};
const client=pid=>cleanState(JSON.parse(JSON.stringify(stateFor(pid))));
// 1. 連線卡：文字一模一樣自動加分（不管自己有沒有猜對），不會出現「還沒判」
const revOf=i=>((S.settle&&S.settle.it&&S.settle.it[i]||[]).find(x=>x.f==='rev')||{}).d|0;
function revCase(name,sc,right,exp){newGame('solo',4,{only:['rev','qc','market','bet']});toFirstQ();S.stage=1;S.order[S.si]=1;S.q=S.pool[1].findIndex(q=>!q.each);S.fieldOf[S.si]='rev';S.fRev[S.si]=true;
 const J=S.judge,o=S.teams.map((_,i)=>i).filter(i=>i!==J);S.teams.forEach((t,i)=>t.score=sc[i===J?0:o.indexOf(i)+1]);
 S.answers={};S.answers[S.teams[J].pa]='貓';o.forEach((i,k)=>S.answers[S.teams[i].pa]=right[k]?'貓':'狗'+k);S.jShown=true;S.phase='reveal';S.jready=true;S.judged={};o.forEach((i,k)=>{S.teams[i].base=right[k]?3:0;S.judged[i]=1});
 D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});if(S.phase==='post')D({type:'apply'});
 const got=[J,...o].map(revOf);ok('逆轉之丘：'+name,JSON.stringify(got)===JSON.stringify(exp),'主持人,玩家1,2,3 = '+JSON.stringify(got)+' 期望 '+JSON.stringify(exp))}
// 分數順序：[主持人, 玩家1, 玩家2, 玩家3]；right：玩家1~3 有沒有猜對
revCase('主持人跟玩家同分最低 → 玩家 +1（同分），主持人不加',[2,2,10,10],[1,1,1],[0,1,0,0]);
revCase('主持人沒得分（沒人猜對）→ 主持人不加，玩家沒答對也不加',[0,5,5,5],[0,0,0],[0,0,0,0]);
revCase('只有一個最低、有答對 → +2',[10,0,10,10],[1,1,1],[0,2,0,0]);
revCase('最低分沒答對 → 不加',[10,0,10,10],[0,1,1],[0,0,0,0]);
revCase('三人同分最低、一人沒答對 → 答對的各 +1',[20,0,0,3],[1,1,0],[0,1,1,0]);
revCase('主持人單獨最低 → 沒人加',[0,20,20,20],[1,0,0],[0,0,0,0]);
// 組隊
function revTeam(name,sc,right,exp){newGame('friend',6,{only:['rev','qc','market','bet']});toFirstQ();S.stage=3;S.order[S.si]=3;S.q=0;S.fieldOf[S.si]='rev';S.fRev[S.si]=true;
 S.teams.forEach((t,i)=>{t.score=sc[i]});S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=right[i]?1:0;S.judged[i]=1});
 D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});if(S.phase==='post')D({type:'apply'});
 const got=S.teams.map((_,i)=>revOf(i));ok('逆轉之丘（組隊）：'+name,JSON.stringify(got)===JSON.stringify(exp),JSON.stringify(got)+' 期望 '+JSON.stringify(exp))}
revTeam('兩隊同分最低都答對 → 各 +1',[0,0,5],[1,1,1],[1,1,0]);
revTeam('一隊最低答對 → +2',[0,3,5],[1,1,1],[2,0,0]);
revTeam('最低沒答對 → 0',[0,3,5],[0,1,1],[0,0,0]);
// 紀錄順序：公布主持人答案 → 大家的答案 → 場地 → 公布後出的卡 → 得分
{newGame('solo',4,{only:['intg','qc','market','bet']});toFirstQ();S.stage=1;S.order[S.si]=1;S.q=S.pool[1].findIndex(q=>!q.each);S.fieldOf[S.si]='intg';S.fRev[S.si]=true;
 const J=S.judge,o=S.teams.map((_,i)=>i).filter(i=>i!==J);S.answers={};S.answers[S.teams[J].pa]='貓';o.forEach(i=>S.answers[S.teams[i].pa]='狗');S.jready=true;S.phase='reveal';
 ok('偵訊室在公布答案前',S.phase==='reveal'&&fsNow()&&!S.jShown,S.phase);D({type:'intgPick',mode:intgCands()[0]});D({type:'intgSet',v:0});D({type:'fsGo'});D({type:'jShow'});D({type:'confirmScore'});
 S.teams[o[1]].hand=['nullify'];S.win=null;openWindow('post');D({type:'useCard',team:o[1],card:'nullify'});
 for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.phase==='post')D({type:'apply'});
 const q=S.log[S.log.length-1].q,ks=S.log.filter(e=>e.q===q&&e.s===1).map(e=>e.k+(e.k==='card'?':'+e.d.c:''));
 const pos=k=>ks.indexOf(k);ok('紀錄順序對',pos('jshow')<pos('ans')&&pos('ans')<pos('intg')&&(pos('card:nullify')<0||pos('intg')<pos('card:nullify'))&&pos('intg')<pos('score'),ks.join(' → '))}
// 普通題（各自為營）題目前面有「本題主持人認為，」
{newGame('solo',4,{only:['qc','market','bet','rev']});toFirstQ();S.stage=0;S.order[S.si]=0;S.q=0;S.phase='pre';const h=hview();ok('普通題：主持人認為',/認為，/.test(h)&&/class="qj"/.test(h))}
// 對答卡：被問的人直接跳出問題視窗
{newGame('solo',4,{only:['qc','market','bet','rev']});toFirstQ();S.stage=1;S.order[S.si]=1;S.q=S.pool[1].findIndex(q=>!q.each);S.phase='answering';S.jready=true;
 const J=S.judge,o=S.teams.map((_,i)=>i).filter(i=>i!==J);S.yn=[{id:'y1',by:o[0],guess:'貓',res:null}];
 role='client';myPid=S.teams[J].pa;asPlayer=false;const cs=client(myPid);const keep=S;S=cs;render();const v=appEl.innerHTML;S=keep;role='host';
 ok('被問的人跳出對答卡視窗',/class="modal"[^>]*>[^]*對答卡[^]*data-act="ynRes"/.test(v))}
// 偵訊室：換人、改判斷都不播動畫；按送出才播一次
{newGame('friend',6,{only:['intg','qc','market','bet']});toFirstQ();S.stage=3;S.order[S.si]=3;S.q=0;S.fieldOf[S.si]='intg';S.fRev[S.si]=true;S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=1;S.judged[i]=1});
 D({type:'confirmScore'});S.anim=null;const c=intgCands();D({type:'intgPick',mode:c[0]});D({type:'intgSet',v:1});D({type:'intgPick',mode:c[1]});D({type:'intgSet',v:0});
 ok('判的時候不播動畫',!S.anim);D({type:'fsGo'});ok('送出才播一次',S.anim&&S.anim.k==='intgRes')}
// 學校同樣
{newGame('friend',6,{only:['school','qc','market','bet']});toFirstQ();S.stage=3;S.order[S.si]=3;S.q=0;S.fieldOf[S.si]='school';S.fRev[S.si]=true;S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=1;S.judged[i]=1});
 D({type:'confirmScore'});S.anim=null;const c=intgCands();D({type:'schoolPick',mode:c[0]});D({type:'schoolPick',mode:c[1]});ok('學校：選人時不播動畫',!S.anim);D({type:'fsGo'});ok('學校：送出才播',S.anim&&S.anim.k==='schoolRes')}
