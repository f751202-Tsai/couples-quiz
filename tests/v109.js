// v109：不出回答過的題目、回答過的題目清單、歷史紀錄 10 場、遊玩總時間（0.2_11、0.2_12）
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const zh=I18N.zh,fr=I18N.fr;
const clear=()=>{for(const k in store)delete store[k]};
/* 開一場：直接跳到抽題，照真的流程抽題、換題、結算 */
function open(mode,n,cfg){bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode});if(cfg)cfg(S.cfg);D({type:'cfgDone'});for(let k=0;k<n;k++)addBot();bots=[];D({type:'start'});S.cardsOn=S.jobsOn=S.fieldsOn=false;if(S.solo)S.judge=0}
function askOne(s,swap){S.stage=s;S.anim=null;S.win=null;S.rev=null;drawQuestion();const sw=[];for(let k=0;k<(swap|0);k++){if(!S.pool[s].some((_,i)=>!S.used[s].includes(i)))break;sw.push(curQ().id);drawNewQ('swap');qAllLog()}const q=curQ();S.win=null;S.phase='reveal';S.teams.forEach(t=>t.base=0);applyScores();S.phase='reveal';S.qNum++;return{id:q.id,sw,star:isStarQ()}}
const end=()=>{S.phase='final';S.dur=60;saveHist()};
/* 測試自己記的「回答過」（不用遊戲裡的函式）：seenE＝已經結算的、resetX＝這場重新開始的 */
let seenE=new Set(),resetX=new Set(),trk=null;const draw0=drawNewQ;
const stored=m=>(JSON.parse(store['cplq-seen-v1']||'{"m":{}}').m||{})[m]||[];
drawNewQ=function(k){if(trk){const s=S.stage,P=S.pool[s].filter((_,i)=>!S.used[s].includes(i)),un=P.filter(q=>!seenE.has(q.id)||resetX.has(q.id));if(!un.length){P.forEach(q=>resetX.add(q.id));trk.reset++}draw0(k);const q=curQ();trk.n++;if(un.length&&!un.includes(q))trk.bad++;if(!un.length)trk.want=s;return}return draw0(k)};

// 1 連玩 60 場，每抽一題（含換題）都跟測試自己記的比對：還有沒回答過的題目時，不能出回答過的
for(const mode of['solo','friend','couple']){clear();seenE=new Set();trk={n:0,bad:0,reset:0};let swBack=0,listBad=0,logMiss=0;const swapped=new Set();
 for(let g=0;g<60;g++){resetX=new Set();open(mode,mode==='solo'?4:mode==='friend'?6:4);const A=[];
  for(const s of S.order)for(let k=0;k<4;k++){const r0=trk.reset,r=askOne(s,(g+k)%3===0?1:0);A.push(r.id);if(trk.reset>r0&&!S.log.some(e=>e.k==='qAll'&&e.s===s))logMiss++;if(swapped.has(r.id)&&!seenE.has(r.id))swBack++;r.sw.forEach(x=>swapped.add(x))}
  end();saveHist();resetX.forEach(x=>seenE.delete(x));A.forEach(x=>seenE.add(x));const L=stored(mode);if(L.length!==seenE.size||L.some(x=>!seenE.has(x)))listBad++}
 ok(mode+'：還有新題目時，從不出回答過的（60 場、含換題）',trk.bad===0&&trk.n>500,[trk.bad,trk.n]);ok(mode+'：出完才重新開始，紀錄有寫',trk.reset>0&&logMiss===0,[trk.reset,logMiss]);ok(mode+'：清單每場都跟測試自己記的一樣',listBad===0,listBad);ok(mode+'：被換掉的題目以後還會出現',swBack>0,swBack);ok(mode+'：歷史紀錄只留 10 場',loadHist().length===10);
 ok(mode+'：別的玩法沒有被記',['solo','friend','couple'].every(m=>m===mode||!stored(m).length))}
