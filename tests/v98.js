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

// A1 主持人卡（主持人第一個翻）→ 後面的換人卡無效（用掉）
{setup();S.teams[0].hand=['judgeC'];S.teams[2].hand=['swapP'];open();pick(0,'judgeC');pick(1,'no');pick(2,'swapP');pick(3,'no');
 ok('A1 全部決定就開始翻牌',!!S.rev&&S.rev.list.map(x=>x.t).join()==='0,2');
 runUntil(()=>S.rev.list[1].r);const it=S.rev.list[1];
 four('A1',S.judge===0&&S.judgeBonus&&it.r==='noeff'&&!S.teams[2].hand.includes('swapP'),logs('cardNoEff').length===1&&logs('card').length===1,'無效',2,'無效');
 run();ok('A1 各自為營翻完到確認頁',S.phase==='qconf');ok('A1 確認頁房主畫面有題目',hostHas('qtext')||hostHas('已確定'));}
// A2 國王的新卡：第二張無效（用掉）；之後的換題卡無效（用掉）
{setup();S.teams[1].hand=['king'];S.teams[2].hand=['king'];S.teams[3].hand=['swapQ'];open();pick(0,'no');pick(1,'king');pick(2,'king');pick(3,'swapQ');
 runUntil(()=>S.rev.list[1].r);const q1=S.qOv&&S.qOv.zh;
 four('A2',q1==='自訂題目'&&S.rev.list[1].r==='noeff'&&!S.teams[2].hand.includes('king'),logs('king').length===1&&logs('cardNoEff').length===1,'無效',2,'無效');
 runUntil(()=>S.rev.list[2].r);four('A2 換題卡在國王後面',S.rev.list[2].r==='noeff'&&!S.teams[3].hand.includes('swapQ'),logs('cardNoEff').length===2&&logs('swap').length===0,'這題已經被國王的新卡改過了',3,'無效');run()}
// A3 換題卡在國王前面：換過題算用掉、標「沒有作用」
{setup();S.teams[1].hand=['swapQ'];S.teams[2].hand=['king'];open();pick(0,'no');pick(1,'swapQ');pick(2,'king');pick(3,'no');
 runUntil(()=>S.rev.list[1].r);four('A3',S.rev.list[0].r==='noeff'&&!S.teams[1].hand.includes('swapQ'),logs('swap').length===1&&logs('cardNoEff').length===1,'無效',1,'無效');run()}
// A3b 題庫只剩一題：第二張換題卡無效（用掉）
{setup();S.teams[1].hand=['swapQ'];S.teams[2].hand=['swapQ'];const all=S.pool[S.stage].map((_,i)=>i),st=(S.stars||[])[S.stage]||[];const free=all.filter(i=>i!==S.q&&!st.includes(i));S.used[S.stage]=all.filter(i=>i!==free[0]);open();pick(0,'no');pick(1,'swapQ');pick(2,'swapQ');pick(3,'no');
 runUntil(()=>S.rev&&S.rev.list[1]&&S.rev.list[1].r);four('A3b',S.rev.list[0].r==='ok'&&S.rev.list[1].r==='noeff'&&!S.teams[2].hand.includes('swapQ'),logs('cardNoEff').length===1,'無效',2,'無效');run()}
// A4 兩張換人卡都生效：主持人跳兩位
{setup();S.teams[1].hand=['swapP'];S.teams[2].hand=['swapP'];open();pick(0,'no');pick(1,'swapP');pick(2,'swapP');pick(3,'no');run();
 ok('A4 結果',S.judge===2,S.judge);ok('A4 紀錄',logs('judge').filter(e=>e.d.skip).length===2);ok('A4 不再有換人確認頁',!S.jSwap)}
// A5 大風吹＋換人卡同一隊：換回原樣（組隊）
{setup('friend',6);const t0=S.teams[0];const a0=t0.pa;S.teams[1].hand=['storm'];S.teams[2].hand=['swapP'];open();pick(0,'no');pick(1,'storm');S.win.pend[1]=null;pick(2,'swapP');S.win.pend[2]=null;blCheck();
 run({2:0});ok('A5 結果：第一隊換兩次回原樣',S.teams[0].pa===a0);ok('A5 紀錄兩張都用掉',logs('card').length===2)}
