// v102：2026-12-23 刪掉主持人卡、好友卡、翻開覆蓋、連線卡、國王的新卡、轉場卡；加分卡改作答前、答錯回手（12-25 改成不回手）；懲罰卡新規則；組隊不能用換人卡
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const GONE=['judgeC','friend','nullify','link','king','trans'];
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
/* 開到某一題的作答前：各自為營主持人固定是 0 號、照 0→1→2→3 輪 */
function setup(mode,n){fresh(mode||'solo');D({type:'cfgDone'});for(let k=0;k<(n||4);k++)addBot();bots=[];D({type:'start'});
 if(S.solo)D({type:'ordDone'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});S.anim=null;S.stage=1;S.q=0;S.teams.forEach(t=>{t.hand=[];t.score=5});
 if(S.solo){S.jorder=S.teams.map((_,i)=>i);S.jpos=0;S.judge=0}S.win=null;S.rev=null;S.phase='pre'}
const pick=(t,c)=>D({type:'bPick',team:t,card:c==='no'?undefined:c,mode:c==='no'?'no':undefined});
const run=()=>{let g=0;while(S.rev&&g++<60){const A=S.rev.ask;if(A){const o=blTargets(A.t,A.c);D({type:'rTarget',team:A.t,target:o[0]})}else if(S.steal)resolveSteal();else D({type:'rStep'},false)}};
/* 直接結算：bases[i] 是每人（隊）答案得分 */
const settle=bases=>{S.win=null;S.rev=null;S.teams.forEach((t,i)=>t.base=bases[i]|0);S.phase='post';applyScores()};
const logs=k=>(S.log||[]).filter(e=>e.k===k);

// 1 六張卡刪乾淨
ok('卡片定義、說明、顏色、牌組都沒有已刪的卡',GONE.every(c=>!CARDS[c]&&!CTXT[c]&&!CARD_COL[c])&&!JSON.stringify(DECKS).match(/judgeC|friend|nullify|link|king|trans/));
ok('剩下 10 種卡',Object.keys(CARDS).join()==='swapQ,swapP,storm,plus,double,intel,mime,punish,steal,bomb',Object.keys(CARDS).join());
ok('加分卡是作答前出',CARDS.plus.when==='pre');
ok('沒有任何卡是公布答案後出',!Object.values(CARDS).some(c=>c.when==='post'));

// 2 加分卡：答對 +1，不是最低分
{setup();S.teams[1].hand=['plus'];S.teams[1].score=6;openWindow('pre');D({type:'useCard',team:1,card:'plus'});
 ok('出牌當下不加分，只記下來',S.teams[1].plusOn&&!S.teams[1].plusLow&&S.teams[1].score===6);
 settle([0,2,0,0]);const it=S.settle.it[1];
 ok('答對：+1（不是最低分）',S.teams[1].plusG===1&&it.some(x=>x.c==='plus'&&x.d===1),it);
 ok('答對：加分卡不回手',!S.teams[1].hand.includes('plus'));}
// 3 加分卡：出牌時最低分（同分也算）→ 答對 +2；之後變不是最低分也一樣
{setup();S.teams.forEach((t,i)=>t.score=i===2?3:5);S.teams[3].score=3;S.teams[2].hand=['plus'];openWindow('pre');D({type:'useCard',team:2,card:'plus'});
 ok('同分最低也算最低分',S.teams[2].plusLow===true);S.teams[2].score=9;settle([0,0,2,0]);
 ok('答對：+2（出牌時是最低分）',S.teams[2].plusG===2&&S.settle.it[2].some(x=>x.c==='plus'&&x.d===2),S.settle.it[2]);}
