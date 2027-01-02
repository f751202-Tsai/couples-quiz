// v103：🎭 職業（12-25）：選職業、30 秒隨機、沒卡片不給政客探險家、出卡時間打出職業卡、七個職業結算、醫生擋扣分、占卜師、職訓局、排名職業欄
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
const zh=I18N.zh,fr=I18N.fr;
// 1 設定：基本、桌遊關，派對開；沒開職業的話職訓局變灰
{globalThis.__NOJOBS=false;fresh('friend');applyPreset('basic');ok('基本：職業關',!S.cfg.jobs.on);applyPreset('normal');ok('桌遊：職業關',!S.cfg.jobs.on);applyPreset('adv');ok('派對：職業開',S.cfg.jobs.on);
 const H=(ui.wzSub=null,hview());ok('房間設置有 🎭 職業那列',H.includes('data-mode="jobs"')&&H.includes('🎭 職業'));
 ui.wzSub='jobs';const R=hview();ok('房間設置的職業頁只能看（七個職業、沒有開關）',JOB_KEYS.every(j=>R.includes(JOBS[j].icon))&&!R.includes('data-act="cfgJobs"')&&R.includes('🔒'));ui.wzSub=null;
 S.cfg.jobs={on:false};ok('沒開職業：職訓局寫「要開職業才能用」',cfgFieldOff('jobc')==='fNeedJobs');S.cfg.jobs={on:true};ok('有開職業：職訓局可以選',!cfgFieldOff('jobc'));
 role='bank';const B=jobCfgHTML();ok('我的玩法編輯：職業頁有開關',B.includes('data-act="cfgJobs"'));D({type:'cfgJobs'});ok('按開關：職業關掉',!S.cfg.jobs.on);D({type:'cfgJobs'});ok('再按：打開',S.cfg.jobs.on);role='host';ui.wzSub=null;
 ok('沒開卡片：政客、探險家灰掉寫原因',(S.cfg.cards.on=false,ui.wzSub='jobs',hview()).match(/要開卡片才能選/g).length===2);S.cfg.cards.on=true;ui.wzSub=null;globalThis.__NOJOBS=true}
// 2 選職業：挑戰清單之後先選職業；房主畫面、手機畫面；組隊別隊看不到選了什麼
{toPick('friend',3);ok('挑戰清單之後到選職業',S.phase==='jobPick'&&S.jpick&&!S.jpick.re,S.phase);
 const H=hview();ok('房主畫面：標題、規則含倒數、每隊 ⏳、按鈕「等大家選職業…」',H.includes('🎭 選職業')&&H.includes('wtimer')&&(H.match(/⏳ /g)||[]).length>=3&&H.includes('等大家選職業… ⏳'));
 const P=pview(S.teams[0].pb);ok('手機：七張職業卡可以點',(P.match(/data-act="jobView"/g)||[]).length===7&&P.includes('jobpin'));
 D({type:'jobPick',team:0,mode:'gam',pid:S.teams[0].pb});ok('被猜者也能選',S.jpick.sel[0]==='gam');D({type:'jobPick',team:0,mode:'robber',pid:S.teams[0].pa});ok('選了就不能改（12-25）',S.jpick.sel[0]==='gam');
 ok('隊友手機看得到選了賭徒',pview(S.teams[0].pb).includes('已選：🎲 賭徒'));
 ok('別隊看不到選了什麼',stateFor(S.teams[1].pa).jpick.sel[0]==='x'&&stateFor(S.teams[0].pb).jpick.sel[0]==='gam');
 D({type:'jobPick',team:1,mode:'doc'});ok('還沒全選：不公布',S.phase==='jobPick');
 tick(31000);ok('開局 30 秒還沒到（12-30 改 60 秒）',S.phase==='jobPick');tick(30000);ok('60 秒到：一起公布，沒選的隨機',S.phase==='jobIntro'&&S.teams.every(t=>JOBS[t.job])&&S.teams[0].job==='gam'&&S.teams[1].job==='doc',S.teams.map(t=>t.job));
 ok('次數照職業',S.teams.every(t=>t.jobN===JOBS[t.job].n));ok('紀錄寫職業（隨機的有標）',S.log.some(e=>e.k==='jobs'&&e.d.l[2][2]===1));
 const I=hview();ok('職業介紹：標題＋每隊名稱＋職業小卡（固定 126px 的 deckgrid）',I.includes('🎭 職業介紹')&&(I.match(/jobpin/g)||[]).length===3&&I.includes('class="deckgrid"'));
 ok('手機：你們的職業',pview(S.teams[0].pa).includes('你們的職業'));
 D({type:'jobGo'});ok('按下一步才去抽牌',S.phase==='deal'&&S.jobDone,S.phase)}
// 3 沒開卡片：政客、探險家不能選、不會隨機到
{let bad=0;for(let k=0;k<15;k++){toPick('solo',4,{noCards:true});D({type:'jobEnd'});if(S.teams.some(t=>JOBS[t.job].cards))bad++}ok('隨機不會給政客、探險家（15 局）',bad===0);
 toPick('solo',4,{noCards:true});ok('不能選政客',D({type:'jobPick',team:0,mode:'pol'})===false||S.jpick.sel[0]==null);
 const P=pview(S.teams[0].pa);ok('手機：政客、探險家變灰寫原因',(P.match(/要開卡片才能選/g)||[]).length===2&&(P.match(/data-act="jobView"/g)||[]).length===5)}
// 4 出卡時間：職業卡排第一張；蓋牌、翻牌扣次數
{toQ('friend',3,1,['gam','hunter','doc']);ok('到作答前出卡',S.phase==='pre'&&S.win&&S.win.can[0],S.phase);
 const P=pview(S.teams[0].pa);const ix=P.indexOf('jobpin'),hc=P.indexOf('data-card="'+S.teams[0].hand[0]+'"');ok('手機：職業卡在第一張（金框）',ix>0&&(hc<0||ix<hc)&&P.includes('🎭 賭徒')&&P.includes('剩 3 次'));
 play(['job','job','job'],0);ok('翻完：賭徒用掉 1 次',S.teams[0].jobN===2&&S.teams[0].jobOn,S.teams[0].jobN);
 ok('獵人指定了第一隊',S.teams[1].jobT===0);ok('紀錄寫使用職業',S.log.filter(e=>e.k==='job').length===3);
 ok('別隊的職業卡翻開前看不到是哪個',(()=>{toQ('friend',3,1,['gam','hunter','doc']);S.teams.forEach((_,i)=>{if(S.win.can[i])D({type:'bPick',team:i,card:i===0?'job':undefined,mode:i===0?undefined:'no'})});const st=stateFor(S.teams[1].pa);return S.rev&&st.rev.list.every(x=>x.t!==0||(x.c==null&&x.j==null))})())}
// 5 結算（③ 作答前的卡，照座位）
function sc(setup){toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.jobT=null;t.job='gam'});setup();return scorePass()}
{let r=sc(()=>{const t=S.teams[0];t.job='gam';t.jobOn=true;t.base=4});ok('賭徒猜對 +2',r.s[0]===5+4+2,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='gam';t.jobOn=true});ok('賭徒猜錯 −1',r.s[0]===4,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='robber';t.jobOn=true;t.jobT=1;t.base=4});ok('強盜猜對：自己 +1、對方 −1',r.s[0]===10&&r.s[1]===4,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='robber';t.jobOn=true;t.jobT=1;S.teams[1].score=0;t.base=4});ok('強盜：對方 0 分沒效果，紀錄寫原因',r.s[0]===9&&r.jlog.some(x=>x[1].why==='對方已經 0 分'),r.jlog);
 r=sc(()=>{const t=S.teams[0];t.job='robber';t.jobOn=true;t.jobT=1});ok('強盜猜錯：沒事',r.s[0]===5&&r.s[1]===5);
 r=sc(()=>{const t=S.teams[0];t.job='hunter';t.jobOn=true;t.jobT=1});ok('獵人：對方猜錯 −1',r.s[1]===4,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='hunter';t.jobOn=true;t.jobT=1;S.teams[1].base=4});ok('獵人：對方猜對沒事',r.s[1]===9,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='hunter';t.jobOn=true;t.jobT=1;S.teams[1].job='doc';S.teams[1].jobOn=true});ok('醫生擋獵人 −1，記下有擋到',r.s[1]===5&&r.dh[1],r);
 r=sc(()=>{const t=S.teams[0];t.job='robber';t.jobOn=true;t.jobT=1;t.base=4;S.teams[1].job='doc';S.teams[1].jobOn=true});ok('醫生擋強盜：強盜也拿不到 1 分',r.s[0]===9&&r.s[1]===5&&r.dh[1],r.s);
 r=sc(()=>{S.punish=[{by:0}];S.teams[1].job='doc';S.teams[1].jobOn=true;S.teams[1].pen=1;S.teams[2].pen=1});ok('醫生擋懲罰卡',r.s[1]===5&&r.s[2]===4&&r.dh[1],r.s);
 r=sc(()=>{const t=S.teams[0];t.job='hunter';t.jobOn=true;t.jobT=1;S.teams[1].score=0;S.teams[1].job='doc';S.teams[1].jobOn=true});ok('0 分被打也算擋下',r.dh[1]);
 r=sc(()=>{const t=S.teams[0];t.job='pol';t.jobOn=true;t.jobT=1;t.base=4});ok('政客猜對：排進要牌',r.polT.length===1&&r.polT[0][0]===0&&r.polT[0][1]===1);
 ok('猜對＝自己的答案至少 1 分',(()=>{const r2=sc(()=>{const t=S.teams[0];t.job='gam';t.jobOn=true;t.base=1});return r2.s[0]===5+1+2})())}
