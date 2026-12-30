AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
function newGame(mode,nb,opts={}){globalThis.__NOFIELDS=false;for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);
 D({type:'cfgMode',mode});if(opts.only){FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=opts.only.includes(k))}if(opts.cardsOff)S.cfg.cards.on=false;
 D({type:'cfgDone'});if(S.phase!=='lobby')throw 'cfgDone '+S.phase;
 for(let k=0;k<nb;k++)addBot();D({type:'start'});bots=[];return S}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
// 1. 抽場地
{newGame('friend',6);ok('每關都有場地',S.fieldOf.length===S.order.length&&S.fieldOf.every(Boolean),S.fieldOf.join(','));
 ok('同一個場地不重複',new Set(S.fieldOf).size===S.fieldOf.length);
 newGame('friend',6,{cardsOff:true});ok('沒開卡片時不會抽到跟卡片有關的場地',S.fieldOf.every(k=>!k||!FIELDS[k].cards),S.fieldOf.join(','))}
// 2. 流程：挑戰清單 → 場地揭曉 → 抽卡
{newGame('friend',6,{only:['rev','yue','bid','school']});D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();const sc=S.teams.map(t=>t.score);D({type:'deal'});
 ok('按開始抽卡先到場地揭曉',S.phase==='field'&&S.fShow===0);const f0=S.fieldOf[0];
 ok('還沒按知道了不能往下',D({type:'fieldGo'})===false||S.phase==='field');S.ack=ackNeed().slice();D({type:'fieldGo'});ok('知道了之後才抽卡',S.phase==='deal');
 ok('挑戰清單不顯示場地（12-30）',!mapHTML(0).includes(fnm(f0))&&!mapHTML(0).includes('場地：'));
 }
// 3. 結算順序：逆轉山丘（12-30 改：看這題開始時誰最低，猜對才加）
{newGame('friend',6,{only:['rev','yue','bid']});S.fieldOf[0]='rev';toFirstQ();S.stage=2;
 S.teams[0].score=2;S.teams[1].score=6;S.teams[2].score=7;S.teams.forEach(t=>{t.base=0});S.teams[0].base=4;S.teams[1].base=4;applyScores();
 ok('逆轉山丘：開始時唯一最低 +2',S.teams[0].score===8,S.teams.map(t=>t.score).join('/'));
 S.phase='pre';S.teams[0].score=6;S.teams[1].score=3;S.teams[2].score=9;S.teams.forEach(t=>{t.base=0;t.gained=null});S.teams[1].base=4;applyScores();
 ok('逆轉山丘：答對後超過別人也照樣加（開始時最低）',S.teams[1].score===9,S.teams.map(t=>t.score).join('/'));
 S.phase='pre';S.teams.forEach(t=>{t.score=0;t.base=0});S.teams[0].base=4;S.teams[1].base=4;applyScores();
 ok('逆轉山丘：同分最低各 +1（沒猜對的不加）',S.teams[2].score===0&&S.teams[0].score===5&&S.teams[1].score===5,S.teams.map(t=>t.score).join('/'));
 }
// 6. （稅務中心已移除）
// 7. 廟宇：每題第一個出卡的人搶到頭香
// 9. 競標場：最快送出答案的猜題者 +1（比到毫秒，一樣快都 +1；被猜者不算）
{newGame('friend',6,{only:['bid','rev','yue']});S.fieldOf[0]='bid';toFirstQ();S.win=null;openWindow('pre');const rn=Date.now;let T=100000;Date.now=()=>T;
 try{D({type:'startAnswer'});const pk=PK(S.stage);
  if(!pk){S.teams.forEach(t=>D({type:'written',pid:t.pb,text:'x'},true));}
  const send=(i,ms)=>{T=100000+ms;const p=S.teams[i].pa;if(pk){D({type:'pick',pid:p,v:validPick('y')?'y':'t0'},true);D({type:'pickLock',pid:p},true)}else{D({type:'answer',pid:p,text:'a'},true);D({type:'ansDone',pid:p,text:'a'},true)}};
  if(!pk)T=100000;const base=S.bidT0;
  send(0,5000);send(1,3200);send(2,3200);
  S.teams.forEach(t=>t.base=3);const w=bidWinners();ok('競標場：記下送出時間（'+(pk?'選人題':'寫答案題')+'）',Object.keys(S.bidT||{}).length===3,JSON.stringify(S.bidT));
  ok('一樣快的兩隊都 +1',w.length===2&&w.every(r=>[1,2].includes(r[0])&&r[1]===T-base),JSON.stringify(w));
  ok('被猜者不算',!Object.keys(S.bidT).includes(S.teams[0].pb));
  S.teams[1].base=0;const w2=bidWinners();ok('競標場：答錯的不算（12-24）',w2.length===1&&w2[0][0]===2,JSON.stringify(w2));
 }finally{Date.now=rn}}