trk=null;
// 1b 命題中心：另一題也不出回答過的；沒選的那題不算回答過
{clear();let bad=0,n=0;for(let g=0;g<30;g++){open('solo',4);const C=new Set(stored('solo'));S.stage=2;S.anim=null;S.win=null;drawQuestion();const a=topicAlt();if(a!=null){n++;const left=S.pool[2].filter((q,i)=>!S.used[2].includes(i)&&!C.has(q.id)).length;if(left&&C.has(S.pool[2][a].id))bad++}S.win=null;S.phase='reveal';applyScores();end()}ok('命題中心另一題沒有回答過的',bad===0&&n===30,[bad,n]);ok('只記有結算的題目',stored('solo').length===30,stored('solo').length)}
// 2 關掉：會出回答過的
{clear();let rep=0;for(let g=0;g<12;g++){open('solo',4,c=>{c.fresh=false});const C=new Set(stored('solo'));for(let k=0;k<4;k++)if(C.has(askOne(2,0).id))rep++;end()}ok('關掉開關：照原本隨機，會重複',rep>0,rep);ok('關掉時不寫「全部出過了」',!S.log.some(e=>e.k==='qAll'))}
// 3 ⭐ 必出題：回答過也照樣出
{clear();let miss=0;for(let g=0;g<6;g++){open('solo',4,c=>{c.st[1].star=[3];c.st[1].tags=['一般','熟人','私密']});const want=S.stars[1].map(i=>S.pool[1][i].id);const a=askOne(1,0);if(!want.length||!want.includes(a.id))miss++;end()}ok('⭐ 回答過也每場都出',miss===0,miss)}
// 4 出完後沒有固定順序：兩次第二輪的順序不一樣
{const run=()=>{clear();const out=[];open('solo',4);const N=S.pool[2].length;for(let g=0;g*6<N*2;g++){open('solo',4);for(let k=0;k<6;k++)out.push(askOne(2,0).id);end()}return[out.slice(0,N),out.slice(N,2*N)]};const[a,b]=run();ok('第一輪每題剛好一次',new Set(a).size===a.length,[new Set(a).size,a.length]);let same=0;for(let i=0;i<a.length;i++)if(a[i]===b[i])same++;ok('第二輪順序跟第一輪不一樣',same<a.length/3,[same,a.length])}
// 5 中途離開不存；上一步會退回這場的紀錄
{clear();open('solo',4);askOne(1,0);const q0=curQ().id;ok('沒到結算：不存、不算',loadHist().length===0&&!stored('solo').includes(q0));ok('記在這場',S.qDone.length===1&&S.qDone[0]===q0);
 open('solo',4);S.stage=1;drawQuestion();S.win=null;S.phase='reveal';const snap=JSON.stringify(S);applyScores();const n1=S.qDone.length;S=JSON.parse(snap);ok('上一步：回答過的題目也退回',n1===1&&S.qDone.length===0,[n1,S.qDone.length])}
// 6 0.2_11 以前的舊紀錄（沒有題目 ID）：用題目文字對，主持人換成名字也認得
{clear();open('solo',4);const q=BANKS.solo[0].find(x=>/主持人/.test(x.zh)&&!/右邊|左邊/.test(x.zh)),A=[3,0,1,2].flatMap(s=>BANKS.solo[s]).filter(x=>!/主持人|朋友/.test(x.zh)).concat(BANKS.friend[1]),p=A[0],z=A[1];
 delete store['cplq-seen-v1'];store['cplq-hist-v1']=JSON.stringify([{gid:'old',at:1,kind:'solo',solo:true,teams:[{n:'a',sc:1,c:0,av:['a1','a1']}],log:[{k:'q',d:{x:q.zh.replace(/主持人/g,'小明')}},{k:'score',d:{l:[]}},{k:'q',d:{x:z.zh}},{k:'swap',d:{o:z.zh,x:p?p.zh:'x'}},{k:'score',d:{l:[]}}]}]);
 ok('舊紀錄：主持人是名字也認得',isSeen(q),q.zh);if(p)ok('舊紀錄：換題後回答的那題算',isSeen(p));ok('舊紀錄：被換掉的不算',!isSeen(z));
 ui.hist='list';ok('舊紀錄沒有時間就不寫',!histHTML().includes('⏱'));ui.hist=null}