// 6 醫生 +1 在這題最後（炸彈之後）；炸彈照樣爆、不扣分
{toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.hand=t.hand.filter(c=>c!=='bomb')});const d=S.teams[1];d.job='doc';d.jobOn=true;d.hand.push('bomb');S.bombX=2;
 const t0=S.teams[0];t0.job='hunter';t0.jobOn=true;t0.jobT=1;applyScores();
 ok('炸彈照樣爆炸、拿出遊戲',S.bombGone&&!d.hand.includes('bomb'));ok('醫生：沒被扣分，最後 +1',d.score===6,d.score);
 const it=S.settle.it[1];ok('得分畫面最後一行是醫生 +1',it.length&&it[it.length-1].j==='doc'&&it[it.length-1].d===1,it);
 ok('紀錄寫擋下扣分',S.log.some(e=>e.k==='jobDoc'));
 toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.hand=t.hand.filter(c=>c!=='bomb')});S.teams[1].job='doc';S.teams[1].jobOn=true;applyScores();ok('用了沒人打：不加分',S.teams[1].score===5)}
// 7 政客：猜對後對方選一張給（沿用搶奪卡給牌視窗），15 秒沒選隨機；等要牌時不能下一題
{toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.hand=t.hand.filter(c=>c!=='bomb')});const t=S.teams[0];t.job='pol';t.jobOn=true;t.jobT=1;t.base=4;S.teams[1].hand=['plus','bomb'];S.bombX=1;const n0=t.hand.length;applyScores();
 ok('等對方給牌',S.steal&&S.steal.job&&S.steal.to===1,S.steal);ok('還沒給不能下一題',D({type:'next'})===false||S.phase==='result');
 const P=pview(S.teams[1].pa);ok('對方手機跳出給牌視窗',P.includes('data-act="stealGive"'));ok('政客要牌：對方視窗寫政客、不寫搶奪卡（12-29）',P.includes('的政客猜對了')&&!P.includes('搶奪卡'));const P2=pview(S.teams[2].pa),H2=hview();ok('政客要牌：其他人、房主畫面寫政客發動中',P2.includes('政客發動中')&&!P2.includes('搶奪卡發動中')&&H2.includes('政客發動中')&&!H2.includes('搶奪卡發動中'));
 D({type:'stealGive',team:1,card:'bomb'});ok('給了炸彈：炸彈跟著走（叉數還在）',t.hand.includes('bomb')&&!S.teams[1].hand.includes('bomb')&&S.bombX===2&&t.hand.length===n0+1,[S.bombX,t.hand]);
 ok('政客拿到炸彈：紀錄寫政客',logListHTML(S.log).includes('用政客拿到了炸彈')&&!logListHTML(S.log).includes('用搶奪卡拿到了炸彈'));ok('播政客動畫、寫紀錄',S.log.some(e=>e.k==='jobPol')&&JSON.stringify(S.anim).includes('jobPol'));
 toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.hand=t.hand.filter(c=>c!=='bomb')});const r=S.teams[0];r.job='pol';r.jobOn=true;r.jobT=2;r.base=4;S.teams[2].hand=['plus'];applyScores();fxUntil=0;tick(16000);ok('15 秒沒選：隨機給',!S.steal&&r.hand.includes('plus'))}
// 8 對象限制：不能自己；獵人不能選主持人（強盜、政客可以）；強盜不能選 0 分；政客不能選沒手牌；不能選的只變灰
{toQ('solo',5,1,[]);const J=S.judge,me=(J+1)%5,t=S.teams[me];t.job='robber';S.teams.forEach(x=>x.score=3);S.teams[(J+2)%5].score=0;
 const o=blTargets(me,'job');ok('強盜：不能自己、0 分的、主持人（12-29）',!o.includes(me)&&!o.includes(J)&&!o.includes((J+2)%5)&&o.length===2,o);
 t.job='pol';S.teams[(J+3)%5].hand=[];S.teams[J].hand=['plus'];const o2=blTargets(me,'job');ok('政客：不能選沒手牌的、主持人（12-29）',!o2.includes((J+3)%5)&&!o2.includes(J));
 t.job='hunter';const H=targetChooser(me,'job',false,'rTarget');ok('對象視窗：其他人都列出來，不能選的只變灰',(H.match(/data-act="rTarget"/g)||[]).length===4&&(H.match(/disabled/g)||[]).length===1&&!H.includes('原因'))}
// 9 主持人不能用（醫生、探險家可以）；次數用完
{toQ('solo',4,1,['gam','gam','gam','gam']);const J=S.judge;ok('賭徒：主持人不能用',jobWhy(J)==='jobJudge'&&!S.win.can[J]||!jobOk(J,'pre'));
 ui.sheet='cards';const P=pview(S.teams[J].pa);ui.sheet=null;ok('主持人手機卡片頁：職業卡變灰寫「主持人不能用」（沒有手牌就是原本「沒有手牌」）',S.teams[J].hand.length?P.includes('主持人不能用')&&!P.includes('那題'):P.includes('沒有手牌'));
 ['doc','exp'].forEach(j=>{S.teams[J].job=j;S.teams[J].jobN=JOBS[j].n;ok(jn(j)+'：主持人也能用',jobWhy(J)===''&&jobOk(J,'pre'))});S.teams[J].job='gam';
 const o=(J+1)%4;S.teams[o].jobN=0;ok('次數用完：不能出',jobWhy(o)==='jobNoN');}
// 10 🔮 占卜師：困難、專家題，主持人寫好後才有按鈕；看最後一個字；一題一次；跟情報卡合併成一行
{toQ('solo',4,1,['seer','seer','seer','seer']);play([],0);const J=S.judge,JP=S.teams[J].pa,o=(J+1)%4,OP=S.teams[o].pa;ok('占卜師不出現在選卡畫面',!S.log.some(e=>e.k==='job'));
 const hotTab=()=>pview(OP).includes(L('tabCardsHot'));ok('主持人還沒寫：卡片欄不亮、沒有使用鈕',!hotTab()&&!pview(OP).includes('data-act="seerUse"'));ok('主持人還沒寫：沒有紅色 !',!pview(OP).includes('tabbang'));D({type:'judgeDone',pid:JP,text:'珍珠奶茶！'});if(S.inv)D({type:'invDone'});
 ok('主持人寫好：卡片欄亮框「可以用卡」、作答區沒有占卜師按鈕',hotTab()&&!pview(OP).includes('data-act="seerUse"'));
 ui.sheet='cards';const sh=pview(OP);ok('打開卡片欄：占卜師卡亮著排第一張（剩 2 次）',/<div class="hand"><button class="pcard live" data-act="cardView" data-card="job">/.test(sh)&&sh.includes('剩 2 次'));
 ui.cview='job';ok('點占卜師卡：有「使用這張」',pview(OP).includes('data-act="seerUse"'));ui.cview=null;ui.sheet=null;
 {const co=S.cardsOn,hd=S.teams[o].hand.slice();S.cardsOn=false;S.teams[o].hand=[];ui.sheet='cards';const h=pview(OP);ok('占卜師能用：卡片欄有一個紅色 !',h.split('class="tabbang"').length===2);ok('沒開卡片只開職業：也有卡片欄，裡面只有占卜師卡',h.includes(L('tabCardsHot'))&&h.includes('data-card="job"'));ui.sheet=null;S.cardsOn=co;S.teams[o].hand=hd;}
 S.teams[J].score=9;/* 有人領先，o 才算最低分（0.2_00：全部同分不算） */D({type:'seerUse',team:o,pid:OP});const pr=(S.priv[OP]||[]).find(x=>x.k==='seer');ok('看到最後一個字（標點不算）',pr&&pr.ch==='茶',pr);ok('次數 −1、這題不能再用',S.teams[o].jobN===1&&!seerCan(o));
 ok('只有自己看得到',!(stateFor(S.teams[(J+2)%4].pa).priv[OP]));ok('手機題目下面顯示',pview(OP).includes('答案有 4 個字，最後一個字是')&&pview(OP).includes('○○○茶！'));
 S.priv[OP].push({k:'intel',ch:'珍'});const P=pview(OP);ok('跟情報卡同時有：合併成一格',P.includes('珍○○茶')&&P.includes('答案有 4 個字')&&!P.includes('答案的第一個字'));
 ok('用掉後紅色 ! 消失',!pview(OP).includes('tabbang'));ok('紀錄寫占卜師',S.log.some(e=>e.k==='jobSeer'));
 toQ('solo',4,0,['seer','seer','seer','seer']);ok('普通題不能用',!seerCan((S.judge+1)%4))}
// 11 🧭 探險家：翻到就抽 1 張；牌堆和棄牌都空沒效果但算次數
{toQ('friend',3,1,['exp','gam','gam']);const t=S.teams[0],n0=t.hand.length;t.score=9;/* 不是最低分 */play(['job'],0);ok('探險家：抽 1 張',t.hand.length===n0+1&&t.jobN===2,[n0,t.hand.length]);ok('寫紀錄',S.log.some(e=>e.k==='jobExp'));
 toQ('friend',3,1,['exp','gam','gam']);S.deck=[];S.discard=[];S.deckN=0;const t2=S.teams[0],m0=t2.hand.length;play(['job'],0);ok('牌堆空：沒效果、次數照扣、寫原因',t2.hand.length===m0&&t2.jobN===2&&S.log.some(e=>e.k==='jobNoEff'&&e.d.why==='牌堆和棄牌都空了'))}
