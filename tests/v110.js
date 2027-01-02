// v110：換手機回來（暫停中也能、答案和已送出都在）、統計修正（觀眾、醫生擋炸彈、職業無效、名次）（0.2_19）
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
globalThis.__STT={on:true};shareOn=true;
const old=i=>S.teams[i].pa;
// 1 選人的關：選好並送出 → 換手機 → 答案和已送出都在
{toQ('friend',3,3,[]);play([]);ok('走到作答',S.phase==='answering',S.phase);const a=old(0);S.players.find(p=>p.id===a)||S.players.push({id:a,name:'A'});
 const v=validPick('a')?'a':validPick('y')?'y':'t1';D({type:'pick',pid:a,v},true);D({type:'pickLock',pid:a},true);ok('送出了',S.picks[a]===v&&S.pickLock.includes(a));stTick();const tm=stCur()._tm[a];
 D({type:'pause'});D({type:'reclaim',pid:'newphonea',old:a},true);ok('暫停中也能按「我是○○」，遊戲還是暫停',old(0)==='newphonea'&&S.paused);
 ok('選的答案、已送出都還在',S.picks.newphonea===v&&!(a in S.picks)&&S.pickLock.includes('newphonea')&&!S.pickLock.includes(a),[S.picks,S.pickLock]);
 ok('作答秒數跟著搬',tm>0&&stCur()._tm.newphonea===tm&&!stCur()._tm[a]);
 D({type:'pick',pid:'newphonea',v},true);ok('暫停中其他動作照樣不能做',S.paused);D({type:'resume'});ok('繼續後玩得下去',!S.paused);
 D({type:'reclaim',pid:'newphoneb',old:'nobody'},true);ok('認不存在的座位沒反應',!slotOf('newphoneb'))}
// 1b 打字的關：被猜者寫好、猜題者送出 → 換手機都在；私人提示（情報、占卜）也跟著
{toQ('friend',3,1,[]);play([]);const A=S.teams[0].pa,B=S.teams[0].pb;S.teams.forEach((t,i)=>{D({type:'answer',pid:t.pb,text:'甲'+i},true);D({type:'written',pid:t.pb},true)});ok('被猜者都寫好',jReady(),S.written);
 D({type:'answer',pid:A,text:'乙'},true);D({type:'ansDone',pid:A},true);S.priv={[A]:[{k:'seer',ch:'乙'}]};S.away={[A]:3};
 D({type:'reclaim',pid:'phoneaa1',old:A},true);D({type:'reclaim',pid:'phonebb1',old:B},true);
 ok('打字的答案、已送出、寫好了、私人提示都在',S.answers.phoneaa1==='乙'&&S.answers.phonebb1==='甲0'&&S.done2.includes('phoneaa1')&&S.written.includes('phonebb1')&&S.priv.phoneaa1&&!S.priv[A]&&S.away.phoneaa1===3,[S.done2,S.written]);
 const all=JSON.stringify({...S,stat:0});ok('狀態裡沒有留下舊手機',!all.includes(A)&&!all.includes(B))}
// 2 醫生：只擋到炸彈＝成功 1 次；同一題擋懲罰卡＋炸彈也只加 1 次
for(const both of[0,1]){toQ('solo',4,1,['doc','doc','doc','doc']);const J=S.judge,i=(J+1)%4;S.rev={list:[{t:i,c:'job'}],k:0,wl:0};jobFlip(S.rev.list[0]);S.rev=null;S.win=null;
 ok('醫生發動了',S.teams[i].jobOn&&stCur().jobs.some(x=>x[0]===i&&x[1]==='doc'),stCur().jobs);
 S.teams.forEach(t=>{t.base=0;t.hand=t.hand.filter(c=>c!=='bomb')});S.teams[i].hand.push('bomb');S.bombX=2;if(both){S.punish=[{by:(J+2)%4}];S.teams[i].pen=1}
 applyScores();const r=stCur(),x=r.jobs.find(y=>y[0]===i);ok((both?'懲罰卡＋炸彈':'只有炸彈')+'：醫生成功剛好 1 次',x[2]===1&&S.stat.jb.doc.ok===1&&r.db.some(y=>y[1]==='bomb')&&(!both||r.db.some(y=>y[1]==='punish')),[x,S.stat.jb.doc.ok,r.db]);
 ok('發動 1 次、不算無效',S.stat.jb.doc.use===1&&!S.stat.jb.doc.nx&&!r.jn)}
