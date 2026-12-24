// v105：🗂️ 命題中心（12-24）：抽題前看兩題選一題；30 秒沒選用第一題；沒選的放回題庫；只剩 1 題、換題卡不給選
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
const hview=()=>{role='host';asPlayer=false;botView=null;myPid=hostPid();render();return appEl.innerHTML};
const pview=pid=>{role='host';asPlayer=true;myPid=pid;botView=pid;render();const h=appEl.innerHTML;asPlayer=false;botView=null;myPid=hostPid();return h};
/* 開一局，第一關場地換成命題中心，停在抽題前 */
function toDraw(mode,n,stage){globalThis.__NOFIELDS=false;fresh(mode);if(mode==='solo')D({type:'cfgSoloN',v:n});else D({type:'cfgTeams',v:n});D({type:'cfgDone'});
 const k=mode==='solo'?n:n*2;for(let i=0;i<k;i++)addBot();D({type:'start'});bots=[];
 D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();
 S.fieldOf[0]='topic';S.fieldUsed=[...new Set(S.fieldOf.filter(Boolean))];if(stage!=null){S.order[0]=stage;S.stage=stage}
 D({type:'deal'});if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});
 globalThis.__NOFIELDS=true}
const draw=()=>{D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})};
// 1 場地設定、說明
{fresh('friend');ok('四個難度都能出現',[3,0,1,2].every(s=>fieldOK('topic',s)));ok('組隊說明寫房主',fds('topic')==='房主抽題前看兩個題目，選一個當這題的題目',fds('topic'));
 fresh('solo');ok('各自為營說明寫主持人',fds('topic')==='主持人抽題前看兩個題目，選一個當這題的題目',fds('topic'));LANG='fr';ok('法文各自為營寫 juge',fds('topic').startsWith('Le juge'));LANG='zh'}
// 2 組隊：房主畫面選；手機只寫在等
{toDraw('friend',3);ok('場地揭曉是命題中心',curField()==='topic',S.fieldOf);draw();ok('抽題後先選題目',S.phase==='topic'&&S.topic&&S.topic.a!==S.topic.b,S.phase);
 const T=S.topic,u0=S.used[S.stage].slice();ok('第一題先算用過、第二題還沒',u0.includes(T.a)&&!u0.includes(T.b));
 let H=hview();ok('房主畫面有兩個題目按鈕和倒數',(H.match(/data-act="topicPick"/g)||[]).length===2&&H.includes('wtimer')&&H.includes('選一個當這題的題目'));
 const P=pview(S.teams[0].pa);ok('手機看不到題目、寫房主正在選',!P.includes('data-act="topicPick"')&&P.includes('房主正在選題目…'));
 ok('選題目時不能開始作答',D({type:'startAnswer'})===false||S.phase==='topic');
 D({type:'topicPick',mode:'b'});ok('選第二題：這題變第二題',S.q===T.b&&S.phase!=='topic',S.phase);ok('沒選的放回題庫',!S.used[S.stage].includes(T.a)&&S.used[S.stage].includes(T.b));
 ok('紀錄寫房主從兩題中選了這題',S.log.some(e=>e.k==='topic'&&!e.d.n&&!e.d.t));
 const qi=S.log.findIndex(e=>e.k==='q'&&e.q===S.log.find(x=>x.k==='topic').q);ok('選完才寫題目紀錄',qi>S.log.findIndex(e=>e.k==='topic'))}
// 3 各自為營：主持人手機選；房主畫面代按
{toDraw('solo',4);draw();ok('各自為營：到選題目',S.phase==='topic');const J=S.judge,JP=S.teams[J].pa;
 ok('主持人手機可以選',(pview(JP).match(/data-act="topicPick"/g)||[]).length===2);
 const oth=S.teams.find((t,i)=>i!==J).pa;const P=pview(oth);ok('其他人手機寫 👑 X 正在選題目',!P.includes('data-act="topicPick"')&&P.includes('正在選題目…')&&P.includes(esc(tn(J))));
 let H=hview();ok('房主畫面不能直接選、有代按',!H.includes('data-act="topicPick"')&&H.includes('data-act="topicPx"'));
 handleLocal({type:'topicPx'});H=hview();ok('按代按後可以選',(H.match(/data-act="topicPick"/g)||[]).length===2);
 ok('主持人手機送來的收得到',soloCtlOK({type:'topicPick',mode:'a',pid:JP})&&!soloCtlOK({type:'topicPick',mode:'a',pid:oth}));
 const a=S.topic.a;D({type:'topicPick',mode:'a'});ok('選第一題',S.q===a);ok('紀錄寫主持人名字',S.log.some(e=>e.k==='topic'&&e.d.n===tn(J)))}
// 4 時間到：用第一題
{toDraw('friend',3);draw();const a=S.topic.a;S.wleft=10;lastT=performance.now()-50;mainTick();ok('時間到自動用第一題',S.q===a&&S.phase!=='topic',S.phase);ok('紀錄寫時間到',S.log.some(e=>e.k==='topic'&&e.d.t))}
// 5 只剩 1 題：不給選
{toDraw('friend',3);const st=S.stage,all=S.pool[st].map((_,i)=>i);S.used[st]=all.slice(1);(S.stars||[])[st]=[];draw();ok('只剩 1 題：直接出題',S.phase!=='topic'&&S.q===0,S.phase)}
// 6 ⭐ 必出題配 ⭐
{toDraw('friend',3);const st=S.stage;S.stars=S.stars||[[],[],[],[]];S.stars[st]=[1,2];S.used[st]=[];draw();ok('⭐ 題兩個選項都是 ⭐',S.phase==='topic'&&[1,2].includes(S.topic.a)&&[1,2].includes(S.topic.b),S.topic);
 D({type:'topicPick',mode:'a'});const left=S.topic==null&&[1,2].find(i=>!S.used[st].includes(i));ok('沒選的 ⭐ 題還在題庫',left!=null&&left!==false,S.used[st])}
{toDraw('friend',3);const st=S.stage;S.stars=S.stars||[[],[],[],[]];S.stars[st]=[1];S.used[st]=[];draw();ok('只剩 1 個 ⭐ 題：不給選（不會把 ⭐ 換掉）',S.phase!=='topic'&&S.q===1,S.phase)}
// 7 換題卡：不給選
{toDraw('friend',3);draw();D({type:'topicPick',mode:'a'});const q0=S.q;if(S.win){const i=0;S.teams[i].hand=['swapQ'];S.win.done[i]=false;S.win.can[i]=true;D({type:'useCard',team:i,card:'swapQ',confirmed:true})}
 ok('換題卡換來的題目直接用',S.phase!=='topic'&&!S.topic,S.phase)}
// 8 上一步
{toDraw('friend',3);draw();const T=S.topic;D({type:'topicPick',mode:'b'});D({type:'undo'});ok('上一步：回到選題目、兩題一樣',S.phase==='topic'&&S.topic&&S.topic.a===T.a&&S.topic.b===T.b,S.phase)}
// 9 手機收到的狀態
{toDraw('solo',4);draw();const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[S.judge].pa))));ok('主持人手機收得到兩題',c&&c.phase==='topic'&&c.topic&&c.topic.b===S.topic.b)}