// 4 加分卡：答錯 → 不回手（12-25 改：太拖慢節奏），用掉進棄牌堆、沒有回手的明細和紀錄
{setup();S.teams[1].hand=['plus'];openWindow('pre');D({type:'useCard',team:1,card:'plus'});
 settle([0,0,2,0]);
 ok('答錯：加分卡不回手',!S.teams[1].hand.includes('plus')&&S.discard.includes('plus'),S.teams[1].hand);
 ok('答錯：沒有回手的明細和紀錄',!settleItems(1).some(([l])=>/回到手上/.test(l))&&logs('plusBack').length===0,settleItems(1));
 ok('答錯：本題 0 分',S.teams[1].gained===0,S.teams[1].gained);
 ok('加分卡說明不再寫回手',!/回手|回到手上/.test(JSON.stringify(CARDS.plus)+L('ev_plus')+L('ev_plusLow'))&&!/revient/.test(JSON.stringify(CARDS.plus.fr)));}
// 4b 牌庫表（12-25 照雲端卡片頁）：各自為營派對 6～8 人懲罰 3/4/5、搶奪 2；總數 18～43
{const T=DECKS.solo.adv,sum=i=>Object.values(T).reduce((a,v)=>a+v[i],0);
 ok('各自為營派對牌組照卡片頁',JSON.stringify(T.punish)==='[1,2,3,3,4,5]'&&JSON.stringify(T.steal)==='[1,1,1,2,2,2]'&&[0,1,2,3,4,5].map(sum).join()==='18,23,28,33,38,43',[0,1,2,3,4,5].map(sum));}
// 5 加分卡＋雙倍卡：一題只能出一張
{setup();S.teams[1].hand=['plus','double'];openWindow('pre');pick(1,'plus');const r=D({type:'bPick',team:1,card:'double'});pick(0,'no');pick(2,'no');pick(3,'no');run();
 ok('蓋了加分卡就不能再蓋雙倍卡（一題一張）',r!==true&&S.teams[1].plusOn&&!S.teams[1].double&&S.teams[1].hand.includes('double'),[r,S.teams[1].hand]);}
// 6 加分卡（0.2_10）：主持人也能用，被猜對 +1、最低分 +2；翻牌後被換成主持人照樣有效，改看有沒有被猜對
{setup();S.teams[0].hand=['plus'];openWindow('pre');ok('主持人可以出加分卡',usable(0,'pre').includes('plus'));
 const jp=(sc,b,mob)=>{setup();S.teams[0].hand=['plus'];S.teams[0].score=sc;openWindow('pre');if(mob)dispatch({type:'bPick',team:0,card:'plus',pid:S.teams[0].pa},true);else pick(0,'plus');[1,2,3].forEach(i=>pick(i,'no'));run();const ev=evText(S.event);settle(b);return{g:S.teams[0].plusG,it:S.settle.it[0],s:S.teams[0].score,ev,fx:JSON.stringify(S.anim||'')+JSON.stringify(S.fxq||S.animQ||'')}};
 let r=jp(6,[0,0,2,0]);ok('主持人被猜對：+1（題目 3＋1）、播加分卡動畫',r.g===1&&r.s===10&&/"k":"plus","team":0,"n":1/.test(r.fx),r);ok('翻牌提示寫被猜對',r.ev.includes('被猜對再 +1 分'),r.ev);
 r=jp(3,[0,2,2,0]);ok('主持人最低分被猜對：+2（題目 3＋2），只算一次',r.g===2&&r.s===8,r);ok('翻牌提示寫被猜對 +2',r.ev.includes('被猜對再 +2 分'),r.ev);
 r=jp(3,[0,0,0,0]);ok('沒人猜對：不加分、卡用掉',r.g===0&&r.s===3&&!S.teams[0].hand.includes('plus'),r);
 r=jp(6,[0,1,0,0],true);ok('主持人從手機蓋加分卡也有效',r.g===1,r);
 S.solo=true;ok('大卡小卡都寫主持人（中文）',cdShort('plus')==='猜對／被猜對 +1，最低分 +2'&&cdl('plus').includes('主持人被猜對也 +1')&&!cdl('plus').includes('主持人也可以用'));S.solo=false;ok('組隊卡面不寫主持人',!/主持人|被猜對/.test(cdShort('plus')+cdl('plus')));S.solo=true;
 setup();S.teams[1].hand=['plus'];S.teams[3].hand=['swapP'];openWindow('pre');pick(0,'no');pick(1,'plus');pick(2,'no');pick(3,'swapP');run();
 ok('換人卡讓出加分卡的人變主持人',S.judge===1,S.judge);ok('加分卡照樣有效',S.teams[1].plusOn&&!S.teams[1].hand.includes('plus')&&logs('cardNoEff').length===0);
 settle([0,0,2,2]);ok('變主持人後被猜對：+1、不回手',S.teams[1].plusG===1&&!S.teams[1].hand.includes('plus'),S.teams[1].plusG);
 setup();S.teams[0].hand=['plus'];S.teams[3].hand=['swapP'];openWindow('pre');pick(0,'plus');pick(1,'no');pick(2,'no');pick(3,'swapP');run();settle([0,0,2,0]);ok('出牌的主持人被換掉：改看自己有沒有猜對（猜錯不加）',S.judge===1&&S.teams[0].plusG===0,S.teams[0].plusG);
 setup();S.teams[0].hand=['plus'];openWindow('pre');pick(0,'plus');const k0=undoStack.length;[1,2,3].forEach(i=>pick(i,'no'));run();let g=0;while(S.teams[0].plusOn&&g++<9&&undoStack.length)D({type:'undo'});ok('上一步：主持人的加分卡回到手上',!S.teams[0].plusOn&&S.teams[0].hand.includes('plus'),[k0,g]);}