// 10. 刪掉的場地、大風吹
{newGame('friend',6,{only:['rev','yue','bid','school']});S.fieldOf[0]='rev';S.fieldUsed=[...new Set(S.fieldOf)];toFirstQ();ok('刪掉的場地都不在、作答時間不變（12-24）',['poll','intg','market','vote','dole'].every(k=>!FIELDS[k])&&stageTime(S.stage)===S.times[S.stage]);
 S.teams[0].hand=['storm'];S.win=null;openWindow('pre');const old=curField(),pa=S.teams[0].pa;D({type:'useCard',team:0,card:'storm'});ok('大風吹只換座位，不換場地',curField()===old&&S.teams[0].pb===pa&&S.anim.k==='storm'&&!S.anim.f);}
{newGame('solo',4,{only:['rev','yue','bid']});ok('各自為營牌庫沒有大風吹',!(S.deckDef.storm|0))}
// 11. 手機狀態、規則頁、上一步
{newGame('friend',6,{only:['yue','rev','bid']});S.fieldOf[0]='yue';toFirstQ();const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[0].pa))));
 ok('手機收得到場地資料',c&&c.fieldsOn&&c.fieldOf[0]==='yue'&&c.fRev[0]);const H=view(S.teams[0].pa);ok('手機右上角有場地標籤',H.includes('data-act="fieldView"')&&H.includes('月老廟'));
 ui.rules=true;const R=rulesModal();ui.rules=false;ok('規則頁四大類＋補充',['各難度的答題方式','卡片效果','場地效果','加減分結算順序','補充說明'].every(x=>R.includes(x)));
 }
// 12. 上一步：場地揭曉、場地步驟
{newGame('friend',6,{only:['rev','bid','yue','school']});D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});S.ack=ackNeed().slice();const sc=S.teams.map(t=>t.score).join();D({type:'fieldGo'});D({type:'undo'});
 ok('上一步：從抽卡回到場地揭曉',S.phase==='field'&&S.teams.map(t=>t.score).join()===sc);D({type:'undo'});ok('上一步：再退回挑戰清單（場地還沒揭曉）',S.phase==='map'&&!(S.fRev||[])[0]);}
// 13. 2026-12-06h：轉場卡可以換到後面關卡的場地、設定頁人數不夠的場地、偵訊室送出、手機得分明細
{globalThis.__NOFIELDS=false;for(const k in store)delete store[k];bots=[];role='host';startHost(false);D({type:'cfgMode',mode:'solo'});S.cfg.soloN=3;
 S.cfg.soloN=3;ok('設定頁：人數不是倍數時有提示（12-08j 改回顯示；12-29 有換人卡不顯示）',(!!fairFix(3)&&!fairSwapP())===configHTML().includes('沒辦法平均輪流'),[!!fairFix(3),fairSwapP()])}
// 14. 2026-12-06i：最後一關也能換勾選過、沒用過的場地；手機送來的動作要保留 mode / qi
{const x=cleanAct({type:'schoolPick',mode:'abc123',pid:'p1'});ok('手機送來的學校選人保留 mode',x.mode==='abc123');ok('手機送來的題目排序保留 qi',cleanAct({type:'ordMove',qi:3,v:1}).qi===3);
 ok('學校、場地步驟只給本題主持人按',!CLIENT_ACTS.includes('schoolPick')&&!CLIENT_ACTS.includes('fsGo')&&SOLO_CTRL.includes('schoolPick'))}