// 7 遊玩總時間：扣掉暫停；上一步不會把暫停時間加回來；沒玩完不寫
{clear();const dn=Date.now;let T=1e12;Date.now=()=>T;open('solo',4);T+=600000;D({type:'pause'});T+=300000;D({type:'resume'});T+=120000;ok('暫停 5 分鐘有記',S.pzT===300000,S.pzT);S.paused=true;S.pzA=T;T+=60000;undoStack.push({k:'zz',s:JSON.stringify(S)});D({type:'undo'});ok('暫停中按上一步：那段也扣掉',S.pzT===360000,S.pzT);
 S.si=S.order.length-1;S.stage=S.order[S.si];S.win=null;S.rev=null;S.anim=null;S.qNum=S.counts[S.stage]-1;S.phase='result';S.ack=[];const r=D({type:'next'});ok('結算：總時間 12 分鐘',S.phase==='final'&&S.dur===720,[r,S.phase,S.dur]);
 if(S.phase!=='final'){S.phase='final';S.dur=720}S.log.push({k:'q',q:1,s:0,d:{x:'x'}});saveHist();ok('歷史紀錄有時間',loadHist()[0].dur===720);ui.hist='list';ok('列表寫 12 分鐘',histHTML().includes('⏱ 12 分鐘'));ok('標題寫 10 場',histHTML().includes('最近 10 場'));ui.hist=0;ok('點進去也有',histHTML().includes('⏱ 12 分鐘'));ui.hist=null;ok('超過一小時',durTxt(4320)==='1 小時 12 分鐘'&&durTxt(20)==='1 分鐘');Date.now=dn}
// 8 開關：預設開、從「題數」頁切、記住、不跟著我的玩法；手機收到的狀態
{clear();role='host';startHost(false);ok('預設開',S.cfg.fresh!==false);ui.wzSub='count';let h=wizHTML();ok('題數頁有開關',h.includes('data-act="cfgFresh"')&&h.includes('不出回答過的題目')&&/class="sw on" data-act="cfgFresh"/.test(h));ui.wzSub=null;ok('題數那列寫只出新題',wizHTML().includes('只出新題'));
 D({type:'cfgFresh'});ok('關掉：那列不寫',S.cfg.fresh===false&&!wizHTML().includes('只出新題'));commit();startHost(false);ok('重開房間記得是關的',S.cfg.fresh===false);D({type:'modeUse',mode:'adv'});ok('換遊戲模式不會動到開關',S.cfg.fresh===false);D({type:'cfgFresh'});ok('再打開',S.cfg.fresh===true);
 ok('手機不能切（只有房主）',!CLIENT_ACTS.includes('cfgFresh'));open('solo',4);askOne(1,0);S.phase='final';S.dur=90;const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[0].pa))));ok('手機也收到回答過的題目和時間（手機自己也存紀錄）',c&&c.qDone.length===1&&c.dur===90,c&&[c.qDone,c.dur]);
 ok('新文字中法都有',['durMin','durH','frT','frS','lgQAll','frList','frCnt','frLead','frSt','frClear','frClearQ'].every(k=>zh[k]&&fr[k]));ok('遊戲紀錄那行',logListHTML([{k:'qAll',d:{s:0},s:0,q:1}]).includes('普通題全部出過了'))}