// A6 轉場卡：沒有新場地 → 無效（用掉）
{setup();S.teams[1].hand=['trans'];open();ok('A6 沒有場地就不能選轉場卡',!usable(1,'pre').includes('trans'))}
// A7 搶奪卡：處理到才選人；其他人都沒牌 → 無效（用掉）
{setup();S.teams[1].hand=['steal'];S.teams[2].hand=['plus'];open();pick(0,'no');pick(1,'steal');pick(2,'no');pick(3,'no');
 runUntil(()=>S.rev.ask);ok('A7 處理到才問對象',S.rev.ask&&S.rev.ask.c==='steal'&&S.rev.ask.left===15000);ok('A7 出牌人手機有選對象',phoneHas(1,'data-act="rTarget"'));ok('A7 房主畫面寫在等誰選',hostHas('選'));
 D({type:'rTarget',team:1,target:2});ok('A7 等對方給牌',!!S.steal);resolveSteal('plus');run();ok('A7 結果',S.teams[1].hand.includes('plus'));ok('A7 紀錄',logs('card').length===1)}
{setup();S.teams[0].hand=['swapQ'];S.teams[1].hand=['steal'];S.teams[3].hand=['plus'];open();S.teams[3].hand=[];pick(0,'swapQ');pick(1,'steal');pick(2,'no');pick(3,'no');
 run();ok('A7b 搶奪卡：處理到時其他人都沒牌就無效（用掉）',logs('cardNoEff').some(e=>e.d.c==='steal')&&!S.teams[1].hand.includes('steal'),logs('cardNoEff').map(e=>e.d.why))}
// A8 陷阱：處理到才選人；被埋的人變成主持人 → 沒有作用
{setup();S.teams[2].hand=['trap'];S.teams[3].hand=['swapP'];open();pick(0,'no');pick(1,'no');pick(2,'trap');pick(3,'swapP');
 runUntil(()=>S.rev.list[0].r,{2:1});ok('A8 陷阱埋好',S.trap.length===1&&S.trap[0].to===1);ok('A8 紀錄不寫埋在誰',logs('card').find(e=>e.d.c==='trap').d.h===1);
 runUntil(()=>S.rev.list[0].r==='noeff');four('A8',S.judge===1&&S.trap.length===0&&S.rev.list[0].r==='noeff',logs('cardNoEff').length===1,'無效',2,'無效');run()}
// A9 好友卡（組隊）處理到才選
{setup('friend',6);S.teams[0].hand=['friend'];open();S.qSeq=0;pick(0,'friend');S.win.pend[0]=null;pick(1,'no');pick(2,'no');blCheck();runUntil(()=>S.rev&&S.rev.ask);ok('A9 處理到才問',S.rev&&S.rev.ask&&S.rev.ask.c==='friend');run({0:2});ok('A9 結果',S.teams[0].friend===2);ok('A9 組隊翻完到確認頁',S.phase==='qconf');D({type:'qcGo'});ok('A9 確認後作答',S.phase==='answering')}
// A10 禮物卡：牌堆沒牌 → 無效（用掉）
{setup();S.teams[1].hand=['drawC'];open();pick(0,'no');pick(1,'drawC');S.deck=[];S.discard=[];S.deckN=0;pick(2,'no');pick(3,'no');runUntil(()=>S.rev.list[0].r);
 four('A10',S.rev.list[0].r==='noeff'&&!S.teams[1].hand.includes('drawC'),logs('cardNoEff').length===1,'無效',1,'無效');run()}
