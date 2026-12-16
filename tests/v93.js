AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
function newGame(mode,nb,opts={}){globalThis.__NOFIELDS=false;for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);
 D({type:'cfgMode',mode});if(opts.only){FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=opts.only.includes(k))}if(opts.teams)S.cfg.teams=opts.teams;
 D({type:'cfgDone'});if(S.phase!=='lobby')throw 'cfgDone '+S.phase;
 for(let k=0;k<nb;k++)addBot();D({type:'start'});bots=[];return S}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
const hview=()=>{role='host';asPlayer=false;render();return appEl.innerHTML};
const client=pid=>cleanState(JSON.parse(JSON.stringify(stateFor(pid))));
// 1. 連線卡：文字一模一樣自動加分（不管自己有沒有猜對），不會出現「還沒判」
function toIntro(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}}
// 1. 迴轉壽司店（關卡開始）：抽 1 張 → 選 1 張傳給下一隊 → 公開
{newGame('friend',6,{only:['sushi','rev','bid','market','bet']});S.fieldOf[0]='sushi';S.fieldUsed=[...new Set(S.fieldOf)];const n0=S.dealN;toIntro();
 ok('壽司店：關卡開始時進入選卡',S.phase==='stageIntro'&&S.win&&S.win.kind==='sushi',S.phase+' '+(S.win&&S.win.kind));
 ok('大家各抽 1 張',S.teams.every(t=>t.hand.length===n0+1),JSON.stringify(S.teams.map(t=>t.hand.length)));
 ok('抽牌動畫（公開）',S.anim&&S.anim.k==='sushiDraw'&&S.anim.cards.length===3);
 ok('還沒選完不能抽題目',D({type:'draw'})===undefined&&S.phase==='stageIntro');
 ok('不能按「不用」',(D({type:'done',team:0}),S.win.done[0]===false));
 const pick=S.teams.map(t=>t.hand[0]);const before=S.teams.map(t=>t.hand.slice());
 S.teams.forEach((t,i)=>D({type:'sushiPick',team:i,card:pick[i]}));
 ok('選完自動傳出',!S.win,JSON.stringify(S.win));
 ok('每隊張數不變',S.teams.every((t,i)=>t.hand.length===before[i].length));
 ok('傳給下一隊',S.teams.every((t,i)=>{const p=(i+S.teams.length-1)%S.teams.length;return t.hand.includes(pick[p])}));
 ok('傳卡動畫列出 誰→誰：卡',S.anim&&S.anim.k==='sushiPass'&&S.anim.teams.length===3&&S.anim.w[0]===1&&S.anim.cards[0]===pick[0],JSON.stringify(S.anim));
 ok('紀錄有抽牌和傳卡',S.log.some(e=>e.k==='sushiDraw')&&S.log.some(e=>e.k==='sushiPass'));
 D({type:'draw'});ok('之後可以抽題目',S.phase==='pre'||S.phase==='jintro',S.phase);
 ok('同一關不會再發動',!S.win||S.win.kind!=='sushi')}
// 2. 時間到：沒選的隨機放
{newGame('solo',4,{only:['sushi','rev','bid','market','bet']});S.fieldOf[0]='sushi';toIntro();ok('各自為營也會選卡',S.win&&S.win.kind==='sushi');
 const o=S.jorder.slice();D({type:'sushiPick',team:o[0],card:S.teams[o[0]].hand[0]});const c0=S.sushiSel[o[0]];D({type:'winTimeout'});
 ok('時間到自動傳出',!S.win);ok('照座位順序傳給下一位',S.teams[o[1]].hand.includes(c0)&&S.anim.w[S.anim.teams.indexOf(o[0])]===o[1])}
// 3. 組隊：被猜者的手機不能選（猜題者選）
{newGame('friend',6,{only:['sushi','rev','bid','market','bet']});S.fieldOf[0]='sushi';toIntro();const t=S.teams[0];
 dispatch({type:'sushiPick',team:0,card:t.hand[0],pid:t.pb},true);ok('被猜者不能選',!S.win.done[0]);
 dispatch({type:'sushiPick',team:0,card:t.hand[0],pid:t.pa},true);ok('猜題者可以選',S.win.done[0]);
 const c=client(t.pa);ok('手機收得到選卡視窗',c&&c.win&&c.win.kind==='sushi')}
