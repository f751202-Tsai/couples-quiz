AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
function newGame(mode,nb,only){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);
 D({type:'cfgMode',mode});FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=only.includes(k));D({type:'cfgDone'});for(let k=0;k<nb;k++)addBot();D({type:'start'});bots=[];return S}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
function finish(){let g=0;
 while(S.phase!=='result'&&g++<40){const ph=S.phase;
  if(S.win&&['sushi','trim'].includes(S.win.kind)){D({type:'winTimeout'});continue}
  if(ph==='pre'){betsLeft().forEach(i=>D({type:'bet',team:i,mode:'y'}));S.win&&(S.win.done=S.win.done.map(()=>true));D({type:'startAnswer'})}
  else if(ph==='answering'){D({type:'endAnswer',force:true})}
  else if(ph==='reveal'){if(fsHold()){if(!fsNow()){D({type:'revealNext'});continue}const f=curField();if(f==='school'&&!S.school)D({type:'schoolPick',mode:'none'});if(f==='intg'){if(!S.intg)D({type:'intgPick',mode:intgCands()[0]});if(S.intg&&S.intg.ok==null)D({type:'intgSet',v:1})}D({type:'fsGo'});continue}if(S.solo&&!S.jShown)D({type:'jShow'});D({type:'confirmScore'})}
  else if(ph==='fstep'){const f=curField();
   if(f==='school'&&!S.school)D({type:'schoolPick',mode:'none'});
   if(f==='intg'){if(!S.intg)D({type:'intgPick',mode:intgCands()[0]});if(S.intg&&S.intg.ok==null)D({type:'intgSet',v:1})}
   if(S.vote&&!voteDone())voteElig().forEach(k=>{if((S.vote.v||{})[k]!=null)return;const own=voteOwn(k);if(S.vote.yn){if(k==='host')D({type:'vote',mode:'y'});else if(/^t\d$/.test(k))D({type:'vote',team:+k.slice(1),mode:'y'});else D({type:'vote',pid:k,mode:'y'},true)}else{const c=S.vote.c.find(x=>x!==own);if(c==null)return;if(k==='host')D({type:'vote',v:c});else if(/^t\d$/.test(k))D({type:'vote',team:+k.slice(1),v:c});else D({type:'vote',pid:k,v:c},true)}});
   D({type:'fsGo'})}
  else if(ph==='post')D({type:'apply'});
  else break}
 return S.phase}
const FK=FIELD_KEYS;let fails=[],nOk=0,skip=[];
for(const mode of ['friend','solo'])for(const a of FK)for(const b of FK){if(a===b)continue;
 try{newGame(mode,mode==='solo'?5:6,[a,b]);toFirstQ();
  /* 把這關排成 a、讓 b 當備用；用到卡前先做 a 的事 */
  S.order[S.si]=1;S.stage=1;S.q=0;const st=S.stage;S.order=S.order.slice(0,S.si+1);S.fieldOf=S.fieldOf.slice(0,S.si+1);S.fieldOf[S.si]=a;S.fRev[S.si]=true;S.fieldUsed=[...new Set(S.fieldOf.filter(Boolean))];S.fieldPool=[a,b];S.fieldsOn=true;
  if(!fieldOK(a,st)||!fieldOK(b,st)){skip.push(mode+':'+a+'→'+b);continue}
  const i=S.teams.findIndex((t,j)=>!(S.solo&&j===S.judge));S.teams[i].hand=['trans','plus'];S.teams[i].score=4;S.win=null;openWindow('pre');
  if(a==='bet')S.teams.forEach((_,j)=>{if(betTarget(j)!=null)D({type:'bet',team:j,mode:'y'})});
  D({type:'useCard',team:i,card:'trans'});
  if(curField()!==b){fails.push(mode+':'+a+'→'+b+' 沒換成功 '+JSON.stringify(guardWhy(i,'trans')));continue}
  if(b==='bet'&&!betsLeft().length)fails.push(mode+':'+a+'→'+b+' 換到投注站卻不用押');
  if(a==='bet'&&Object.keys(S.bets||{}).length)fails.push(mode+':'+a+'→'+b+' 舊的投注沒清掉');
  if(usable(i,'pre').includes('plus'))D({type:'useCard',team:i,card:'plus'});
  const ph=finish();nOk++;
  if(ph!=='result')fails.push(mode+':'+a+'→'+b+' 卡在 '+ph+' fsWait='+(ph==='fstep'?fsWait():''));
  else{const tot=S.teams.map(t=>t.gained);if(tot.some(x=>typeof x!=='number'||isNaN(x)))fails.push(mode+':'+a+'→'+b+' 分數 NaN')}
 }catch(e){fails.push(mode+':'+a+'→'+b+' 錯誤 '+String(e).slice(0,120))}}