// 3 觀眾：換手機回來的人不算；真的只看的算 1 人（離開也算來過）
{toQ('solo',4,1,[]);const keep=conns;const a=old(1);conns=[{open:true,pid:a,send(){}}];stTick();ok('一開始沒有觀眾',SX.ns===0,SX.ns);
 conns=[{open:true,pid:'newphonec',send(){}}];stTick();D({type:'reclaim',pid:'newphonec',old:a},true);stTick();ok('換手機回來：觀眾 0 人',SX.ns===0,SX.ns);
 conns.push({open:true,pid:a,send(){}});stTick();ok('舊手機又連上來也不算',SX.ns===0,SX.ns);conns=[{open:true,pid:'watcher01',send(){}}];stTick();conns=[];stTick();ok('只看不玩的人：1 人',SX.ns===1&&stBuild('quit').cfg.ns===1,SX.ns);
 const o=JSON.stringify(stBuild('quit'));ok('送出的統計沒有手機代號',!/watcher01|newphonec/.test(o));conns=keep;
 stInit();ok('新的一場重新算',SX.ns===0&&!Object.keys(SX.wp).length&&!Object.keys(SX.sp).length)}
// 4 職業無效：強盜用了以後被換成主持人 → jn、nx；送出的那筆也有
{toQ('solo',4,1,['robber','robber','robber','robber']);const J=S.judge,i=(J+1)%4,o=(J+2)%4;jobUse({t:i,c:'job',j:'robber'},o);S.win=null;S.judge=i;S.teams.forEach(t=>t.base=0);S.teams[o].base=1;applyScores();const r=stCur(),x=stBuild('quit');
 ok('強盜變成主持人：記無效',JSON.stringify(r.jn)===JSON.stringify([[i,'robber']])&&S.stat.jb.robber.nx===1&&S.stat.jb.robber.ok===0&&S.stat.jb.robber.use===1,[r.jn,S.stat.jb.robber]);
 ok('送出的統計有 jn、nx',x.qs.some(q=>q.jn)&&x.jb.robber.nx===1)}
// 4b 政客猜對、對方沒手牌：無效，不會同時算成功；對方有牌：成功
for(const empty of[1,0]){toQ('solo',4,1,['pol','pol','pol','pol']);const J=S.judge,i=(J+1)%4,o=(J+2)%4;jobUse({t:i,c:'job',j:'pol'},o);S.win=null;S.teams.forEach(t=>{t.base=0;t.hand=t.hand.filter(c=>c!=='bomb')});S.teams[i].base=1;S.teams[o].hand=empty?[]:['double'];applyScores();const q=S.stat.jb.pol;
 ok(empty?'政客：對方沒手牌＝無效、不算成功':'政客：對方有牌＝成功',q.use===1&&(empty?q.ok===0&&q.nx===1&&!!stCur().jn:q.ok===1&&!q.nx&&!stCur().jn),[q,stCur().jobs])}
// 5 名次：同分比答對題數、再比剩牌，跟結算頁一樣
{toQ('solo',5,1,[]);let bad=0;for(let n=0;n<300;n++){S.teams.forEach(t=>{t.score=Math.floor(R()*3);t.nRight=Math.floor(R()*3);t.hand=Array(Math.floor(R()*3)).fill('plus')});rankList().forEach(x=>{if(stRank(x.i)!==x.rk)bad++})}ok('統計名次＝結算名次（300 次）',bad===0,bad);
 S.teams.forEach((t,i)=>{t.score=5;t.nRight=i;t.hand=[]});ok('同分、答對多的名次在前面',stRank(4)===1&&stRank(0)===5);
 S.teams.forEach((t,i)=>{t.score=i?5:2;t.nRight=9});ok('最低分仍然只看分數',isLowest(0)&&!isLowest(1))}