// 12 沒開卡片、有開職業：出卡時間只為職業開；沒人能用就跳過
{toQ('friend',3,1,['gam','gam','gam'],{noCards:true});ok('沒開卡片：有職業還是開出卡時間',S.phase==='pre'&&S.win&&S.win.can.every(Boolean),S.phase);
 toQ('friend',3,1,['seer','seer','seer'],{noCards:true});ok('只有占卜師：跳過出卡時間',S.phase!=='pre'||!S.win,S.phase)}
// 13 🏢 職訓局：場地翻開後重選；可以不換；不能選同一個；選新的次數重算
{toPick('friend',3);['gam','hunter','doc'].forEach((j,i)=>D({type:'jobPick',team:i,mode:j}));D({type:'jobGo'});S.teams[0].jobN=1;S.teams[1].jobN=2;
 S.fieldsOn=true;S.fieldOf=[null,'jobc',null,null];S.fRev=[true,false,false,false];enterField(1,'end');ok('職訓局按鈕寫重選職業',fGoLab()==='🎭 重選職業 ▶');S.ack=ackNeed().slice();D({type:'fieldGo'});ok('翻開職訓局：大家重選',S.phase==='jobPick'&&S.jpick.re);
 const P=pview(S.teams[0].pa);ok('手機：多一個「不換」，現在的職業變灰',P.includes('data-mode="keep"')&&P.includes('現在的職業'));
 ok('不能選同一個',D({type:'jobPick',team:0,mode:'gam'})===false||S.jpick.sel[0]==null);D({type:'jobPick',team:0,mode:'keep'});D({type:'jobPick',team:1,mode:'robber'});tick(31000);ok('職訓局 30 秒還沒到（12-30 改 60 秒）',S.phase==='jobPick');tick(30000);
 ok('不換：次數 +1（12-25）',S.teams[0].job==='gam'&&S.teams[0].jobN===2);ok('換新的：次數重算',S.teams[1].job==='robber'&&S.teams[1].jobN===3);ok('時間到沒選＝不換',S.teams[2].job==='doc');
 ok('紀錄寫重選',S.log.some(e=>e.k==='jobs'&&e.d.re));D({type:'jobGo'});ok('下一步回到場地之後的流程',S.phase==='stageEnd'||S.phase==='stageIntro',S.phase)}
// 14 手機排名：職業欄只放圖示＋ⓘ 說明；房主玩家框不顯示職業
{toQ('friend',3,1,['gam','hunter','doc']);pview(S.teams[0].pa);/* 選卡視窗先自動打開，再點分數 */ui.sheet='score';const P=pview(S.teams[0].pa);ui.sheet=null;ok('排名有職業欄（圖示）',P.includes('<small>職業</small>')&&P.includes('🎲')&&P.includes('ⓘ 職業圖示代表什麼'));
 ui.jobInfo=true;const I=pview(S.teams[0].pa);ui.jobInfo=false;ok('ⓘ：列出七個職業＋關閉',JOB_KEYS.every(j=>I.includes(jn(j)))&&I.includes('data-act="jobInfoClose"'));
 play([],0);const H=hview();ok('房主玩家框不顯示職業',!H.includes('賭徒')&&!H.includes('獵人'))}
// 15 上一步：還原次數
{toQ('friend',3,1,['gam','hunter','doc']);S.teams.forEach((_,i)=>{if(S.win.can[i])D({type:'bPick',team:i,card:i===0?'job':undefined,mode:i===0?undefined:'no'})});const k=undoStack.length;let g=0;while(S.rev&&g++<40)D({type:'rStep'});
 ok('用掉 1 次',S.teams[0].jobN===2);D({type:'undo'});let g2=0;while(S.teams[0].jobN!==3&&g2++<5&&undoStack.length)D({type:'undo'});ok('上一步：次數還原',S.teams[0].jobN===3,S.teams[0].jobN)}
// 16 手機收得到職業資料；文字有中文和法文
{toQ('friend',3,1,['gam','hunter','doc']);const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[0].pa))));ok('手機狀態有職業和次數',c&&c.jobsOn&&c.teams[1].job==='hunter'&&c.teams[1].jobN===4);
 const ks=Object.keys(zh).filter(k=>/^(job|jne|lgJob|an_job|privSeer|privFirst|privLast|rkJob|rSecJob|rJobHow|rOrd3j|fNeedJobs)/.test(k));ok('職業文字都有法文',ks.length>40&&ks.every(k=>fr[k]),ks.filter(k=>!fr[k]));
 S.solo=true;ok('各自為營：一隊換成一位玩家',jsTxt('pol')==='猜對的話，一位玩家要給你 1 張牌'&&jsTxt('hunter')==='選一位玩家，他猜錯就 −1');S.solo=false;ok('組隊：一隊',jsTxt('robber')==='猜對的話，搶一隊 1 分')}
// 17 規則頁有職業段；結算 ③ 寫到職業
{toQ('friend',3,1,['gam','hunter','doc']);const R=rulesHTML();ok('規則頁：職業段＋七個職業',R.includes('職業')&&R.includes('🩺 醫生')&&R.includes('炸彈爆炸扣分 → 醫生加分 → 傳炸彈 → 政客拿牌'))}
// 18 從手機按（動作經過手機那道檢查 cleanAct；資料被丟掉會記在 __LOSTACT）：選職業、蓋職業卡、選對象、占卜師、政客給牌
{globalThis.__LOSTACT=[];const PD=(pid,a)=>dispatch({...a,pid},true);
 toPick('friend',3);const pa=i=>S.teams[i].pa;
 PD(pa(0),{type:'jobPick',team:0,mode:'pol'});PD(pa(1),{type:'jobPick',team:1,mode:'robber'});PD(S.teams[2].pb,{type:'jobPick',team:2,mode:'seer'});
 ok('手機選職業：三隊都收到（隊友也能選）',S.jpick.sel[0]==='pol'&&S.jpick.sel[1]==='robber'&&S.jpick.sel[2]==='seer',S.jpick.sel);
 if(S.phase==='jobPick')D({type:'jobEnd'});D({type:'jobGo'});S.order[0]=1;S.stage=1;if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});
 S.teams.forEach(t=>t.score=5);
 PD(pa(0),{type:'bPick',team:0,card:'job'});PD(pa(1),{type:'bPick',team:1,card:'job'});if(S.win&&!S.rev&&S.win.can[2]&&S.win.sel[2]==null)PD(pa(2),{type:'bPick',team:2,mode:'no'});
 [0,1].forEach(i=>{if(S.win&&S.win.pend[i])PD(S.teams[i].pb,{type:'bAgree',team:i})});/* 組隊：隊友手機按同意 */
 ok('手機蓋職業卡：收到「job」（不是不出）',S.rev?S.rev.list.filter(x=>x.c==='job').length===2:(S.win.sel[0]==='job'&&S.win.sel[1]==='job'),S.win&&S.win.sel);
 let g=0,asked=0;while(S.rev&&g++<40){if(S.rev.ask){const t=S.rev.ask.t;asked++;PD(pa(t),{type:'rTarget',team:t,target:t===0?1:0});continue}D({type:'rStep'})}
 ok('手機選對象：政客、強盜都選到',asked===2&&S.teams[0].jobT===1&&S.teams[1].jobT===0,[asked,S.teams[0].jobT,S.teams[1].jobT]);
 ok('職業次數各扣 1',S.teams[0].jobN===2&&S.teams[1].jobN===2);
 ok('從手機按：沒有資料被丟掉',globalThis.__LOSTACT.length===0,globalThis.__LOSTACT);
 // 占卜師：困難題寫答案時，猜題者手機按
 if(S.win&&S.win.none)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'});
 const src=seerSrc(2);if(src!=null){S.answers=S.answers||{};S.answers[src]='珍珠奶茶';S.written=(S.written||[]).concat(src)}/* 被猜者寫好了 */
 const n2=S.teams[2].jobN;PD(pa(2),{type:'seerUse',team:2});
 ok('手機按占卜師：看到最後一個字、次數扣 1',S.phase==='answering'&&src!=null&&(S.teams[2].jobN===n2-1&&(S.priv[pa(2)]||[]).some(x=>x.k==='seer')),[S.phase,src,n2,S.teams[2].jobN]);
 ok('從手機按（含占卜師）：沒有資料被丟掉',globalThis.__LOSTACT.length===0,globalThis.__LOSTACT);globalThis.__LOSTACT=null}
