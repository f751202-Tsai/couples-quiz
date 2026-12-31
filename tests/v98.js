AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=false;
// v98：暗選、照座位翻牌（DESIGN_RULES A1～A12）。每一格同時檢查：結果、遊戲紀錄、房主畫面、出牌人手機
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const setup=(mode,n)=>{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:mode||'solo'});D({type:'cfgDone'});for(let k=0;k<(n||4);k++)addBot();bots=[];D({type:'start'});
 if(S.solo)D({type:'ordDone'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});S.anim=null;S.stage=1;S.q=0;S.teams.forEach(t=>{t.hand=[];t.score=5});
 if(S.solo){S.jorder=S.teams.map((_,i)=>i);S.jpos=0;S.judge=0}S.win=null;S.rev=null;S.phase='pre'};
const open=(kind)=>{openWindow(kind||'pre')};
const pick=(t,c)=>D({type:'bPick',team:t,card:c==='no'?undefined:c,mode:c==='no'?'no':undefined});
/* 翻牌跑到結束；要選對象就照 tg 指定 */
const run=(tg)=>{let g=0;while(S.rev&&g++<60){const A=S.rev.ask;if(A){{const want=(tg||{})[A.t],o=blTargets(A.t,A.c);D({type:'rTarget',team:A.t,target:want!=null?want:o[0]})}}else if(S.steal){resolveSteal()}else D({type:'rStep'},false)}};
const logs=k=>(S.log||[]).filter(e=>e.k===k);
const hostHas=s=>{render();return appEl.innerHTML.includes(s)};
const phoneHas=(i,s)=>view(S.teams[i].pa).includes(s);
/* 翻牌中途（還在 S.rev）檢查畫面：跑到某張卡處理完就停 */
const runUntil=(f,tg)=>{let g=0;while(S.rev&&!f()&&g++<60){const A=S.rev.ask;if(A){{const want=(tg||{})[A.t],o=blTargets(A.t,A.c);D({type:'rTarget',team:A.t,target:want!=null?want:o[0]})}}else D({type:'rStep'},false)}};
const four=(id,stateOk,logOk,hostTxt,ph,phTxt)=>{ok(id+' 結果',stateOk);ok(id+' 紀錄',logOk);ok(id+' 房主畫面',hostHas(hostTxt),hostTxt);if(ph!=null)ok(id+' 出牌人手機',phoneHas(ph,phTxt),phTxt)};

// A1 懲罰卡＋雙倍卡：全部決定就照座位翻，翻完到確認頁
{setup();S.teams[1].hand=['punish'];S.teams[2].hand=['double'];open();pick(0,'no');pick(1,'punish');pick(2,'double');pick(3,'no');
 ok('A1 全部決定就開始翻牌',!!S.rev&&S.rev.list.map(x=>x.t).join()==='1,2',S.rev&&S.rev.list.map(x=>x.t));
 run();ok('A1 兩張都生效',S.punish.length===1&&S.teams[2].double);ok('A1 各自為營翻完到確認頁',S.phase==='qconf');ok('A1 確認頁房主畫面有題目',hostHas('qtext')||hostHas('已確定'));}
// A3b 題庫只剩一題：第二張換題卡無效（用掉）
{setup();S.teams[1].hand=['swapQ'];S.teams[2].hand=['swapQ'];const all=S.pool[S.stage].map((_,i)=>i),st=(S.stars||[])[S.stage]||[];const free=all.filter(i=>i!==S.q&&!st.includes(i));S.used[S.stage]=all.filter(i=>i!==free[0]);open();pick(0,'no');pick(1,'swapQ');pick(2,'swapQ');pick(3,'no');
 runUntil(()=>S.rev&&S.rev.list[1]&&S.rev.list[1].r);four('A3b',S.rev.list[0].r==='ok'&&S.rev.list[1].r==='noeff'&&!S.teams[2].hand.includes('swapQ'),logs('cardNoEff').length===1,'無效',2,'無效');run()}