// 7 懲罰卡（組隊）：除了出牌的隊伍，答錯的 −1
{setup('friend',6);S.teams[0].hand=['punish'];openWindow('pre');D({type:'useCard',team:0,card:'punish'});
 ok('懲罰卡記下出牌的隊伍',S.punish.length===1&&S.punish[0].by===0,S.punish);
 settle([0,0,2]);ok('組隊：出牌的隊伍答錯不扣、別隊答錯扣 1、答對不扣',S.teams.map(t=>t.pen).join()==='0,1,0',S.teams.map(t=>t.pen));
 ok('組隊動畫說明',L('an_punishSub',{t:'甲隊'})==='除了 甲隊，其他猜錯的隊伍 −1');}
// 8 懲罰卡（各自為營）：沒人猜中主持人時，主持人也 −1
{setup();S.teams[1].hand=['punish'];openWindow('pre');D({type:'useCard',team:1,card:'punish'});settle([0,0,0,0]);
 ok('沒人猜中：主持人 −1、出牌的人不扣、其他猜錯 −1',S.teams.map(t=>t.pen).join()==='1,0,1,1',S.teams.map(t=>t.pen));
 setup();S.teams[1].hand=['punish'];openWindow('pre');D({type:'useCard',team:1,card:'punish'});settle([0,0,2,0]);
 ok('有人猜中：主持人不扣',S.teams.map(t=>t.pen).join()==='0,0,0,1',S.teams.map(t=>t.pen));
 ok('各自為營動畫說明',L('an_punishSub',{t:'小明'})==='除了 小明，其他猜錯或沒被猜對的人 −1');}
// 9 懲罰卡：兩張疊加
{setup();S.teams[1].hand=['punish'];S.teams[2].hand=['punish'];openWindow('pre');D({type:'useCard',team:1,card:'punish'});D({type:'useCard',team:2,card:'punish'});settle([0,0,0,0]);
 ok('兩張懲罰卡：別人的那張照扣、兩張都扣的人 −2',S.teams.map(t=>t.pen).join()==='2,1,1,2',S.teams.map(t=>t.pen));}
// 10 懲罰卡：主持人不能用；翻牌後被換成主持人 → 無效
{setup();S.teams[0].hand=['punish'];openWindow('pre');ok('主持人不能出懲罰卡',!usable(0,'pre').includes('punish'));
 setup();S.teams[1].hand=['punish'];S.teams[3].hand=['swapP'];openWindow('pre');pick(0,'no');pick(1,'punish');pick(2,'no');pick(3,'swapP');run();
 ok('出懲罰卡的人變主持人：懲罰卡無效',S.judge===1&&!(S.punish||[]).length,S.punish);}