// 19 上一步：職業的每一步按了再按上一步，都要完整還原（職業、次數、對象、分數、手牌、私訊、出卡選擇）
{const snap=()=>JSON.stringify({ph:S.phase,tm:S.teams.map(t=>[t.job,t.jobN|0,t.jobT==null?null:t.jobT,!!t.jobOn,t.score,t.hand.slice().sort().join()]),pv:S.priv||{},jp:S.jpick&&S.jpick.sel,st:!!S.steal,ws:S.win&&S.win.sel,rk:S.rev&&[S.rev.k,!!S.rev.ask]});
 const U=(lab,act)=>{const a=snap();act();const b=snap();D({type:'undo'});const c=snap();ok('上一步：'+lab,b!==a&&c===a,b===a?'按了沒變化':c===a?'':{before:a,after:c})};
 toPick('friend',3);D({type:'jobPick',team:0,mode:'robber'});D({type:'undo'});ok('選職業畫面按上一步：回到上一個畫面（抽牌），選的清掉（選職業本來就能改，不記上一步）',S.phase==='map'&&!S.jpick,S.phase);
 toPick('friend',3);D({type:'jobPick',team:0,mode:'robber'});D({type:'jobPick',team:1,mode:'hunter'});
 U('時間到公布（沒選的隨機）',()=>{tick(61000)});
 D({type:'jobPick',team:2,mode:'pol'});if(S.phase==='jobPick')D({type:'jobEnd'});
 U('職業介紹按下一步',()=>D({type:'jobGo'}));
 D({type:'jobGo'});S.order[0]=1;S.stage=1;if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});
 S.teams.forEach(t=>{t.score=5;if(!t.hand.length)t.hand.push('plus')});
 {const raw=JSON.stringify(S),U0=undoStack.slice();D({type:'bPick',team:0,card:'job'});D({type:'undo'});const pj=S.phase;S=JSON.parse(raw);undoStack=U0.slice();D({type:'bPick',team:0,card:S.teams[0].hand[0]});D({type:'undo'});const pc=S.phase;S=JSON.parse(raw);undoStack=U0;
  ok('蓋職業卡按上一步：跟蓋手牌一樣（'+pc+'）',pj===pc,[pj,pc])}
 D({type:'bPick',team:0,card:'job'});D({type:'bPick',team:1,card:'job'});D({type:'bPick',team:2,card:'job'});
 let g=0;while(S.rev&&!S.rev.ask&&g++<20)D({type:'rStep'});
 ok('翻到要選對象的職業',!!(S.rev&&S.rev.ask));
 const A=S.rev&&S.rev.ask;if(A)U('選對象（次數、對象還原）',()=>D({type:'rTarget',team:A.t,target:A.t===1?2:1}));
 g=0;while(S.rev&&g++<40){if(S.rev.ask){const t=S.rev.ask.t;D({type:'rTarget',team:t,target:t===1?2:1});continue}D({type:'rStep'})}
 if(S.win&&S.win.none)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'});
 ok('三個職業都用掉 1 次',S.teams.every(t=>JOBS[t.job]&&t.jobN===(JOBS[t.job].n-1)),S.teams.map(t=>[t.job,t.jobN]))}
// 20 結算後上一步：強盜拿分、獵人扣分、政客給牌都要退回
{toQ('friend',3,1,['robber','hunter','pol']);S.teams.forEach(t=>{t.score=5;t.hand=['plus','intel']});play(['job','job','job'],0);
 const sc=S.teams.map(t=>t.score),hd=S.teams.map(t=>t.hand.length);
 S.teams.forEach((t,i)=>{t.base=i===1?0:fullPts()});S.teams.forEach(t=>t.pen=0);S.revealed=Object.keys(S.answers||{});
 const raw=JSON.stringify(S);applyScores();const after=S.teams.map(t=>t.score);
 ok('結算有動到分數（強盜、獵人）',JSON.stringify(after)!==JSON.stringify(sc),[sc,after]);
 S=JSON.parse(raw);ok('還原到結算前：分數、手牌都回來',JSON.stringify(S.teams.map(t=>t.score))===JSON.stringify(sc)&&JSON.stringify(S.teams.map(t=>t.hand.length))===JSON.stringify(hd))}
// 21 你遇到的情況：各自為營、強盜＋懲罰卡、按上一步後重選對象：主持人不能選（12-29）、其他人照分數／手牌判斷
{toQ('solo',4,1,['robber','hunter','doc','gam']);const J=S.judge,me=(J+1)%NT();S.teams.forEach((t,i)=>{t.score=i===(J+2)%NT()?0:5;t.hand=['punish','plus']});
 S.teams[me].job='robber';S.teams[me].jobN=3;
 const order=[];S.teams.forEach((_,i)=>{if(!S.win||S.rev||!S.win.can[i]||S.win.sel[i]!=null)return;D(i===me?{type:'bPick',team:i,card:'job'}:i===(me+1)%NT()&&i!==J?{type:'bPick',team:i,card:'punish'}:{type:'bPick',team:i,mode:'no'})});
 let g=0;while(S.rev&&!(S.rev.ask&&S.rev.ask.t===me)&&g++<30){if(S.rev.ask){D({type:'rTarget',team:S.rev.ask.t,target:blTargets(S.rev.ask.t,'job')[0]});continue}D({type:'rStep'})}
 const exp=S.teams.map((t,j)=>j!==me&&j!==J&&t.score>0);
 const chk=lab=>{const P=pview(S.teams[me].pa),got=S.teams.map((_,j)=>j===me?false:new RegExp('data-target="'+j+'"[^>]*>').test(P)&&!new RegExp('data-target="'+j+'"[^>]*disabled').test(P));ok(lab,JSON.stringify(got)===JSON.stringify(exp),{能點:got,規則:exp,主持人:J})};
 ok('翻到強盜要選對象',!!(S.rev&&S.rev.ask&&S.rev.ask.t===me));chk('強盜選對象：自己、0 分的、主持人不能點，其他人能點');
 D({type:'undo'});g=0;while(S.rev&&!(S.rev.ask&&S.rev.ask.t===me)&&g++<30){if(S.rev.ask){D({type:'rTarget',team:S.rev.ask.t,target:blTargets(S.rev.ask.t,'job')[0]});continue}D({type:'rStep'})}
 ok('上一步後又翻到強盜',!!(S.rev&&S.rev.ask&&S.rev.ask.t===me));chk('上一步之後：能點的人一樣')}
// 22 上一步（續）：結算（強盜拿分、獵人扣分、政客要牌）、政客給牌、占卜師、職訓局重選
{const snap=()=>JSON.stringify({ph:S.phase,tm:S.teams.map(t=>[t.job,t.jobN|0,t.score,t.hand.slice().sort().join()]),pv:S.priv||{},st:S.steal?[S.steal.to,S.steal.by]:null});
 const U=(lab,act)=>{const a=snap();act();const b=snap();D({type:'undo'});const c=snap();ok('上一步：'+lab,b!==a&&c===a,b===a?'按了沒變化':c===a?'':{before:a,after:c});return b};
 toQ('friend',3,1,['robber','hunter','pol']);S.teams.forEach(t=>{t.score=5;t.hand=['plus','intel']});S.bombX=0;
 S.teams.forEach((t,i)=>{t.jobOn=true;t.jobT=i===0?1:i===1?0:1;t.base=i===1?0:fullPts();t.pen=0});S.teams[0].jobN=2;S.teams[1].jobN=3;S.teams[2].jobN=2;
 S.phase='post';S.win=null;S.rev=null;S.revealed=Object.keys(S.answers||{});fxUntil=0;
 U('結算（強盜拿分、獵人扣分、政客要牌都退回）',()=>D({type:'apply'}));
 D({type:'apply'});ok('政客等對方給牌',!!(S.steal&&S.steal.job),S.steal);
 if(S.steal)U('政客：對方給牌（手牌退回、又等給牌）',()=>D({type:'stealGive',team:S.steal.to,card:S.teams[S.steal.to].hand[0]}));
 toQ('solo',4,1,['seer','seer','seer','seer']);play([],0);const J=S.judge,o=(J+1)%4,OP=S.teams[o].pa;D({type:'judgeDone',pid:S.teams[J].pa,text:'珍珠奶茶'});if(S.inv)D({type:'invDone'});
 U('占卜師（次數、看到的字都退回）',()=>D({type:'seerUse',team:o,pid:OP}));
 toPick('friend',3);['gam','hunter','doc'].forEach((j,i)=>D({type:'jobPick',team:i,mode:j}));D({type:'jobGo'});S.teams[0].jobN=1;
 S.fieldsOn=true;S.fieldOf=[null,'jobc',null,null];S.fRev=[true,false,false,false];enterField(1,'end');S.ack=ackNeed().slice();D({type:'fieldGo'});
 D({type:'jobPick',team:0,mode:'robber'});D({type:'jobPick',team:1,mode:'keep'});
 U('職訓局重選公布（職業、次數退回）',()=>D({type:'jobEnd'}))}
// 23 主持人（12-25 改）：醫生、探險家主持人也能用，用了之後變主持人照樣有效；獵人、強盜、政客都不能選主持人（對象後來變成主持人：沒效果，12-29）、賭徒主持人不能用
{function ssc(setup){toQ('solo',4,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.jobT=null;t.job='gam';t.pen=0});const J=S.judge,o=(J+1)%4;setup(J,o);return [scorePass(),J,o]}
 let [r,J,o]=ssc((J,o)=>{const d=S.teams[J];d.job='doc';d.jobOn=true;d.pen=1;S.punish=[{by:o}]});ok('醫生當主持人：擋下懲罰卡',r.s[J]===5&&r.dh[J],r.s);
 [r,J,o]=ssc((J,o)=>{const d=S.teams[o];d.job='doc';d.jobOn=true;d.pen=1;S.punish=[{by:J}];S.judge=o});ok('醫生用了之後變成主持人：照樣有效',r.s[o]===5&&r.dh[o]&&!r.jlog.length,r);
 const r0=ssc((J,o)=>{S.teams[o].base=4})[0];[r,J,o]=ssc((J,o)=>{const t=S.teams[o];t.job='robber';t.jobOn=true;t.jobT=J;t.base=4});ok('強盜：對象變成主持人沒效果（12-29）',r.s[J]===r0.s[J]&&r.s[o]===r0.s[o]&&r.jlog.some(x=>x[1].why==='變成主持人了'),[r0.s,r.s,r.jlog]);
 [r,J,o]=ssc((J,o)=>{const t=S.teams[o];t.job='pol';t.jobOn=true;t.jobT=J;t.base=4});ok('政客：對象變成主持人沒效果（12-29）',r.polT.length===0&&r.jlog.some(x=>x[1].why==='變成主持人了'),[r.polT,r.jlog]);
 [r,J,o]=ssc((J,o)=>{const t=S.teams[o];t.job='hunter';t.jobOn=true;t.jobT=J});ok('獵人：對象變成主持人沒效果',r.s[J]===5&&r.jlog.some(x=>x[1].why==='變成主持人了'),r.jlog);
 [r,J,o]=ssc((J,o)=>{const t=S.teams[J];t.job='gam';t.jobOn=true});ok('賭徒：變成主持人沒效果',r.s[J]===5&&r.jlog.some(x=>x[1].why==='變成主持人了'),r.jlog);
 toQ('solo',4,1,['exp','exp','exp','exp']);J=S.judge;S.teams[J].score=9;/* 不是最低分 */const h0=S.teams[J].hand.length,n0=S.teams[J].jobN;play(S.teams.map((_,i)=>i===J?'job':null),0);
 ok('探險家當主持人：翻開就抽 1 張、扣 1 次',S.teams[J].hand.length===h0+1&&S.teams[J].jobN===n0-1&&!S.log.some(e=>e.k==='jobNoEff'),[h0,S.teams[J].hand.length,n0,S.teams[J].jobN]);
 toQ('solo',4,1,['doc','doc','doc','doc']);J=S.judge;ui.sheet='cards';const P=pview(S.teams[J].pa);ui.sheet=null;ok('醫生當主持人：手機卡片頁職業卡能按',/class="pcard live"[^>]*data-card="job"/.test(P))}
