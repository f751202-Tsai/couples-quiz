AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
function newGame(mode,nb,only){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);
 D({type:'cfgMode',mode});FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=only.includes(k));D({type:'cfgDone'});for(let k=0;k<nb;k++)addBot();D({type:'start'});bots=[];return S}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
function finish(){let g=0;
 while(S.phase!=='result'&&g++<40){const ph=S.phase;
  if(S.win&&['sushi','trim'].includes(S.win.kind)){D({type:'winTimeout'});continue}
  if(ph==='pre'){S.win&&(S.win.done=S.win.done.map(()=>true));D({type:'startAnswer'})}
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
for(const mode of ['friend','solo'])for(const a of FK){
 try{newGame(mode,mode==='solo'?5:6,[a]);toFirstQ();
  /* 把這關排成 a；用加分卡、懲罰卡後走到本題得分 */
  S.order[S.si]=1;S.stage=1;S.q=0;const st=S.stage;S.order=S.order.slice(0,S.si+1);S.fieldOf=S.fieldOf.slice(0,S.si+1);S.fieldOf[S.si]=a;S.fRev[S.si]=true;S.fieldUsed=[...new Set(S.fieldOf.filter(Boolean))];S.fieldPool=[a];S.fieldsOn=true;
  if(!fieldOK(a,st)){skip.push(mode+':'+a);continue}
  const ids=S.teams.map((t,j)=>j).filter(j=>!(S.solo&&j===S.judge));S.teams[ids[0]].hand=['plus'];S.teams[ids[1]].hand=['punish'];S.teams[ids[0]].score=4;S.win=null;openWindow('pre');
  D({type:'useCard',team:ids[0],card:'plus'});if(usable(ids[1],'pre').includes('punish'))D({type:'useCard',team:ids[1],card:'punish'});
  const ph=finish();nOk++;
  if(ph!=='result')fails.push(mode+':'+a+' 卡在 '+ph+' fsWait='+(ph==='fstep'?fsWait():''));
  else{const tot=S.teams.map(t=>t.gained);if(tot.some(x=>typeof x!=='number'||isNaN(x)))fails.push(mode+':'+a+' 分數 NaN')}
 }catch(e){fails.push(mode+':'+a+' 錯誤 '+String(e).slice(0,120))}}
ok('每個場地＋加分卡、懲罰卡都能走到本題得分（'+nOk+' 種）',!fails.length,fails.slice(0,12).join(' | '));console.log('這關難度不能用而略過：',skip.length);
