for(const k in store)delete store[k];
LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);
D({type:'cfgMode',mode:'solo'});render();console.log('config solo: only easy stage shown',!appEl.innerHTML.includes('普通題</span>'),'| teams row hidden',appEl.innerHTML.includes('display:none"><b>隊伍數'));
D({type:'cfgDone'});const P=['solo1aaa','solo2bbb','solo3ccc','solo4ddd'];
let H=view('solo1aaa');console.log('phone shows join button',H.includes('joinSoloBtn'));
P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'玩家'+(k+1),av:['a1','a2','a3','a4'][k]},true));
D({type:'joinSolo',pid:'solo1aaa',name:'dup'},true);console.log('players',NT(),'(no dup)');
render();console.log('lobby lists avatars',(appEl.innerHTML.match(/class="sp"/g)||[]).length);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});console.log('judge',S.judge,tn(S.judge),'| note',qNote());
// swapP skips the judge, no target needed
S.teams[2].hand=['swapP','storm','friend','plus'];S.win=null;openWindow('pre');console.log('solo usable for p3:',usable(2,'pre').join(),'(no storm/friend)');
D({type:'useCard',team:2,card:'swapP'});console.log('after 換人卡 judge →',S.judge,tn(S.judge),'| toast:',evText(S.event));
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
H=view(S.teams[S.judge].pa);console.log('judge phone:',H.includes('你是本題主持人'),'| options',(H.match(/data-act="pick"/g)||[]).length);
const JP='t2';D({type:'pick',pid:S.teams[S.judge].pa,v:JP},true);
S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'pick',pid:t.pa,v:i%2?'t2':'t0'},true)});
console.log('picks private before reveal:',Object.keys(stateFor(P[0]).picks).length===1);
D({type:'endAnswer'});console.log('auto scores:',S.teams.map((t,i)=>(i===S.judge?'👑':'')+t.base).join(' '));
render();console.log('host reveal panel:',appEl.innerHTML.includes('judgepick'),'| phone result:',view(P[0]).includes('pickres'));
D({type:'confirmScore'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});const j0=S.judge;D({type:'next'});console.log('judge rotates',j0,'→',S.judge);
// play to the end
let guard=0;while(S.phase!=='final'&&guard++<200){if(S.jSwap){D({type:'jsGo',force:true});continue}if(S.phase==='stageEnd'){D({type:'nextStage'});continue}if(S.phase==='stageIntro'){D({type:'draw'});continue}if(S.phase==='pre'&&!PK(S.stage)){for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const jp=S.teams[S.judge].pa;D({type:'judgeDone',pid:jp,text:'主持人答'},true);S.teams.forEach(t=>D({type:'answer',pid:t.pa,text:'猜'},true));D({type:'endAnswer'});S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'setBase',team:i,v:Math.random()<.5?2:0})});D({type:'confirmScore'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'next'});continue}if(S.phase==='pre'){for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});S.teams.forEach(t=>D({type:'pick',pid:t.pa,v:'t'+Math.floor(Math.random()*NT())},true));D({type:'endAnswer'});D({type:'confirmScore'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'next'})}else break}
console.log('final',S.phase,'scores',S.teams.map(t=>t.score),'hist',S.hist.length);
lastAnimId='x';checkFx();let fr=0;while(rafQ&&fr<500){const f=rafQ;rafQ=null;f(1000+fr*50);fr++}render();console.log('race frames',fr,'final screen',appEl.innerHTML.includes('class="win"'));
const cs=cleanState(JSON.parse(JSON.stringify(stateFor(P[1]))));console.log('client clean ok',cs.teams.length===4&&cs.solo);
// switching back to a team mode rebuilds teams
startHost(false);console.log('settings remembered solo:',S.cfg.mode,S.solo,NT());D({type:'cfgMode',mode:'friend'});console.log('back to teams:',NT());