// 24 職業翻開：畫面正上面跳提示（跟卡片一樣），要選對象的寫出指定了誰
{const PD=(pid,a)=>dispatch({...a,pid},true);toQ('solo',4,1,['robber','robber','robber','robber']);const J=S.judge,me=(J+1)%4,o=(J+2)%4;S.teams.forEach(t=>t.score=5);
 S.teams.forEach((_,i)=>{if(S.win&&!S.rev&&S.win.can[i]&&S.win.sel[i]==null)PD(S.teams[i].pa,i===me?{type:'bPick',team:i,card:'job'}:{type:'bPick',team:i,mode:'no'})});
 let g=0;while(S.rev&&!S.rev.ask&&g++<20)D({type:'rStep'});PD(S.teams[me].pa,{type:'rTarget',team:me,target:o});
 const t=evText(S.event);ok('強盜選好對象：提示寫誰用了強盜、指定了誰',S.event&&S.event.k==='job'&&t.includes(tn(me))&&t.includes('強盜')&&t.includes(tn(o)),t);
 toQ('friend',3,1,['gam','doc','exp']);play(['job',null,null],0);const t2=evText(S.event);ok('賭徒（不用選對象）也有提示',t2.includes('賭徒')&&t2.includes('+2'),t2);
 LANG='fr';ok('法文提示',/utilise « .+ » : /.test(evText(S.event)),evText(S.event));LANG='zh'}
// 19 最低分額外效果、拿到的牌給自己看（0.1_96）
{const spin=n=>{for(let k=0;k<60&&(S.dig||S.loot)&&!(S.dig||S.loot).show;k++){fxUntil=0;tick(200)}for(let k=0;k<n;k++){fxUntil=0;tick(200)}};
 let r=sc(()=>{const t=S.teams[0];t.job='gam';t.jobOn=t.jobLow=true});ok('最低分賭徒猜錯：不扣',r.s[0]===5,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='robber';t.jobOn=t.jobLow=true;t.jobT=1;t.base=4});ok('最低分強盜：自己 +2、對方 −1',r.s[0]===11&&r.s[1]===4&&r.jfx[0].n===2,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='robber';t.jobOn=t.jobLow=true;t.jobT=1;t.base=4;S.teams[1].job='doc';S.teams[1].jobOn=true});ok('最低分強盜被醫生擋：沒有額外 +1',r.s[0]===9&&r.dh[1]===1,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='robber';t.jobOn=t.jobLow=true;t.jobT=1;t.base=4;S.teams[1].score=0});ok('最低分強盜搶 0 分的：沒有額外 +1',r.s[0]===9,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='hunter';t.jobOn=t.jobLow=true;t.jobT=1});ok('最低分獵人：對方 −2',r.s[1]===3&&r.jfx[0].n===2,r.s);
 r=sc(()=>{const t=S.teams[0];t.job='hunter';t.jobOn=t.jobLow=true;t.jobT=1;S.teams[1].score=1});ok('最低分獵人：對方只有 1 分就 −1',r.s[1]===0&&r.jfx[0].n===1,r.s);
 toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.hand=['plus']});{const d=S.teams[1],h=S.teams[0];d.job='doc';d.jobOn=d.jobLow=true;h.job='hunter';h.jobOn=h.jobLow=true;h.jobT=1;applyScores();ok('最低分醫生：擋下 2 分、+2',d.score===7&&S.settle.it[1].slice(-1)[0].d===2&&S.settle.it[1].slice(-1)[0].b===2,[d.score,S.settle.it[1]]);ok('紀錄寫 +2',logListHTML(S.log).includes('（2 分），再 +2'))}
 // 翻卡時記最低分：同分算
 toQ('friend',3,1,['gam','gam','gam']);S.teams[0].score=3;S.teams[1].score=3;S.teams[2].score=4;play(['job','job','job'],0);ok('翻卡時記最低分（同分算）',S.teams[0].jobLow&&S.teams[1].jobLow&&!S.teams[2].jobLow);
 // 探險家
 const exp=(low,deck,disc)=>{toQ('friend',3,1,['exp','gam','gam']);S.teams.forEach((t,i)=>{t.score=i?3:low?1:9;t.hand=['plus']});S.deck=deck;S.discard=disc||[];D({type:'bPick',team:0,card:'job'});[1,2].forEach(i=>{if(S.win&&!S.rev&&S.win.can[i]&&S.win.sel[i]==null)D({type:'bPick',team:i,mode:'no'})});let g=0;while(S.rev&&!S.dig&&!S.loot&&g++<20)D({type:'rStep'})};
 const allC=()=>S.deck.length+S.discard.length+S.teams.reduce((a,t)=>a+t.hand.length,0)+(S.dig?2:0);
 exp(true,['swapQ','double','intel']);const n0=allC();ok('最低分探險家：抽 2 張等選',S.dig&&S.dig.cards.join()==='intel,double'&&S.deck.join()==='swapQ',S.dig);
 ok('抽到的 2 張別隊看不到',stateFor(S.teams[1].pa).dig.cards.length===0&&stateFor(S.teams[0].pb).dig.cards.length===2);
 spin(1);ok('動畫後打開選牌',S.dig.show&&S.wleft>13000,S.wleft);{const P=pview(S.teams[0].pa),Q=pview(S.teams[1].pa),H=hview();ok('自己：標題＋兩張',P.includes('從下面選一張加入手牌')&&(P.match(/data-act="digPick"/g)||[]).length===2&&!P.includes('倒數暫停'));ok('別人和房主：等誰選一張牌',Q.includes('選一張牌…')&&H.includes('選一張牌…')&&!Q.includes('digPick'))}
 {asPlayer=true;myPid=S.teams[0].pa;botView=myPid;me=0;ok('點卡先看大卡、不直接送出',handleLocal({type:'digPick',team:0,card:'double'})===true&&S.dig&&ui.confirm.act==='digPick');asPlayer=false;botView=null;const P=pview(S.teams[0].pa);ok('大卡有「選這張」',P.includes('✅ 選這張')&&P.includes('data-act="confirmUse"'));ui.confirm=null}
 ok('別隊不能選',(()=>{dispatch({type:'digPick',team:0,card:'intel',pid:S.teams[1].pa},true);return!!S.dig})());ok('不能選沒抽到的',D({type:'digPick',team:0,card:'storm'})===false||!!S.dig);
 dispatch({type:'digPick',team:0,card:'double',pid:S.teams[0].pa},true);ok('選的進手牌，另一張放牌堆最下面',!S.dig&&S.teams[0].hand.includes('double')&&S.deck.join()==='intel,swapQ'&&allC()===n0,[S.teams[0].hand,S.deck]);ok('選完馬上翻下一張',!S.rev||S.rev.wl<=800);
 exp(true,['swapQ'],['double','intel','plus']);ok('牌堆不到 2 張：棄牌洗到最下面，最上面那張不變',S.dig&&S.dig.cards[0]==='swapQ'&&S.dig.cards.length===2&&S.deck.length===2&&!S.discard.length,S.dig);spin(80);ok('15 秒沒選就隨機',!S.dig&&S.teams[0].hand.length===2,S.teams[0].hand);
 exp(true,['swapQ'],[]);ok('只剩 1 張：直接拿、給自己看',!S.dig&&S.loot&&S.loot.c==='swapQ'&&S.teams[0].hand.includes('swapQ'));
 exp(false,['swapQ','double']);ok('平常抽 1 張：給自己看',S.loot&&S.loot.c==='double'&&S.loot.k==='exp');ok('別人看不到抽到什麼',stateFor(S.teams[1].pa).loot.c==null);
 spin(1);ok('出現「你們抽到了」＋確定',(()=>{const P=pview(S.teams[0].pa);return P.includes('你們抽到了')&&P.includes('data-act="lootOk"')})());ok('別人：抽牌中',pview(S.teams[1].pa).includes('抽牌中…'));spin(16);ok('3 秒沒按自動繼續',!S.loot);
 // 搶奪卡：最低分自己挑
 const steal=low=>{toQ('friend',3,1,[]);S.teams.forEach((t,i)=>{t.score=i?3:low?1:9;t.hand=i?['double','plus']:['steal']});openWindow('pre');[0,1,2].forEach(i=>{if(S.win&&!S.rev&&S.win.can[i])D(i?{type:'bPick',team:i,mode:'no'}:{type:'bPick',team:0,card:'steal'})});let g=0;while(S.rev&&!S.steal&&g++<20)D(S.rev.ask?{type:'rTarget',team:0,target:1}:{type:'rStep'})};
 steal(true);ok('最低分：自己挑',S.steal&&S.steal.pick,S.steal);D({type:'stealTake',team:0,card:'double'});ok('搶到後等看牌，還沒翻下一張',S.loot&&S.loot.c==='double'&&S.loot.low&&!S.loot.show);spin(1);
 {const P=pview(S.teams[0].pa),Q=pview(S.teams[1].pa),R=pview(S.teams[2].pa),H=hview();ok('搶的人：看到卡＋確定',P.includes('你們搶到')&&P.includes('data-act="lootOk"'));ok('其他人和房主：搶牌中，沒有「倒數暫停」',Q.includes('搶牌中…')&&R.includes('搶牌中…')&&H.includes('搶牌中…')&&!R.includes('倒數暫停'))}
 ok('被搶的人知道是哪張、其他隊不知道',stateFor(S.teams[1].pa).loot.c==='double'&&stateFor(S.teams[2].pa).loot.c==null);
 dispatch({type:'lootOk',team:1,pid:S.teams[1].pa},true);ok('別人不能代按確定',!!S.loot);dispatch({type:'lootOk',team:0,pid:S.teams[0].pa},true);ok('按確定就繼續',!S.loot);
 steal(false);ok('不是最低分：對方選',S.steal&&!S.steal.pick);D({type:'stealGive',team:1,card:'plus'});ok('對方給的：搶的人也看得到，不跳「被搶走了」',S.loot&&S.loot.c==='plus'&&!S.loot.low);
 // 政客最低分自己挑
 toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.hand=['plus','double']});{const t=S.teams[0];t.job='pol';t.jobOn=t.jobLow=true;t.jobT=1;t.base=4;applyScores();ok('最低分政客：自己挑',S.steal&&S.steal.pick&&S.steal.job);const P=pview(S.teams[0].pa);ok('政客挑牌視窗',P.includes('挑')&&P.includes('data-act="stealTake"')&&P.includes('而且是最低分')&&!pview(S.teams[1].pa).includes('stealGive'));D({type:'stealTake',team:0,card:'double'});ok('拿到、等看牌，還不能下一題',t.hand.includes('double')&&S.loot&&S.loot.k==='pol'&&bwPend());D({type:'lootOk',team:0});ok('按確定後可以下一題',!bwPend())}
 // 占卜師字串
 const M=(a,m,n)=>{const x=ansMask(a);ok('占卜師 '+a,m===null?x===null:x&&x.m===m&&x.n===n,x)};M('長頸鹿','○○鹿',3);M('藍色,白色,紅色','○○,○○,○色',6);M('我愛 台北 101','○○\u3000○○\u3000○○1',7);M('珍珠奶茶！','○○○茶！',4);M('① 火鍋 ② 拉麵','○○\u3000○麵',4);M('貓🐱','貓',1);M('😀',null);M('New York','○○○\u3000○○○k',7);
 toQ('solo',4,1,['seer','seer','seer','seer']);play([],0);{const J=S.judge,o=(J+1)%4,OP=S.teams[o].pa;S.teams.forEach((t,i)=>t.score=i===o?5:3);D({type:'judgeDone',pid:S.teams[J].pa,text:'藍色,白色,紅色'});if(S.inv)D({type:'invDone'});D({type:'seerUse',team:o,pid:OP});let P=pview(OP);ok('不是最低分：只有最後一個字',P.includes('>色</div>')&&!P.includes('○'));S.priv[OP].push({k:'intel',ch:'藍'});P=pview(OP);ok('不是最低分＋情報卡：第一個字、最後一個字分開寫，不透露字數',P.includes('第一個字是')&&P.includes('>藍</div>')&&P.includes('最後一個字是')&&P.includes('>色</div>')&&!P.includes('…色')&&!P.includes('答案有'));
  const c=cleanState(JSON.parse(JSON.stringify(stateFor(OP))));ok('手機收得到職業的黃色提示',c.event&&c.event.k==='job'&&c.event.j==='seer');
  const x=ansMask('藍色,白色,紅色');S.priv[OP]=[{k:'seer',ch:'色',...x}];P=pview(OP);ok('最低分：○○,○○,○色＋6 個字',P.includes('○○,○○,○色')&&P.includes('答案有 6 個字'));S.priv[OP].push({k:'intel',ch:'藍'});P=pview(OP);ok('最低分＋情報卡：藍○,○○,○色',P.includes('藍○,○○,○色')&&!P.includes('第一個字'))}
 {const sv=[S.steal,S.event,me,myPid,asPlayer];asPlayer=true;const who=i=>{myPid=S.teams[i].pa;me=i;return pickNow()};S.event={id:'e',k:'card',c:'steal',team:0,target:1};S.steal={by:0,to:1,pick:true};ok('自己挑牌：挑的人不跳黃色提示，其他人照跳',who(0)&&!who(1)&&!who(2));S.steal.pick=false;ok('對方給牌：給的人不跳，其他人照跳',!who(0)&&who(1)&&!who(2));S.steal=null;ok('沒在選牌：照跳',!who(0)&&!who(1));[S.steal,S.event,me,myPid,asPlayer]=sv}
 ['jobHunter','jobDoc'].forEach(k=>{S.anim={id:'z',k,team:0,target:1,n:2};const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[0].pa))));ok('手機收得到動畫 '+k,c.anim&&c.anim.k===k&&c.anim.n===2)});
 const kk=Object.keys(zh).filter(k=>/^(ev_jobL_|loot|dig|pickThis|expBusy|polPicking|polTakeQ|privN|privSeerN|lgReshuf2|lgJobExp2|lgJobPolP|lgJobSeerN)/.test(k));ok('新文字都有法文',kk.length>=20&&kk.every(k=>fr[k]),kk.length)}