// 4. 題目中途用轉場卡換成壽司店：立刻選卡，選完回到出卡時間
{newGame('friend',6,{only:['sushi','rev','bid','market','school']});toFirstQ();S.fieldOf[S.si]='rev';S.fieldUsed=[...new Set(S.fieldOf)];S.fieldPool=['rev','bid','market','school','sushi'];S.sushiDone=[];
 const i=0;S.teams[i].hand=['trans','drawC'];S.win=null;openWindow('pre');
 for(let k=0;k<40;k++){D({type:'useCard',team:i,card:'trans'});if(curField()==='sushi')break;D({type:'undo'})}
 ok('換成壽司店',curField()==='sushi');ok('立刻進入選卡',S.win&&S.win.kind==='sushi');ok('動畫：換場地 → 抽牌',S.anim&&S.anim.k==='field'&&S.anim.then&&S.anim.then.k==='sushiDraw');
 ok('選卡時不能開始作答',D({type:'startAnswer'})===undefined&&S.phase==='pre');
 D({type:'winTimeout'});ok('選完回到作答前的出卡時間',S.win&&S.win.kind==='pre',JSON.stringify(S.win))}
// 5. 扭蛋：兩隊以上答對才抽；翻開覆蓋也照抽
function gachaCase(right,nul){newGame('friend',6,{only:['sushi','rev','bid','market','bet']});S.fieldOf[0]='sushi';toIntro();D({type:'winTimeout'});D({type:'draw'});
 const h0=S.teams.map(t=>t.hand.length);S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=right.includes(i)?2:0;S.judged[i]=1});if(nul)S.nullify={by:2};
 D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});if(S.phase==='post')D({type:'apply'});
 const got=S.teams.map((t,i)=>t.hand.length-h0[i]);return got}
{let g=gachaCase([0,1]);ok('兩隊答對：其中一隊開扭蛋 +1 張',g.filter(x=>x===1).length===1&&(g[0]===1||g[1]===1)&&g[2]===0,JSON.stringify(g));
 const an=JSON.stringify(S.anim);ok('有扭蛋動畫',an.includes('"gacha"'));ok('紀錄有扭蛋',S.log.some(e=>e.k==='gacha'));
 ok('手機收得到扭蛋動畫',JSON.stringify(client(S.teams[0].pa).anim).includes('gacha'));
 g=gachaCase([0]);ok('只有一隊答對：不抽',g.every(x=>x===0),JSON.stringify(g));
 g=gachaCase([0,2],true);ok('翻開覆蓋也照抽',g.filter(x=>x===1).length===1,JSON.stringify(g))}
// 6. 手牌上限：每關結束超過 5 張先丟到剩 5 張，再抽這關結束的牌
{newGame('friend',6,{only:['rev','bid','market','bet','school']});toFirstQ();S.teams[0].hand=['double','plus','drawC','punish','link','plus','mind','storm'];S.teams[1].hand=['double'];S.teams[2].hand=['plus','drawC','punish','link','plus','mind'];/* 原本第 5 張是獨家卡（12-16 拿掉），換成加分卡 */
 S.qNum=S.counts[S.stage]-1;S.phase='result';const h2=S.teams[1].hand.length;D({type:'next'});
 ok('關卡結束：超過 5 張要丟牌',S.phase==='stageEnd'&&S.win&&S.win.kind==='trim',S.phase+' '+JSON.stringify(S.win));
 ok('沒超過的不用丟',S.win.done[1]===true&&S.win.done[0]===false&&S.win.done[2]===false);
 ok('還沒丟完不能看下一關',D({type:'mapNext'})===undefined&&S.win);
 ok('還沒抽這關結束的牌',S.teams[1].hand.length===h2);
 D({type:'trimPick',team:0,mode:'0,1'});ok('張數不對不行',!S.win.done[0]);
 D({type:'trimPick',team:0,mode:'0,1,2'});ok('丟對張數',S.win.done[0]&&S.teams[0].hand.length===8);
 D({type:'winTimeout'});ok('時間到：沒丟的隨機丟',!S.win&&S.teams[2].hand.length>=5);
 ok('丟完才抽牌（第一隊 5 張 + 這關結束的抽牌）',S.teams[0].hand.length===5+(S.refill[S.stage]?S.refill[S.stage].all:0),S.teams[0].hand.length);
 ok('丟掉的卡進棄牌堆',(S.discard||[]).length>=4);ok('紀錄寫丟幾張',S.log.some(e=>e.k==='trim'))}
// 7. 懲罰卡：沒有「扣不到改成 +1」；作答前有蓋牌的人（含出卡的人）不扣
{newGame('friend',6,{only:['rev','bid','market','bet','school']});toFirstQ();S.fieldOf[S.si]='market';S.teams.forEach(t=>t.score=0);S.teams[0].hand=['punish'];S.win=null;openWindow('pre');
 D({type:'useCard',team:0,card:'punish'});ok('出懲罰卡的人自己不扣（蓋了牌）',(S.punish[0].cov||[]).includes(0));
 S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=0;S.judged[i]=1});D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});if(S.phase==='post')D({type:'apply'});
 ok('0 分扣不到也不會 +1',S.teams.every(t=>t.score===0),JSON.stringify(S.teams.map(t=>t.score)))}