// 6 上一步：統計一起退回
{toQ('solo',4,1,['robber','robber','robber','robber']);const b=JSON.stringify(S),J=S.judge,i=(J+1)%4;jobUse({t:i,c:'job',j:'robber'},(J+2)%4);S.judge=i;S.win=null;S.teams.forEach(t=>t.base=1);applyScores();const n=S.stat.jb.robber.nx;S=JSON.parse(b);ok('退回後無效次數也回去',n===1&&!S.stat.jb.robber.nx)}
delete globalThis.__STT;
// 7 作答秒數：每次加減 5 秒、到上下限停住、舊的零頭對齊、舊預設換新、自己改過的不動
{fresh('solo');const T=()=>S.cfg.times,c=(s,v)=>{D({type:'cfgTime',stage:s,v});return T()[s]};
 ok('簡單、普通：一次 5 秒',c(3,1)===25&&c(3,-1)===20&&c(0,-1)===15&&c(0,1)===20);ok('困難、專家：預設 60、一次 5 秒',c(1,1)===65&&c(1,-1)===60&&c(2,-1)===55&&c(2,1)===60);
 for(let k=0;k<80;k++)[0,1,2,3].forEach(s=>c(s,-1));ok('最少 5／5／15／15 秒',T().join()==='5,15,15,5',T());for(let k=0;k<80;k++)[0,1,2,3].forEach(s=>c(s,1));ok('最多 30／30／300／300 秒',T().join()==='30,300,300,30',T());
 T()[3]=23;ok('23 秒按加＝25',c(3,1)===25);T()[3]=23;ok('23 秒按減＝20',c(3,-1)===20);
 const ld=a=>{const o=JSON.parse(JSON.stringify(S.cfg));o.times=a;localStorage.setItem(CFG_KEY,JSON.stringify(o));return loadCfg().times.join()};
 ok('舊預設自動換成新的',ld([20,45,45,20])==='20,60,60,20'&&ld([15,30,30,15])==='20,60,60,20');ok('自己改過的不動',ld([20,45,90,25])==='20,45,90,25',ld([20,45,90,25]));
 LANG='zh';ok('畫面寫 1 分鐘',(S.cfg.times=TDEF.slice(),timesHTML().includes('1 分鐘')))}
// 8 第一名換人、中場名次：炸彈爆炸、醫生 +1 都算完才看（0.2_22）
{const go=(jobs)=>{toQ('solo',4,1,jobs);S.rev=null;S.win=null;S.punish=[];S.teams.forEach(t=>{t.base=0;t.nRight=0;t.hand=[]});S.cfg.st.forEach(x=>x.count=0);S.cfg.st[S.order[0]].count=1;return(S.judge+1)%4};globalThis.__STT={on:true};
 let i=go([]),o=(i+1)%4;S.teams.forEach((t,k)=>t.score=k===i?6:k===o?5:1);S.stat.ldr=i;S.teams[i].hand=['bomb'];S.bombX=2;applyScores();
 ok('炸彈炸掉第一名 2 分：算換人，中場名次用炸完的分數',S.teams[i].score===4&&S.stat.lead===1&&S.stat.ldr===o&&S.stat.rh[o]===1&&S.stat.rh[i]===2,[S.stat.lead,S.stat.rh]);
 i=go(['doc','doc','doc','doc']);o=(i+1)%4;S.teams.forEach((t,k)=>t.score=k===i?5:k===o?5:1);S.stat.ldr=o;jobUse({t:i,c:'job',j:'doc'});S.teams[i].hand=['bomb'];S.bombX=2;applyScores();
 ok('醫生擋下 +1 變第一名：算換人',S.teams[i].score===6&&S.stat.lead===1&&S.stat.ldr===i&&S.stat.rh[i]===1,[S.stat.lead,S.stat.rh]);
 i=go([]);S.teams.forEach((t,k)=>t.score=k===i?6:1);S.stat.ldr=i;applyScores();ok('第一名沒變：不算換人',S.stat.lead===0&&S.stat.rh[i]===1);S.stat=null;stMid();ok('沒有記統計時不出錯',true);delete globalThis.__STT}