// 20 統計：每個職業最低分的效果、拿到什麼牌（0.1_97）
{const keepShare=shareOn;globalThis.__STT={on:true};shareOn=true;
 const go=(jobs,sc,base,tgt,o={})=>{toQ('friend',3,1,jobs);S.teams.forEach((t,i)=>{t.score=sc[i];t.hand=t.hand.filter(c=>c!=='bomb')});play(jobs.map(j=>j?'job':null),tgt);S.teams.forEach((t,i)=>{t.score=sc[i];t.base=base[i]});if(o.f)o.f();const r=stCur();applyScores();return r};
 const jx=(r,j)=>JSON.stringify((r.jx||[]).find(x=>x[1]===j)||null),jb=(r,j)=>JSON.stringify(r.jobs.find(x=>x[1]===j)||null);
 let r=go(['gam','doc','doc'],[1,5,5],[0,0,0],1);ok('賭徒最低分猜錯：少扣 1 分',jx(r,'gam')==='[0,"gam",0,1]'&&jb(r,'gam')==='[0,"gam",0,1]',[r.jx,r.jobs]);ok('上一步：一起退回（統計放在遊戲狀態）',!!S.stat);
 r=go(['gam','doc','doc'],[0,5,5],[0,0,0],1);ok('0 分本來就扣不到：不算少扣',jx(r,'gam')==='[0,"gam",0,0]',r.jx);
 r=go(['gam','doc','doc'],[9,5,5],[0,0,0],1);ok('賭徒平常猜錯：−1、沒有最低分標記',jx(r,'gam')==='[0,"gam",-1,0]'&&jb(r,'gam')==='[0,"gam",0]',[r.jx,r.jobs]);
 r=go(['gam','doc','doc'],[1,5,5],[1,0,0],1);ok('賭徒最低分猜對：+2、成功',jx(r,'gam')==='[0,"gam",2,0]'&&jb(r,'gam')==='[0,"gam",1,1]',[r.jx,r.jobs]);
 r=go(['robber','gam','gam'],[1,5,5],[1,1,1],1);ok('強盜最低分：+2，其中多 1',jx(r,'robber')==='[0,"robber",2,1]',r.jx);
 r=go(['robber','gam','gam'],[9,5,5],[1,1,1],1);ok('強盜平常：+1',jx(r,'robber')==='[0,"robber",1,0]',r.jx);
 r=go(['hunter','gam','gam'],[1,5,5],[0,0,1],1);ok('獵人最低分：對方 −2，其中多 1',jx(r,'hunter')==='[0,"hunter",-2,1]',r.jx);
 r=go(['doc','hunter','gam'],[1,5,5],[0,0,1],0);ok('醫生最低分：+2，其中多 1；擋下的獵人不算扣到',jx(r,'doc')==='[0,"doc",2,1]'&&jx(r,'hunter')==='null'&&jb(r,'doc')==='[0,"doc",1,1]',[r.jx,r.jobs]);
 const o1=stBuild('quit'),q1=o1.qs[o1.qs.length-1];ok('送出的一筆有這些',Array.isArray(q1.jx)&&q1.jobs.some(x=>x[3]===1));
 // 拿到的牌
 const ex=(low,deck)=>{toQ('friend',3,1,['exp','gam','gam']);S.teams.forEach((t,i)=>{t.score=i?3:low?1:9;t.hand=['plus']});S.deck=deck;S.discard=[];D({type:'bPick',team:0,card:'job'});[1,2].forEach(i=>{if(S.win&&!S.rev&&S.win.can[i]&&S.win.sel[i]==null)D({type:'bPick',team:i,mode:'no'})});let g=0;while(S.rev&&!S.dig&&!S.loot&&g++<20)D({type:'rStep'})};
 ex(true,['swapQ','double','intel']);D({type:'digPick',team:0,card:'double'});ok('探險家最低分：記選了和沒選的',JSON.stringify(stCur().gt)==='[[0,-1,"double","exp",1,"intel"]]',stCur().gt);
 ex(false,['swapQ','double']);ok('探險家平常：記抽到的',JSON.stringify(stCur().gt)==='[[0,-1,"double","exp",0]]',stCur().gt);
 const rs=stCur();S.teams[1].hand=['swapQ'];stLog('swap',{});ok('換題：拿到的牌跟著換上來的題目，不重複',!rs.gt&&stCur()!==rs&&stCur().gt.length===1);
 const st=low=>{toQ('friend',3,1,[]);S.teams.forEach((t,i)=>{t.score=i?3:low?1:9;t.hand=i?['double','plus']:['steal']});openWindow('pre');[0,1,2].forEach(i=>{if(S.win&&!S.rev&&S.win.can[i])D(i?{type:'bPick',team:i,mode:'no'}:{type:'bPick',team:0,card:'steal'})});let g=0;while(S.rev&&!S.steal&&g++<20)D(S.rev.ask?{type:'rTarget',team:0,target:1}:{type:'rStep'})};
 st(true);D({type:'stealTake',team:0,card:'double'});ok('搶奪卡自己挑',JSON.stringify(stCur().gt)==='[[0,1,"double","steal",1]]',stCur().gt);
 {const k=undoStack.length;D({type:'undo'});ok('上一步：拿到的牌的統計也退回',k>0&&!(stCur().gt||[]).length,stCur().gt)}
 st(false);D({type:'stealGive',team:1,card:'plus'});ok('搶奪卡對方給',JSON.stringify(stCur().gt)==='[[0,1,"plus","steal",0]]',stCur().gt);
 toQ('friend',3,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.jobOn=false;t.hand=['plus','double']});{const t=S.teams[0];t.job='pol';t.jobOn=t.jobLow=true;t.jobT=1;t.base=4;applyScores();D({type:'stealTake',team:0,card:'double'});ok('政客自己挑',JSON.stringify(stCur().gt)==='[[0,1,"double","pol",1]]',stCur().gt)}
 // 占卜師
 toQ('solo',4,1,['seer','seer','seer','seer']);play([],0);{const J=S.judge,o=(J+1)%4;S.teams.forEach((t,i)=>t.score=i===o?1:3);D({type:'judgeDone',pid:S.teams[J].pa,text:'紅色'});if(S.inv)D({type:'invDone'});D({type:'seerUse',team:o,pid:S.teams[o].pa});ok('占卜師最低分標記',jb(stCur(),'seer')===`[${o},"seer",0,1]`,stCur().jobs)}
 ok('名字不在統計裡',!JSON.stringify(stBuild('quit').qs).includes(tn(0)));
 delete globalThis.__STT;shareOn=keepShare}

