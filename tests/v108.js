// v108：12-25 小修正：大家從 3 分開始、主持人被扣分顯示 −1、壽司店／丟牌選牌視窗沒有關閉、紀錄職業一人一行、我的題目不受玩法關掉的關卡影響、選職業綠框、改名讀心派對、首頁更多、題數頁必出題
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
const hview=()=>{role='host';asPlayer=false;botView=null;myPid=hostPid();render();return appEl.innerHTML};
const pview=pid=>{role='host';asPlayer=true;myPid=pid;botView=pid;render();const h=appEl.innerHTML;asPlayer=false;botView=null;myPid=hostPid();return h};
/* 開一局（有開職業），停在選職業 */
function toPick(mode,n,o={}){globalThis.__NOJOBS=false;fresh(mode);if(mode==='solo')D({type:'cfgSoloN',v:n});else D({type:'cfgTeams',v:n});if(o.noCards)S.cfg.cards.on=false;S.cfg.jobs={on:true};D({type:'cfgDone'});
 const k=mode==='solo'?n:n*2;for(let i=0;i<k;i++)addBot();D({type:'start'});bots=[];
 D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});globalThis.__NOJOBS=true}
/* 選好職業 → 抽第一題（stage：0 普通、1 困難、2 專家、3 簡單） */
function toQ(mode,n,stage,jobs,o={}){toPick(mode,n,o);jobs.forEach((j,i)=>{if(j&&S.phase==='jobPick')D({type:'jobPick',team:i,mode:j})});if(S.phase==='jobPick')D({type:'jobEnd'});D({type:'jobGo'});
 if(stage!=null){S.order[0]=stage;S.stage=stage}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
/* 出卡時間：sel[i] 是要蓋的牌（'job'＝職業卡），其他不出；翻牌時要選對象就選 tgt */
function play(sel,tgt){if(S.win&&!S.rev)S.teams.forEach((_,i)=>{if(!S.win||S.rev||!S.win.can[i]||S.win.sel[i]!=null)return;D(sel[i]?{type:'bPick',team:i,card:sel[i]}:{type:'bPick',team:i,mode:'no'})});
 let g=0;while(S.rev&&g++<40){if(S.rev.ask){D({type:'rTarget',team:S.rev.ask.t,target:tgt});continue}D({type:'rStep'})}if(S.win&&S.win.none)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'})}
const tick=ms=>{lastT=performance.now()-ms;mainTick()};
const has=(h,s)=>h.includes(s),zh=I18N.zh,fr=I18N.fr;
// 1 大家從 3 分開始；規則頁寫 3 分
{toPick('friend',3);ok('開局每隊 3 分',S.teams.every(t=>t.score===3),S.teams.map(t=>t.score));ok('規則頁寫從 3 分開始',zh.rMore6.includes('3 分')&&fr.rMore6.includes('3 pts'))}
// 2 各自為營主持人這題被扣分：手機寫 −1，不是 +-1
{toQ('solo',4,1,[]);const J=S.judge;S.teams.forEach(t=>{t.base=0;t.pen=0});S.teams[J].pen=1;S.punish=[{by:(J+1)%4}];S.revealed=Object.keys(S.answers||{});applyScores();fxUntil=0;
 const P=pview(S.teams[J].pa);ok('主持人被懲罰卡扣分：寫 −1',S.phase==='result'&&/class="gv"[^>]*>−1</.test(P)&&!P.includes('+-'),(P.match(/class="gv"[^>]*>[^<]*/)||[''])[0])}
// 3 迴轉壽司店選牌：還沒選之前視窗沒有「關閉」；選好之後才有
{toQ('friend',3,1,[]);S.teams.forEach(t=>{if(!t.hand.length)t.hand=['plus']});S.win={kind:'sushi',done:S.teams.map(()=>false),used:S.teams.map(()=>false)};S.wleft=15000;
 const pa=S.teams[0].pa;let P=pview(pa);ok('壽司店選牌視窗自動打開',has(P,'data-act="sushiPick"'));ok('還沒選：沒有關閉',!has(P,'data-act="sheetClose"'));
 S.win.done[0]=true;P=pview(pa);ok('選好了：選牌視窗不再擋',!has(P,'data-act="sushiPick"'))}
// 4 紀錄：職業一人一行
{toQ('solo',4,1,['gam','doc','pol','exp']);const H=logHTML(true);const m=H.match(/🎭 職業<ul>([\s\S]*?)<\/ul>/);ok('紀錄：職業標題下一人一行',!!m&&(m[1].match(/<li>/g)||[]).length===4,m&&m[0].slice(0,200))}
// 5 我的題目：玩法把簡單、普通關掉，我的題目照樣能新增這兩關的題目
{fresh('solo');S.cfg.st[3].on=false;S.cfg.st[0].on=false;role='bank';ui.wzSub='bank';ui.qopen={0:true,1:true,2:true,3:true};render();const H=appEl.innerHTML;role='host';ui.wzSub=null;
 ok('我的題目：關掉的關卡沒有變灰',!/cfgstage off/.test(H));ok('簡單、普通都有新增題目的框',has(H,'id="cust-3"')&&has(H,'id="cust-0"'))}
// 6 選職業：選了是綠框
{toPick('solo',4);D({type:'jobPick',team:0,mode:'gam'});const P=pview(S.teams[0].pa);ok('選了的職業是綠框',/data-mode="gam" style="outline:4px solid #7dffb0/.test(P))}
// 7 改名、派對說明
{ok('名稱：讀心派對',zh.title==='讀心派對'&&zh.lnTag==='你們有多懂彼此？'&&fr.title&&fr.lnTag);ok('派對：場地職業全開',zh.wmd_adv==='場地職業全開')}
// 8 題數頁：我的玩法每關寫必出題幾題
{fresh('solo');D({type:'custNew',mode:'normal',v:'solo'});S.cfg.st[3].star=[0];
 ui.wzSub='count';render();const H=appEl.innerHTML;ui.wzSub=null;ok('題數頁：每關有「必出題 n 題」',S.cfg.cust!=null&&(H.match(/必出題 \d+ 題/g)||[]).length===STAGES.filter(s=>S.cfg.st[s].on).length,S.cfg.cust)}
{fresh('solo');ui.wzSub='count';render();const H=appEl.innerHTML;ui.wzSub=null;ok('基本／桌遊／派對沒有必出題，不寫',!H.includes('必出題'))}