// 9 01-03 雲端藍字新題、改文字、換新題、朋友組隊也出的普通歡樂題（0.2_23）
{const F=(m,s,id)=>BANKS[m][s].filter(q=>q.id===id&&!q.gone),rg=(p,a,b)=>Array.from({length:b-a+1},(_,i)=>p+String(a+i).padStart(4,'0')),bad=[];
 const pl=[[3,'cfs',[...rg('E-',105,153),...rg('E-',1039,1044)]],[0,'c',['N-0044','N-1011']],[0,'s',[...rg('N-',2095,2099),'N-2107']],[0,'fs',[...rg('N-',2100,2106),...rg('N-',2108,2114),...rg('N-',3057,3064),'N-3020','N-3021','N-3022','N-3023','N-3026','N-3027','N-3028','N-3029','N-3039','N-3042']],[1,'c',['H-0035']],[1,'fs',[...rg('H-',2077,2080),'H-3026','H-3017','H-3018']],[2,'c',['X-0029','X-1003']],[2,'fs',[...rg('X-',2062,2068),...rg('X-',3022,3029)]]];
 pl.forEach(([s,ms,ids])=>ids.forEach(id=>[['c','couple'],['f','friend'],['s','solo']].forEach(([k,m])=>{const a=F(m,s,id),n=ms.includes(k)?1:0;if(a.length!==n)return bad.push([m,id,a.length]);if(!n)return;const q=a[0];
  if(!q.fr||/新增|更新|（普）|選項|±/.test(q.zh)||(m==='solo'?/被猜者/.test(q.zh)||/personne devinée/.test(q.fr):/主持人/.test(q.zh)||/juge/.test(q.fr)))bad.push([m,id,q.zh,q.fr]);if(s===3&&!(q.o.length===2&&q.ofr.length===2&&q.o.every(x=>x.length<=20)&&q.ofr.every(x=>x.length<=30)))bad.push([id,q.o,q.ofr]);
  if(s&&(!q.me||!q.mefr||/被猜者|主持人|你/.test(q.me)||/personne devinée|juge/.test(q.mefr)))bad.push([m,id,q.me,q.mefr])})));ok('新題放對模式、中法文和選項齊全',!bad.length,bad.slice(0,6));
 ok('個人戰普通題不寫「你覺得」（前面會自動加「○○認為，」）',!BANKS.solo[0].some(q=>!q.gone&&/^你覺得/.test(q.zh)),BANKS.solo[0].filter(q=>!q.gone&&/^你覺得/.test(q.zh)).map(q=>q.id));
 ok('不能選主持人自己的 6 題',[...rg('N-',2095,2099),'N-2107'].every(id=>F('solo',0,id)[0].noJ===1));ok('鞋子題沒有重複',['friend','solo'].every(m=>BANKS[m][1].filter(q=>/幾雙鞋/.test(q.zh)).length===1));
 ok('圖片題朋友組隊也有圖',['N-3026','N-3027'].every(id=>F('friend',0,id)[0].img&&F('friend',0,id)[0].img===F('solo',0,id)[0].img));
 ok('排序題手機可以點順序（中法都 4 項）',['friend','solo'].every(m=>['X-2062','X-2063','X-2068'].every(id=>{const r=rankOf(F(m,2,id)[0]);return r&&r.zh.length===4&&r.fr&&r.per===1&&F(m,2,id)[0].max===4})));
 ok('換掉的舊題不出了',['friend','solo'].every(m=>[1,2].every(s=>!BANKS[m][s].some(q=>!q.gone&&/跟自己最像|最難約|最適合一起去旅行/.test(q.zh)))));
 ok('改的文字',F('couple',3,'E-0010')[0].zh==='被猜者上完廁所後，會先把馬桶蓋放下來再沖水嗎？'&&F('solo',2,'X-2030')[0].zh==='主持人現在上半身穿幾件衣服？（含內衣）'&&F('friend',1,'H-2002')[0].me==='我們認識多久了？（差 1 年以內都算對）'&&F('solo',0,'N-2100')[0].zh==='誰的想法最正向？');
 ok('標籤',F('solo',2,'X-3022')[0].tag==='私密'&&F('couple',3,'E-0140')[0].tag==='私密'&&F('friend',1,'H-2079')[0].tag==='熟人'&&F('solo',3,'E-0105')[0].tag==='一般');
 const tgs={私密:['N-0006','N-2094','N-3056','H-2073'],熟人:['N-2083','H-2002']};ok('6 題標籤照雲端（0.2_25）',Object.keys(tgs).every(t=>tgs[t].every(id=>{const a=Object.values(BANKS).flat(2).filter(q=>q.id===id);return a.length&&a.every(q=>q.tag===t)})));
 const dup=[];for(const m in BANKS)BANKS[m].forEach((b,s)=>{const d={};b.filter(q=>!q.gone).forEach(q=>{if(d[q.id]||/^T/.test(q.id))dup.push([m,s,q.id]);d[q.id]=1})});ok('每一關 ID 不重複、每題都有 ID',!dup.length,dup.slice(0,5))}
