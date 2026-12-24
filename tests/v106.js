// v106：🔎 調查局（12-24）：只限各自為營；主持人作答後跳出視窗；主持人按「問完了」才開始倒數；不加分、寫一行紀錄
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
const hview=()=>{role='host';asPlayer=false;botView=null;myPid=hostPid();render();return appEl.innerHTML};
const pview=pid=>{role='host';asPlayer=true;myPid=pid;botView=pid;render();const h=appEl.innerHTML;asPlayer=false;botView=null;myPid=hostPid();return h};
/* 開一局各自為營，到作答（stage：0 普通、1 困難） */
function toAns(n,stage){globalThis.__NOFIELDS=false;fresh('solo');D({type:'cfgSoloN',v:n});D({type:'cfgDone'});for(let i=0;i<n;i++)addBot();D({type:'start'});bots=[];
 D({type:'ordDone'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();
 S.fieldOf[0]='inv';S.fieldUsed=[...new Set(S.fieldOf.filter(Boolean))];S.order[0]=stage;S.stage=stage;
 D({type:'deal'});if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});
 D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});if(S.phase==='topic')D({type:'topicPick',mode:'a'});
 S.q=S.pool[S.stage].findIndex(q=>!q.each);S.win=null;blToConf();D({type:'qcGo'});globalThis.__NOFIELDS=true}
const tick=ms=>{lastT=performance.now()-ms;mainTick()};
// 1 場地設定
{globalThis.__NOFIELDS=false;fresh('friend');ok('組隊選不到（只限各自為營）',cfgFieldOff('inv')==='fSoloOnly');fresh('solo');ok('各自為營可以選',!cfgFieldOff('inv'));
 S.solo=true;ok('普通、困難、專家有，簡單沒有',fieldOK('inv',0)&&fieldOK('inv',1)&&fieldOK('inv',2)&&!fieldOK('inv',3));globalThis.__NOFIELDS=true;
 fresh('solo');ok('說明',fds('inv')==='主持人作答後，第一個舉手的人，可以問主持人一個問題，主持人只能點頭或搖頭'||fds('inv')==='主持人作答後，第一個舉手的人可以問主持人一個問題，主持人只能點頭或搖頭',fds('inv'))}
// 2 困難題：主持人寫好 → 跳出視窗，倒數還沒開始
{toAns(4,1);ok('到作答',S.phase==='answering'&&!jReady(),S.phase);const J=S.judge,JP=S.teams[J].pa,oth=S.teams.find((t,i)=>i!==J).pa;
 D({type:'judgeDone',pid:JP,text:'貓咪'});ok('主持人寫好：跳出調查局',S.inv===1&&!jReady(),S.inv);
 const left=S.timer.left;tick(3000);ok('視窗開著倒數不動',S.timer.left===left&&S.phase==='answering');
 ok('猜題者還不能作答（還沒開始）',!jReady());
 const PJ=pview(JP);ok('主持人手機有「問完了」',PJ.includes('data-act="invDone"')&&PJ.includes('問完了 ▶')&&PJ.includes('現在可以問主持人一個問題'));
 const PO=pview(oth);ok('其他手機寫等主持人按問完了',!PO.includes('data-act="invDone"')&&PO.includes('按「問完了」')&&PO.includes(esc(tn(J))));
 let H=hview();ok('房主畫面也有視窗、要按代按',H.includes('調查局')&&!H.includes('data-act="invDone"')&&H.includes('data-act="invPx"'));
 handleLocal({type:'invPx'});H=hview();ok('按代按後房主畫面有「問完了」',H.includes('data-act="invDone"'));
 ok('主持人手機送來的收得到',soloCtlOK({type:'invDone',pid:JP})&&!soloCtlOK({type:'invDone',pid:oth}));
 D({type:'endAnswer'});ok('視窗開著不能結束作答',S.phase==='answering');
 D({type:'invDone'});ok('問完了：開始倒數',!S.inv&&jReady()&&S.timer.running&&S.timer.left===stageTime(S.stage)*1000);
 ok('紀錄寫問了一個問題',S.log.some(e=>e.k==='inv'));ok('沒有分數、沒有動畫',!S.anim||S.anim.k!=='rev');
 D({type:'judgeDone',pid:JP,text:'狗'});ok('同一題不會再跳一次',!S.inv)}
// 3 主持人沒按寫好、時間到但有寫字 → 一樣跳視窗
{toAns(4,1);const JP=S.teams[S.judge].pa;S.answers[JP]='有寫';S.timer.left=0;D({type:'gTimeout'});ok('寫字時間到：跳出調查局',S.inv===1&&!jReady())}
// 4 普通題：主持人鎖定答案才跳；視窗開著其他人不能選；問完倒數重新開始
{toAns(4,0);const J=S.judge,JP=S.teams[J].pa,o=S.teams.map((t,i)=>i).filter(i=>i!==J).map(i=>S.teams[i].pa);const v=validPick('a')?'a':0;
 D({type:'pick',pid:o[0],v});D({type:'pickLock',pid:o[0]});ok('其他人先鎖定不會跳',!S.inv);
 D({type:'pick',pid:JP,v});ok('主持人只選還沒鎖定不會跳',!S.inv);D({type:'pickLock',pid:JP});ok('主持人鎖定：跳出調查局',S.inv===1);
 ok('視窗開著其他人不能選',D({type:'pick',pid:o[1],v})===false||!(S.picks||{})[o[1]]);
 o.slice(1).forEach(p=>{S.picks[p]=v;(S.pickLock=S.pickLock||[]).push(p)});tick(100);ok('大家都選好了也不會自動結束（視窗開著）',S.phase==='answering');
 S.pickLock=S.pickLock.filter(p=>p===o[0]||p===JP);o.slice(1).forEach(p=>delete S.picks[p]);
 S.timer.left=1000;D({type:'invDone'});ok('問完了：倒數重新開始',!S.inv&&S.timer.left===stageTime(S.stage)*1000&&S.timer.running)}
// 5 上一步
{toAns(4,1);const JP=S.teams[S.judge].pa;D({type:'judgeDone',pid:JP,text:'貓'});D({type:'invDone'});D({type:'undo'});ok('上一步：回到調查局視窗',S.inv===1&&!jReady(),S.inv)}
// 6 手機收到的狀態
{toAns(4,1);const JP=S.teams[S.judge].pa;D({type:'judgeDone',pid:JP,text:'貓'});const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams.find((t,i)=>i!==S.judge).pa))));ok('手機收得到視窗狀態',c&&c.inv===1)}