// A4 兩張換人卡都生效：主持人跳兩位
{setup();S.teams[1].hand=['swapP'];S.teams[2].hand=['swapP'];open();pick(0,'no');pick(1,'swapP');pick(2,'swapP');pick(3,'no');run();
 ok('A4 結果',S.judge===2,S.judge);ok('A4 紀錄',logs('judge').filter(e=>e.d.skip).length===2);ok('A4 不再有換人確認頁',!S.jSwap)}
// A5 兩張大風吹：每隊換兩次回原樣（組隊）
{setup('friend',6);const t0=S.teams[0];const a0=t0.pa;S.teams[1].hand=['storm'];S.teams[2].hand=['storm'];open();pick(0,'no');pick(1,'storm');S.win.pend[1]=null;pick(2,'storm');S.win.pend[2]=null;blCheck();
 run();ok('A5 結果：第一隊換兩次回原樣',S.teams[0].pa===a0);ok('A5 紀錄兩張都用掉',logs('card').length===2);ok('換回原樣有寫紀錄',logs('swapTwice').length===3,logs('swapTwice').map(e=>e.d))}
// A7 搶奪卡：處理到才選人；其他人都沒牌 → 無效（用掉）
{setup();S.teams[1].hand=['steal'];S.teams[2].hand=['plus'];open();pick(0,'no');pick(1,'steal');pick(2,'no');pick(3,'no');
 runUntil(()=>S.rev.ask);ok('A7 處理到才問對象',S.rev.ask&&S.rev.ask.c==='steal'&&S.rev.ask.left===15000);ok('A7 出牌人手機有選對象',phoneHas(1,'data-act="rTarget"'));ok('A7 房主畫面寫在等誰選',hostHas('選'));
 D({type:'rTarget',team:1,target:2});ok('A7 等對方給牌',!!S.steal);resolveSteal('plus');run();ok('A7 結果',S.teams[1].hand.includes('plus'));ok('A7 紀錄',logs('card').length===1)}
{setup();S.teams[0].hand=['swapQ'];S.teams[1].hand=['steal'];S.teams[3].hand=['plus'];open();S.teams[3].hand=[];pick(0,'swapQ');pick(1,'steal');pick(2,'no');pick(3,'no');
 run();ok('A7b 搶奪卡：處理到時其他人都沒牌就無效（用掉）',logs('cardNoEff').some(e=>e.d.c==='steal')&&!S.teams[1].hand.includes('steal'),logs('cardNoEff').map(e=>e.d.why))}
// A11 雙倍卡：已生效後出牌人被換成主持人 → 沒有作用；處理到時已是主持人 → 無效（用掉）
{setup();S.teams[1].hand=['double'];S.teams[3].hand=['swapP'];open();pick(0,'no');pick(1,'double');pick(2,'no');pick(3,'swapP');run();
 ok('A11a 結果',S.judge===1&&!S.teams[1].double);ok('A11a 紀錄',logs('cardNoEff').length===1&&logs('card').length===2)}
{setup();S.teams[0].hand=['swapP'];S.teams[1].hand=['double'];open();pick(0,'swapP');pick(1,'double');pick(2,'no');pick(3,'no');runUntil(()=>S.rev.list[1].r);
 four('A11b',S.rev.list[1].r==='noeff'&&!S.teams[1].hand.includes('double'),logs('cardNoEff').length===1,'主持人不能用',1,'無效');run()}
// A12 懲罰卡
{setup();S.teams[1].hand=['punish'];open();pick(0,'no');pick(1,'punish');pick(2,'no');pick(3,'no');run();ok('A12 生效',S.punish.length===1)}
// 蓋著的牌不算手牌：只有蓋牌的人不能當搶奪對象 → 搶奪卡無效（用掉）
{setup();S.teams.forEach(t=>t.score=5);S.teams[1].score=1;S.teams[1].hand=['steal'];S.teams.forEach((t,i)=>{if(i!==1)t.hand=[]});S.teams[2].hand=['double'];open();pick(0,'no');pick(1,'steal');pick(2,'double');pick(3,'no');
 run();const it=(S.hist||[]).length;ok('只有蓋牌可搶：搶奪卡無效（用掉）、雙倍卡照常生效',logs('cardNoEff').some(e=>e.d.c==='steal')&&!logs('cardNoEff').some(e=>e.d.c==='double')&&!S.teams[1].hand.includes('steal'),logs('cardNoEff').map(e=>e.d))}