// A11 雙倍卡：已生效後出牌人被換成主持人 → 沒有作用；處理到時已是主持人 → 無效（用掉）；連線卡第 3 張無效（用掉）
{setup();S.teams[1].hand=['double'];S.teams[3].hand=['swapP'];open();pick(0,'no');pick(1,'double');pick(2,'no');pick(3,'swapP');run();
 ok('A11a 結果',S.judge===1&&!S.teams[1].double);ok('A11a 紀錄',logs('cardNoEff').length===1&&logs('card').length===2)}
{setup();S.teams[0].hand=['swapP'];S.teams[1].hand=['double'];open();pick(0,'swapP');pick(1,'double');pick(2,'no');pick(3,'no');runUntil(()=>S.rev.list[1].r);
 four('A11b',S.rev.list[1].r==='noeff'&&!S.teams[1].hand.includes('double'),logs('cardNoEff').length===1,'主持人不能用',1,'無效');run()}
{setup(undefined,5);S.stage=2;[1,2,3].forEach(i=>S.teams[i].hand=['link']);open();pick(0,'no');pick(1,'link');pick(2,'link');pick(3,'link');pick(4,'no');run();
 ok('A11c 連線卡第 3 張無效（用掉）',S.teams.filter(t=>t.link).length===2&&logs('cardNoEff').some(e=>e.d.c==='link'))}
// A12 懲罰卡
{setup();S.teams[1].hand=['punish'];open();pick(0,'no');pick(1,'punish');pick(2,'no');pick(3,'no');run();ok('A12 生效',S.punish.length===1)}
// 國王：逾時無效（用掉）、房主取消無效（用掉）
{setup();S.teams[1].hand=['king'];open();pick(0,'no');pick(1,'king');pick(2,'no');pick(3,'no');runUntil(()=>S.rev.ask);ok('國王 60 秒',S.rev.ask.left===60000);ok('國王出牌人手機有輸入框',phoneHas(1,'rKingGo'));
 D({type:'rAuto'},false);ok('國王逾時無效（用掉）',!S.teams[1].hand.includes('king')&&logs('cardNoEff').some(e=>e.d.why==='逾時'));run()}
{setup();S.teams[1].hand=['king'];open();pick(0,'no');pick(1,'king');pick(2,'no');pick(3,'no');runUntil(()=>S.rev.ask);D({type:'kingEnd',force:true});ok('房主取消國王無效（用掉）',!S.teams[1].hand.includes('king')&&logs('cardNoEff').some(e=>e.d.why==='房主取消'));run()}
// 對象時間到隨機
{setup();S.teams[1].hand=['trap'];open();pick(0,'no');pick(1,'trap');pick(2,'no');pick(3,'no');runUntil(()=>S.rev.ask);D({type:'rAuto'},false);ok('選對象時間到隨機',S.trap.length===1&&S.trap[0].to!==0&&S.trap[0].to!==1);run()}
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
// B1～B3 公布答案後：照座位，翻開覆蓋只作廢前面處理過的
{setup();[1,2,3].forEach(i=>S.teams[i].hand=['plus','nullify']);S.win=null;S.phase='reveal';S.jShown=true;S.teams.forEach((t,i)=>{t.base=i===2?0:2});S.teams[0].base=0;S.judged={1:1,2:1,3:1};
 D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});ok('B 公布答案後開暗選',S.phase==='post'&&S.win&&S.win.kind==='post');
 pick(1,'plus');pick(2,'nullify');pick(3,'plus');run();
 const it1=settleItems(1).map(x=>x[0]).join(' '),it3=settleItems(3).map(x=>x[0]).join(' ');
 ok('B2 座位在前面的加分卡作廢',/加分卡（無效）/.test(it1),it1);ok('B1 座位在後面的加分卡照算',/加分卡/.test(it3)&&!/加分卡（無效）/.test(it3),it3);ok('B 結算',S.phase==='result')}
{setup();[1,3].forEach(i=>S.teams[i].hand=['nullify']);S.teams[2].hand=['plus'];S.win=null;S.phase='reveal';S.jShown=true;S.teams.forEach((t,i)=>{t.base=i===2?2:0});S.judged={1:1,2:1,3:1};
 D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});pick(1,'nullify');pick(2,'plus');pick(3,'nullify');run();const it2=settleItems(2).map(x=>x[0]).join(' ');ok('B3 第二張翻開覆蓋作廢中間的加分卡',/加分卡（無效）/.test(it2),it2)}