// 21 選職業、職業介紹：點小卡看職業大卡（0.1_98）
{const as=(i,f)=>{const sv=[asPlayer,myPid,me];asPlayer=true;myPid=S.teams[i].pa;botView=myPid;me=i;const r=f();botView=null;[asPlayer,myPid,me]=sv;return r};
 toPick('solo',4,{noCards:true});as(0,()=>handleLocal({type:'jobView',mode:'gam'}));let P=pview(S.teams[0].pa);
 ok('點小卡：跳大卡、還沒送出',P.includes('pcard bigcard')&&P.includes('✅ 選這張')&&P.includes('選了就不能改 ')&&S.jpick.sel[0]==null);
 ok('大卡寫完整說明，最低分獨立一行、不寫滿足條件',P.includes('這題猜對的話 +2 分，猜錯的話 −1 分</div>')&&P.includes('📉 自己最低分時：猜錯不扣分')&&!P.includes('滿足最低分條件'));
 ok('不能選的：變灰、沒有按鈕',['pol','exp'].every(j=>!P.includes(`data-act="jobView" data-mode="${j}"`)));
 as(0,()=>handleLocal({type:'jobViewClose'}));ok('關閉回去看別張',!pview(S.teams[0].pa).includes('bigcard'));
 as(0,()=>handleLocal({type:'jobView',mode:'doc'}));ok('按「選這張」直接送出，不再跳文字確認框',as(0,()=>handleLocal({type:'jobPick',team:0,mode:'doc'}))===false&&!ui.ask&&!ui.jv);D({type:'jobPick',team:0,mode:'doc'});
 as(0,()=>handleLocal({type:'jobView',mode:'gam'}));P=pview(S.teams[0].pa);ok('選好之後：看得到說明，沒有「選這張」',P.includes('bigcard')&&!P.includes('✅ 選這張'));ui.jv=null;
 toPick('friend',3);as(0,()=>handleLocal({type:'jobView',mode:'gam'}));D({type:'jobPick',team:0,mode:'robber',pid:S.teams[0].pb});P=pview(S.teams[0].pa);ok('隊友先選了：大卡自動關',!P.includes('bigcard')&&!ui.jv);
 as(1,()=>handleLocal({type:'jobView',mode:'gam'}));D({type:'jobEnd'});ok('時間到公布：大卡自動關',S.phase==='jobIntro'&&!pview(S.teams[1].pa).includes('bigcard'));
 P=pview(S.teams[1].pa);ok('職業介紹：每張小卡都能點、標題提醒',(P.match(/data-act="jobView"/g)||[]).length===3&&P.includes('其他隊（點卡片看詳細效果）'));
 as(1,()=>handleLocal({type:'jobView',mode:'robber',team:0}));P=pview(S.teams[1].pa);ok('點別隊：寫誰的職業＋最低分，只有關閉',P.includes(L('jobOf',{t:tn(0)}))&&P.includes('📉 自己最低分時：搶到後自己再 +1 分')&&P.includes('jobViewClose')&&!P.includes('✅ 選這張'));
 ok('房主畫面也能點開',(()=>{const H=hview();return H.includes('bigcard')&&(H.match(/data-act="jobView"/g)||[]).length===3})());D({type:'jobGo'});pview(S.teams[1].pa);ok('下一步後自動關',!ui.jv);
 // 手牌的大卡：最低分才亮
 toQ('friend',3,1,['gam','gam','gam']);S.teams.forEach((t,i)=>t.score=i?5:1);const f0=jobFace('gam',0,1),f1=jobFace('gam',1,1);ok('手牌大卡：最低分亮、寫滿足；不是就變灰',/<div class="pds"><span class="lowc on">📉/.test(f0)&&f0.includes('滿足最低分條件')&&/lowc off">📉/.test(f1)&&!f1.includes('滿足'));
 LANG='fr';ok('法文七個職業都有獨立一行、原句拿掉',JOB_KEYS.every(j=>{const h=jobFace(j,null,1,0,1);return /📉 Dernier au score/.test(h)&&(h.match(/au score/g)||[]).length===1}));LANG='zh';ok('中文七個都有',JOB_KEYS.every(j=>/📉 自己最低分時：/.test(jobFace(j,null,1,0,1))&&(jobFace(j,null,1,0,1).match(/最低分/g)||[]).length===1))}
// 22 全部同分不算最低分（0.2_00）：卡片、職業的加成不發動；部分同分照算；逆轉山丘、最低分加抽不變
for(const [m,n] of [['friend',2],['friend',3],['solo',4]]){const J2=['gam','gam','gam','gam'].slice(0,n);
 toQ(m,n,1,J2);S.teams.forEach(t=>t.score=3);ok(m+n+' 全部同分：沒有人是最低分',S.teams.every((_,i)=>!isLowest(i)));
 S.teams[n-1].score=5;ok(m+n+' 有人領先：其他人都算最低分',S.teams.every((_,i)=>isLowest(i)===(i<n-1)));
 S.teams.forEach(t=>{t.score=3});const pl=m==='solo'?(S.judge+1)%n:0;play(S.teams.map((_,i)=>i===pl?'job':null),0);ok(m+n+' 全部同分翻職業卡：不記最低分、次數照扣',S.teams[pl].jobOn&&!S.teams[pl].jobLow&&S.teams[pl].jobN===2,[S.teams[pl].jobLow,S.teams[pl].jobN])}
{toQ('friend',3,1,['exp','gam','gam']);S.teams.forEach(t=>t.score=3);const n0=S.teams[0].hand.length;play(['job'],0);ok('全部同分探險家：只抽 1 張、不用選',!S.dig&&S.teams[0].hand.length===n0+1);
 toQ('friend',3,1,['gam','gam','gam']);S.teams.forEach(t=>t.score=3);const f=jobFace('gam',0,1);ok('全部同分：手牌大卡的最低分那行變灰、不寫滿足條件',/lowc off/.test(f)&&!f.includes('滿足最低分條件'));
 ok('全部同分：加分卡、搶奪卡大卡也不寫滿足條件',!cardFace('plus',0,1).includes('滿足最低分條件')&&!cardFace('steal',0,1).includes('滿足最低分條件'));
 S.refill=S.refill.map(()=>({all:0,low:1}));S.cardsOn=true;S.teams.forEach(t=>t.hand=[]);stageEndDraws();ok('全部同分：最低分加抽照舊每隊 1 張',S.draws.length===3,S.draws.length);
 const LI=(c,j)=>{S.phase='q';S.cardsOn=c;S.jobsOn=j;return rulesHTML()},m=(c,j)=>(LI(c,j).match(/<li>全部隊伍同分時[^<]*/)||[''])[0].slice(4);
 const go0=gameOn;ok('規則頁補充說明：兩種都有',m(true,true).includes('全部隊伍同分時，')&&/和職業的最低分加成不發動/.test(m(true,true)),m(true,true));
 ok('只有職業：只寫職業',m(false,true)==='全部隊伍同分時，職業的最低分加成不發動',m(false,true));ok('只有卡片：不寫職業',m(true,false)&&!m(true,false).includes('職業'),m(true,false));ok('都沒有：不寫這句',m(false,false)==='');
 S.solo=true;ok('各自為營寫「全部玩家」',LI(true,true).includes('全部玩家同分時，'));ok('卡片、職業說明沒有加這句',!JOB_KEYS.some(j=>jdTxt(j).includes('全部'))&&!cdl('plus').includes('全部')&&!cdl('steal').includes('全部'))}
// 23 醫生擋下誰的什麼（0.2_01）：動畫、紀錄、手機收得到；動畫排最後；只擋炸彈也播
{const go=(f,solo)=>{toQ(solo?'solo':'friend',4,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.pen=0;t.jobOn=false;t.hand=t.hand.filter(c=>c!=='bomb')});S.punish=[];S.bombX=0;S.anim=null;lastAnimId=null;S.log=[];const d=S.teams[1];d.job='doc';d.jobOn=true;f(d);applyScores();
  const ks=[];let x=S.anim,a=null;while(x){ks.push(x.k);if(x.k==='jobDoc')a=x;x=x.then}let c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[0].pa)))).anim,ca=null;while(c){if(c.k==='jobDoc')ca=c;c=c.then}
  return{ks,a,ca,log:noTag(logListHTML(S.log.filter(e=>e.k==='jobDoc'))),txt:a?noTag(docSrcTxt(a.src.map(([k,o])=>[k,o<0?'':tn(o)]))):''}};
 const job=(i,j)=>{const t=S.teams[i];t.job=j;t.jobOn=true;t.jobT=1;t.base=j==='robber'?4:0};
 let r=go(()=>job(0,'robber'));ok('擋強盜：只播醫生，寫誰的強盜',r.ks.join()==='jobDoc'&&r.a.sec===1&&r.txt===tn(0)+' 的 🗡️ 強盜',r);ok('紀錄寫擋下誰的什麼',r.log.includes('擋下 '+tn(0)+' 的 🗡️ 強盜（1 分），再 +1'),r.log);
 r=go(()=>job(0,'hunter'));ok('擋獵人',r.txt===tn(0)+' 的 獵人',r);
 r=go(d=>{S.punish=[{by:0},{by:1},{by:2}];d.pen=2});ok('擋懲罰卡：每張都寫、不寫自己的',r.a.sec===2&&JSON.stringify(r.a.src)==='[["punish",0],["punish",2]]',r);
 r=go(d=>{d.hand.push('bomb');S.bombX=2});ok('只擋炸彈：爆炸後播醫生',r.ks.join()==='boom,jobDoc'&&r.a.sec===2&&r.txt==='💣 炸彈爆炸',r);
 r=go(d=>{job(0,'hunter');job(2,'robber');d.hand.push('bomb');S.bombX=2;S.teams[2].plusOn=S.teams[3].plusOn=S.teams[3].double=true;S.teams[3].base=2});ok('擋三個、前面還有很多動畫：醫生最後，手機也收得到',r.ks[r.ks.length-1]==='jobDoc'&&r.ks.length>=5&&r.a.src.length===3&&r.ca&&JSON.stringify(r.ca.src)===JSON.stringify(r.a.src)&&r.ca.sec===4,r);
 r=go(d=>{S.fieldsOn=true;S.si=0;S.fRev=[true];S.fieldOf=['tax'];S.taxT=1;d.score=9});ok('擋國稅局',r.txt==='🧾 國稅局',r);
 r=go(()=>{});ok('沒人打：不播',!r.a&&!r.log,r);
 ok('中法文字都有',['an_jobDocBy','docOf','lgJobDocS'].every(k=>I18N.zh[k]&&I18N.fr[k]))}