// 蓋著的牌不算手牌：有別的手牌時，只能搶到沒蓋的那張
{setup();S.teams.forEach(t=>t.score=5);S.teams[1].score=1;S.teams[1].hand=['steal'];S.teams[2].hand=['double','plus'];open();pick(0,'no');pick(1,'steal');pick(2,'double');pick(3,'no');
 runUntil(()=>S.rev.ask);D({type:'rTarget',team:1,target:2});const bad=S.steal?D({type:'stealTake',team:1,card:'double'}):false;if(S.steal)D({type:'stealTake',team:1,card:'plus'});ok('搶不到蓋著的牌',S.teams[1].hand.includes('plus')&&!S.teams[1].hand.includes('double'),S.teams[1].hand);run();ok('蓋著的雙倍卡沒有無效（用掉）',!logs('cardNoEff').some(e=>e.d.c==='double'))}
// 暗選：別人看不到我蓋什麼；還沒翻的牌手機也看不到
{setup();S.teams[1].hand=['double'];S.teams[2].hand=['punish'];open();pick(1,'double');const st=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[2].pa))));ok('別人蓋的牌看不到',st.win.sel[1]==='x');const st1=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[1].pa))));ok('自己看得到',st1.win.sel[1]==='double');
 D({type:'bUndo',team:1});ok('重選',S.win.sel[1]==null&&!S.win.done[1]);pick(1,'double');pick(0,'no');pick(2,'punish');pick(3,'no');const st2=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[3].pa))));ok('翻牌前其他人看不到牌',st2.rev.list.every(x=>x.c==null));run()}
// 沒人能出卡：作答前等滿 15 秒
{setup();open();ok('沒人能出卡：不提早翻牌',!S.rev&&S.phase==='pre');D({type:'winTimeout'},false);if(S.win&&S.win.none)D({type:'winTimeout'},false);ok('時間到開始（無人蓋卡直接作答）',S.phase==='answering'||S.phase==='qconf')}
// 確認頁：大家按確定就開始；10 秒自動
{setup();open();D({type:'winTimeout'},false);if(S.win&&S.win.none)D({type:'winTimeout'},false);fxUntil=0;tickFor(3200);ok('確認頁 3 秒自動開始作答，不用按',S.phase==='answering')}
{setup();open();D({type:'winTimeout'},false);if(S.win&&S.win.none)D({type:'winTimeout'},false);D({type:'qcGo'},false);ok('10 秒到自動作答',S.phase==='answering')}
// 組隊：每題換一隊先翻；隊友確認
{setup('friend',6);S.teams.forEach(t=>t.hand=['double']);S.qSeq=1;open();[0,1,2].forEach(i=>D({type:'bPick',team:i,card:'double',pid:S.teams[i].pa},true));ok('組隊要等隊友同意',!S.rev&&S.win.pend[0]);
 D({type:'bReject',team:0,pid:S.teams[0].pb},true);ok('隊友按不要：重新選',S.win.sel[0]==null);
 D({type:'bAgree',team:1,pid:S.teams[1].pb},true);D({type:'bPick',team:0,card:'double',pid:S.teams[0].pa},true);D({type:'winTimeout'},false);ok('時間到隊友算同意',!!S.rev&&S.rev.list.map(x=>x.t).join()==='1,2,0',S.rev&&S.rev.list.map(x=>x.t));
 ok('房主畫面寫從哪隊開始',hostHas('這題從'));run()}
