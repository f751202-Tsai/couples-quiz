AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=false;
// v98：暗選、照座位翻牌（DESIGN_RULES A1～A12、B1～B3）。每一格同時檢查：結果、遊戲紀錄、房主畫面、出牌人手機
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const setup=(mode,n)=>{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:mode||'solo'});D({type:'cfgDone'});for(let k=0;k<(n||4);k++)addBot();bots=[];D({type:'start'});
 if(S.solo)D({type:'ordDone'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});S.anim=null;S.stage=1;S.q=0;S.teams.forEach(t=>{t.hand=[];t.score=5});
 if(S.solo){S.jorder=S.teams.map((_,i)=>i);S.jpos=0;S.judge=0}S.win=null;S.rev=null;S.phase='pre'};
const open=(kind)=>{openWindow(kind||'pre')};
const pick=(t,c)=>D({type:'bPick',team:t,card:c==='no'?undefined:c,mode:c==='no'?'no':undefined});
/* 翻牌跑到結束；要選對象就照 tg 指定，國王打字 */
const run=(tg)=>{let g=0;while(S.rev&&g++<60){const A=S.rev.ask;if(A){if(A.c==='king')D({type:'rKing',team:A.t,text:'自訂題目'});else{const want=(tg||{})[A.t],o=blTargets(A.t,A.c);D({type:'rTarget',team:A.t,target:want!=null?want:o[0]})}}else if(S.steal){resolveSteal()}else D({type:'rStep'},false)}};
const logs=k=>(S.log||[]).filter(e=>e.k===k);
const hostHas=s=>{render();return appEl.innerHTML.includes(s)};
const phoneHas=(i,s)=>view(S.teams[i].pa).includes(s);
/* 翻牌中途（還在 S.rev）檢查畫面：跑到某張卡處理完就停 */
const runUntil=(f,tg)=>{let g=0;while(S.rev&&!f()&&g++<60){const A=S.rev.ask;if(A){if(A.c==='king')D({type:'rKing',team:A.t,text:'自訂題目'});else{const want=(tg||{})[A.t],o=blTargets(A.t,A.c);D({type:'rTarget',team:A.t,target:want!=null?want:o[0]})}}else D({type:'rStep'},false)}};
const four=(id,stateOk,logOk,hostTxt,ph,phTxt)=>{ok(id+' 結果',stateOk);ok(id+' 紀錄',logOk);ok(id+' 房主畫面',hostHas(hostTxt),hostTxt);if(ph!=null)ok(id+' 出牌人手機',phoneHas(ph,phTxt),phTxt)};
// v99（12-15）：上一步回到上一個畫面的開頭、完整倒數；出卡視窗；連線卡不算答對；翻開覆蓋只看真的分數；學校／偵訊室時機
const T15=CARD_MS;
// 1 結算後按上一步：回到公布答案（判分保留），不是上一題
{setup();S.win=null;S.phase='reveal';S.jShown=true;S.teams.forEach(t=>t.base=0);S.teams[1].base=2;S.judged={1:1,2:1,3:1};D({type:'pause'});D({type:'resume'});D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});fxUntil=0;tickFor(2200);
 ok('結算頁',S.phase==='result',S.phase);const q0=S.qNum;D({type:'undo'});ok('結算按上一步：回到公布答案（判分還在）',S.phase==='reveal'&&S.qNum===q0&&S.judged[1]===1&&S.teams[1].base===2,[S.phase,S.qNum,q0])}
// 2 作答前出卡時間：按上一步回來，倒數重新 15 秒，手機出卡視窗再打開一次
{setup();S.teams[1].hand=['double'];open();D({type:'pause'});D({type:'resume'});fxUntil=0;tickFor(6000);ok('出卡時間過了 6 秒',S.wleft<T15);
 pick(0,'no');pick(1,'double');pick(2,'no');pick(3,'no');run();ok('翻完到確認頁',S.phase==='qconf');fxUntil=0;tickFor(3200);ok('3 秒自動開始作答',S.phase==='answering');
 const u0=S.undoN|0;let g=0;while(!(S.phase==='pre'&&!S.rev)&&g++<10)D({type:'undo'});
 ok('一直按上一步會回到出卡時間',S.phase==='pre'&&!S.rev,[S.phase,!!S.rev]);ok('回到出卡時間：倒數重新 15 秒',S.wleft===T15,S.wleft);ok('上一步次數有記（手機出卡視窗會再打開）',(S.undoN|0)>u0)}
// 3 作答中按上一步：完整倒數
{setup();open();D({type:'winTimeout'},false);if(S.win&&S.win.none)D({type:'winTimeout'},false);fxUntil=0;tickFor(3200);ok('開始作答',S.phase==='answering');tickFor(5000);D({type:'pause'});D({type:'resume'});
 const full=stageTime(S.stage)*1000;D({type:'undo'});ok('作答中按上一步：重新完整倒數',S.phase!=='answering'||S.timer.left===full,[S.phase,S.timer&&S.timer.left,full])}
