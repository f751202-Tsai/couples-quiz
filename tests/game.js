const R=Math.random;global.AUTOJ=true;const _disp0=dispatch;dispatch=function(a,fc,sys){if(a&&!a._m&&S&&global.AUTOMAP!==false){if(a.type==='deal'&&S.phase==='oath'){_disp0({type:'deal',_m:1},fc,sys);_disp0({type:'mapNext',_m:1,pid:a.pid},fc,sys);if(global.AUTOACK!==false)S.ack=ackNeed().slice()}else if(a.type==='nextStage'&&S.phase==='stageEnd'&&!S.endStep&&S.cardsOn){if(global.AUTOACK!==false)S.ack=ackNeed().slice();_disp0({type:'mapNext',_m:1,pid:a.pid},fc,sys);}}if(global.AUTOACK!==false&&a&&['oath','stageIntro','nextStage','deal','mapNext'].includes(a.type)&&S&&typeof inAck==='function'&&inAck())S.ack=ackNeed().slice();const r=_disp0(a,fc,sys);if(AUTOJ&&S&&S.phase==='jintro'&&a&&(a.type==='draw'||a.type==='next'))_disp0({type:'jdraw',force:true},false,true);if(AUTOJ&&S&&S.solo&&S.phase==='reveal'&&!S.jShown&&a&&a.type==='endAnswer')_disp0({type:'jShow'},false,true);return r};const D=(a,fc)=>dispatch(a,fc);
const view=(asPid,spec,nm='Tester')=>{const sv=[role,S,me,myPid,specMode,myName];role='client';myPid=asPid;myName=nm;specMode=!!spec;S=cleanState(JSON.parse(JSON.stringify(stateFor(asPid))));render();const H=appEl.innerHTML;[role,S,me,myPid,specMode,myName]=sv;return H};
function game(lang,nTeams,mode,disableHard){
 LANG=lang;role='host';ui={pick:null,proxy:null,confirm:null};lastEventId=undefined;lastAnimId=undefined;startHost(false);
 D({type:'cfgTeams',v:nTeams});D({type:'cfgMode',mode});if(disableHard)D({type:'cfgStage',stage:2});
 D({type:'cfgDone'});if(S.phase!=='lobby')throw 'cfg';
 const P=[];for(let i=0;i<nTeams;i++){for(const sl of['a','b']){const pid='pid'+i+sl+'x';P.push(pid);D({type:'joinSlot',pid,name:'N'+i+sl,team:i,slot:sl},true)}}
 // occupied slot must be rejected
 D({type:'joinSlot',pid:'intruder1',name:'X',team:0,slot:'a'},true);if(S.teams[0].pa!=='pid0ax')throw 'slot stolen';
 // other team cannot rename my team
 D({type:'setField',pid:'pid1ax',team:0,field:'name',value:'hack'},true);if(S.teams[0].name==='hack')throw 'cross-team rename';
 D({type:'setField',pid:'pid0ax',team:0,field:'name',value:'凱雞'},true);if(S.teams[0].name!=='凱雞')throw 'rename';
 D({type:'swapRoles',pid:'pid0bx',team:0},true);if(S.teams[0].a!=='N0b')throw 'swap';D({type:'swapRoles',pid:'pid0bx',team:0},true);
 let H=view('newphone1');if(!H.includes('lgrid'))throw 'picker';
 ['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));
 D({type:'joinSlot',pid:'late1234',name:'L',team:0,slot:'a'},true);if(S.teams[0].pa!=='pid0ax')throw 'late join allowed';
 H=view('late1234');if(!H.includes('reclaim'))throw 'reclaim list';
 let leak=false,revealed=0,anyAns=0;
 while(S.phase!=='final'){
  if(S.phase==='stageIntro')D({type:'draw'});
  if(S.phase==='qconf')D({type:'qcGo'});
  if(S.phase!=='pre'&&S.phase!=='answering')throw 'pre? '+S.phase;
  for(let i=0;i<nTeams;i++){let g=0;while(S.win&&!S.win.done[i]&&g++<5){const u=usable(i,'pre');if(!u.length||R()<.35){D({type:'done',team:i});break}
   const c=u[Math.floor(R()*u.length)],C=CARDS[c];let tg;if(C.target)tg=S.teams.map((_,j)=>j).filter(j=>c==='swapP'||j!==i)[0];D({type:'useCard',team:i,card:c,target:tg,text:c==='king'?'自訂題'+i:undefined})}}
  for(let i=0;i<nTeams;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});
  if(S.phase==='pre')D({type:'startAnswer'});
  if(S.phase==='qconf')D({type:'qcGo'});
  if(!PK(S.stage)){S.teams.forEach((t,i)=>{if(t.pb)D({type:'written',pid:t.pb,text:R()<.7?'被猜'+i:''},true)});if(!jReady())D({type:'gTimeout'});P.forEach((pid,k)=>{if(R()<.75)D({type:'answer',pid,text:'答案'+k},true)});anyAns+=S.ansFrom.length;
   // leak check: each phone only sees its own
   P.forEach(pid=>{const a=stateFor(pid).answers;for(const k in a)if(k!==pid)leak=true});
   const ph=view(S.teams[0].pa);if(!ph.includes('ansIn')&&!ph.includes('rkpick'))throw 'no answer box';}
  else{const ph=view(P[0]);if(ph.includes('ansIn'))throw 'answer box in easy'}
  D({type:'endAnswer'});
  if(!PK(S.stage)&&S.ansFrom.length){D({type:'revealNext'});revealed++;const first=ansOrder().find(id=>S.ansFrom.includes(id));
   if(!S.revealed.includes(first))throw 'order';const sp=stateFor('spectator1');if(!(first in sp.answers))throw 'revealed not shared';
   render();if(!appEl.innerHTML.includes('anspanel'))throw 'host panel';
   const z=view(S.ansFrom[0]);if(!z.includes('zoomMine'))throw 'zoom btn';}
  S.teams.forEach((t,i)=>{const o=scoreOpts();D({type:'setBase',team:i,v:o[Math.floor(R()*o.length)]});if(t.friend!=null)D({type:'setFriend',team:i,v:o[o.length-1]})});
  D({type:'confirmScore'});
  if(S.phase==='post')for(let i=0;i<nTeams;i++){{let g2=0;while(S.win&&usable(i,'post').length&&g2++<6)D({type:'useCard',team:i,card:usable(i,'post')[0]})}if(S.win&&!S.win.done[i])D({type:'done',team:i})}
  if(S.phase!=='result')throw 'result? '+S.phase;
  render();if(!appEl.innerHTML.includes('gainchip')&&!appEl.innerHTML.includes('class="rrow"'))throw 'gainchip';
  D({type:'next'});if(S.phase==='stageEnd'){render();D({type:'nextStage'})}
 }
 const total=S.order.reduce((a,s)=>a+S.counts[s],0);
 if(S.hist.length!==total)throw 'hist len '+S.hist.length+' vs '+total;
 if(!S.anim||S.anim.k!=='race')throw 'no race anim';
 // run the race animation frames
 lastAnimId='x';checkFx();let frames=0,t=0;while(rafQ&&frames<2000){const f=rafQ;rafQ=null;t+=50;f(1000+t);frames++}
 render();
 const fin=view(P[0]),spec=view('spectator1',true);
 console.log(lang,nTeams,mode,'Q',total,'scores',S.teams.map(t=>t.score),'cards used',S.hist.reduce((a,x)=>a+x.c.length,0),'answers',anyAns,'revealed',revealed,'leak',leak,'raceFrames',frames,'final',/class="win"/.test(appEl.innerHTML),fin.includes('class="win"'),spec.includes('class="win"'));
 // reclaim after start
 D({type:'reclaim',pid:'newphone9',old:P[0]},true);if(!slotOf('newphone9'))throw 'reclaim failed';
}
game('zh',3,'couple',false);game('fr',2,'friend',true);game('zh',4,'friend',false);
// deal screen + oath render
LANG='zh';role='host';startHost(false);D({type:'cfgDone'});D({type:'start'});D({type:'oath'});render();console.log('oath lines',(appEl.innerHTML.match(/<br>/g)||[]).length);
D({type:'deal'});render();console.log('deck cards',(appEl.innerHTML.match(/class="pcard"/g)||[]).length,'普通 shown',/普通/.test(JSON.stringify(STAGE_INFO)));