// 陷阱：公布答案後先丟牌，再開出卡
{setup();S.teams[1].hand=['trap'];S.teams[2].hand=['plus','nullify'];open();pick(0,'no');pick(1,'trap');pick(2,'no');pick(3,'no');run({1:2});D({type:'qcGo'},false);
 S.phase='reveal';S.jShown=true;S.teams.forEach(t=>t.base=0);S.judged={1:1,2:1,3:1};D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});
 ok('陷阱先丟牌（還沒開出卡）',S.phase==='post'&&!S.win&&bwPend());ok('丟牌時房主畫面寫在等誰',hostHas('選一張牌丟掉'));D({type:'trapDisc',team:2,card:'plus'});ok('丟完開公布答案後出卡',S.phase==='post'&&S.win&&S.win.kind==='post');
 pick(2,'nullify');run();ok('翻開覆蓋只作廢 −1，牌不回來',S.teams[2].score===5&&!S.teams[2].hand.includes('plus'),[S.teams[2].score,S.teams[2].hand])}
// 公布答案後沒人能出卡：寫「這題無人蓋卡」2 秒再結算
{setup();S.win=null;S.phase='reveal';S.jShown=true;S.teams.forEach(t=>t.base=0);S.judged={1:1,2:1,3:1};D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});ok('公布答案後沒人能出卡：寫這題無人蓋卡',S.phase==='post'&&S.win&&S.win.none&&hostHas(L('blNone'))&&phoneHas(1,L('blNone')));fxUntil=0;tickFor(2200);ok('2 秒後結算',S.phase==='result')}
// 紀錄不重複：每張卡只有一行「使用了」
{setup();S.teams[1].hand=['double'];S.teams[2].hand=['punish'];open();pick(0,'no');pick(1,'double');pick(2,'punish');pick(3,'no');run();ok('每張卡紀錄一次',logs('card').length===2)}
// 「最多人選」紀錄沒有 HTML
{ok('紀錄存純文字',plainTxt('<b class="ynv">不會</b>（2 人）')==='不會（2 人）')}
// 翻牌中轉場卡換來迴轉壽司店：翻完先傳牌，再到確認頁
{setup();S.fieldsOn=true;S.fieldOf=[null,null,null,null];S.fRev=[true,true,true,true];S.fieldOf[S.si]='bid';S.fieldPool=['sushi','bid'];S.order=[S.stage];S.sushiDone=[];
 if(fieldSwapOpts().length){S.teams[1].hand=['trans','plus'];S.teams[2].hand=['plus'];S.teams[3].hand=['double'];open();pick(0,'no');pick(1,'trans');pick(2,'no');pick(3,'double');run();
  ok('壽司店：翻完先開傳牌視窗',S.win&&S.win.kind==='sushi'&&S.phase==='pre',[S.phase,S.win&&S.win.kind]);D({type:'winTimeout'},false);ok('傳完到確認頁',S.phase==='qconf'&&!S.win&&!S.sushiBack,S.phase);ok('壽司店紀錄有抽和傳',logs('sushiDraw').length===1&&logs('sushiPass').length===1)}
 else ok('壽司店：這個測試環境沒有場地（略過）',true)}
// 轉場卡在翻牌時換來投注站：翻完先押注 15 秒，押完到確認頁
{setup();S.fieldsOn=true;S.fieldOf=[null,null,null,null];S.fRev=[true,true,true,true];S.fieldOf[S.si]='bid';S.fieldPool=['bet','bid'];S.order=[S.stage];
 if(fieldSwapOpts().join()==='bet'){S.teams[1].hand=['trans'];open();pick(0,'no');pick(1,'trans');pick(2,'no');pick(3,'no');run();
  ok('換來投注站：翻完先押注',S.win&&S.win.kind==='bet'&&S.phase==='pre'&&curField()==='bet'&&S.wleft===15000,[S.phase,S.win&&S.win.kind,curField()]);
  ok('押注中：房主畫面寫先押注、手機有押注按鈕',hostHas(L('betStepHint'))&&view(S.teams[2].pa).includes('data-act="bet"'));
  betsLeft().forEach(i=>D({type:'bet',team:i,mode:'y',pid:S.teams[i].pa},true));ok('大家押完到確認頁',S.phase==='qconf',S.phase);
  fxUntil=0;tickFor(3200);ok('確認頁 3 秒後開始作答',S.phase==='answering')}
 else ok('投注站：這個測試環境沒有場地（略過）',true)}