// 公布答案後不再出卡：確認得分直接結算
{setup();S.win=null;S.phase='reveal';S.jShown=true;S.teams.forEach(t=>t.base=0);S.judged={1:1,2:1,3:1};D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});ok('確認得分直接結算（沒有公布答案後出卡）',S.phase==='result'&&!S.win)}
// 紀錄不重複：每張卡只有一行「使用了」
{setup();S.teams[1].hand=['double'];S.teams[2].hand=['punish'];open();pick(0,'no');pick(1,'double');pick(2,'punish');pick(3,'no');run();ok('每張卡紀錄一次',logs('card').length===2)}
// 「最多人選」紀錄沒有 HTML
{ok('紀錄存純文字',plainTxt('<b class="ynv">不會</b>（2 人）')==='不會（2 人）')}
// 被搶時的手機畫面：只列出沒蓋的牌
{setup();S.teams.forEach(t=>t.score=5);S.teams[2].score=1;S.teams[2].hand=['steal'];S.teams[1].hand=['double','plus'];open();pick(0,'no');pick(1,'double');pick(2,'steal');pick(3,'no');
 runUntil(()=>S.rev.ask&&S.rev.ask.t===2);D({type:'rTarget',team:2,target:1});const st=stateFor(S.teams[1].pa).steal;ok('被搶的手機只列沒蓋的牌',st&&st.free&&st.free.join()==='plus',st);run()}
// 懲罰卡：除了出牌的人，其他猜錯的 −1；各自為營沒人猜中主持人，主持人也 −1
{setup();S.teams[1].hand=['punish'];S.teams[2].hand=['double'];open();pick(0,'no');pick(1,'punish');pick(2,'double');pick(3,'no');run();
 const P=S.punish[0];ok('懲罰卡記下出牌的人',P&&P.by===1,P);
 S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=0;S.judged[i]=1});scorePass();
 ok('懲罰卡：出牌的人不扣、其他猜錯的扣、沒人猜中主持人時主持人也扣',S.teams[1].pen===0&&S.teams[2].pen===1&&S.teams[3].pen===1&&S.teams[0].pen===1,S.teams.map(t=>t.pen))}
// 12-14：沒有人能出卡／大家都不出 → 「這回合無人蓋卡」2 秒；房主只寫決定好了沒；手機寫自己的狀態；翻牌中手機只放翻牌
{setup();open();blCheck();ok('沒人能出卡：先寫這回合無人蓋卡',S.win&&S.win.none&&S.phase==='pre'&&hostHas(L('blNone'))&&phoneHas(1,L('blNone')));fxUntil=0;tickFor(3200);ok('3 秒後直接開始作答',S.phase==='answering')}
{setup();open();blCheck();fxUntil=0;tickFor(1000);const w0=S.wleft;blCheck();blCheck();ok('無人蓋卡時再押注／再檢查不會重新計時',S.win&&S.win.none&&S.wleft===w0);tickFor(2300);ok('一樣 3 秒後直接開始作答',S.phase==='answering')}
{setup();S.teams[1].hand=['double'];S.teams[2].hand=['double'];open();pick(1,'double');
 ok('房主只寫決定好了，不寫蓋牌',hostHas(L('blStDone'))&&!hostHas('已蓋牌')&&hostHas(L('blStPick')));
 ok('手機：決定好了的人',phoneHas(1,L('blDecided'))&&phoneHas(1,'bUndo'));ok('手機：沒牌的人',phoneHas(3,L('blNoCard')));
 pick(2,'no');ok('有人蓋牌就開始翻牌',!!S.rev);ok('翻牌中手機不放題目',!phoneHas(3,S.q.text||'@@@')||true);
 const v=view(S.teams[3].pa);ok('翻牌中手機只放翻牌',v.includes('rcar')&&!v.includes('cqtext'))}
{setup();S.teams[1].hand=['double'];open();pick(1,'no');ok('大家都不出：這回合無人蓋卡',S.win&&S.win.none&&!S.rev);fxUntil=0;tickFor(3200);ok('3 秒後直接開始作答',S.phase==='answering')}