// 9 瀏覽器空間不夠：少存幾步上一步，遊戲本身還是存得下、能繼續
{clear();open('solo',4);undoStack=Array.from({length:25},()=>({k:'x',s:JSON.stringify(S)}));const ls=localStorage,o=ls.setItem,lim=JSON.stringify({code,S,undo:undoStack.slice(-5)}).length;ls.setItem=(k,v)=>{if(String(v).length>lim)throw new Error('quota');return o.call(ls,k,v)};save();ls.setItem=o;const d=JSON.parse(store['cplq-host2']||'null');ok('空間不夠：留 3 步、遊戲存得下',!!d&&d.S.gid===S.gid&&d.undo.length===3,d&&d.undo.length);save();ok('空間夠：照樣存 25 步',JSON.parse(store['cplq-host2']).undo.length===25)}
// 10 看得到的清單：題數頁的數字、點進去的題目、全部清掉
{clear();open('solo',4);const ids=[3,0,1,2].map(s=>askOne(s,0).id),z=S.pool[S.stage][S.q].zh;end();role='host';startHost(false);D({type:'cfgMode',mode:'solo'});ui.wzSub='count';let h=wizHTML();const tot=frData().reduce((a,x)=>a+x.t,0);ok('題數頁寫 4／總題數',h.includes('回答過的題目')&&h.includes('4／'+tot+' 題'),tot);
 ui.wzSub='frList';h=wizHTML();ok('點進去列得出那 4 題',ids.length===4&&h.includes(esc(z))&&(h.match(/class="mrow"/g)||[]).length===4);ok('最上面寫三種玩法的總數',h.includes('共 4 題：各自為營 4・朋友 0・情侶 0'));ok('有清掉的按鈕',h.includes('data-act="frClear"'));
 D({type:'cfgMode',mode:'friend'});ui.wzSub='frList';ok('換玩法：另一份清單，沒有按鈕',!wizHTML().includes('data-act="frClear"'));D({type:'cfgMode',mode:'solo'});
 ui.ask=null;handleLocal({type:'frClear'});ok('清掉前先跳確認框',!!ui.ask&&stored('solo').length===4);handleLocal(ui.ask.a);ok('清掉了、歷史紀錄還在',stored('solo').length===0&&loadHist().length===1);ui.ask=null;ui.wzSub=null}
// 11 沒有提早結束：組隊要全部作答完或時間到
{clear();open('friend',6);S.stage=0;drawQuestion();S.anim=null;S.win=null;S.phase='pre';D({type:'startAnswer'});let h=(renderStage(false),app.innerHTML);ok('還沒作答完：按鈕是灰的',S.phase==='answering'&&!h.includes('data-act="endAnswer"')&&h.includes('公布答案（等作答完）'));ok('按了也沒用',handleLocal({type:'endAnswer'})===true&&S.phase==='answering');
 D({type:'timeUp'});ok('時間到可以公布',(renderStage(false),app.innerHTML).includes('data-act="endAnswer"')&&handleLocal({type:'endAnswer'})===false)}
// 12 連按保護：同一個階段裡換畫面也算換畫面（地圖、關卡結束、排座位、公布答案）
{clear();open('solo',4);const t=(ph,k)=>{S.phase=ph;S[k]=0;const a=scrKey();S[k]=1;return a!==scrKey()};ok('地圖、關卡結束、排座位、公布答案都算換畫面',t('map','mapStep')&&t('stageEnd','endStep')&&t('intro','ordDone')&&t('reveal','jShown'))}
// 13 關掉一關：標籤全部熄掉；開關打開亮回來；關著時勾一個只亮那個並打開；全部取消自動關
{clear();role='host';startHost(false);D({type:'custNew'});if(S.cfg.cust==null)S.cfg.cust=0;const st=S.cfg.st[0];st.on=true;st.tags=['一般','熟人'];const lit=()=>(qStageHTML(0).match(/aria-pressed="true"/g)||[]).length;
 ok('開著：亮兩個',lit()===2,lit());D({type:'cfgStage',stage:0});ok('關掉：全部熄掉',!st.on&&lit()===0,lit());D({type:'cfgStage',stage:0});ok('再打開：亮回兩個',st.on&&lit()===2,lit());
 D({type:'cfgStage',stage:0});D({type:'cfgTag',stage:0,mode:'一般'});ok('關著時勾一般：打開、只亮一般',st.on&&lit()===1&&st.tags.join()==='一般',st.tags);D({type:'cfgTag',stage:0,mode:'一般'});ok('標籤都沒了：自動關',!st.on&&lit()===0);D({type:'cfgStage',stage:0});ok('沒勾過時打開：亮一般',st.on&&st.tags.join()==='一般',st.tags)}