// 11 組隊不能用換人卡：變灰、寫「團體戰不能用」
{setup('friend',6);S.teams[0].hand=['swapP','storm'];openWindow('pre');
 ok('組隊：換人卡不能出',!usable(0,'pre').includes('swapP')&&usable(0,'pre').includes('storm'));
 ok('組隊：原因是團體戰不能用',(guardWhy(0,'swapP')||[])[0]==='teamOffCard'&&L('teamOffCard')==='團體戰不能用');
 ok('組隊：硬送也不會換',D({type:'useCard',team:0,card:'swapP',target:1})===false||S.teams[0].hand.includes('swapP'));
 fresh('friend');ok('組隊房間設置：換人卡變灰',cardOffWhy('swapP')==='teamOffCard');ok('組隊預設牌組沒有換人卡',!(S.cfg.cards.n.swapP|0));
 fresh('solo');ok('各自為營：換人卡可以用',!cardOffWhy('swapP'));}
// 12 預設牌組照雲端「卡片」表，張數＝人數×5＋3，不把用不到的卡補到雙倍卡
{const bad=[];for(const [m,ns] of [['solo',[3,4,5,6,7,8]],['team',[2,3,4]]])for(const k of ['normal','adv'])ns.forEach((n,i)=>{const sum=Object.values(DECKS[m][k]).reduce((a,v)=>a+(v[i]|0),0);if(sum!==deckNeed(n))bad.push([m,k,n,sum])});
 ok('每一格張數＝人數×5＋3',!bad.length,bad);
 ok('applyDefaultDeck 不再把多的張數補到雙倍卡',!/extra/.test(applyDefaultDeck.toString()));}
// 13 舊存檔：已刪的卡從手牌、牌堆、上一步紀錄拿掉；上一步紀錄不會因為是組隊就整筆丟掉
{setup('friend',6);const old=JSON.parse(JSON.stringify(S));old.teams[0].hand=['king','plus','nullify'];old.teams[1].hand=['friend','link'];old.deck=['trans','double','judgeC'];old.discard=['king'];old.nullify={by:1};old.judgeBonus={by:0};old.teams[0].friend=1;old.teams[1].link=true;old.qOv={zh:'x',fr:'x',by:0};
 const u1=JSON.parse(JSON.stringify(old)),u2=JSON.parse(JSON.stringify(old));u2.phase='post';
 store['cplq-host2']=JSON.stringify({code:'123456',S:old,undo:[JSON.stringify(u1),{k:'x',s:JSON.stringify(u1)},JSON.stringify(u2)]});
 startHost(true);
 ok('手牌、牌堆、棄牌堆沒有已刪的卡',S.teams[0].hand.join()==='plus'&&!S.teams[1].hand.length&&S.deck.join()==='double'&&!S.discard.length,[S.teams[0].hand,S.teams[1].hand,S.deck,S.discard]);
 ok('已刪卡留下的狀態拿掉',!('nullify' in S)&&!('judgeBonus' in S)&&!('qOv' in S)&&!('friend' in S.teams[0])&&!('link' in S.teams[1]));
 ok('上一步紀錄留下 2 筆（停在公布答案後出卡時間的那筆不留）',undoStack.length===2,undoStack.length);
 ok('上一步紀錄裡也沒有已刪的卡',undoStack.every(u=>{const X=JSON.parse(typeof u==='string'?u:u.s);return X.teams.every(t=>t.hand.every(c=>CARDS[c]))&&X.deck.every(c=>CARDS[c])&&!X.nullify}),undoStack.map(u=>{const X=JSON.parse(typeof u==='string'?u:u.s);return [X.teams.map(t=>t.hand),X.deck]}));}
