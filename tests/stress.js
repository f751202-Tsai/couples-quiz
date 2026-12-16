LANG='zh';AUTOJ=false;global.confirm=()=>true;testMode=true;let stuck=[],cards={};
const run=(mode,n)=>{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode});if(mode!=='solo')D({type:'cfgTeams',v:n});
 [0,1,2].forEach(s=>{while(S.cfg.st[s].count>2)D({type:'cfgCount',stage:s,v:-1})});D({type:'cfgDone'});for(let k=0;k<(mode==='solo'?n:n*2);k++)addBot();D({type:'start'});
 let st=0,last='',same=0;while(S.phase!=='final'&&st<4000){tickFor(400);st++;if(S.event&&S.event.k==='card')cards[S.event.id]=S.event.c;
  if(mode!=='solo'&&st%5===0){const ph=S.phase;if(ph==='intro')D({type:'oath'});else if(ph==='oath')D({type:'deal'});else if(ph==='deal')D({type:'stageIntro'});else if(ph==='stageIntro')D({type:'draw'});else if(ph==='pre'&&S.win&&S.win.done.every(Boolean)&&!S.steal)D({type:'startAnswer'});
   else if(ph==='reveal'){S.teams.forEach((t,i)=>{if(!autoScored().base(i))D({type:'setBase',team:i,v:0})});D({type:'confirmScore'})}else if(ph==='post'&&S.win&&S.win.done.every(Boolean))D({type:'apply'});else if(ph==='result')D({type:'next'});else if(ph==='stageEnd')D({type:'nextStage'})}
  const sig=S.phase+S.qNum+S.stage;if(sig===last)same++;else{same=0;last=sig}if(same>300){stuck.push(mode+n+':'+S.phase+' q'+S.qNum+' win='+JSON.stringify(S.win&&S.win.done)+' steal='+JSON.stringify(S.steal)+' jr='+S.jready+' done2='+JSON.stringify(S.done2));break}}
 if(S.phase!=='final'&&!stuck.length)stuck.push(mode+n+' not final '+S.phase)};
for(let r=0;r<10;r++){run('solo',2+r%4);run('friend',2+r%3);run('couple',2+r%3)}
const cnt2={};Object.values(cards).forEach(c=>cnt2[c]=(cnt2[c]||0)+1);console.log('stuck:',stuck.length?stuck.join('\n'):'none');console.log('card uses',JSON.stringify(cnt2));
