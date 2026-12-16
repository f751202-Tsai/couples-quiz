LANG='zh';AUTOJ=false;global.confirm=()=>true;testMode=true;
// ---- solo: 4 bots, full game, no human ----
for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});
[0,1,2].forEach(s=>{while(S.cfg.st[s].count>2)D({type:'cfgCount',stage:s,v:-1})});D({type:'cfgDone'});
for(let k=0;k<4;k++)addBot();console.log('bots',bots.length,'players',NT());D({type:'start'});
let used={},hist=[];const _ce=cardEffect;
let steps=0;while(S.phase!=='final'&&steps<6000){tickFor(400);steps++;if(S.event&&S.event.k==='card'){const k=S.event.id;if(!used[k]){used[k]=S.event.c}}}
console.log('solo finished:',S.phase,'ticks',steps,'scores',S.teams.map(t=>t.score).join(','),'| cards used',Object.values(used).join(','));
// ---- team: 3 teams of bots, host scores ----
for(const k in store)delete store[k];bots=[];startHost(false);D({type:'cfgMode',mode:'friend'});[0,1,2].forEach(s=>{while(S.cfg.st[s].count>2)D({type:'cfgCount',stage:s,v:-1})});D({type:'cfgDone'});
for(let k=0;k<6;k++)addBot();console.log('team bots',bots.length,S.teams.map(t=>!!(t.pa&&t.pb)).join());D({type:'start'});
used={};steps=0;while(S.phase!=='final'&&steps<6000){tickFor(400);steps++;
 if(S.event&&S.event.k==='card'&&!used[S.event.id])used[S.event.id]=S.event.c;
 if(steps%5===0){const ph=S.phase;if(['intro'].includes(ph))D({type:'oath'});else if(ph==='oath')D({type:'deal'});else if(ph==='deal')D({type:'stageIntro'});else if(ph==='stageIntro')D({type:'draw'});
  else if(ph==='pre'&&S.win&&S.win.done.every(Boolean)&&!S.steal)D({type:'startAnswer'});
  else if(ph==='reveal'){S.teams.forEach((t,i)=>{if(!autoScored().base(i))D({type:'setBase',team:i,v:Math.random()<.5?scoreOpts()[1]||1:0})});D({type:'confirmScore'})}
  else if(ph==='post'&&S.win&&S.win.done.every(Boolean))D({type:'apply'});else if(ph==='result')D({type:'next'});else if(ph==='stageEnd')D({type:'nextStage'});}}
console.log('team finished:',S.phase,'ticks',steps,'scores',S.teams.map(t=>t.score).join(','),'| cards used',Object.values(used).join(','));
// ---- view switch ----
for(const k in store)delete store[k];bots=[];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});addBot();addBot();handleLocal({type:'playMe'});myName='我';handleLocal({type:'joinSoloBtn'});
const b0=bots[0];asPlayer=true;myPid=b0;botView=b0;render();console.log('viewing as bot shows its phone:',appEl.innerHTML.includes(pname(b0)));
const before=JSON.stringify(S.jok);D({type:'start'});asPlayer=false;['oath','deal','stageIntro','draw'].forEach(t=>{});