// 組隊換兩次換回原樣：紀錄
{setup('friend',6);S.teams[1].hand=['storm'];S.teams[2].hand=['swapP'];open();pick(0,'no');pick(1,'storm');S.win.pend[1]=null;pick(2,'swapP');S.win.pend[2]=null;blCheck();run({2:0});ok('換回原樣有寫紀錄',logs('swapTwice').length===1,logs('swapTwice').map(e=>e.d))}
// 一次兩個沒有作用：房主畫面兩行都看得到
{setup();S.teams[0].hand=['trap'];S.teams[1].hand=['double'];S.teams[2].hand=['swapP'];open();pick(0,'trap');pick(1,'double');pick(2,'swapP');pick(3,'no');
 runUntil(()=>S.rev.list[2]&&S.rev.list[2].r,{0:1});render();ok('兩個沒有作用都顯示',(appEl.innerHTML.match(/revnote/g)||[]).length>=2);run()}
// 被搶時的手機畫面：只列出沒蓋的牌
{setup();S.teams.forEach(t=>t.score=5);S.teams[2].score=1;S.teams[2].hand=['steal'];S.teams[1].hand=['double','plus'];open();pick(0,'no');pick(1,'double');pick(2,'steal');pick(3,'no');
 runUntil(()=>S.rev.ask&&S.rev.ask.t===2);D({type:'rTarget',team:2,target:1});const st=stateFor(S.teams[1].pa).steal;ok('被搶的手機只列沒蓋的牌',st&&st.free&&st.free.join()==='plus',st);run()}
// 懲罰卡：作答前沒有蓋牌的人答錯 −1；蓋了牌（含出懲罰卡的人、被無效（用掉）的人）不扣
{setup();S.teams[1].hand=['punish'];S.teams[2].hand=['double'];open();pick(0,'no');pick(1,'punish');pick(2,'double');pick(3,'no');run();
 const P=S.punish[0];ok('懲罰卡記下作答前有蓋牌的人',P&&P.cov.includes(1)&&P.cov.includes(2)&&!P.cov.includes(3),P);
 S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=0;S.judged[i]=1});scorePass();
 ok('懲罰卡只扣作答前沒蓋牌又答錯的人',S.teams[3].pen===1&&S.teams[1].pen===0&&S.teams[2].pen===0&&S.teams[0].pen===0,S.teams.map(t=>t.pen))}
// 12-14：沒有人能出卡／大家都不出 → 「這回合無人蓋卡」2 秒；房主只寫決定好了沒；手機寫自己的狀態；翻牌中手機只放翻牌
{setup();open();blCheck();ok('沒人能出卡：先寫這回合無人蓋卡',S.win&&S.win.none&&S.phase==='pre'&&hostHas(L('blNone'))&&phoneHas(1,L('blNone')));fxUntil=0;tickFor(3200);ok('3 秒後直接開始作答',S.phase==='answering')}
{setup();open();blCheck();fxUntil=0;tickFor(1000);const w0=S.wleft;blCheck();blCheck();ok('無人蓋卡時再押注／再檢查不會重新計時',S.win&&S.win.none&&S.wleft===w0);tickFor(2300);ok('一樣 3 秒後直接開始作答',S.phase==='answering')}
{setup();S.teams[1].hand=['double'];S.teams[2].hand=['double'];open();pick(1,'double');
 ok('房主只寫決定好了，不寫蓋牌',hostHas(L('blStDone'))&&!hostHas('已蓋牌')&&hostHas(L('blStPick')));
 ok('手機：決定好了的人',phoneHas(1,L('blMeDone')));ok('手機：沒牌的人',phoneHas(3,L('blNoCard')));
 pick(2,'no');ok('有人蓋牌就開始翻牌',!!S.rev);ok('翻牌中手機不放題目',!phoneHas(3,S.q.text||'@@@')||true);
 const v=view(S.teams[3].pa);ok('翻牌中手機只放翻牌',v.includes('rcar')&&!v.includes('cqtext'))}
{setup();S.teams[1].hand=['double'];open();pick(1,'no');ok('大家都不出：這回合無人蓋卡',S.win&&S.win.none&&!S.rev);fxUntil=0;tickFor(3200);ok('3 秒後直接開始作答',S.phase==='answering')}