ok('中途用轉場卡換掉場地，每一種組合都能走到本題得分（'+nOk+' 種）',!fails.length,fails.slice(0,12).join(' | '));console.log('這關難度不能用而略過：',skip.length);
// 轉場卡張數嚴格控管：不能超過備用場地數
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'friend'});S.cfg.fields.on=true;S.cfg.cards.on=true;
 FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=['rev','bid','market','school','intg','bet'].includes(k));D({type:'cfgField',card:'dole'});D({type:'cfgField',card:'dole'});
 for(let i=0;i<8;i++)D({type:'cfgCardN',card:'trans',v:1});const m=cfgTransMax();
 ok('設定：轉場卡最多 '+m+' 張（6 個場地、'+cfgStages().length+' 關）',S.cfg.cards.n.trans===m&&m===6-cfgStages().length,S.cfg.cards.n.trans);
 FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=['rev','bid','market','school'].includes(k));D({type:'cfgField',card:'dole'});D({type:'cfgField',card:'dole'});
 ok('少勾場地後轉場卡自動減少',S.cfg.cards.n.trans===cfgTransMax(),S.cfg.cards.n.trans+'/'+cfgTransMax());
 FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=['rev','bid','market','school','intg','bet'].includes(k));D({type:'cfgField',card:'dole'});D({type:'cfgField',card:'dole'});for(let i=0;i<8;i++)D({type:'cfgCardN',card:'trans',v:1});
 D({type:'cfgDone'});for(let k=0;k<6;k++)addBot();D({type:'start'});bots=[];const T=S.deckDef.trans|0;
 /* 每一關都用一張轉場卡，全部都要換得了 */
 let used=0,bad=[];toFirst();for(let s=0;s<S.order.length&&used<T;s++){const i=0;S.teams[i].hand=['trans'];S.teams[i].score=3;S.win=null;if(S.phase!=='pre'){bad.push('phase '+S.phase);break}openWindow('pre');const g=guardWhy(i,'trans');if(g){bad.push('第'+(s+1)+'關 '+JSON.stringify(g));break}D({type:'useCard',team:i,card:'trans'});used++;
  finish();if(S.phase==='result'){S.qNum=S.counts[S.stage]-1;D({type:'next'});let gg=0;while(!['pre','final'].includes(S.phase)&&gg++<12){S.ack=ackNeed().slice();const ph=S.phase;if(S.win&&['sushi','trim'].includes(S.win.kind)){D({type:'winTimeout'});continue}if(ph==='stageEnd')D({type:S.endStep||!S.cardsOn?'nextStage':'mapNext'});else if(ph==='field')D({type:'fieldGo'});else if(ph==='deal')D({type:'stageIntro'});else if(ph==='stageIntro')D({type:'draw'});else if(ph==='jintro')D({type:'jdraw',force:true});else if(ph==='map')D({type:'mapNext'});else D({type:'next'})}}}
 ok('牌庫 '+T+' 張轉場卡，每張都換得了',!bad.length&&used===T,bad.join()+' used '+used)}
function toFirst(){D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'})}