// 24 沒有困難、專家題：占卜師不能選、不會隨機到、機器人不選；有其中一關就可以（0.2_06）
{const mk=(off,solo)=>{fresh(solo?'solo':'friend');if(solo)D({type:'cfgSoloN',v:4});S.cfg.st.forEach((t,i)=>{t.on=!off.includes(i)});S.cfg.jobs={on:true};const cf=[jobOff('seer'),jobsVal()];D({type:'cfgDone'});for(let i=0;i<(solo?4:6);i++)addBot();D({type:'start'});bots=[];return cf};
 for(const solo of[true,false]){let cf=mk([1,2],solo);ok('設定頁：占卜師寫原因、只算 6 個',cf[0]==='jobNoHard'&&cf[1].includes('6'),cf);ok('遊戲中不能選',!jobAvail('seer')&&jobAvail('gam')&&jobAvail('exp'),S.order);
  S.phase='jobPick';S.jpick={sel:S.teams.map(()=>null)};ok('送出占卜師被擋',D({type:'jobPick',team:0,mode:'seer'})!==true&&S.jpick.sel[0]==null,S.jpick.sel);const sv=me;me=0;const h=jobPickHTML(S.teams[0]);me=sv;ok('手機變灰寫原因',h.includes('要開困難或專家題才能用')&&!/<button[^>]*data-mode="seer"/.test(h));
  let bad=0;for(let k=0;k<60;k++){S.phase='jobPick';S.teams.forEach(t=>t.job=null);S.jpick={sel:S.teams.map(()=>null)};jobReveal();if(S.teams.some(t=>t.job==='seer'))bad++}ok('時間到隨機不會抽到占卜師',!bad,bad);ok('規則頁不列占卜師',!rulesHTML().includes('🔮')||gameOn()===false);
  for(const o of[[1],[2]]){cf=mk(o,solo);ok('只關一關：占卜師照樣能選',cf[0]===''&&jobAvail('seer'),cf)}}}
// 25 職業算分照座位，不看加入房間的順序（0.2_08）：兩人搶同一個只剩 1 分的人，座位在前的搶到
{const rob=(solo,first)=>{toQ(solo?'solo':'friend',4,1,[]);S.teams.forEach(t=>{t.score=5;t.base=0;t.pen=0;t.jobOn=false;t.double=t.plusOn=false});S.punish=[];if(solo){S.judge=3;S.jorder=first===2?[3,2,1,0]:[3,0,1,2]}else S.qSeq=first===2?2:0;
  [0,2].forEach(i=>{const t=S.teams[i];t.job='robber';t.jobOn=true;t.jobT=1;t.base=3});S.teams[1].score=1;const r=scorePass();return r.s.map((v,i)=>i===1?v:v-5-(S.teams[i].base||0))};
 for(const solo of[true,false])for(const f of[0,2]){const r=rob(solo,f);ok((solo?'各自為營':'組隊')+'：座位在前的強盜搶到',r[f]===1&&r[2-f]===0&&r[1]===0,r)}}
// 26 規則頁改寫（0.2_09）：職業標籤只有各自為營寫主持人；關掉互換寫整場不換；換人卡那句寫在三張卡（加分卡 0.2_10 起不寫）；第一關先翻場地再抽牌
{toQ('solo',4,1,['gam','gam','gam','gam']);S.deckDef=Object.fromEntries(Object.keys(CARDS).map(c=>[c,1]));let R=rulesHTML();ok('各自為營：三條規則和標籤',R.includes('3. 當主持人的那題不能發動職業')&&R.includes('👑 主持人也能用')&&R.includes('🚫 不能指定主持人')&&R.includes('📉 自己最低分時：'));
 ok('換人卡那句剛好三張卡',R.split('出牌後如果被換人卡換成主持人').length===4,R.split('出牌後如果被換人卡換成主持人').length-1);ok('每張卡不再重複「只能在作答前使用」',!R.includes('只能在作答前使用'));S.deckDef.swapP=0;ok('沒有換人卡就不寫那句',!rulesHTML().includes('被換人卡換成主持人，這張卡'));
 ok('大卡有標籤',!/👑|🚫/.test(jobFace('doc',0,1)+jobFace('exp',0,1))&&jobFace('pol',0,1).includes('🚫 主持人不能用，也不能指定主持人')&&jobFace('seer',0,1).includes('主持人不能用')&&jobFace('gam',0,1).includes('🚫 主持人不能用<')&&jobFace('seer',0,1).includes('不佔出牌')&&!jobFace('gam',0,1).includes('👑'));ok('小卡不放標籤',!jobFace('doc',0).includes('👑'));
 toQ('friend',3,1,['gam','gam','gam']);R=rulesHTML();ok('組隊：規則頁完全不寫主持人、👑、🚫',!/主持人|👑|🚫/.test(R));ok('組隊大卡也沒有',!/👑|🚫/.test(jobFace('doc',0,1)+jobFace('pol',0,1)));ok('會互換',R.includes('每關結束兩人互換角色'));
 S.cfg.swapRoles=false;R=rulesHTML();ok('關掉互換：寫整場不換',R.includes('整場不換角色')&&!R.includes('兩人互換角色'));S.cfg.swapRoles=true;
 const sv=LANG;LANG='fr';ok('法文沒有漏字',!/[\u4e00-\u9fff]/.test(rulesHTML().replace(/<[^>]*>/g,'').replace(/[（）]/g,'')));LANG=sv}