// 8. 開局發牌最多 5 張；最低分加抽預設 0
{for(const k in store)delete store[k];bots=[];role='host';startHost(false);D({type:'cfgMode',mode:'friend'});S.cfg.cards.on=true;
 for(let k=0;k<8;k++)D({type:'cfgDeal',v:1});ok('開局發牌最多 5',S.cfg.cards.deal<=5,S.cfg.cards.deal);D({type:'cfgDealSet',v:9});ok('直接設 9 也會變 5',S.cfg.cards.deal===5);
 ok('最低分加抽預設 0',S.cfg.cards.refill.every(r=>r.low===0),JSON.stringify(S.cfg.cards.refill))}
// 9. 整場跑完：壽司店、廟宇、手牌上限都不會卡住（組隊、各自為營）
for(const mode of ['friend','solo']){newGame(mode,mode==='solo'?5:6,{only:['sushi','rev','bet','bid']});let g=0,stuck='';toIntro();
 while(S.phase!=='final'&&g++<600){const ph=S.phase;S.ack=ackNeed().slice();
  if(S.win&&['sushi','trim'].includes(S.win.kind)){S.teams.forEach((t,i)=>{if(S.win&&!S.win.done[i]){if(S.win.kind==='sushi')D({type:'sushiPick',team:i,card:t.hand[0]});else D({type:'trimPick',team:i,mode:t.hand.map((_,k)=>k).slice(0,trimNeed(i)).join(',')})}});continue}
  if(ph==='stageIntro')D({type:'draw'});else if(ph==='jintro')D({type:'jdraw',force:true});
  else if(ph==='pre'){betsLeft().forEach(i=>D({type:'bet',team:i,mode:'y'}));S.teams.forEach((t,i)=>{const u=S.win&&usable(i,'pre').filter(c=>!CARDS[c].target&&!['king','yesno','trans','swapQ'].includes(c));if(u&&u.length&&Math.random()<.5)D({type:'useCard',team:i,card:u[0]})});if(S.win&&S.win.kind==='pre')S.win.done=S.win.done.map(()=>true);D({type:'startAnswer'})}
  else if(ph==='qconf')D({type:'qcGo'});else if(ph==='answering')D({type:'endAnswer',force:true});
  else if(ph==='reveal'){if(S.solo&&!S.jShown)D({type:'jShow'});S.judged={};S.teams.forEach((t,i)=>{t.base=Math.random()<.5?1:0;S.judged[i]=1});D({type:'confirmScore'})}
  else if(ph==='fstep')D({type:'fsGo'});else if(ph==='post'){if(bwPend())D({type:'bwAuto'});else if(S.win&&!S.rev)D({type:'winTimeout'});while(S.rev)D({type:S.rev.ask?'rAuto':'rStep'})}else if(ph==='result'){if(bwPend())D({type:'bwAuto'});D({type:'next'})}
  else if(ph==='stageEnd')D({type:S.endStep||!S.cardsOn?'nextStage':'mapNext'});else if(ph==='field')D({type:'fieldGo'});else if(ph==='deal')D({type:'stageIntro'});
  else{stuck=ph;break}}
 ok(mode+'：整場跑完（壽司店、丟牌）',S.phase==='final',S.phase+' '+stuck+' g='+g);
}
// 10. 檢查報告的紅點
{newGame('solo',4,{only:['rev','bid','market','bet']});toIntro();if(S.win)D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});
 S.used[S.stage]=S.pool[S.stage].map((_,k)=>k);const c=client(S.teams[0].pa);ok('手機知道哪些題目用過（換題卡判斷一致）',c.used[S.stage].length===S.used[S.stage].length);
 S.stage=0;S.order[S.si]=0;S.q=0;S.phase='answering';S.picks={};const J=S.teams[S.judge];S.picks[J.pa]='t1';S.teams.forEach((t,i)=>{if(i!==S.judge)S.picks[t.pa]='t1'});D({type:'endAnswer'});S.jShown=true;
 const hv=hview();ok('各自為營普通題公布：寫出分數',/○ \+\d+ 分/.test(hv)&&!/○ \+ 分/.test(hv));
 ok('可寫多個答案的分數照關卡',noteFor(2,{multi:true}).includes(String(SP[2])));
 LANG='fr';ok('法文有「人到齊了，開始」',L('startAll_S')&&!/[一-鿿]/.test(L('startAll_S')));LANG='zh'}
{newGame('friend',6,{only:['bet','rev','bid','market']});toFirstQ();S.fieldOf[S.si]='bet';S.fRev[S.si]=true;S.phase='pre';S.bets={};const v=betHostHTML(false);ok('觀眾畫面：沒押的不會顯示「答錯」',!/× 答錯/.test(v)&&/還沒猜/.test(v),v.slice(0,200))}