// 16. 逆轉山丘、競標場、廟宇、投票所、失業補助 × 4 關（各種關卡順序）每一關都分得到能用的場地
{let bad=0;const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
 for(const ord of perms([3,0,1,2]))for(let r=0;r<4;r++){newGame('solo',4,{only:['yue','rev','bid','school']});S.order=ord;assignFields();for(let si=0;si<4;si++){const k=S.fieldOf[si];if(!k||!fieldOK(k,ord[si]))bad++}}
 ok('4 個場地、4 關，各種順序每一關都分得到場地',bad===0,'bad '+bad)}
// 17. 2026-12-07a：學校場地、設定頁要求「每一關都能用」的備用場地
{newGame('solo',5,{only:['school','rev','bid']});S.order=[1];S.stage=1;S.fieldOf=['school'];toFirstQ();S.stage=1;S.jShown=false;S.phase='reveal';S.teams.forEach(t=>{t.base=0;t.score=0});
 ok('學校：主持人公布答案前先做',S.phase==='reveal'&&fsNow());ok('學校：還沒選不能往下',D({type:'fsGo'})===false||!S.fsDone);const p=intgCands()[0],ti=slotOf(p).team;D({type:'schoolPick',mode:p});D({type:'fsGo'});D({type:'jShow'});D({type:'confirmScore'});if(S.phase==='post')D({type:'apply'});
 ok('學校：第一個分享的人 +1',S.teams[ti].score===1&&S.phase==='result',S.teams.map(t=>t.score).join())}
{newGame('solo',5,{only:['school','rev','bid']});S.order=[1];S.stage=1;S.fieldOf=['school'];toFirstQ();S.stage=1;S.jShown=true;S.phase='reveal';S.teams.forEach(t=>{t.base=0;t.score=0});D({type:'confirmScore'});D({type:'schoolPick',mode:'none'});D({type:'fsGo'});if(S.phase==='post')D({type:'apply'});
 ok('學校：選「沒有人」大家都不加分',S.teams.every(t=>t.score===0))}
{globalThis.__NOFIELDS=false;for(const k in store)delete store[k];bots=[];role='host';startHost(false);D({type:'cfgMode',mode:'solo'});FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=['yue','rev','bid','school'].includes(k));
 ok('4 個不限難度、4 關可以開始',fieldProblem()==='');S.cfg.st[2].on=false;FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=['yue','rev','school'].includes(k));ok('3 關只勾 3 個：夠了',fieldProblem()==='');S.cfg.fields.sel.bid=true;ok('多勾競標場後就可以',fieldProblem()==='')}
// 18. 2026-12-07b：得分明細逐項、翻開覆蓋顯示「無效」、投票全部投完才公布、ordTo
{newGame('solo',4,{only:['school','rev','bid']});toFirstQ();const J=S.judge,o=S.teams.map((t,i)=>i).filter(i=>i!==J);S.teams.forEach(t=>{t.base=0;t.score=0});S.teams[o[0]].base=3;S.phase='post';applyScores();
 const it=settleItems(J).map(x=>x[0]+' '+x[1]);ok('本題主持人：有玩家猜對',it.some(x=>x.startsWith(L('stJ'))),it.join(' / '))}
{newGame('solo',4,{only:['school','rev','bid']});toFirstQ();const J=S.judge,o=S.teams.map((t,i)=>i).filter(i=>i!==J);S.teams.forEach(t=>{t.base=0;t.score=5});S.teams[o[0]].base=3;S.punish=[{by:o[1]}];S.phase='post';applyScores();
 ok('懲罰卡：出牌的人不扣、其他猜錯的扣、主持人有人猜中不扣',S.teams[o[1]].pen===0&&S.teams[o[2]].pen===1&&S.teams[o[0]].pen===0&&S.teams[J].pen===0,S.teams.map(t=>t.pen).join())}
{newGame('solo',5,{only:['school','rev','bid']});S.phase='intro';S.jorder=S.teams.map((_,i)=>i);S.ordDone=false;const a0=S.jorder.slice();D({type:'ordTo',qi:0,v:3});ok('ordTo：第 1 位拖到第 4 位',S.jorder.join()===[a0[1],a0[2],a0[3],a0[0],a0[4]].join(),S.jorder.join())}