// 4 連線卡得分不算答對：懲罰卡照扣
{setup();S.teams.forEach(t=>t.base=0);S.teams[2].link=true;S.teams[2].linkJ=true;S.punish=[{by:1,cov:[1]}];const w=wrongQ(2);ok('連線卡有分、自己答錯：還是算答錯',w===true)}
// 5 翻開覆蓋：懲罰沒扣到人、陷阱沒踩到，不能出
{setup();S.teams.forEach(t=>t.base=1);S.punish=[{by:1,cov:[1]}];S.trap=[{by:1,to:2}];S.teams.forEach(t=>{t.bonus=0;t.friendBase=0});
 const b=S.teams.map(t=>t.base);S.teams.forEach(t=>t.base=0);S.teams[0].base=0;
 S.teams.forEach((t,i)=>{if(i!==S.judge)t.base=1});S.teams[3].base=0;S.punish=[{by:3,cov:[1,2,3]}];S.trap=[{by:3,to:1}];
 const r=somethingToVoid();ok('只有得分時可以出（有人答對）',r===true);
 S.teams.forEach(t=>t.base=0);S.punish=[{by:3,cov:[0,1,2,3]}];S.trap=[];ok('懲罰沒扣到人、沒人得分：不能出',somethingToVoid()===false)}
// 6 公布答案後沒人能出卡：寫無人蓋卡 2 秒（v98 也有）；作答前無人蓋卡：3 秒直接作答
{setup();open();blCheck();ok('作答前無人蓋卡 3 秒',S.win&&S.win.none&&S.wleft===3000)}
// 7 翻牌開始時手機的手牌視窗會關掉
{setup();S.teams[1].hand=['double','plus'];open();myPid=S.teams[1].pa;me=1;role='host';asPlayer=true;ui.sheet='cards';ui.autoSheet=false;pick(0,'no');pick(1,'double');pick(2,'no');pick(3,'no');autoSheet();ok('翻牌開始：手牌視窗關掉',ui.sheet!=='cards'||!S.rev,[ui.sheet,!!S.rev]);asPlayer=false;me=null}
// 8 學校、偵訊室：公布答案前做（各自為營：主持人公布前；組隊：猜題者答案翻完、被猜者答案翻開前）
const fieldSet=f=>{S.fieldsOn=true;S.fieldOf=[null,null,null,null];S.fRev=[true,true,true,true];S.fieldOf[S.si]=f};
{setup();fieldSet('school');S.stage=2;S.q=0;S.win=null;const J=S.judge;S.answers={};S.ansFrom=[];S.teams.forEach(t=>{S.answers[t.pa]='貓';S.ansFrom.push(t.pa)});S.jready=true;S.phase='reveal';S.jShown=false;
 ok('各自為營學校：公布答案前先做',fsNow()&&hostHas(L('fSchoolPick')));D({type:'jShow'});ok('學校還沒送出：主持人不能公布答案',!S.jShown);
 const p=intgCands()[0];D({type:'schoolPick',mode:p});D({type:'fsGo'});ok('送出後才能公布',S.fsDone&&(D({type:'jShow'}),S.jShown));ok('學校紀錄寫在公布答案前',(()=>{const k=S.log.map(e=>e.k);return k.lastIndexOf('school')<k.lastIndexOf('jshow')})())}
{setup('friend',6);fieldSet('intg');S.stage=2;S.q=0;S.win=null;S.answers={};S.ansFrom=[];S.revealed=[];S.teams.forEach(t=>{[t.pa,t.pb].forEach(id=>{S.answers[id]='狗';S.ansFrom.push(id)})});S.jready=true;S.phase='reveal';
 const pb=S.teams[0].pb,pa=S.teams[0].pa;D({type:'revealAns',pid:pb});ok('組隊偵訊室：猜題者還沒翻完，被猜者不能翻',!S.revealed.includes(pb));
 S.teams.forEach(()=>D({type:'revealNext'}));ok('猜題者都翻開了：到偵訊室',S.teams.every(t=>S.revealed.includes(t.pa))&&fsNow());
 D({type:'revealNext'});ok('偵訊室還沒送出：被猜者還是不能翻',!S.revealed.includes(pb));ok('確認得分按不了',(D({type:'confirmScore'}),S.phase==='reveal'));
 D({type:'intgPick',mode:pa});D({type:'intgSet',v:0});D({type:'fsGo'});D({type:'revealNext'});ok('送出後可以翻被猜者',S.revealed.includes(pb))}
{setup('friend',6);fieldSet('school');S.stage=0;S.q=0;S.win=null;S.picks={};S.teams.forEach((t,i)=>{S.picks[t.pa]='a';S.picks[t.pb]='a'});S.picksShown=true;S.jready=true;S.phase='reveal';
 const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[1].pa))));ok('組隊選擇題：學校做完前手機看不到被猜者選的',!c.picks[S.teams[0].pb]&&!!c.picks[S.teams[0].pa]);
 D({type:'schoolPick',mode:'none'});D({type:'fsGo'});const c2=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[1].pa))));ok('送出後看得到',!!c2.picks[S.teams[0].pb])}