// 10 卡牌設定 B 版（0.2_26）：不寫說明、點卡名開大卡、開關、不能用的卡、抽牌表
{for(const m of['solo','friend'])for(const lg of['zh','fr']){LANG=lg;fresh(m);D({type:'cfgPreset',mode:'adv'});let H=cardCfgHTML();const ks=Object.keys(CARDS).filter(c=>!otherPlay(c));
  ok(`${m} ${lg} 每張卡都有開大卡的按鈕、沒有說明文字`,ks.every(c=>H.includes(`class="cnm" data-act="cinfo" data-card="${c}"`))&&(H.match(/data-act="cinfo"/g)||[]).length===ks.length&&!ks.some(c=>H.includes(cdShort(c))&&cdShort(c).length>5));
  ok(`${m} ${lg} 兩個開關、抽牌表 3 列`,/role="switch"[^>]*/.test(H)&&H.includes('data-act="cfgCards"')&&H.includes('data-act="cfgCardsAdv"')&&(H.match(/class="ctr/g)||[]).length===4&&!/undefined|NaN/.test(H))}
 LANG='zh';fresh('solo');D({type:'cfgPreset',mode:'adv'});D({type:'cfgCardsAdv'});let H=cardCfgHTML();ok('關進階卡：變淡、張數 0、總數對',H.includes('mgrp coff')&&H.includes('進階卡</b><small>0 張')&&H.includes(L('cardsTotal',{n:deckTotal()})));D({type:'cfgCardsAdv'});
 D({type:'cfgCards'});H=cardCfgHTML();ok('關卡片：整頁變淡、不寫目前幾張',H.includes('cpage coff')&&!H.includes('目前'));D({type:'cfgCards'});S.cfg.st[1].on=false;S.cfg.st[2].on=false;H=cardCfgHTML();ok('沒開困難、專家：情報卡寫原因、沒有加減',/data-card="intel" title[^]*?offtag/.test(H)&&!/cfgCardN" data-card="intel"/.test(H))}
// 11 N-3031 組隊選哪一隊（0.2_27）
{LANG='zh';fresh('friend');D({type:'cfgTeams',v:3});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];const q=cleanQ(BANKS.friend[0].find(x=>x.id==='N-3031')),q2=cleanQ(BANKS.friend[0].find(x=>x.id==='N-2001'));
 S.stage=0;S.pool[0]=[q,q2];S.q=0;S.phase='answering';S.picks={};S.pickLock=[];S.inv=null;S.ansFrom=[];const[a,b,c]=S.teams;
 const r=role,m=myPid;role='player';myPid=a.pa;me=0;ok('手機列出每一隊，自己隊也在',JSON.stringify(pickOptions().map(o=>o.label))===JSON.stringify(S.teams.map((_,i)=>tn(i))));ok('手機按鈕畫得出來',(pickHTML().match(/class="pickbtn/g)||[]).length===3);role=r;myPid=m;
 D({type:'pick',pid:a.pa,v:'t1'});D({type:'pick',pid:a.pb,v:'t1'});D({type:'pick',pid:b.pa,v:'t1'});D({type:'pick',pid:b.pb,v:'t0'});
 D({type:'pick',pid:c.pa,v:'a'});D({type:'pick',pid:c.pb,v:'t9'});ok('不能選人、不能選沒有的隊',!S.picks[c.pa]&&!S.picks[c.pb]);
 autoPickScore();ok('同隊選一樣 +2、不一樣 0',a.base===2&&!b.base,[a.base,b.base]);ok('公布寫隊名',pickName(S.picks[a.pa],a,0)===esc(tn(1)));
 S.q=1;S.phase='answering';S.picks={};S.pickLock=[];D({type:'pick',pid:a.pa,v:'t1'});ok('其他題組隊還是選兩個人',!S.picks[a.pa]);D({type:'pick',pid:a.pa,v:'a'});ok('其他題選人照舊',S.picks[a.pa]==='a')}
// 12 場地、職業設定（0.2_28）：不寫說明、點名字開大卡、開關
{for(const m of['solo','friend'])for(const lg of['zh','fr']){LANG=lg;fresh(m);D({type:'cfgPreset',mode:'adv'});if(!S.cfg.jobs.on)D({type:'cfgJobs'});if(!S.cfg.fields.on)D({type:'cfgFields'});
  const H=fieldCfgHTML(),J=jobCfgHTML(),us=FIELD_KEYS.filter(k=>!cfgFieldOff(k));
  ok(`${m} ${lg} 場地都能開大卡、不寫說明`,FIELD_KEYS.every(k=>H.includes(`class="cnm" data-act="fcfgView" data-card="${k}"`)&&!H.includes(esc(fds(k)))));
  ok(`${m} ${lg} 能用的場地有開關、不能用的寫原因`,(H.match(/data-act="cfgField" data-card=/g)||[]).length===us.length&&(H.match(/offtag/g)||[]).length===FIELD_KEYS.length-us.length&&H.includes(L('fSelN',{n:fieldSel().length})));
  ok(`${m} ${lg} 職業都能開大卡、寫次數`,JOB_KEYS.every(j=>J.includes(`class="cnm" data-act="jobView" data-mode="${j}"`)&&!J.includes(esc(jsTxt(j)))&&(jobOff(j)||J.includes(L('jobTimes',{n:JOBS[j].n})))));
  ok(`${m} ${lg} 沒有缺字`,!/undefined|NaN|cfgFieldsOn|cfgJobsOn"|jobTimes/.test((H+J).replace(/data-act="[^"]*"/g,'')));
  const sub0=ui.wzSub;ui.wzSub='jobs';ui.jv={j:'seer',i:null,p:false};const v=jobViewModal();ok(`${m} ${lg} 設定頁職業大卡打得開、沒有「選這張」`,v.includes('bigcard')&&v.includes('jobViewClose')&&!v.includes('data-act="jobPick"'));
  ui.wzSub='fields';ok(`${m} ${lg} 離開職業頁大卡就關掉`,jobViewModal()===''&&!ui.jv);ui.wzSub=sub0}
 LANG='zh';fresh('solo');D({type:'cfgPreset',mode:'adv'});if(!S.cfg.fields.on)D({type:'cfgFields'});const n=fieldSel().length,k=FIELD_KEYS.find(x=>!cfgFieldOff(x)&&S.cfg.fields.sel[x]!==false);D({type:'cfgField',card:k});ok('關一個場地：少 1 個、開關變關',fieldSel().length===n-1&&fieldCfgHTML().includes(`data-act="cfgField" data-card="${k}" role="switch" aria-checked="false"`));
 D({type:'cfgFields'});ok('關場地：變淡、不寫目前幾個',fieldCfgHTML().includes('cpage coff')&&!fieldCfgHTML().includes('目前'))}
// 13 卡片大小卡：只有主持人不能用的才寫（0.2_29）
{for(const lg of['zh','fr']){LANG=lg;const no=lg==='zh'?/主持人不能用/:/pas pour le juge/,yes=/主持人也?(可以|能)用|le juge peut aussi/;fresh('solo');S.solo=true;
  ok(`${lg} 大小卡都不寫主持人可以用`,!Object.keys(CARDS).some(c=>yes.test(cdl(c)+cdShort(c))));
  ok(`${lg} 主持人不能用的卡才寫`,Object.keys(CARDS).filter(c=>c!=='bomb'&&!['storm','charade'].includes(c)&&!CARDS[c].teamOnly&&!SOLO_OFF.includes(c)).every(c=>no.test(cdl(c))===!JUDGE_OK.includes(c)));
  const R=rulesHTML();ok(`${lg} 規則頁照舊只標 👑，卡片不重複寫不能用`,R.includes('👑')&&!/每題只能用一張，主持人不能用|une par question ; pas/.test(R));
  S.solo=false;ok(`${lg} 組隊卡片不寫主持人能不能用`,!Object.keys(CARDS).some(c=>!CARDS[c].soloOnly&&(no.test(cdl(c))||yes.test(cdl(c)))))}LANG='zh'}
